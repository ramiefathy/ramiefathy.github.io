// Preview navigation is a presentation concern; never rewrite companion apps.
const PREVIEW = /^\/v\/(console|clinic|stain)(?=\/|$)/;
const ROUTES = new Set(['/', '/about', '/apps', '/research', '/blog', '/contact', '/legacy']);
export const previewPrefix = (path) => path.match(PREVIEW)?.[0] || '';

export function portfolioLink(href, path = window.location.pathname) {
  const prefix = previewPrefix(path);
  if (!prefix || !href?.startsWith('/') || href.startsWith('//')) return href;
  const bare = href.split(/[?#]/, 1)[0];
  return ROUTES.has(bare.replace(/\/$/, '') || '/') ? `${prefix}${href}` : href;
}

export function switchUrl(theme, location) {
  const { pathname, search, hash } = location;
  const prefix = previewPrefix(pathname);
  if (prefix) return `/v/${theme}${pathname.slice(prefix.length) || '/'}${search}${hash}`;
  const url = new URL(location.href);
  url.searchParams.set('theme', theme);
  return url.href;
}
