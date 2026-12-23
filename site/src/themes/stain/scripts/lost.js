import { currentPath } from '../lib/routes.js';

/** Write the address that failed on the empty slide's label. */
export function initLost(root) {
  const el = root.querySelector('[data-lost-path]');
  if (!el) return;
  const path = currentPath();
  if (path !== '/404' && path !== '/404.html') el.textContent = path.length > 34 ? `${path.slice(0, 33)}…` : path;
}
