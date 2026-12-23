/**
 * The palette's index is a static JSON file built from the public catalog, so
 * unlisted entries in apps.json never reach the browser bundle.
 */
let cache;

export function loadIndex() {
  if (!cache) {
    cache = fetch('/search-index.json', { credentials: 'same-origin' })
      .then((r) => {
        if (!r.ok) throw new Error(`Search index HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        const items = Array.isArray(data) ? data : data?.items;
        if (!Array.isArray(items) || !items.every((item) => item && typeof item.label === 'string' &&
          typeof item.text === 'string' && typeof item.href === 'string')) throw new Error('Invalid catalog');
        return items;
      })
      .catch((error) => {
        cache = undefined;
        throw error;
      });
  }
  return cache;
}
