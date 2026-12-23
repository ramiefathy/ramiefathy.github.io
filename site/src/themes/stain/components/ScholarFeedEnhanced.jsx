import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { publications } from '../../../data/publications.js';
import { flags, isEnabled } from '../lib/featureFlags.js';
import { normalizeSearch } from '../../../utils/appCatalog.js';
import { parseAuthors } from '../lib/citations.js';
import AuthorStrip, { Byline } from './AuthorStrip.jsx';
import CitationDialog from './CitationDialog.jsx';
import { compareText } from '../lib/coauthors.js';
import CoauthorDial from './CoauthorDial.jsx';
import Icon from './Icon.jsx';

const ALL = [...publications].sort((a, b) => b.year - a.year || compareText(a.title, b.title));
const YEARS = [...new Set(ALL.map((p) => p.year))];
const TOPICS = Object.entries(ALL.flatMap((p) => p.tags).reduce((m, t) => ({ ...m, [t]: (m[t] || 0) + 1 }), {})).sort((a, b) => compareText(a[0], b[0]));
const TEXT = new Map(ALL.map((p) => [p.title, normalizeSearch([p.title, p.authors, p.venue, ...p.tags].join(' '))]));
const slug = (title) => `paper-${normalizeSearch(title).split(' ').slice(0, 6).join('-')}`;

const ScholarFeedEnhanced = () => {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState(null);
  const [topic, setTopic] = useState('');
  const [author, setAuthor] = useState(null);
  const [mode, setMode] = useState('authors');
  const [hot, setHot] = useState(null);
  const [cite, setCite] = useState(null);
  const [canCite, setCanCite] = useState(flags.citationExport);
  const [canMap, setCanMap] = useState(flags.coauthorNetwork);
  const search = useRef(null);

  useEffect(() => {
    setCanCite(isEnabled('citationExport'));
    setCanMap(isEnabled('coauthorNetwork'));
  }, []);

  const shown = useMemo(() => {
    const words = normalizeSearch(query).split(' ').filter(Boolean);
    return ALL.filter((p) =>
      words.every((w) => TEXT.get(p.title).includes(w)) &&
      (!year || p.year === year) &&
      (!topic || p.tags.includes(topic)) &&
      (!author || parseAuthors(p.authors).names.includes(author)));
  }, [query, year, topic, author]);

  const visible = useMemo(() => new Set(shown.map((p) => p.title)), [shown]);
  const filtered = Boolean(query || year || topic || author);
  const clear = () => { setQuery(''); setYear(null); setTopic(''); setAuthor(null); search.current?.focus(); };

  /* A paper chosen on the map may be filtered out of the list; bring it back. */
  const goToPaper = useCallback((title) => {
    if (!visible.has(title)) { setQuery(''); setYear(null); setTopic(''); setAuthor(null); }
    setHot(title);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById(slug(title));
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      el?.querySelector('h4 a')?.focus({ preventScroll: true });
    }));
  }, [visible]);

  return (
    <div className="explorer">
      <div className="explorer__tools">
        <label className="search">
          <span className="sr-only">Search publications</span>
          <Icon name="search" />
          <input ref={search} className="input" type="search" placeholder="Title, author or journal" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="picks" role="group" aria-label="Year">
          <button type="button" className="pick" aria-pressed={!year} onClick={() => setYear(null)}>All years</button>
          {YEARS.map((y) => <button key={y} type="button" className="pick" aria-pressed={year === y} onClick={() => setYear(year === y ? null : y)}>{y}</button>)}
        </div>
        <label>
          <span className="sr-only">Topic</span>
          <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">All topics</option>
            {TOPICS.map(([t, n]) => <option key={t} value={t}>{t} ({n})</option>)}
          </select>
        </label>
      </div>

      <div className="tally explorer__tally">
        <span>
          <span role="status">{shown.length} of {ALL.length} publications{author ? ` with ${author}` : ''}{topic ? ` on ${topic}` : ''}{year ? ` from ${year}` : ''}</span>
          {filtered && <>{' '}<button type="button" className="textbtn" onClick={clear} style={{ marginLeft: '0.75rem' }}>Clear filters</button></>}
        </span>
        {canCite && shown.length > 0 && <button type="button" className="btn btn--small" onClick={() => setCite(shown)}><Icon name="download" />{shown.length === 1 ? 'Export this citation' : `Export all ${shown.length} citations`}</button>}
      </div>

      <div className="explorer__list">
        {YEARS.filter((y) => shown.some((p) => p.year === y)).map((y) => (
          <section className="yearset" key={y} aria-labelledby={`year-${y}`}>
            <h3 id={`year-${y}`}>{y}</h3>
            <ol>
              {shown.filter((p) => p.year === y).map((p) => (
                <li
                  key={p.title} id={slug(p.title)} className={`paper${hot === p.title ? ' is-hot' : ''}`}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHot(p.title); }}
                  onPointerLeave={() => setHot(null)}
                  onBlur={() => setHot(null)}
                >
                  <h4><a href={p.url} target="_blank" rel="noreferrer">{p.title}</a></h4>
                  <Byline authors={p.authors} mark={author} />
                  <p className="paper__venue">{p.venue}</p>
                  <div className="paper__foot">
                    <div className="tags" role="group" aria-label="Topics">
                      {p.tags.map((t) => <button key={t} type="button" className="tagbtn" aria-pressed={topic === t} onClick={() => setTopic(topic === t ? '' : t)}>{t}</button>)}
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem' }}>
                      <AuthorStrip authors={p.authors} />
                      {canCite && <button type="button" className="btn btn--small" onClick={() => setCite([p])} aria-label={`Cite: ${p.title}`}>Cite</button>}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
        {!shown.length && (
          <div className="blank">
            <h2>No papers match.</h2>
            <p>Try a surname or a journal, or widen the year and topic.</p>
            <button type="button" className="btn" onClick={clear}>Clear filters</button>
          </div>
        )}
      </div>

      {canMap && (
        <CoauthorDial
          publications={ALL} visible={visible} mode={mode} hotPaper={hot}
          onMode={(m) => { setMode(m); }}
          picked={mode === 'topics' ? topic || null : author}
          onPick={(id) => (mode === 'topics' ? setTopic(id || '') : setAuthor(id))}
          onPaper={goToPaper}
        />
      )}
      <CitationDialog entries={cite} onClose={() => setCite(null)} />
    </div>
  );
};

export default ScholarFeedEnhanced;
