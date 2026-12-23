import React, { useEffect, useState, useRef } from 'react';
import { pages, pageUrl, resource, matches, Icon, Modal, Round } from './Shared.jsx';

const aliases = [
  'profile',
  'biography cv training',
  'software projects catalog',
  'publications citations',
  'blog essays',
  'email collaboration',
  'archive',
];

let cachedData = null;
let inflight = null;

async function fetchSearchIndex() {
  if (cachedData) return cachedData;
  if (!inflight) {
    inflight = fetch('/search-index.json', { credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) throw new Error(`Search index HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data?.items)) throw new Error('Invalid catalog');
        cachedData = data;
        inflight = null;
        return data;
      })
      .catch((err) => {
        inflight = null;
        throw err;
      });
  }
  return inflight;
}

function buildItems(index) {
  const pageItems = pages.map(([url, title], i) => ({
    title, url: pageUrl(url), group: 'Page', external: false, keywords: aliases[i] || '',
  }));
  const groups = { Apps: 'App', Publications: 'Publication', Writing: 'Writing' };
  const catalog = (index?.items || []).filter((item) => groups[item.group]).map((item) => ({
    title: item.label, url: resource(item.href), group: groups[item.group],
    external: !item.href.startsWith('/'), keywords: item.text,
  }));
  return [...pageItems, ...catalog];
}

export default function CommandPalette({ close }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState(cachedData);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const list = useRef(null);

  useEffect(() => {
    if (cachedData) {
      setIndex(cachedData);
      return;
    }
    let cancelled = false;
    setFailed(false);
    fetchSearchIndex()
      .then((data) => {
        if (!cancelled) setIndex(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const allItems = buildItems(index);
  const results = allItems.filter((r) => matches(query, r.title, r.group, r.keywords));

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [active, query]);

  function keys(e) {
    if (!results.length || e.isComposing) return;
    if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) e.preventDefault();
    if (e.key === 'ArrowDown') setActive((active + 1) % results.length);
    if (e.key === 'ArrowUp') setActive((active - 1 + results.length) % results.length);
    if (e.key === 'Enter') list.current?.children[active]?.click();
  }

  return (
    <Modal label="Search the site" className="palette" close={close}>
      <div className="modal-head">
        <Icon name="search" size={22} />
        <input
          data-initial=""
          role="combobox"
          aria-label="Search the site"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls="suggestions"
          aria-activedescendant={results.length ? `hit-${active}` : undefined}
          onKeyDown={keys}
          type="text"
          placeholder="Search pages, apps, papers…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
        />
        <Round label="Close search" name="close" onClick={close} />
      </div>
      <div role="status" className="sr">
        {failed
          ? 'Could not load full catalog index; showing site pages.'
          : !index ? 'Loading catalog…' : `${results.length} results`}
      </div>
      {failed && (
        <div className="no-match" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <span>Full catalog index unavailable.</span>
          <button
            type="button"
            className="text-link"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Retry
          </button>
        </div>
      )}
      <div role="listbox" aria-label="Search results" id="suggestions" ref={list}>
        {results.map(({ title, url, group, external }, i) => (
          <a
            key={`${group}-${url}`}
            role="option"
            aria-selected={i === active}
            tabIndex={-1}
            id={`hit-${i}`}
            href={url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            onClick={close}
            onMouseMove={() => {
              if (i !== active) setActive(i);
            }}
          >
            <small>{group}</small>
            <span>{title}</span>
            <Icon name={external ? 'external' : 'arrow'} size={17} />
          </a>
        ))}
      </div>
      {index && !results.length && <p className="no-match">No results. Try a title, author or keyword.</p>}
      <div className="guide">
        <span>↑ ↓ Navigate</span>
        <span>Enter Open</span>
        <span>Esc Close</span>
      </div>
    </Modal>
  );
}
