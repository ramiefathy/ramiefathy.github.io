/** Featured list: pointing at (or tabbing to) a name brings up its slide. */
export function initTray(root) {
  const tray = root.querySelector('[data-tray]');
  if (!tray) return;
  const items = [...tray.querySelectorAll('.tray__item')];
  const pick = (item) => items.forEach((i) => i.classList.toggle('is-active', i === item));
  items.forEach((item) => {
    const name = item.querySelector('.tray__name');
    name.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      /* Don't steal the active preview while keyboard focus sits inside its action panel. */
      const activeEl = document.activeElement;
      if (activeEl && tray.contains(activeEl) && activeEl.closest('.tray__view')) return;
      pick(item);
    });
    name.addEventListener('focus', () => pick(item));
  });
}
