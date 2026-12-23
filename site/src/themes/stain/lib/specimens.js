/**
 * One small drawing per app, in two dyes, mounted on a glass slide.
 * Each shows what the tool does; none of them carries data.
 *
 * Classes map to dye variables set by the slide (see "Slides" in global.css):
 *   fa fb fc   fills:   hematoxylin, eosin, saffron
 *   fa2 fb2    mid tones        fa3 fb3   washes        fg  slide ground
 *   sa sb sc sa2 sb2            strokes in the same dyes
 */
function mulberry(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const n = (v) => Math.round(v * 10) / 10;
const TAU = Math.PI * 2;
const circle = (cls, x, y, r, extra = '') => `<circle class="${cls}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${extra}/>`;
const rect = (cls, x, y, w, h, rx = 0, extra = '') => `<rect class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" ${extra}/>`;
const line = (cls, x1, y1, x2, y2, w = 2, extra = '') => `<line class="${cls}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const path = (cls, d, w = 0, extra = '') => `<path class="${cls}" d="${d}" ${w ? `stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"` : ''} ${extra}/>`;
const cell = (x, y, r, wash = 'fb3', edge = 'sb2', nuc = 'fa') => circle(`${wash} ${edge}`, x, y, r, 'stroke-width="1.8"') + circle(nuc, x + r * 0.12, y - r * 0.08, r * 0.4);
/** A closed, slightly irregular outline. */
function blob(cx, cy, r, rnd, wob = 0.18, squash = 1, m = 14) {
  const pts = Array.from({ length: m }, (_, i) => {
    const a = (i / m) * TAU;
    const q = r * (1 + (rnd() - 0.5) * wob * 2);
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * squash];
  });
  let d = '';
  for (let i = 0; i < m; i += 1) {
    const [x, y] = pts[i];
    const [x2, y2] = pts[(i + 1) % m];
    d += `${i ? 'Q' : `M${n((pts[m - 1][0] + x) / 2)} ${n((pts[m - 1][1] + y) / 2)}Q`}${n(x)} ${n(y)} ${n((x + x2) / 2)} ${n((y + y2) / 2)}`;
  }
  return `${d}Z`;
}

const draw = {
  /* Speech on the left becomes a structured note on the right. */
  'dermatology-scribe'() {
    const rnd = mulberry(4);
    let s = '';
    for (let i = 0; i < 30; i += 1) {
      const env = Math.sin((i / 30) * Math.PI) * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.62)));
      const h = 8 + env * 116 * (0.6 + rnd() * 0.4);
      s += rect(i % 7 === 3 ? 'fa' : 'fb', 22 + i * 7.6, 90 - h / 2, 4, h, 2);
    }
    s += path('sa2', 'M258 90H292', 2.4) + path('sa2', 'M284 82l9 8-9 8', 2.4);
    s += rect('fg sa2', 312, 22, 142, 136, 5, 'stroke-width="2"');
    [[40, 46, 'fa'], [58, 108, 'fa2'], [71, 92, 'fa2'], [92, 38, 'fa'], [110, 112, 'fa2'], [123, 74, 'fa2'], [136, 98, 'fa2']].forEach(([y, w, c]) => { s += rect(c, 327, y, w, 5, 2.5); });
    return s + rect('fb', 442, 92, 3, 18, 1.5);
  },
  /* A hand of cards, fanned. */
  diloti() {
    const heart = 'M0 9C-15-3-9-15 0-6 9-15 15-3 0 9Z';
    const diamond = 'M0-13L10 0 0 13-10 0Z';
    const club = 'M0-13a6.4 6.4 0 0 1 5.6 9.5A6.4 6.4 0 1 1 2 6L4 13H-4L-2 6A6.4 6.4 0 1 1-5.6-3.5 6.4 6.4 0 0 1 0-13Z';
    const spade = 'M0-13C15 1 10 11 2 5L4 13H-4L-2 5C-10 11-15 1 0-13Z';
    const suits = [[club, 'fa'], [heart, 'fb'], [spade, 'fa'], [diamond, 'fb'], [club, 'fa']];
    return suits.map(([d, c], i) => {
      const a = (i - 2) * 18;
      const pips = [[0, -34], [0, 0], [0, 34]].slice(0, i === 2 ? 1 : 3).map(([x, y]) => `<path class="${c}" transform="translate(${x} ${i === 2 ? 0 : y}) scale(${i === 2 ? 2.5 : 0.92})" d="${d}"/>`).join('');
      return `<g transform="translate(240 262) rotate(${a}) translate(0 -164)"><rect class="fg ${c === 'fa' ? 'sa2' : 'sb2'}" x="-41" y="-62" width="82" height="124" rx="8" stroke-width="2.2"/><path class="${c}" transform="translate(-29 -49) scale(.5)" d="${d}"/>${pips}</g>`;
    }).join('');
  },
  /* An isometric block of skin that can be turned. */
  skinoculars() {
    const P = (x, y, z) => [240 + (x - y) * 0.866, 42 + (x + y) * 0.46 - z];
    const pt = (x, y, z) => P(x, y, z).map(n).join(' ');
    const w = 80;
    const layer = (z0, z1, l, r) => `<path class="${l}" d="M${pt(0, w, z0)}L${pt(w, w, z0)}L${pt(w, w, z1)}L${pt(0, w, z1)}Z"/><path class="${r}" d="M${pt(w, w, z0)}L${pt(w, 0, z0)}L${pt(w, 0, z1)}L${pt(w, w, z1)}Z"/>`;
    const rnd = mulberry(8);
    let s = `<ellipse class="sa2" cx="240" cy="100" rx="176" ry="36" fill="none" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`;
    s += layer(-14, 4, 'fa2', 'fa') + layer(-44, -14, 'fb2', 'fb') + layer(-66, -44, 'fb3', 'fb2');
    s += `<path class="fb3 sb2" stroke-width="1.6" d="M${pt(0, 0, 4)}L${pt(w, 0, 4)}L${pt(w, w, 4)}L${pt(0, w, 4)}Z"/>`;
    for (let i = 0; i < 9; i += 1) { const [x, y] = P(7 + i * 8.3, w, -55 + (i % 2) * 7); s += circle('fg', x, y, 4); }
    for (let i = 0; i < 9; i += 1) { const [x, y] = P(w, 7 + i * 8.3, -55 + (i % 2) * 7); s += circle('fb3', x, y, 4); }
    for (let i = 0; i < 8; i += 1) {
      const [x, y] = P(12 + rnd() * 56, 12 + rnd() * 56, 4);
      s += path('sc', `M${n(x)} ${n(y)}q${n(3 + rnd() * 4)} -13 ${n(11 + rnd() * 7)} -22`, 2.4);
    }
    return s + `<path class="fa" d="M411 76l11 10-14 5Z"/>`;
  },
  /* Mounted 35 mm transparencies. */
  'dermpath-kodachromes'() {
    const rnd = mulberry(15);
    return [[96, 95, -7], [236, 88, 3], [378, 96, -2]].map(([x, y, a], i) => {
      let t = '';
      const id = `kd${i}`;
      if (i === 0) for (let k = 0; k < 34; k += 1) t += circle(rnd() < 0.7 ? 'fa' : 'fa2', -34 + (k % 7) * 11.4 + rnd() * 4, -24 + Math.floor(k / 7) * 11 + rnd() * 4, 3 + rnd() * 1.4);
      if (i === 1) { t += path('fa2', 'M-40-26H40V-8C28-8 26 14 16 14S6-6-4-6-14 20-24 18-34-6-40-4Z'); for (let k = 0; k < 6; k += 1) t += path('sb', `M-40 ${14 + k * 6}q20 ${-6 + rnd() * 12} 40 0t40 0`, 2); }
      if (i === 2) for (let k = 0; k < 5; k += 1) t += circle('fg sb', -28 + (k % 3) * 28, k < 3 ? -10 : 14, 11.5, 'stroke-width="5"') + circle('fa', -28 + (k % 3) * 28 + 8, k < 3 ? -16 : 8, 2.6);
      return `<g transform="translate(${x} ${y}) rotate(${a})"><rect class="fg sa2" x="-62" y="-62" width="124" height="124" rx="6" stroke-width="2.2"/><clipPath id="${id}"><rect x="-41" y="-28" width="82" height="56" rx="5"/></clipPath><g clip-path="url(#${id})"><rect class="fb3" x="-41" y="-28" width="82" height="56"/>${t}</g><rect class="sa" x="-41" y="-28" width="82" height="56" rx="5" fill="none" stroke-width="2"/><rect class="fa2" x="-41" y="42" width="44" height="4" rx="2"/><circle class="fb" cx="48" cy="-48" r="4.5"/></g>`;
    }).join('');
  },
  /* A network of diagnoses. */
  'dermatopathology-navigator'() {
    const N = [[240, 92, 25], [160, 52, 16], [150, 128, 19], [322, 48, 18], [338, 126, 15], [244, 156, 11], [80, 88, 13], [404, 84, 13], [92, 150, 9], [96, 30, 9], [388, 24, 9], [410, 148, 10], [240, 24, 10]];
    const E = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 6], [2, 6], [3, 7], [3, 4], [4, 7], [2, 8], [1, 9], [3, 10], [4, 11], [0, 12], [2, 5], [7, 11]];
    return E.map(([a, b]) => line('sa2', N[a][0], N[a][1], N[b][0], N[b][1], 2)).join('') + N.map(([x, y, r], i) => cell(x, y, r, i % 3 ? 'fb3' : 'fa3', i % 3 ? 'sb2' : 'sa2', i === 0 ? 'fb' : 'fa')).join('');
  },
  /* A map that branches out from one diagnosis. */
  mindmaps() {
    let s = '';
    const B = [[-1, -52], [-1, 2], [-1, 54], [1, -40], [1, 40]];
    B.forEach(([d, y], i) => {
      const bx = 240 + d * 98;
      const by = 90 + y;
      s += path(i % 2 ? 'sa2' : 'sb', `M240 90C${240 + d * 54} 90 ${240 + d * 42} ${by} ${bx} ${by}`, 5);
      for (let k = -1; k <= 1; k += 1) {
        const lx = bx + d * 78;
        const ly = by + k * (i > 2 ? 24 : 17);
        s += path(i % 2 ? 'sa2' : 'sb2', `M${bx} ${by}C${bx + d * 36} ${by} ${bx + d * 34} ${ly} ${lx} ${ly}`, 2.2) + circle(i % 2 ? 'fa' : 'fb', lx, ly, 4.6);
      }
      s += circle(i % 2 ? 'fa' : 'fb', bx, by, 8.5);
    });
    return s + cell(240, 90, 24, 'fa3', 'sa', 'fa');
  },
  /* Pathway, manifestation, mechanism: three columns and the flows between. */
  'rheum-derm-immune-atlas'() {
    const L = [30, 70, 110, 150];
    const M = [24, 57, 90, 123, 156];
    const R = [42, 90, 138];
    let s = '';
    [[0, 0, 9], [0, 1, 5], [1, 1, 8], [1, 3, 5], [2, 2, 10], [2, 4, 4], [3, 3, 7], [3, 4, 8]].forEach(([a, b, w], i) => { s += path(i % 2 ? 'sb2' : 'sa2', `M66 ${L[a]}C146 ${L[a]} 160 ${M[b]} 240 ${M[b]}`, w, 'opacity=".62"'); });
    [[0, 0, 7], [1, 0, 6], [1, 1, 5], [2, 1, 9], [3, 2, 7], [4, 2, 6], [4, 1, 4]].forEach(([a, b, w], i) => { s += path(i % 2 ? 'sa2' : 'sb2', `M240 ${M[a]}C320 ${M[a]} 334 ${R[b]} 414 ${R[b]}`, w, 'opacity=".62"'); });
    return s + L.map((y) => circle('fa', 66, y, 9)).join('') + M.map((y) => circle('fg sb', 240, y, 8.5, 'stroke-width="4"')).join('') + R.map((y) => rect('fa', 404, y - 10, 20, 20, 4)).join('');
  },
  /* A forest plot. */
  'rheum-derm-clinical-trials'() {
    let s = line('sa2', 268, 14, 268, 150, 2);
    [[212, 44, 9], [236, 60, 7], [190, 30, 12], [282, 52, 6], [222, 24, 14]].forEach(([x, half, r], i) => {
      const y = 28 + i * 24;
      s += rect('fa2', 40, y - 2.5, 66 + ((i * 37) % 40), 5, 2.5) + line('sa', x - half, y, x + half, y, 2.4) + rect('fa', x - r / 2, y - r / 2, r, r, 1);
      s += rect('fa2', 380, y - 2.5, 44, 5, 2.5);
    });
    return s + `<path class="fb" d="M196 150l22-11 22 11-22 11Z"/>` + line('sa2', 150, 170, 340, 170, 2) + [170, 219, 268, 317].map((x) => line('sa2', x, 166, x, 170, 2)).join('');
  },
  /* A comparison matrix: options down, considerations across. */
  'rheum-derm-medication-dashboard'() {
    const V = ['20120102', '22011210', '10221021', '02112001', '21002212'];
    let s = rect('fb3', 26, 74, 428, 32, 6);
    V.forEach((row, y) => {
      s += rect(y === 2 ? 'fb' : 'fa2', 40, 22 + y * 34 - 3, y === 2 ? 74 : 52 + ((y * 23) % 30), 6, 3);
      [...row].forEach((v, x) => {
        const cx = 160 + x * 37;
        const cy = 22 + y * 34;
        s += v === '2' ? circle(y === 2 ? 'fb' : 'fa', cx, cy, 9) : v === '1' ? circle('fg sa2', cx, cy, 8, 'stroke-width="2"') + `<path class="fa" d="M${cx} ${cy - 8}a8 8 0 0 1 0 16Z"/>` : circle('fg sa2', cx, cy, 8, 'stroke-width="2"');
      });
    });
    return s;
  },
  /* A Mohs map: specimen, inked margins, and the residual focus. */
  'margin-war'() {
    const rnd = mulberry(21);
    const cx = 172;
    let s = circle('fb3', cx, 90, 74) + `<path class="sa" d="M${cx - 74} 90A74 74 0 0 1 ${cx + 74} 90" fill="none" stroke-width="7"/><path class="sb" d="M${cx + 74} 90A74 74 0 0 1 ${cx - 74} 90" fill="none" stroke-width="7"/>`;
    s += line('sa2', cx, 16, cx, 164, 2, 'stroke-dasharray="5 6"') + line('sa2', cx - 74, 90, cx + 74, 90, 2, 'stroke-dasharray="5 6"');
    s += path('fa2', blob(cx + 20, 76, 30, rnd, 0.3)) + path('fa', blob(cx + 26, 72, 15, rnd, 0.3));
    s += path('sa2', 'M264 90H296', 2.4) + path('sa2', 'M288 82l9 8-9 8', 2.4);
    s += `<path class="fb3 sb2" stroke-width="2" d="M330 128A60 60 0 0 1 392 30L397 58A34 34 0 0 0 358 114Z"/><path class="sa" d="M330 128A60 60 0 0 1 392 30" fill="none" stroke-width="6"/>`;
    return s + path('fa', blob(357, 62, 8, rnd, 0.3)) + circle('fg sa2', 414, 128, 24, 'stroke-width="2"') + path('sa', 'M403 128l8 8 14-16', 3.4);
  },
  /* A pigmented lesion under a dermatoscope: network, dots, a reticle. */
  'dermoscopy-llm-dashboard'(o = {}) {
    const rnd = mulberry(33);
    const id = o.id || 'dm';
    let holes = '';
    for (let r = 0; r < 15; r += 1) {
      for (let c = 0; c < 22; c += 1) {
        const x = 126 + c * 11 + (r % 2) * 5.5 + (rnd() - 0.5) * 3.4;
        const y = 18 + r * 10 + (rnd() - 0.5) * 3;
        const d = Math.hypot((x - 240) / 86, (y - 90) / 64);
        if (d < 1.1) holes += circle('fb3', x, y, 1.6 + 2.4 * d + rnd() * 0.9);
      }
    }
    let s = `<clipPath id="${id}"><path d="${blob(240, 90, 78, mulberry(5), 0.13, 0.82, 18)}"/></clipPath>`;
    s += circle('fb3', 240, 90, 84) + `<g clip-path="url(#${id})"><rect class="fc" x="140" y="0" width="200" height="180"/><path class="fa" opacity=".78" d="${blob(258, 82, 50, rnd, 0.34)}"/>${holes}<path class="fa" opacity=".9" d="${blob(272, 74, 21, rnd, 0.4)}"/></g>`;
    for (let i = 0; i < 12; i += 1) { const a = 2.2 + rnd() * 2.4; s += circle('fa', 240 + Math.cos(a) * (60 + rnd() * 12), 90 + Math.sin(a) * (48 + rnd() * 10), 1.8 + rnd() * 1.4); }
    s += circle('sa2', 240, 90, 84, 'fill="none" stroke-width="3"');
    for (let i = 0; i < 36; i += 1) { const a = (i / 36) * TAU; const l = i % 9 ? 4 : 10; s += line('sa', 240 + Math.cos(a) * 84, 90 + Math.sin(a) * 84, 240 + Math.cos(a) * (84 - l), 90 + Math.sin(a) * (84 - l), 1.6); }
    [[40, 54, 'fa'], [66, 82, 'fa2'], [92, 40, 'fa2'], [118, 66, 'fb'], [144, 30, 'fa2']].forEach(([y, w, c]) => { s += rect(c, 356, y - 4, w, 8, 4); });
    [[40, 62], [66, 44], [92, 78], [118, 36], [144, 56]].forEach(([y, w], i) => { s += rect(i === 2 ? 'fb' : 'fa2', 124 - w, y - 4, w, 8, 4); });
    return s;
  },
  /* A monitoring schedule: baseline, then checks at intervals. */
  'biologic-monitoring'() {
    let s = '';
    [48, 90, 132].forEach((y, r) => {
      s += line('sa2', 40, y, 440, y, 2);
      [40, 90, 140, 240, 340, 440].forEach((x, i) => {
        if (r === 1 && (i === 1 || i === 4)) return;
        if (r === 2 && (i === 2 || i === 1)) return;
        const done = i < 3 + (r === 0 ? 1 : 0);
        s += circle(done ? 'fa' : 'fg sa2', x, y, 11, 'stroke-width="2.2"');
        if (done) s += path('sg', `M${x - 5} ${y}l4 4 7-8`, 2.6);
      });
    });
    return s + line('sb', 292, 20, 292, 160, 2.6) + `<path class="fb" d="M284 14h16l-8 11Z"/>`;
  },
  /* Severity gauges, one per body region. */
  skinscores() {
    let s = '';
    [[84, 0.34], [188, 0.72], [292, 0.55], [396, 0.86]].forEach(([x, v], i) => {
      const r = 38;
      const pt = (t) => { const a = Math.PI * (0.8 + 1.4 * t); return [n(x + Math.cos(a) * r), n(92 + Math.sin(a) * r)]; };
      const arc = (t) => { const [x0, y0] = pt(0); const [x1, y1] = pt(t); return `M${x0} ${y0}A${r} ${r} 0 ${1.4 * t > 1 ? 1 : 0} 1 ${x1} ${y1}`; };
      s += path('sa3', arc(1), 13) + path(i === 3 ? 'sb' : 'sa', arc(v), 13);
      s += rect('fa2', x - 17, 138, 34, 5, 2.5) + circle(i === 3 ? 'fb' : 'fa', x, 92, 7);
    });
    return s;
  },
  /* Pages, split and reordered. */
  'pdf-tools'() {
    const page = (x, y, a, hot) => `<g transform="translate(${x} ${y}) rotate(${a})"><path class="fg ${hot ? 'sb' : 'sa2'}" stroke-width="2.2" d="M-38-54H20L38-36V54H-38Z"/><path class="${hot ? 'fb2' : 'fa3'}" d="M20-54V-36H38Z"/>${[-18, -4, 10, 24, 38].map((q, i) => rect(hot ? 'fb2' : 'fa2', -26, q - 2.5, [46, 52, 34, 50, 28][i], 5, 2.5)).join('')}</g>`;
    return page(94, 92, -8) + page(150, 90, 2) + path('sa2', 'M212 90H262', 2.4, 'stroke-dasharray="1 8"') + page(318, 90, 0, true) + line('sa2', 374, 26, 374, 154, 2, 'stroke-dasharray="6 7"') + page(428, 90, 0);
  },
  /* A resident schedule with one block being moved. */
  'scheduler-pro'() {
    let s = '';
    const rows = [[[0, 2, 'fa2'], [2, 1, 'fb2'], [3, 3, 'fa'], [6, 1, 'fa2']], [[0, 1, 'fb2'], [1, 3, 'fa'], [4, 3, 'fa2']], [[0, 3, 'fa'], [5, 2, 'fb2']], [[0, 2, 'fa2'], [2, 2, 'fa'], [4, 1, 'fb2'], [5, 2, 'fa']]];
    for (let i = 0; i <= 7; i += 1) s += line('sa3', 74 + i * 54, 14, 74 + i * 54, 166, 2);
    rows.forEach((row, r) => {
      const y = 18 + r * 38;
      s += circle('fa', 42, y + 14, 9) + row.map(([x, w, c]) => rect(c, 77 + x * 54, y, w * 54 - 6, 28, 5)).join('');
    });
    return s + rect('sb', 77 + 3 * 54, 94, 102, 28, 5, 'fill="none" stroke-width="2.2" stroke-dasharray="5 6"') + `<g transform="rotate(-5 300 112)">${rect('fb', 258, 104, 102, 28, 5)}</g>`;
  },
  /* A few songs take most of the plays. */
  music() {
    let s = '';
    let d = 'M40 158';
    let acc = 0;
    const v = Array.from({ length: 26 }, (_, i) => 1 / Math.pow(i + 1, 0.72));
    const sum = v.reduce((a, b) => a + b, 0);
    v.forEach((q, i) => { const h = q * 136; s += rect(i < 5 ? 'fb' : 'fa2', 40 + i * 15.6, 158 - h, 10, h, 2); acc += q; d += `L${n(45 + i * 15.6)} ${n(158 - (acc / sum) * 138)}`; });
    return s + path('sa', d, 2.6) + line('sa2', 34, 158, 450, 158, 2);
  },
  /* A day of listening, hour by hour. */
  listening() {
    const rnd = mulberry(12);
    let s = circle('sa3', 240, 90, 78, 'fill="none" stroke-width="2"') + circle('sa3', 240, 90, 52, 'fill="none" stroke-width="2"');
    for (let i = 0; i < 48; i += 1) {
      const a = (i / 48) * TAU - TAU / 4;
      const v = 0.18 + 0.82 * Math.pow(0.5 + 0.5 * Math.cos(((i - 40) / 48) * TAU), 1.5) * (0.65 + rnd() * 0.35);
      s += line(v > 0.72 ? 'sb' : 'sa', 240 + Math.cos(a) * 28, 90 + Math.sin(a) * 28, 240 + Math.cos(a) * (28 + v * 52), 90 + Math.sin(a) * (28 + v * 52), 4);
    }
    return s + circle('fa', 240, 90, 5);
  },
  /* When each game was made, against when it was played. */
  games() {
    const rnd = mulberry(2);
    let s = line('sa2', 120, 160, 366, 160, 2) + line('sa2', 120, 160, 120, 16, 2) + line('sa2', 120, 160, 356, 22, 2, 'stroke-dasharray="4 7"');
    for (let i = 0; i < 26; i += 1) {
      const x = 134 + rnd() * 206;
      const top = 160 - (x - 120) * 0.585;
      const y = Math.max(22, top - Math.pow(rnd(), 2) * 74 + 2);
      s += circle(i % 5 === 0 ? 'fb' : i % 2 ? 'fa' : 'fa2', x, y, 4 + rnd() * 6);
    }
    return s;
  }
};

/** Inner SVG for a slide. `slug` matches apps.json, plus music/listening/games. */
export function specimen(slug, options) {
  const fn = draw[slug];
  if (!fn) return '';
  return `<svg class="spec" viewBox="0 0 480 180" aria-hidden="true" focusable="false">${fn(options)}</svg>`;
}

export const hasSpecimen = (slug) => slug in draw;
