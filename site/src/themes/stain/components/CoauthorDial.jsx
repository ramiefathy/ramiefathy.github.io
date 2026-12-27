import { useMemo, useRef, useState } from 'react';
import { buildDial, compareText } from '../lib/coauthors.js';

/**
 * Papers on the inner ring, clockwise by year; co-authors (or topics) on the
 * outer ring, each joined to the papers they belong to. Pointing previews,
 * choosing filters the list. Both rings support keyboard roving tabindex.
 * On narrow screens, a clean bar/chip index replaces the radial SVG so every
 * name stays >=14px with >=44px tap targets.
 */
const R = 356;

const CoauthorDial = ({ publications, visible, mode, onMode, picked, onPick, onPaper, hotPaper }) => {
  const dial = useMemo(() => buildDial(publications, mode), [publications, mode]);
  const [hover, setHover] = useState(null);
  const [stop, setStop] = useState(0);
  const [paperStop, setPaperStop] = useState(0);
  const [listView, setListView] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const ring = useRef(null);
  const paperRing = useRef(null);

  const focus = hover ?? (hotPaper ? { paper: hotPaper } : picked ? { node: picked } : null);
  const lit = useMemo(() => {
    if (!focus) return null;
    const links = dial.links.filter((l) => (focus.node ? l.node === focus.node : l.paper === focus.paper));
    return { links: new Set(links.map((l) => l.key)), nodes: new Set(links.map((l) => l.node)), papers: new Set(links.map((l) => l.paper)) };
  }, [focus?.node, focus?.paper, dial]);

  const sortedNodes = useMemo(
    () => [...dial.nodes].sort((a, b) => b.count - a.count || compareText(a.id, b.id)),
    [dial.nodes]
  );
  const maxCount = sortedNodes[0]?.count || 1;

  const stepOuter = (event) => {
    const n = dial.nodes.length;
    const next = { ArrowRight: (stop + 1) % n, ArrowDown: (stop + 1) % n, ArrowLeft: (stop - 1 + n) % n, ArrowUp: (stop - 1 + n) % n, Home: 0, End: n - 1 }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setStop(next);
      ring.current?.querySelectorAll('.node')[next]?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const id = dial.nodes[stop].id;
      onPick(picked === id ? null : id);
    }
  };

  const stepInner = (event) => {
    const n = dial.papers.length;
    const next = { ArrowRight: (paperStop + 1) % n, ArrowDown: (paperStop + 1) % n, ArrowLeft: (paperStop - 1 + n) % n, ArrowUp: (paperStop - 1 + n) % n, Home: 0, End: n - 1 }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setPaperStop(next);
      paperRing.current?.querySelectorAll('.p-btn')[next]?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onPaper(dial.papers[paperStop].id);
    }
  };

  const noun = mode === 'topics' ? 'topics' : 'co-authors';
  const node = focus?.node && dial.nodes.find((n) => n.id === focus.node);
  const paper = focus?.paper && dial.papers.find((p) => p.id === focus.paper);
  const repeat = dial.nodes.filter((n) => n.count > 1).length;
  const listedNodes = showAll ? sortedNodes : sortedNodes.filter((n, i) => i < 8 || n.id === picked);

  return (
    <section className="dial" data-view={listView ? 'list' : 'map'} data-mode={mode} aria-label="Map of papers and co-authors">
      <div className="dial__top">
        <h3>Co-authors and topics</h3>
        <div className="switch dial__views" role="group" aria-label="Visualization">
          <button type="button" aria-pressed={!listView} onClick={() => setListView(false)}>Map</button>
          <button type="button" aria-pressed={listView} onClick={() => setListView(true)}>List</button>
        </div>
        <div className="switch" role="group" aria-label="Choose co-authors or topics">
          <button type="button" aria-pressed={mode === 'authors'} onClick={() => { onMode('authors'); setStop(0); setShowAll(false); }}>Co-authors</button>
          <button type="button" aria-pressed={mode === 'topics'} onClick={() => { onMode('topics'); setStop(0); setShowAll(false); }}>Topics</button>
        </div>
      </div>

      {/* Desktop/tablet radial visualization */}
      <svg className="dial__svg" viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} role="group" aria-label={`${dial.papers.length} papers joined to ${dial.nodes.length} ${noun}. Use arrow keys to move around either ring, Enter to filter or jump to a paper.`}>
        <g aria-hidden="true">
          {dial.papers.map((p) => <line key={p.id} className="spoke" x1={Math.cos(p.angle) * 40} y1={Math.sin(p.angle) * 40} x2={Math.cos(p.angle) * 104} y2={Math.sin(p.angle) * 104} />)}
          {dial.years.map((y) => { const a = (y.from + y.to) / 2; return <text key={y.year} className="yr" x={(Math.cos(a) * 74).toFixed(1)} y={(Math.sin(a) * 74 + 4.5).toFixed(1)} style={{ paintOrder: 'stroke', stroke: 'var(--glass)', strokeWidth: 7 }}>{y.year}</text>; })}
          <circle className="self" r="42" />
          <text className="self-t" y="-2">Ramie</text>
          <text className="self-t" y="15">Fathy</text>
        </g>
        <g aria-hidden="true">
          {dial.links.map((l) => <path key={l.key} className={`thread${lit?.links.has(l.key) ? ' on' : lit ? ' dim' : ''}`} d={l.d} />)}
        </g>
        <g ref={paperRing} onKeyDown={stepInner} aria-label="Papers ring">
          {dial.papers.map((p, i) => {
            const off = lit ? !lit.papers.has(p.id) : !visible.has(p.id);
            return (
              <g
                key={p.id}
                className={`p-btn${off ? ' dim' : ''}`}
                role="button"
                tabIndex={i === paperStop ? 0 : -1}
                aria-label={`${p.entry.title} (${p.entry.year}). Jump to paper.`}
                onPointerEnter={() => setHover({ paper: p.id })}
                onPointerLeave={() => setHover(null)}
                onFocus={() => { setPaperStop(i); setHover({ paper: p.id }); }}
                onBlur={() => setHover(null)}
                onClick={() => onPaper(p.id)}
              >
                <circle className="paper-hit" cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="19" fill="transparent" />
                <circle className={`p-cell${lit?.papers.has(p.id) ? ' on' : ''}`} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="14" />
                <circle className="p-nuc" cx={(p.x + 1.6).toFixed(1)} cy={(p.y - 1.4).toFixed(1)} r="5.4" aria-hidden="true" />
              </g>
            );
          })}
        </g>
        <g ref={ring} onKeyDown={stepOuter} aria-label={`${noun} ring`}>
          {dial.nodes.map((n, i) => {
            const deg = (n.angle * 180) / Math.PI;
            const flip = Math.cos(n.angle) < 0;
            const on = lit?.nodes.has(n.id) && (focus.paper || focus.node === n.id);
            return (
              <g
                key={n.id}
                className={`node${n.count > 1 ? ' many' : ''}${on ? ' on' : lit ? ' dim' : ''}`}
                transform={`rotate(${deg.toFixed(2)}) translate(${dial.outer} 0)`}
                role="button"
                tabIndex={i === stop ? 0 : -1}
                aria-pressed={picked === n.id}
                aria-label={`${n.id}, ${n.count} ${n.count === 1 ? 'paper' : 'papers'}`}
                onPointerEnter={() => setHover({ node: n.id })}
                onPointerLeave={() => setHover(null)}
                onFocus={() => { setStop(i); setHover({ node: n.id }); }}
                onBlur={() => setHover(null)}
                onClick={() => onPick(picked === n.id ? null : n.id)}
              >
                <rect className="hit" x="-9" y="-11.5" width="145" height="23" rx="11.5" />
                <circle className="n-dot" r={2.6 + n.count * 1.5} />
                <text className="n-text" x={flip ? -13 : 13} dy="0.34em" textAnchor={flip ? 'end' : 'start'} transform={flip ? 'rotate(180)' : undefined}>{n.id}</text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Accessible index: always available, the default on small screens */}
      <div className="dial__list" role="group" aria-label={`Filter publications by ${noun}`}>
        {listedNodes.map((n) => (
          <button
            type="button"
            key={n.id}
            className="dial__bar"
            aria-pressed={picked === n.id}
            onClick={() => onPick(picked === n.id ? null : n.id)}
          >
            <span className="dial__bar-name">{n.id}</span>
            <span className="dial__bar-track" aria-hidden="true">
              <span style={{ width: `${(n.count / maxCount) * 100}%` }} />
            </span>
            <span className="dial__bar-count">{n.count}</span>
          </button>
        ))}
        {sortedNodes.length > 8 && (
          <button type="button" className="textbtn dial__more" onClick={() => setShowAll((v) => !v)}>
            {showAll ? 'Show fewer' : `Show all ${sortedNodes.length} ${noun}`}
          </button>
        )}
      </div>

      <p className="dial__say" aria-live="polite">
        {node ? <><b>{node.id}</b>, {node.count} {node.count === 1 ? 'paper' : 'papers'}{picked === node.id ? '. List filtered.' : ''}</>
          : paper ? <><b>{paper.entry.title}</b></>
            : mode === 'topics' ? `${dial.nodes.length} topics; ${repeat} recur across papers.`
              : `${dial.nodes.length} named co-authors; ${repeat} appear on more than one paper. Lists ending “et al.” are cut short at the source.`}
      </p>
    </section>
  );
};

export default CoauthorDial;
