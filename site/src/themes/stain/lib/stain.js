/**
 * Light and dark are two stains of the same slide.
 *   he: hematoxylin & eosin  (light, brightfield)
 *   if: immunofluorescence   (dark)
 *
 * MainLayout sets the attribute before first paint; this handles changes.
 */
const KEY = 'stain';
let inFlight = false;

export const getStain = () => (document.documentElement.dataset.stain === 'if' ? 'if' : 'he');

function apply(stain) {
  document.documentElement.dataset.stain = stain;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', stain === 'if' ? '#080c1d' : '#f7f6fa');
  try { localStorage.setItem(KEY, stain); } catch { /* storage blocked: the choice lasts for this page */ }
  window.dispatchEvent(new CustomEvent('stainchange', { detail: stain }));
}

/** Switch stain. The new one opens as a circle from `origin` ({x, y, r}). */
export function setStain(stain, origin) {
  if (stain === getStain()) return;
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || still || inFlight) {
    apply(stain);
    return;
  }
  inFlight = true;
  const { x = innerWidth / 2, y = 0, r = 0 } = origin || {};
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('is-restaining');
  let vt;
  try {
    vt = document.startViewTransition(() => apply(stain));
  } catch {
    inFlight = false;
    root.classList.remove('is-restaining');
    apply(stain);
    return;
  }
  vt.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(${r}px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 760, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => {});
  vt.finished.finally(() => {
    inFlight = false;
    root.classList.remove('is-restaining');
  });
}

export const otherStain = () => (getStain() === 'if' ? 'he' : 'if');

/** Centre of an element, for use as an origin. */
export function centreOf(el, r = 0) {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2, r };
}
