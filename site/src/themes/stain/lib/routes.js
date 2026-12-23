import { portfolioLink } from '../../shared/routes.js';
/**
 * Route helpers for Histologic Stain.
 * Strips any /v/<theme> preview prefix when checking active page state.
 */
export const PAGES = [
  { label: 'Home', href: '/', keywords: 'home start index' },
  { label: 'About', href: '/about', keywords: 'about bio biography cv training fellowship residency leadership' },
  { label: 'Apps', href: '/apps', keywords: 'apps projects software tools catalog' },
  { label: 'Research', href: '/research', keywords: 'research publications papers scholarship citations co-authors' },
  { label: 'Writing', href: '/blog', keywords: 'blog writing essays media medscape abc news' },
  { label: 'Contact', href: '/contact', keywords: 'contact email reach collaborate speaking' }
];

const THEME_PREFIX_RE = /^\/v\/(console|clinic|stain)(?=\/|$)/;

export const link = (href) => href;
export const currentPath = () => {
  const raw = window.location.pathname || '/';
  return raw.replace(THEME_PREFIX_RE, '') || '/';
};
export const go = (href) => window.location.assign(portfolioLink(href));
export const onNavigate = (fn) => {
  window.addEventListener('popstate', fn);
  return () => window.removeEventListener('popstate', fn);
};

export function isActive(pathname, href) {
  if (!pathname) return false;
  const clean = pathname.replace(THEME_PREFIX_RE, '') || '/';
  if (href === '/') return clean === '/';
  return clean === href || clean.startsWith(`${href}/`);
}

export const isExternal = (href) => /^https?:/.test(href);
export const hostOf = (href) => (isExternal(href) ? new URL(href).host : null);
