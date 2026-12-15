import { expect, test } from 'vitest';
import apps from '../data/apps.json';
import { publicApps, featuredAppsFor, searchIndex } from './appCatalog';

test('public apps have explicit categories, access and featured order', () => {
  const known = apps.filter(a => a.status === 'active' && a.listed !== false);
  const fake = [{...known[1], listed:false}, {...known[1], category:undefined}, ...apps];
  expect(publicApps(fake)).toEqual(known);
  expect(known.every(a => a.access)).toBe(true);
  const featured = known.filter(a => a.featured);
  expect(featuredAppsFor(fake.reverse())).toEqual(featured);
  expect(new Set(featured.map(a => a.featuredOrder)).size).toBe(featured.length);
  expect(known.find(a => a.slug === 'diloti').category).toBe('games');
  expect(known.find(a => a.slug === 'skinscores').href).toBe('https://skinscores.ramiefathy.com/');
  for (const word of ['pasi','scorten','ctcl','merge pdfs']) expect(known.some(a => searchIndex(a).includes(word))).toBe(true);
});
