kind => {
  const cv = kind === 'cv';
  const items = Array.from(document.querySelectorAll(cv ? '.cv__what' : '.glass-slide__label'));
  return items.length > 0 && items.every(el => {
    const { width, height } = el.getBoundingClientRect();
    if (![width, height].every(n => Number.isFinite(n) && n > 0)) return false;
    const bleed = el.scrollWidth - el.clientWidth;
    return cv ? width >= 450 : el.clientWidth > 0 && Number.isFinite(bleed) && bleed <= 2;
  });
}
