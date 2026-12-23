/**
 * Cloudflare Worker: Multi-Theme Edge Router for ramiefathy.com
 *
 * Serves three complete static design editions under canonical URLs:
 *   - console  (Field Console)
 *   - clinic   (Illustrated Clinic)
 *   - stain    (Histologic Stain)
 *
 * Behavior:
 *   1. Fresh top-level document GET with Fetch Metadata picks one of the themes
 *      uniformly at random, sets a session cookie, and serves `/v/<theme>/...`.
 *   2. Subsequent site navigation or normal reload (`max-age=0`): preserves the
 *      visitor's active `rf_theme` cookie across all themed routes.
 *   3. Hard reload (`Cache-Control: no-cache` or `Pragma: no-cache` on a document
 *      navigation): re-rolls to a DIFFERENT theme and updates the session cookie.
 *   4. Manual switcher (`?theme=console|clinic|stain|random`): sets the chosen
 *      session cookie and 302-redirects to the clean canonical URL.
 *   5. Search engine & social crawlers: deterministically served DEFAULT_THEME
 *      so OG tags, canonicals, and indexing stay stable.
 *   6. All themed HTML responses emit `Cache-Control: private, no-store` and
 *      `Vary: Cookie, User-Agent` (merged with origin fields) and strip
 *      ETags so browsers never serve a cached page from a prior edition.
 */

export const THEMES = ['console', 'clinic', 'stain'];
export const COOKIE_NAME = 'rf_theme';
export const DEFAULT_THEME = 'stain';

export const THEMED_PATHS = new Set([
  '/',
  '/about',
  '/apps',
  '/research',
  '/blog',
  '/contact',
  '/legacy',
]);

const BOT_UA_RE =
  /bot|crawl|spider|slurp|facebookexternalhit|linkedinbot|twitterbot|whatsapp|slackbot|discordbot|applebot|bingpreview|embedly|quora|pinterest|googleother|chatgpt-user|oai-searchbot|perplexitybot/i;

export function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export function isThemedRoute(pathname) {
  return THEMED_PATHS.has(normalizePath(pathname));
}

// Never infer user intent from Accept alone. Prefetch, service worker install,
// HEAD and fetch() may request HTML, but must not change a visitor's edition.
export function isHtmlNavigation(request) {
  const h = request.headers;
  return request.method === 'GET' && h.get('Sec-Fetch-Mode') === 'navigate' &&
    h.get('Sec-Fetch-Dest') === 'document' &&
    !/prefetch|prerender/i.test(`${h.get('Purpose')} ${h.get('Sec-Purpose')}`);
}

export function isHardReload(request) {
  const cc = (request.headers.get('Cache-Control') || '').toLowerCase();
  const pragma = (request.headers.get('Pragma') || '').toLowerCase();
  return [cc, pragma].some((value) => value.split(',').some((token) => token.trim() === 'no-cache'));
}

export function isBotUserAgent(userAgent) {
  return Boolean(userAgent && BOT_UA_RE.test(userAgent));
}

export function parseThemeCookie(cookieHeader) {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name !== COOKIE_NAME) continue;
    const value = part.slice(idx + 1).trim();
    if (THEMES.includes(value)) return value;
  }
  return null;
}

function defaultRandom() {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] / 0x100000000;
  }
  return Math.random();
}

export function pickTheme(excludeTheme = null, randomFn = defaultRandom) {
  const pool = excludeTheme && THEMES.includes(excludeTheme)
    ? THEMES.filter((t) => t !== excludeTheme)
    : THEMES;
  const r = Math.min(Math.max(randomFn(), 0), 0.999999999);
  return pool[Math.floor(r * pool.length)];
}

export function buildSessionCookie(theme, isHttps) {
  return `${COOKIE_NAME}=${encodeURIComponent(theme)}; Path=/; SameSite=Lax${isHttps ? '; Secure' : ''}`;
}

export function themedDirectoryPath(theme, normalizedPath) {
  return normalizedPath === '/' ? `/v/${theme}/` : `/v/${theme}${normalizedPath}/`;
}

