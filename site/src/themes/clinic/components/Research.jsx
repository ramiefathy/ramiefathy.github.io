import React, { useRef, useState } from 'react';
import profile from '../../../data/profile.json';
import { publications as rawPublications } from '../../../data/publications.js';
import { citationKey, collaborators, formats, serialize } from './citations.js';
import {
  art,
  Kicker,
  Modal,
  Round,
  Out,
  AppLink,
  Icon,
  Filter,
  SearchBox,
  CopyButton,
  Empty,
  matches,
  nbHyphen,
} from './Shared.jsx';

const publications = [...rawPublications].sort(
  (a, b) => b.year - a.year || a.title.localeCompare(b.title),
);
const years = [...new Set(publications.map((p) => String(p.year)))].sort().reverse();
const topics = [...new Set(publications.flatMap((p) => p.tags))].sort();

function Export({ papers, close }) {
  const [format, set] = useState('BibTeX');
  const [status, setStatus] = useState('');
  const text = serialize(papers, format);
  const baseName = papers.length === 1 ? citationKey(papers[0]) : 'ramie-fathy';

  function download() {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = `${baseName}.${formats[format]}`;
    a.href = url;
    document.querySelector('.export')?.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    setStatus(`Download requested: ${a.download}`);
  }

  return (
    <Modal label="Export citations" close={close} className="export">
      <div className="modal-head">
        <h2>Export {papers.length === 1 ? 'citation' : 'citations'}</h2>
        <Round name="close" label="Close export" onClick={close} />
      </div>
      <p>
        {papers.length === 1 ? papers[0].title : `${papers.length} publications in this selection`}
      </p>
      <div className="filters" role="group" aria-label="Citation format">
        {Object.keys(formats).map((f) => (
          <button
            type="button"
            key={f}
            aria-pressed={f === format}
            onClick={() => {
              set(f);
              setStatus('');
            }}
          >
            {f}
          </button>
        ))}
      </div>
      <textarea
        aria-label={format + ' citation text'}
        readOnly
        spellCheck={false}
        value={text}
        onFocus={(e) => e.target.select()}
      />
      <div className="actions">
        <button type="button" className="btn" onClick={download}>
          <Icon name="download" size={17} />
          Download .{formats[format]}
        </button>
        <CopyButton text={text} label="Copy" success="Copied" />
      </div>
      <small role="status">{status}</small>
    </Modal>
  );
}

function Column({ title, values, selection, choose }) {
  const [all, show] = useState(false);
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const max = sorted[0]?.[1] || 1;
  return (
    <div className="series">
      <h3>{title}</h3>
      {sorted
        .filter(([name], i) => all || i < 5 || name === selection)
        .map(([name, n]) => (
          <button
            type="button"
            className="bar"
            key={name}
            aria-pressed={selection === name}
            onClick={() => choose(selection === name ? '' : name)}
          >
            <span>{name}</span>
            <i aria-hidden="true">
              <b style={{ width: `${(n / max) * 100}%` }} />
            </i>
            <strong>{n}</strong>
          </button>
        ))}
      {!sorted.length && <p>No data in this selection.</p>}
      {sorted.length > 5 && (
        <button type="button" className="toggle-all" aria-expanded={all} onClick={() => show(!all)}>
          {all ? 'Show fewer' : `Show all ${sorted.length}`}
        </button>
      )}
    </div>
  );
}

function NetworkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="m6 15 5-9m2 0 5 9M7 18h10" />
      <circle cx="5" cy="18" r="3" />
      <circle cx="19" cy="18" r="3" />
      <circle cx="12" cy="5" r="3" />
    </svg>
  );
}

