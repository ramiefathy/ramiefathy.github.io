/** Outlet filter for the essay archive. Years with nothing to show are hidden. */
export function initEssays(root) {
  const box = root.querySelector('[data-essays]');
  if (!box) return;
  const picks = [...box.querySelectorAll('[data-outlet]')];
  const tally = box.querySelector('[data-tally]');
  picks.forEach((pick) => pick.addEventListener('click', () => {
    const want = pick.dataset.outlet;
    picks.forEach((p) => p.setAttribute('aria-pressed', String(p === pick)));
    let shown = 0;
    box.querySelectorAll('.essays__year').forEach((year) => {
      let here = 0;
      year.querySelectorAll('.essay').forEach((essay) => {
        essay.hidden = Boolean(want) && essay.dataset.from !== want;
        if (!essay.hidden) here += 1;
      });
      year.hidden = !here;
      shown += here;
    });
    tally.textContent = `${shown} ${shown === 1 ? 'piece' : 'pieces'} shown`;
  }));
}
