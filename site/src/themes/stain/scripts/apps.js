import { normalizeSearch } from '../../../utils/appCatalog.js';

/**
 * Catalog filter and search over server-rendered rows. State lives in the
 * query string (?filter=learning&q=slides) so a filtered view can be shared.
 */
export function initCatalog(root, { read = () => location.search, write = (q) => history.replaceState(history.state, '', `${location.pathname}${q}${location.hash}`) } = {}) {
  const box = root.querySelector('[data-catalog]');
  if (!box) return;
  const input = box.querySelector('[data-search-input]');
  const picks = [...box.querySelectorAll('[data-filter]')];
  const rows = [...box.querySelectorAll('[data-app]')];
  const tally = box.querySelector('[data-tally]');
  const empty = box.querySelector('[data-empty]');
  const clears = box.querySelectorAll('[data-clear]');
  let filter = 'all';
  const restore = () => {
    const params = new URLSearchParams(read());
    filter = picks.some((p) => p.dataset.filter === params.get('filter')) ? params.get('filter') : 'all';
    input.value = params.get('q') || '';
    apply(false);
  };

  const apply = (persist = true) => {
    const words = normalizeSearch(input.value).split(' ').filter(Boolean);
    const found = rows.filter((row) => words.every((w) => row.dataset.search.includes(w)));
    const inFilter = (row, f) => f === 'all' || (f === 'featured' ? row.dataset.featured === 'true' : row.dataset.category === f);
    let shown = 0;
    rows.forEach((row) => {
      row.hidden = !(found.includes(row) && inFilter(row, filter));
      if (!row.hidden) shown += 1;
    });
    picks.forEach((pick) => {
      pick.setAttribute('aria-pressed', String(pick.dataset.filter === filter));
      /* Counts follow the search, so each filter says what it would show now. */
      pick.querySelector('span').textContent = found.filter((row) => inFilter(row, pick.dataset.filter)).length;
    });
    tally.textContent = `${shown} ${shown === 1 ? 'application' : 'applications'}`;
    empty.hidden = shown > 0;
    const active = filter !== 'all' || input.value;
    clears.forEach((c) => { if (!c.closest('[data-empty]')) c.hidden = !active; });
    if (!persist) return;
    const q = new URLSearchParams(read());
    q.delete('filter');
    q.delete('q');
    if (filter !== 'all') q.set('filter', filter);
    if (input.value.trim()) q.set('q', input.value.trim());
    write(q.size ? `?${q}` : '');
  };

  /* Rows glide to their new places when a filter changes (not while typing). */
  const glide = () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return; }
    rows.forEach((row) => { row.style.viewTransitionName = `app-${row.dataset.app}`; });
    document.startViewTransition(apply).finished.finally(() => rows.forEach((row) => { row.style.viewTransitionName = ''; }));
  };

  picks.forEach((pick) => pick.addEventListener('click', () => {
    filter = pick.dataset.filter;
    /* If the list was scrolled, bring its top back into view first. */
    const top = box.getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 60, behavior: 'instant' });
    glide();
  }));
  input.addEventListener('input', () => apply());
  clears.forEach((c) => c.addEventListener('click', () => {
    filter = 'all';
    input.value = '';
    apply();
    input.focus();
  }));
  // Reverse Tab may focus a link that is technically in the viewport, yet
  // completely hidden under the stacked sticky regions. Measure after UA scroll.
  const reveal = (event) => {
    const link = event.target.closest('.app h2 a');
    if (!link) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== link) return;
      const bottom = (element) => element?.getBoundingClientRect().bottom || 0;
      const clearance = Math.max(bottom(root.querySelector('.masthead')), bottom(box.querySelector('.toolbar'))) + 8;
      const delta = link.getBoundingClientRect().top - clearance;
      if (delta < 0) window.scrollBy({ top: delta, behavior: 'instant' });
    });
  };
  box.addEventListener('focusin', reveal);
  window.addEventListener('popstate', restore);
  restore();
  return () => {
    window.removeEventListener('popstate', restore);
    box.removeEventListener('focusin', reveal);
  };
}
