import { isSelf, parseAuthors, SELF } from './citations.js';

const TAU = Math.PI * 2;
// Quantize once, including the wraparound at 2π. A comparator using an
// epsilon directly can violate transitivity. Code-unit ties are locale-free.
const TICKS = 1_000_000;
const angleKey = (a) => Math.round(a / TAU * TICKS) % TICKS;
export const compareText = (a, b) => a < b ? -1 : a > b ? 1 : 0;

/** Mean of angles, so an outer label sits nearest the papers it belongs to. */
function meanAngle(angles) {
  const x = angles.reduce((s, a) => s + Math.cos(a), 0);
  const y = angles.reduce((s, a) => s + Math.sin(a), 0);
  if (Math.hypot(x, y) < 1e-10) return 0; // Antipodal inputs have no stable heading.
  return (Math.atan2(y, x) + TAU) % TAU;
}

/**
 * Two rings around one person: papers inside in date order, then either
 * co-authors or topics outside, spread evenly and ordered to keep links short.
 */
export function buildDial(publications, mode, { inner = 118, outer = 216 } = {}) {
  const papers = [...publications]
    .sort((a, b) => a.year - b.year || compareText(a.title, b.title))
    .map((entry, i, all) => {
      const angle = (i / all.length) * TAU - TAU / 4 + TAU / all.length / 2;
      const keys = mode === 'topics' ? entry.tags : parseAuthors(entry.authors).names.filter((n) => !isSelf(n));
      return { id: entry.title, entry, angle, keys, x: Math.cos(angle) * inner, y: Math.sin(angle) * inner };
    });

  const map = new Map();
  papers.forEach((p) => p.keys.forEach((k) => {
    if (!map.has(k)) map.set(k, { id: k, papers: [] });
    map.get(k).papers.push(p.id);
  }));
  const byId = new Map(papers.map((p) => [p.id, p]));
  const nodes = [...map.values()].map((n) => ({ ...n, count: n.papers.length, mean: meanAngle(n.papers.map((id) => byId.get(id).angle)) }));
  nodes.sort((a, b) => angleKey(a.mean) - angleKey(b.mean) || compareText(a.id, b.id));

  /* Even spacing, rotated so the ring as a whole stays closest to its papers. */
  const step = TAU / nodes.length;
  const drift = meanAngle(nodes.map((n, i) => n.mean - i * step));
  nodes.forEach((n, i) => {
    n.angle = i * step + drift;
    n.x = Math.cos(n.angle) * outer;
    n.y = Math.sin(n.angle) * outer;
  });

  const links = nodes.flatMap((n) => n.papers.map((id) => {
    const p = byId.get(id);
    const mid = 0.72;
    return { key: `${n.id}|${id}`, node: n.id, paper: id, d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${(Math.cos(p.angle) * outer * mid).toFixed(1)} ${(Math.sin(p.angle) * outer * mid).toFixed(1)} ${n.x.toFixed(1)} ${n.y.toFixed(1)}` };
  }));

  /* Year arcs: contiguous runs of papers from the same year. */
  const years = [];
  papers.forEach((p) => {
    const last = years[years.length - 1];
    if (last?.year === p.entry.year) last.to = p.angle;
    else years.push({ year: p.entry.year, from: p.angle, to: p.angle });
  });

  return { self: SELF, papers, nodes, links, years, inner, outer };
}
