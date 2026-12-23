import React, { useRef, useState } from 'react';
import { publicApps, featuredAppsFor, categories, searchIndex } from '../../../utils/appCatalog.js';
import {
  Icon,
  AppLink,
  Kicker,
  Tags,
  SearchBox,
  Empty,
  matches,
  nbHyphen,
  art,
} from './Shared.jsx';

const illustrations = {
  'dermatology-scribe': 'writing',
  diloti: 'cards',
  skinoculars: 'hair',
  'dermpath-kodachromes': 'scope',
  'dermatopathology-navigator': 'book',
  mindmaps: 'nerve',
  'rheum-derm-immune-atlas': 'immune',
  'rheum-derm-clinical-trials': 'scale',
  'rheum-derm-medication-dashboard': 'bottle',
  'margin-war': 'skin',
  'dermoscopy-llm-dashboard': 'lens',
  'biologic-monitoring': 'immune',
  skinscores: 'scale',
  'pdf-tools': 'book',
  'scheduler-pro': 'writing',
};

const labels = ['all', 'featured', ...categories];

function Project({ app }) {
  const external = !app.href.startsWith('/');
  return (
    <article className="project">
      <div className="project-art">
        <img loading="lazy" src={art[illustrations[app.slug] || 'book']} alt="" />
      </div>
      <div className="project-body">
        <div className="project-meta">
          <span className="label">{app.category}</span>
          {app.featured && <span className="mark">Featured</span>}
          <span className="badge">
            {external ? 'External' : 'Internal'}
            <Icon name={external ? 'external' : 'arrow'} size={14} />
          </span>
        </div>
        <h2>
          <AppLink href={app.href}>{nbHyphen(app.name)}</AppLink>
        </h2>
        <p>{app.description}</p>
        <Tags items={app.stack} />
      </div>
      <div className="project-aside">
        <div>
          <span>Access</span>
          {app.access}
        </div>
        {app.reviewNote && (
          <div>
            <span>Review</span>
            {app.reviewNote}
          </div>
        )}
        <AppLink href={app.href} className="text-link" aria-label={`Open app: ${app.name}`}>
          Open app
          <Icon name={external ? 'external' : 'arrow'} size={16} />
        </AppLink>
      </div>
    </article>
  );
}

export default function Apps({ apps }) {
  const [category, choose] = useState('all');
  const [query, search] = useState('');
  const searchRef = useRef(null);
  const safeApps = publicApps(apps);
  const filtered = safeApps.filter((a) => matches(query, searchIndex(a)));
  const group = (c) =>
    c === 'all'
      ? filtered
      : c === 'featured'
        ? featuredAppsFor(filtered)
        : filtered.filter((a) => a.category === c);
  const visible = group(category);

  function reset() {
    choose('all');
    search('');
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  return (
    <div className="wrap library">
      <div className="page-head">
        <div>
          <Kicker>Software catalog</Kicker>
          <h1>
            Apps <em>&amp;</em> projects
          </h1>
        </div>
        <SearchBox
          inputRef={searchRef}
          value={query}
          onChange={search}
          placeholder="Search apps or technologies"
        />
      </div>
      <div className="filters" role="group" aria-label="Filter by category">
        {labels.map((c) => (
          <button type="button" key={c} aria-pressed={c === category} onClick={() => choose(c)}>
            {c[0].toUpperCase() + c.slice(1)} <span>{group(c).length}</span>
          </button>
        ))}
      </div>
      <div className="results">
        <p role="status">
          {visible.length} of {safeApps.length} apps
        </p>
        {(category !== 'all' || query) && (
          <button type="button" onClick={reset}>
            Clear filters <Icon name="close" size={15} />
          </button>
        )}
      </div>
      {visible.map((app) => (
        <Project key={app.slug} app={app} />
      ))}
      {!visible.length && <Empty what="apps" reset={reset} />}
    </div>
  );
}