const PUBLIC = 'https://ramiefathy.com';
const WWW = 'https://www.ramiefathy.com';
const STATIC = 'https://ramiefathy.github.io';
const REDIRECTS = new Set([301, 302, 303, 307, 308]);
const MAX_REDIRECTS = 4;
const PRIVATE = 'private, no-store';
const preview = /^\/v\/(console|clinic|stain)(?:\/|$)/;

function failure(status = 502) {
  return new Response(null, { status, headers: { 'Cache-Control': PRIVATE } });
}

function originUrl(origin, pathname, search) {
  const target = new URL(origin);
  target.pathname = pathname;
  target.search = search;
  return target;
}

function sameOrigin(target, origin) {
  return target.origin === origin && !target.username && !target.password;
}

function requestHeaders(request, crossOrigin, rewrite) {
  const headers = new Headers(request.headers);
  headers.delete('Host');
  // The optional alternate host only serves public files. Allowlist instead of
  // guessing every application's custom authentication header.
  if (crossOrigin) {
    const keep = new Set(['accept', 'accept-language', 'accept-encoding', 'range',
      'if-range', 'if-none-match', 'if-modified-since', 'user-agent']);
    for (const name of [...headers.keys()]) if (!keep.has(name)) headers.delete(name);
  }
  if (rewrite) {
    for (const name of ['If-None-Match', 'If-Modified-Since', 'Cache-Control',
      'Pragma', 'Range', 'If-Range']) headers.delete(name);
  }
  return headers;
}

// Cloudflare route bindings allow fetching the same host's backing origin.
// Do not follow a redirect to a different authority, another edition or the
// clean public route. Only the private rewrite is followed inside the Worker;
// applications retain browser-visible redirects (including directory slashes).
async function upstream(request, origin, target, fetcher, edition = null) {
  const incoming = new URL(request.url);
  const cross = origin !== incoming.origin;
  const read = request.method === 'GET' || request.method === 'HEAD';
  const headers = requestHeaders(request, cross, Boolean(edition));
  const visited = new Set();
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!sameOrigin(target, origin) || visited.has(target.href)) return failure();
    if (edition && !target.pathname.startsWith(`/v/${edition}/`)) return failure();
    visited.add(target.href);
    const sub = read
      ? new Request(target.href, { method: request.method, headers, redirect: 'manual' })
      : new Request(request, { headers, redirect: 'manual' });
    if (!sameOrigin(new URL(sub.url), origin)) return failure();
    const response = await fetcher(sub);
    if (response.redirected || (response.url && !sameOrigin(new URL(response.url), origin))) return failure();
    if (!REDIRECTS.has(response.status)) {
      if (!cross || !response.headers.has('Set-Cookie')) return response;
      const clean = new Response(response.body, { status: response.status, headers: response.headers });
      clean.headers.delete('Set-Cookie');
      return clean;
    }
    const location = response.headers.get('Location');
    if (!location) return failure();
    let next;
    try { next = new URL(location, target); } catch { return failure(); }
    if (!sameOrigin(next, origin)) return failure();
    const fragment = next.hash;
    next.hash = '';
    if (visited.has(next.href)) return failure();
    if (!edition) {
      const dest = originUrl(incoming.origin, next.pathname, next.search);
      dest.hash = fragment;
      const out = new Headers(response.headers);
      out.set('Location', dest.href);
      if (cross) out.delete('Set-Cookie');
      return new Response(response.body, { status: response.status, headers: out });
    }
    await response.body?.cancel();
    target = next;
  }
  return failure();
}

function themedHeaders(source, theme, cookie, secure) {
  const headers = new Headers(source);
  headers.set('Cache-Control', PRIVATE);
  const vary = (headers.get('Vary') || '').split(',').map((v) => v.trim()).filter(Boolean);
  if (!vary.includes('*')) {
    for (const field of ['Cookie', 'User-Agent']) {
      if (!vary.some((v) => v.toLowerCase() === field.toLowerCase())) vary.push(field);
    }
    headers.set('Vary', vary.join(', '));
  }
  headers.set('X-Site-Theme', theme);
  for (const key of ['ETag', 'Last-Modified', 'Set-Cookie']) headers.delete(key);
  if (cookie) headers.set('Set-Cookie', buildSessionCookie(theme, secure));
  return headers;
}

