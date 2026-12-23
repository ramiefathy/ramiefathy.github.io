import { describe, it, expect } from 'vitest';
import {
  THEMES,
  COOKIE_NAME,
  handleRequest,
  isHardReload,
  isThemedRoute,
  parseThemeCookie,
  pickTheme,
} from './worker.js';

const navigation = { 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Dest': 'document' };
const html = (body = 'ok', extra = {}) => new Response(body, { headers: { 'Content-Type': 'text/html', ...extra } });
function mockFetcher(handler) {
  const seen = [];
  const fn = async (input) => {
    const req = input instanceof Request ? input : new Request(input);
    seen.push({ url: req.url, method: req.method, headers: Object.fromEntries(req.headers.entries()) });
    return handler(req);
  };
  fn.seen = seen;
  return fn;
}

describe('Cloudflare theme router worker', () => {
  it('recognizes only the 7 themed top-level routes', () => {
    for (const path of ['/', '/about', '/about/', '/apps', '/apps/', '/research', '/blog', '/contact', '/legacy', '/legacy/']) {
      expect(isThemedRoute(path)).toBe(true);
    }
    for (const path of ['/apps/diloti/', '/research/dermoscopy-llm-dashboard', '/music/', '/games/', '/_astro/app.js', '/search-index.json', '/v/clinic/']) {
      expect(isThemedRoute(path)).toBe(false);
    }
  });

  it('detects hard reloads via Cache-Control or Pragma no-cache, but not normal max-age=0 reloads', () => {
    expect(isHardReload(new Request('https://ramiefathy.com/', { headers: { 'Cache-Control': 'no-cache' } }))).toBe(true);
    expect(isHardReload(new Request('https://ramiefathy.com/', { headers: { Pragma: 'no-cache' } }))).toBe(true);
    expect(isHardReload(new Request('https://ramiefathy.com/', { headers: { 'Cache-Control': 'max-age=0' } }))).toBe(false);
    expect(isHardReload(new Request('https://ramiefathy.com/'))).toBe(false);
  });

  it('parses valid rf_theme cookies and rejects unknown values', () => {
    expect(parseThemeCookie('other=1; rf_theme=clinic; foo=bar')).toBe('clinic');
    expect(parseThemeCookie('rf_theme=stain')).toBe('stain');
    expect(parseThemeCookie('rf_theme=invalid')).toBeNull();
    expect(parseThemeCookie('')).toBeNull();
  });

  it('assigns a random theme on first visit and sets a session cookie without Max-Age/Expires', async () => {
    const fetcher = mockFetcher((req) => new Response(`<html>${new URL(req.url).pathname}</html>`, {
      status: 200,
      headers: { 'Content-Type': 'text/html', ETag: '"abc"' },
    }));

    // random() = 0.4 -> index 1 -> 'clinic'
    const res = await handleRequest(
      new Request('https://ramiefathy.com/', { headers: { ...navigation, Accept: 'text/html' } }),
      {},
      { fetcher, random: () => 0.4 },
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('X-Site-Theme')).toBe('clinic');
    expect(res.headers.get('Cache-Control')).toBe('private, no-store');
    expect(res.headers.get('Vary')).toContain('Cookie');
    expect(res.headers.get('ETag')).toBeNull();
    const setCookie = res.headers.get('Set-Cookie');
    expect(setCookie).toContain(`${COOKIE_NAME}=clinic`);
    expect(setCookie).toContain('Path=/');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Secure');
    expect(setCookie).not.toMatch(/Max-Age|Expires/i);
    expect(fetcher.seen[0].url).toBe('https://ramiefathy.com/v/clinic/');
  });

  it('keeps the active theme across site navigation and normal reloads (max-age=0)', async () => {
    const fetcher = mockFetcher((req) => html(new URL(req.url).pathname));

    const navRes = await handleRequest(
      new Request('https://ramiefathy.com/research', {
        headers: { ...navigation, Accept: 'text/html', Cookie: 'rf_theme=console' },
      }),
      {},
      { fetcher, random: () => 0.9 },
    );
    expect(navRes.headers.get('X-Site-Theme')).toBe('console');
    expect(navRes.headers.get('Set-Cookie')).toBeNull();
    expect(fetcher.seen[0].url).toBe('https://ramiefathy.com/v/console/research/');

    const softReloadRes = await handleRequest(
      new Request('https://ramiefathy.com/research', {
        headers: {
          Accept: 'text/html',
          Cookie: 'rf_theme=console',
          'Cache-Control': 'max-age=0',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Dest': 'document',
        },
      }),
      {},
      { fetcher, random: () => 0.9 },
    );
    expect(softReloadRes.headers.get('X-Site-Theme')).toBe('console');
    expect(softReloadRes.headers.get('Set-Cookie')).toBeNull();
    expect(fetcher.seen[1].url).toBe('https://ramiefathy.com/v/console/research/');
  });

  it('re-rolls to a DIFFERENT theme on hard reload (Cache-Control: no-cache or Pragma: no-cache)', async () => {
    for (const existing of THEMES) {
      for (const r of [0.0, 0.49, 0.5, 0.99]) {
        const picked = pickTheme(existing, () => r);
        expect(picked).not.toBe(existing);
        expect(THEMES).toContain(picked);
      }
    }

    const fetcher = mockFetcher((req) => html(new URL(req.url).pathname));
    const res = await handleRequest(
      new Request('https://ramiefathy.com/about', {
        headers: {
          Accept: 'text/html',
          Cookie: 'rf_theme=clinic',
          'Cache-Control': 'no-cache',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Dest': 'document',
        },
      }),
      {},
      { fetcher, random: () => 0.9 },
    );

    const nextTheme = res.headers.get('X-Site-Theme');
    expect(nextTheme).not.toBe('clinic');
    expect(THEMES).toContain(nextTheme);
    expect(res.headers.get('Set-Cookie')).toContain(`rf_theme=${nextTheme}`);
    expect(fetcher.seen[0].url).toBe(`https://ramiefathy.com/v/${nextTheme}/about/`);
    // Upstream subrequest must not forward Cache-Control: no-cache or If-None-Match
    expect(fetcher.seen[0].headers['cache-control']).toBeUndefined();
  });

  it('handles explicit ?theme= switching with a clean 302 redirect and preserves other query params', async () => {
    const fetcher = mockFetcher(() => new Response('unexpected', { status: 500 }));
    const res = await handleRequest(
      new Request('https://ramiefathy.com/apps?filter=clinical&theme=stain', {
        headers: { ...navigation, Accept: 'text/html', Cookie: 'rf_theme=console' },
      }),
      {},
      { fetcher },
    );

    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/apps?filter=clinical');
    expect(res.headers.get('Set-Cookie')).toContain('rf_theme=stain');
    expect(res.headers.get('X-Site-Theme')).toBe('stain');
    expect(fetcher.seen.length).toBe(0);
  });

  it('serves deterministic DEFAULT_THEME to bots without setting a cookie', async () => {
    const fetcher = mockFetcher((req) => html(new URL(req.url).pathname));
    const res = await handleRequest(
      new Request('https://ramiefathy.com/', {
        headers: { ...navigation, Accept: 'text/html', 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
      }),
      { DEFAULT_THEME: 'clinic' },
      { fetcher, random: () => 0.0 },
    );

    expect(res.headers.get('X-Site-Theme')).toBe('clinic');
    expect(res.headers.get('Set-Cookie')).toBeNull();
    expect(res.headers.get('Vary')).toContain('User-Agent');
    expect(fetcher.seen[0].url).toBe('https://ramiefathy.com/v/clinic/');
  });

  it('passes through out-of-scope sub-apps and serves themed 404 HTML for missing pages', async () => {
    const fetcher = mockFetcher((req) => {
      const path = new URL(req.url).pathname;
      if (path === '/research/dermoscopy-llm-dashboard') return new Response('dashboard', { status: 200 });
      if (path === '/v/clinic/404/') return new Response('<h1>clinic 404</h1>', { status: 200, headers: { 'Content-Type': 'text/html' } });
      return new Response('Not found', { status: 404 });
    });

    const dash = await handleRequest(
      new Request('https://ramiefathy.com/research/dermoscopy-llm-dashboard', { headers: { Cookie: 'rf_theme=clinic' } }),
      {},
      { fetcher },
    );
    expect(dash.status).toBe(200);
    expect(await dash.text()).toBe('dashboard');

    const missing = await handleRequest(
      new Request('https://ramiefathy.com/nonexistent-page', {
        headers: { ...navigation, Accept: 'text/html', Cookie: 'rf_theme=clinic' },
      }),
      {},
      { fetcher },
    );
    expect(missing.status).toBe(404);
    expect(missing.headers.get('X-Site-Theme')).toBe('clinic');
    expect(await missing.text()).toContain('clinic 404');
  });
});

const home = 'https://ramiefathy.com';
const mirror = 'https://ramiefathy.github.io';
const route = (path, fetcher, { headers = navigation, method = 'GET', env = {} } = {}) =>
  handleRequest(new Request(home + path, { method, headers }), env, { fetcher, random: () => 0 });

describe('origin and navigation boundaries', () => {
  it.each([
    ['HEAD', navigation], ['GET', {}], ['GET', { Accept: 'text/html' }],
    ['GET', { ...navigation, 'Sec-Fetch-Dest': 'empty' }],
    ['GET', { ...navigation, 'Sec-Fetch-Dest': 'iframe' }],
    ['GET', { ...navigation, 'Sec-Fetch-Mode': 'cors' }],
    ['GET', { ...navigation, 'Sec-Purpose': 'prefetch' }],
    ['GET', { ...navigation, 'User-Agent': 'Googlebot' }],
  ])('does not mutate preferences for %s %o', async (method, fields) => {
    for (const path of ['/', '/about?theme=clinic', '/apps?theme=random']) {
      for (const cookie of ['', 'rf_theme=clinic']) {
        const r = await route(path, () => html(), { method, headers: { ...fields, Cookie: cookie, Pragma: 'no-cache' } });
        expect(r.status).toBe(200);
        expect(r.headers.has('Set-Cookie')).toBe(false);
        expect(r.headers.get('X-Site-Theme')).toBe(cookie && !fields['User-Agent'] ? 'clinic' : 'stain');
      }
    }
  });
  it('ignores invalid encodings and replaces a bad preference only on a document GET', async () => {
    for (const bad of ['%', '%FF', '%63linic', 'CLINIC', 'clinic+']) {
      expect(parseThemeCookie(`rf_theme=${bad}`)).toBeNull();
    }
    const headers = { ...navigation, Cookie: 'rf_theme=%' };
    expect((await route('/contact', () => html(), { headers })).headers.get('Set-Cookie')).toContain('rf_theme=console');
    expect(await (await route('/favicon.ico', () => new Response('icon'), { headers })).text()).toBe('icon');
  });
  it('merges Vary and strips validators on successful and missing documents, including bots', async () => {
    const fetcher = (r) => new URL(r.url).pathname === '/missing' ? new Response(null, { status: 404 }) :
      html('ok', { Vary: 'Accept-Encoding, cookie', ETag: 'abc', 'Last-Modified': 'today' });
    for (const path of ['/missing', '/contact']) {
      const r = await route(path, fetcher, { headers: { ...navigation, Cookie: 'rf_theme=clinic', 'User-Agent': 'Googlebot' } });
      expect(r.status).toBe(path === '/missing' ? 404 : 200);
      expect(r.headers.get('Vary').toLowerCase()).toBe('accept-encoding, cookie, user-agent');
      expect(r.headers.get('X-Site-Theme')).toBe('stain');
      for (const key of ['ETag','Last-Modified','Set-Cookie']) expect(r.headers.has(key)).toBe(false);
    }
    const switched = await route('/missing?tag=a&theme=clinic&tag=b', fetcher);
    expect(switched.headers.get('Location')).toBe('/missing?tag=a&tag=b');
    expect(switched.headers.get('Set-Cookie')).toContain('rf_theme=clinic');
  });
  it('pins paths, strips private headers and does not relay mirror cookies', async () => {
    const headers = { ...navigation, Cookie: 'rf_theme=clinic', Host: 'ramiefathy.com', Authorization: 'synthetic', 'X-Api-Key': 'synthetic' };
    for (const path of ['/about?q=abc', '/v/stain/', '/apps/mindmaps/acne/', '//example.invalid/a']) {
      const fetcher = mockFetcher((r) => {
        expect(r.redirect).toBe('manual');
        expect(new URL(r.url).origin).toBe(mirror);
        for (const key of ['cookie', 'authorization', 'host', 'x-api-key']) expect(r.headers.has(key)).toBe(false);
        return html('ok', { 'Set-Cookie': 'unrelated=value' });
      });
      const res = await route(path, fetcher, { env: { ORIGIN_BASE: mirror }, headers });
      expect(fetcher.seen).toHaveLength(1); expect(res.status).toBe(200);
      expect(res.headers.has('Set-Cookie')).toBe(false);
    }
  });
  it('rejects unapproved configuration before fetching', async () => {
    const fetcher = mockFetcher(() => html());
    for (const base of ['https://untrusted.invalid', 'http://ramiefathy.github.io', mirror + '/other']) {
      expect((await route('/', fetcher, { env: { ORIGIN_BASE: base } })).status).toBe(502);
    }
    expect(fetcher.seen).toHaveLength(0);
  });
  it('checks each hop, blocks host loops and limits internal redirects', async () => {
    for (const location of [home + '/about', 'https://other.invalid/', '/about', '/v/clinic/', '/v/console/']) {
      const fetcher = mockFetcher(() => new Response(null, { status: 302, headers: { Location: location } }));
      expect((await route('/', fetcher, { env: { ORIGIN_BASE: mirror } })).status).toBe(502);
      expect(fetcher.seen).toHaveLength(1);
    }
    const loop = mockFetcher((r) => Response.redirect(r.url + 'a', 302));
    expect((await route('/', loop)).status).toBe(502); expect(loop.seen).toHaveLength(5);
    const allowed = mockFetcher((r) => r.url.endsWith('index.html') ? html() : Response.redirect(r.url + 'index.html', 301));
    expect((await route('/', allowed)).status).toBe(200); expect(allowed.seen).toHaveLength(2);
  });
  it('keeps public directory redirects, POST bodies and unthemed app queries intact', async () => {
    const r = await route('/music', () => Response.redirect(mirror + '/music/', 301), { env: { ORIGIN_BASE: mirror } });
    expect(r.headers.get('Location')).toBe(home + '/music/');
    const post = new Request(home + '/api', { method: 'POST', body: 'synthetic' });
    const reply = await handleRequest(post, { ORIGIN_BASE: mirror }, { fetcher: async (req) => {
      expect(req.url).toBe(post.url); expect(req.redirect).toBe('manual'); return new Response(await req.text());
    } });
    expect(await reply.text()).toBe('synthetic');
    const app = await route('/music/?theme=stain', (req) => new Response(req.url));
    expect(await app.text()).toBe(home + '/music/?theme=stain');
  });
  it('never commits an edition on an origin failure or non-HTML response', async () => {
    for (const res of [new Response(null, { status: 503 }), new Response('not a document')]) {
      const r = await route('/', () => res); expect(r.status).toBe(502); expect(r.headers.has('Set-Cookie')).toBe(false);
    }
  });
});

describe('public URL hygiene', () => {
  it('uses one HTTPS cookie host and rejects unrelated hosts without origin traffic', async () => {
    const fetcher = mockFetcher(() => html());
    for (const origin of ['http://ramiefathy.com', 'https://www.ramiefathy.com']) {
      const r = await handleRequest(new Request(origin + '/about?x=3'), {}, { fetcher });
      expect(r.status).toBe(308); expect(r.headers.get('Location')).toBe(home + '/about?x=3');
    }
    expect((await handleRequest(new Request('https://other.invalid/'), {}, { fetcher })).status).toBe(400);
    expect(fetcher.seen).toHaveLength(0);
  });
  it('cleans unknown edition parameters only after finding a missing document', async () => {
    const r = await route('/missing?theme=invalid&ref=4', () => new Response(null, { status: 404 }));
    expect(r.status).toBe(302); expect(r.headers.get('Location')).toBe(home + '/missing?ref=4');
    expect(r.headers.has('Set-Cookie')).toBe(false);
  });
  it('keeps direct previews independent, including a hard reload', async () => {
    const r = await route('/v/clinic/about/?theme=console', (req) => html(req.url), {
      headers: { ...navigation, Cookie: 'rf_theme=stain', Pragma: 'no-cache' },
    });
    expect(await r.text()).toBe(home + '/v/clinic/about/?theme=console');
    expect(r.headers.has('Set-Cookie')).toBe(false);
  });
});
