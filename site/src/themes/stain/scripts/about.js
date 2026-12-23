/** Pointing at a domain's list picks out its circle. */
export function initDomains(root) {
  const box = root.querySelector('[data-domains]');
  if (!box) return;
  box.querySelectorAll('[data-domain]').forEach((el) => {
    el.addEventListener('pointerenter', () => { box.dataset.hot = el.dataset.domain; });
    el.addEventListener('pointerleave', () => { delete box.dataset.hot; });
  });
}