export async function handleRequest(request, env = {}, { fetcher = fetch, random = defaultRandom } = {}) {
  const url = new URL(request.url);
  const read = request.method === 'GET' || request.method === 'HEAD';
  const local = fetcher !== fetch && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && /^https?:$/.test(url.protocol);
  if (!local && ![PUBLIC, WWW, 'http://ramiefathy.com', 'http://www.ramiefathy.com'].includes(url.origin)) {
    return failure(400);
  }
  if (!local && url.origin !== PUBLIC && read) {
    return Response.redirect(originUrl(PUBLIC, url.pathname, url.search).href, 308);
  }
  // Never replay a request body against a static mirror or across a redirect.
  if (!read) return upstream(request, url.origin, url, fetcher);
  const origin = env.ORIGIN_BASE ? String(env.ORIGIN_BASE).replace(/\/$/, '') : url.origin;
  if (origin !== url.origin && origin !== STATIC) return failure();
  const load = (path, search = '', theme = null) =>
    upstream(request, origin, originUrl(origin, path, search), fetcher, theme);
  if (preview.test(url.pathname)) return load(url.pathname, url.search);

  const normalized = normalizePath(url.pathname);
  const top = THEMED_PATHS.has(normalized);
  const nav = isHtmlNavigation(request);
  const bot = isBotUserAgent(request.headers.get('User-Agent'));
  const wantsDocument = nav ||
    (request.method === 'HEAD' && request.headers.get('Sec-Fetch-Dest') === 'document') ||
    (!request.headers.has('Sec-Fetch-Mode') && !request.headers.has('Sec-Fetch-Dest') &&
      /text\/html/i.test(request.headers.get('Accept') || ''));
  let missing;
  if (!top) {
    missing = await load(url.pathname, url.search);
    if (missing.status !== 404 || !wantsDocument || /\.(?!html?$)[a-z0-9]{1,12}$/i.test(url.pathname)) return missing;
  }

  const fallback = THEMES.includes(env.DEFAULT_THEME) ? env.DEFAULT_THEME : DEFAULT_THEME;
  const current = bot ? null : parseThemeCookie(request.headers.get('Cookie'));
  const canChoose = nav && !bot;
  const secure = url.protocol === 'https:';
  const selected = (url.searchParams.get('theme') || '').toLowerCase();
  if (canChoose && missing && url.searchParams.has('theme') &&
      !THEMES.includes(selected) && selected !== 'random') {
    url.searchParams.delete('theme');
    const headers = themedHeaders(undefined, current || fallback, false, secure);
    headers.set('Location', url.href);
    return new Response(null, { status: 302, headers });
  }
  if (canChoose && (THEMES.includes(selected) || selected === 'random')) {
    const chosen = selected === 'random' ? pickTheme(current || (missing ? fallback : null), random) : selected;
    url.searchParams.delete('theme');
    const headers = themedHeaders(undefined, chosen, true, secure);
    // Absolute, same-host only for ambiguous paths; ordinary redirects remain relative.
    headers.set('Location', url.pathname.startsWith('//') ? url.href : url.pathname + url.search);
    return new Response(null, { status: 302, headers });
  }
  const reroll = canChoose && isHardReload(request);
  const assign = canChoose && (reroll || (!current && top));
  const theme = assign ? pickTheme(current || (missing ? fallback : null), random) : current || fallback;
  const path = missing ? `/v/${theme}/404/` : themedDirectoryPath(theme, normalized);
  // A background request or a crawler cannot smuggle a switch into the upstream URL.
  if (url.searchParams.has('theme')) url.searchParams.delete('theme');
  const result = await load(path, missing ? '' : url.search, theme);
  if (result.status !== 200) return missing || failure();
  if (!/^text\/html(?:;|$)/i.test(result.headers.get('Content-Type') || '')) return missing || failure();
  return new Response(request.method === 'HEAD' ? null : result.body, {
    status: missing ? 404 : result.status,
    headers: themedHeaders(result.headers, theme, assign, secure),
  });
}

export default { fetch(request, env) { return handleRequest(request, env); } };
