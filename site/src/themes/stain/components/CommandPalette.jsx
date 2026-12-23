import { portfolioLink } from '../../shared/routes.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { PAGES, go, isActive, isExternal } from '../lib/routes.js';
import { loadIndex } from '../lib/searchIndex.js';
import { lockScroll, unlockScroll } from '../../../lib/scrollLock.js';
import { normalizeSearch } from '../../../utils/appCatalog.js';

/**
 * Site search on Cmd/Ctrl-K.
 */
const GROUPS = ['Pages', 'Actions', 'Apps', 'Publications', 'Writing'];
const LIMIT = { Apps: 6, Publications: 5, Writing: 4 };

const PAGE_ITEMS = PAGES.map((p) => ({ group: 'Pages', label: p.label, hint: '', href: p.href, text: normalizeSearch(`${p.label} ${p.keywords}`) }));

function Marked({ label, words }) {
  if (!words.length) return label;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return label.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

const CommandPalette = ({ open, onClose, here = '', actions = [] }) => {
  const dialog = useRef(null);
  const input = useRef(null);
  const list = useRef(null);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const [index, setIndex] = useState([]);
  const [state, setState] = useState('idle');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setState('loading');
    loadIndex().then((items) => {
      if (alive) { setIndex(items); setState('ready'); }
    }, () => {
      if (alive) setState('error');
    });
    return () => { alive = false; };
  }, [open, attempt]);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const el = dialog.current;
    setQuery('');
    setCursor(0);
    if (!el.open) el.showModal();
    input.current.focus();
    lockScroll();
    return () => {
      unlockScroll();
      if (el.open) el.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const words = useMemo(() => normalizeSearch(query).split(' ').filter(Boolean), [query]);

  const { results, groupTotals } = useMemo(() => {
    const actionItems = actions.map((a) => ({ group: 'Actions', label: a.label, hint: a.hint || '', run: a.run, text: normalizeSearch(`${a.label} ${a.keywords}`) }));
    const all = [...PAGE_ITEMS, ...actionItems, ...index];
    if (!words.length) {
      const defaults = all.filter((i) => i.group === 'Pages' || i.group === 'Actions');
      return { results: defaults, groupTotals: {} };
    }
    const scored = all
      .filter((i) => words.every((w) => i.text.includes(w) || normalizeSearch(i.label).includes(w)))
      .map((i) => {
        const label = normalizeSearch(i.label);
        const score = label.startsWith(words[0]) ? 0 : words.every((w) => label.includes(w)) ? 1 : 2;
        return { ...i, score };
      });
    const totals = {};
    const limited = GROUPS.flatMap((g) => {
      const matched = scored.filter((i) => i.group === g).sort((a, b) => a.score - b.score);
      totals[g] = matched.length;
      return LIMIT[g] ? matched.slice(0, LIMIT[g]) : matched;
    });
    return { results: limited, groupTotals: totals };
  }, [words, index, actions]);

  useEffect(() => { setCursor(0); }, [query]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor, results]);

  const choose = useCallback((item, newTab) => {
    if (!item) return;
    onClose();
    if (item.run) { item.run(); return; }
    if (newTab || isExternal(item.href)) window.open(portfolioLink(item.href), '_blank', 'noopener');
    else go(item.href);
  }, [onClose]);

  const onKeyDown = (event) => {
    const n = results.length;
    const move = { ArrowDown: (cursor + 1) % n, ArrowUp: (cursor - 1 + n) % n, Home: 0, End: n - 1 }[event.key];
    if (move !== undefined && n && !(query && (event.key === 'Home' || event.key === 'End'))) {
      event.preventDefault();
      setCursor(move);
    } else if (event.key === 'Enter' && event.target === input.current) {
      event.preventDefault();
      choose(results[cursor], event.metaKey || event.ctrlKey);
    } else if (event.key === 'Tab') {
      const stops = dialog.current.querySelectorAll('input, button');
      const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];
      if (document.activeElement === edge) {
        event.preventDefault();
        (event.shiftKey ? stops[stops.length - 1] : stops[0]).focus();
      }
    }
  };

  let n = -1;
  return (
    <dialog
      ref={dialog}
      className="finder"
      aria-label="Search this site"
      onKeyDown={onKeyDown}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
    >
      <div className="finder__bar">
        <Icon name="search" />
        <input
          ref={input}
          className="finder__input"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="finder-list"
          aria-autocomplete="list"
          aria-activedescendant={results[cursor] ? `finder-${cursor}` : undefined}
          aria-label="Search pages, apps, publications and writing"
          placeholder="Search apps, papers, pages…"
          autoComplete="off"
          spellCheck="false"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" className="iconbtn" aria-label="Close search" onClick={onClose}><Icon name="close" /></button>
      </div>
      <div className="finder__list" id="finder-list" role="listbox" aria-label="Results" ref={list}>
        {GROUPS.map((group) => {
          const items = results.filter((r) => r.group === group);
          if (!items.length) return null;
          const total = groupTotals[group] || items.length;
          return (
            <div key={group} role="group" aria-label={group}>
              <p className="finder__group" aria-hidden="true">
                {group}
                {total > items.length && <span> · showing {items.length} of {total}</span>}
              </p>
              {items.map((item) => {
                n += 1;
                const i = n;
                return (
                  <div
                    key={`${group}-${item.label}`}
                    id={`finder-${i}`}
                    className="finder__item"
                    role="option"
                    aria-selected={i === cursor}
                    onPointerMove={() => { if (cursor !== i) setCursor(i); }}
                    onClick={(event) => choose(item, event.metaKey || event.ctrlKey)}
                  >
                    <span><Marked label={item.label} words={words} /></span>
                    <span>{item.hint || (item.href && isActive(here, item.href) ? 'You are here' : '')}</span>
                  </div>
                );
              })}
            </div>
          );
        })}
        {state === 'ready' && !results.length && <p className="finder__none">Nothing matches “{query}”. Try a diagnosis, a drug class, or a co-author’s surname.</p>}
      </div>
      {state === 'loading' && <p className="finder__notice" role="status">Loading catalog…</p>}
      {state === 'error' && (
        <div className="finder__notice" role="alert">
          Catalog unavailable. Pages and actions still work.{' '}
          <button type="button" className="textbtn" onClick={() => {
            input.current?.focus();
            setAttempt((n) => n + 1);
          }}>Retry</button>
        </div>
      )}
      <p className="finder__keys" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd>move</span>
        <span><kbd>Enter</kbd>open</span>
        <span><kbd>Esc</kbd>close</span>
      </p>
      <p className="sr-only" role="status">{state === 'ready' && query ? `${results.length} results` : ''}</p>
    </dialog>
  );
};

export default CommandPalette;
