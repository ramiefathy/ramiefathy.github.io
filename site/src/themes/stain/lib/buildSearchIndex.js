import apps from '../../../data/apps.json' with { type: 'json' };
import posts from '../../../data/blog.json' with { type: 'json' };
import { publications } from '../../../data/publications.js';
import { publicApps, searchIndex, normalizeSearch } from '../../../utils/appCatalog.js';
import { venueName } from './citations.js';

/** Build-time only. Everything here has already passed publicApps(). */
export function buildSearchIndex() {
  const safeApps = publicApps(apps);
  // Keep provider-specific implementation details in the app catalog, not
  // in portfolio search metadata. Publication labels remain verbatim.
  const keywords = ({ stack, ...app }) => searchIndex({
    ...app, stack: stack?.map((item) => item === 'Gemini API' ? 'AI API' : item),
  });
  const sortedPubs = [...publications].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  const sortedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));

  const items = [
    ...safeApps.map((app) => ({ group: 'Apps', label: app.name, hint: app.access, href: app.href, text: keywords(app) })),
    { group: 'Apps', label: 'Music: all-time top 100', hint: 'Companion essay', href: '/music/', text: 'music essay spotify top 100 companion self portrait' },
    { group: 'Apps', label: 'Music: Revealed Preference', hint: 'Companion essay', href: '/music/listening-history/', text: 'music revealed preference streaming listening history companion essay' },
    { group: 'Apps', label: 'Games: a ludic self-portrait', hint: 'Companion essay', href: '/games/', text: 'games ludic self portrait companion essay' },
    ...sortedPubs.map((p) => ({ group: 'Publications', label: p.title, hint: `${venueName(p)}, ${p.year}`, href: p.url, text: normalizeSearch([p.authors, p.venue, ...p.tags].join(' ')) })),
    ...sortedPosts.map((p) => ({ group: 'Writing', label: p.title, hint: `${p.tags[1]}, ${p.date.slice(0, 4)}`, href: p.href, text: normalizeSearch([p.summary, ...p.tags].join(' ')) })),
    { group: 'Pages', label: 'Legacy archive', hint: '/legacy', href: '/legacy', text: 'legacy archive old reports prototypes' }
  ];

  return { items };
}
