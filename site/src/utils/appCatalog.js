export const categories = ['clinical', 'learning', 'reference', 'productivity', 'games'];

export function publicApps(entries) {
  return entries.filter(app => app.status === 'active' && app.listed !== false && categories.includes(app.category));
}

export function featuredAppsFor(entries) {
  return publicApps(entries).filter(app => app.featured === true && Number.isInteger(app.featuredOrder))
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
}

export function normalizeSearch(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function searchIndex(app) {
  return normalizeSearch([app.name, app.description, app.category, app.access, ...(app.stack || []),
    ...(app.tags || []), ...(app.keywords || [])].join(' '));
}