export default function Research({ dashboard }) {
  const [query, search] = useState('');
  const [year, setYear] = useState('');
  const [topic, setTopic] = useState('');
  const [author, setAuthor] = useState('');
  const [chart, show] = useState(true);
  const [exports, cite] = useState(null);
  const searchRef = useRef(null);

  const byTopic = (p) => !topic || p.tags.includes(topic);
  const byAuthor = (p) => !author || collaborators(p).includes(author);
  const base = publications.filter(
    (p) =>
      (!year || String(p.year) === year) &&
      matches(query, p.title, p.year, p.authors, p.tags, p.venue),
  );
  const visible = base.filter(byTopic).filter(byAuthor);

  function reset() {
    search('');
    setYear('');
    setTopic('');
    setAuthor('');
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  return (
    <div className="wrap library">
      <div className="page-head">
        <div>
          <Kicker>Scholarship</Kicker>
          <h1>Research</h1>
        </div>
        <Out className="text-link" href={profile.contact.scholar}>
          Google Scholar
          <Icon name="external" size={16} />
        </Out>
      </div>
      {dashboard && (
        <AppLink className="spotlight" href={dashboard.href}>
          <img src={art.lens} alt="" />
          <div>
            <span className="label">Interactive study</span>
            <h2>{nbHyphen(dashboard.name)}</h2>
            <p>{dashboard.description}</p>
          </div>
          <span className="btn">
            Open dashboard <Icon name="arrow" size={17} />
          </span>
        </AppLink>
      )}
      <div className="section-heading pub-head">
        <h2>Publications</h2>
        <div className="actions">
          <button
            type="button"
            className="small-btn"
            aria-expanded={chart}
            aria-controls="network"
            onClick={() => show(!chart)}
          >
            <NetworkIcon />
            Co-authors &amp; topics <Icon name="down" size={16} />
          </button>
          <button
            type="button"
            disabled={!visible.length}
            className="small-btn"
            onClick={() => cite(visible)}
          >
            <Icon name="download" size={17} />
            Export citations
          </button>
        </div>
      </div>
      <div className="tools">
        <SearchBox
          inputRef={searchRef}
          value={query}
          onChange={search}
          placeholder="Search titles, authors, or journals"
        />
        <Filter
          label="Year"
          value={year}
          onChange={setYear}
          options={[['', 'All years'], ...years.map((y) => [y, y])]}
        />
        <Filter
          label="Topic"
          value={topic}
          onChange={setTopic}
          options={[['', 'All topics'], ...topics.map((t) => [t, t])]}
        />
      </div>
      <div id="network" hidden={!chart} className="network">
        <p>
          Select a bar to filter the papers and update the opposite chart. Counts reflect the named
          co-authors and topics in this bibliography.
        </p>
        <div>
          <Column
            title="Co-authors"
            values={base.filter(byTopic).flatMap(collaborators)}
            selection={author}
            choose={setAuthor}
          />
          <Column
            title="Topics"
            values={base.filter(byAuthor).flatMap((p) => p.tags)}
            selection={topic}
            choose={setTopic}
          />
        </div>
      </div>
      <div className="results">
        <p role="status">
          {visible.length} of {publications.length} publications
        </p>
        {author && (
          <button type="button" onClick={() => setAuthor('')}>
            {author} <Icon name="close" size={15} />
          </button>
        )}
        {(query || year || topic || author) && (
          <button type="button" onClick={reset}>
            Clear filters <Icon name="close" size={15} />
          </button>
        )}
      </div>
      {visible.map((p) => (
        <article className="paper" key={p.url}>
          <span className="label">{p.year}</span>
          <div>
            <h3>
              <Out href={p.url}>{nbHyphen(p.title)}</Out>
            </h3>
            <p>
              {p.authors
                .split(/(Fathy RA?\b)/g)
                .map((a, i) => (i % 2 ? <strong key={i}>{a}</strong> : a))}
            </p>
            <p className="venue">{p.venue}</p>
            <div className="filters topics">
              {p.tags.map((t) => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={topic === t}
                  onClick={() => setTopic(topic === t ? '' : t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="paper-actions">
            <Out href={p.url} className="text-link">
              Read paper <Icon name="external" size={15} />
            </Out>
            <button
              type="button"
              onClick={() => cite([p])}
              aria-label={'Cite ' + p.title}
              className="small-btn"
            >
              <Icon name="cite" size={15} />
              Cite
            </button>
          </div>
        </article>
      ))}
      {!visible.length && <Empty what="publications" reset={reset} />}
      {exports && <Export papers={exports} close={() => cite(null)} />}
    </div>
  );
}
