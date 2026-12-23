/**
 * Light and dark are two stains of the same slide.
 *   he: hematoxylin & eosin  (light, brightfield)
 *   if: immunofluorescence   (dark)
 *
 * MainLayout sets the attribute before first paint; this handles changes.
 */
const KEY = 'stain';
let inFlight = false;
let requestToken = 0;
let latestStain = null;

export const getStain = () => (document.documentElement.dataset.stain === 'if' ? 'if' : 'he');

function apply(stain) {
  document.documentElement.dataset.stain = stain;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', stain === 'if' ? '#080c1d' : '#f7f6fa');
  try { localStorage.setItem(KEY, stain); } catch { /* storage blocked: the choice lasts for this page */ }
  window.dispatchEvent(new CustomEvent('stainchange', { detail: stain }));
}

/** Switch stain. The new one opens as a circle from `origin` ({x, y, r}). */
export function setStain(stain, origin) {
  const current = inFlight && latestStain ? latestStain : getStain();
  if (stain === current) return;
  const token = ++requestToken;
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || still || inFlight) {
    if (inFlight) latestStain = stain;
    apply(stain);
    return;
  }
  inFlight = true;
  latestStain = stain;
  const { x = innerWidth / 2, y = 0, r = 0 } = origin || {};
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('is-restaining');
  let vt;
  try {
    vt = document.startViewTransition(() => {
      if (token !== requestToken) return;
      apply(stain);
    });
  } catch {
    if (token === requestToken) {
      inFlight = false;
      latestStain = null;
      root.classList.remove('is-restaining');
      apply(stain);
    }
    return;
  }
  vt.ready
    .then(() => {
      if (token !== requestToken) return;
      root.animate(
        { clipPath: [`circle(${r}px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 760, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => {});
  vt.finished.finally(() => {
    inFlight = false;
    root.classList.remove('is-restaining');
    if (latestStain && latestStain !== getStain()) {
      apply(latestStain);
    }
    latestStain = null;
  });
}

export const otherStain = () => ((inFlight && latestStain ? latestStain : getStain()) === 'if' ? 'he' : 'if');

/** Centre of an element, for use as an origin. */
export function centreOf(el, r = 0) {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2, r };
}
