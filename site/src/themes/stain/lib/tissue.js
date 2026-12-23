/**
 * tissue.js: a procedural skin section, drawn with plain 2D canvas.
 *
 * One seeded "scene" (geometry only) is painted with a "stain" (colour only),
 * so the same section can be shown as H&E or as immunofluorescence in perfect
 * registration. That is the whole visual idea of the site: same section,
 * different stain.
 *
 * Nothing here is a photograph or a patient specimen. It is a drawing.
 *
 * buildSection(opts)          -> scene   (deterministic for a given seed/size)
 * paintSection(ctx, scene, s) -> void    s: 'he' | 'if' | 'faded'
 */

/* ------------------------------------------------------------------ random */
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(n, seed) {
  let h = Math.imul(n ^ seed, 0x27d4eb2d);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** 1D value noise in [-1, 1]. */
function noise1(x, seed) {
  const i = Math.floor(x);
  const f = smooth(x - i);
  return lerp(hash(i, seed), hash(i + 1, seed), f) * 2 - 1;
}

/** 2D value noise in [-1, 1]. */
function noise2(x, y, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = smooth(x - xi);
  const fy = smooth(y - yi);
  const at = (a, b) => hash(a + b * 7919, seed);
  return lerp(lerp(at(xi, yi), at(xi + 1, yi), fx), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), fx), fy) * 2 - 1;
}

/* ------------------------------------------------------------------ stains */
/* Every colour the drawing uses lives here. Geometry never mentions colour. */
export const STAINS = {
  he: {
    additive: false,
    dermis: ['rgba(249,214,224,0.96)', 'rgba(250,222,230,0.0)'],
    papillary: '#f5c3d3',
    bundle: ['#f3a9c0', '#ef98b3', '#f6bccd', '#ec8aa9', '#f8ccd9', '#f1a0ba'],
    bundleEdge: 'rgba(255,250,252,0.86)',
    fibre: 'rgba(206,76,122,0.34)',
    fibreLight: 'rgba(255,240,245,0.6)',
    epidermis: '#f7e6f0',
    cell: ['#e6add0', '#dfa3cb', '#ebbad7', '#d798c5', '#e3b0d6'],
    nucleus: ['#5548a3', '#6356b0', '#483c97', '#6d61b8'],
    nucleolus: 'rgba(38,28,104,0.75)',
    basal: ['#3a3089', '#443a95', '#322a7c'],
    basalCell: '#cd8dc0',
    pigment: 'rgba(120,72,38,0.62)',
    halo: '#fdf6fa',
    granule: '#2f2874',
    corneum: ['#e985ad', '#dd7fb0', '#f0a3c1', '#cf78b0'],
    corneumFill: 'rgba(250,214,226,0.42)',
    junction: 'rgba(214,92,140,0.5)',
    junctionDots: null,
    fibroblast: '#5b4aa0',
    lymph: ['#2b2468', '#352c7a', '#241d5c'],
    lumen: '#fffafb',
    redcell: '#e2405f',
    wall: '#e58fae',
    gland: '#efc3dc',
    foam: '#fff4f8',
    foamEdge: 'rgba(206,120,164,0.75)',
    sheath: '#e4b1d3',
    hair: ['#8a5a24', '#c79248', '#6b431a'],
    fat: 'rgba(255,253,254,0.95)',
    fatEdge: '#e79ab6'
  },
  if: {
    additive: true,
    dermis: ['rgba(13,27,54,0.98)', 'rgba(11,20,44,0)'],
    papillary: '#143150',
    bundle: ['#123049', '#17394f', '#0f2943', '#1b4154', '#14344b', '#1e4a57'],
    bundleEdge: 'rgba(7,13,32,0.8)',
    fibre: 'rgba(118,196,150,0.13)',
    fibreLight: 'rgba(130,190,220,0.10)',
    epidermis: '#0c1636',
    cell: ['#111f49', '#0f1c43', '#132351', '#0e1a3e', '#12214c'],
    nucleus: ['#4f70ff', '#5f80ff', '#4263f0', '#6f8dff'],
    nucleolus: 'rgba(180,200,255,0.6)',
    basal: ['#6b8bff', '#7c99ff', '#5a7bff'],
    basalCell: '#13244f',
    pigment: 'rgba(5,8,20,0.55)',
    halo: '#0a1230',
    granule: '#3a56c8',
    corneum: ['#2f6b62', '#28605f', '#3b7d68', '#245558'],
    corneumFill: 'rgba(24,62,72,0.38)',
    junction: 'rgba(150,240,120,0.5)',
    junctionDots: ['#a9f58a', '#c9ffae', '#86e36b'],
    fibroblast: '#4a68e0',
    lymph: ['#7f9bff', '#92aaff', '#6d8bff'],
    lumen: '#060b1c',
    redcell: '#1d3d44',
    wall: '#2a6660',
    gland: '#12264f',
    foam: '#0b1634',
    foamEdge: 'rgba(80,130,170,0.5)',
    sheath: '#122450',
    hair: ['#4f8a5a', '#a7cf7a', '#2f5d49'],
    fat: 'rgba(8,14,34,0.95)',
    fatEdge: '#1f4a5c'
  }
};

/* Old slides lose their eosin first. Used for the archive. */
STAINS.faded = {
  ...STAINS.he,
  dermis: ['rgba(240,234,232,0.96)', 'rgba(240,234,232,0)'],
  papillary: '#e9dedd',
  bundle: ['#e6d5d4', '#e0cccd', '#ecdedc', '#dcc7c9', '#efe4e1', '#e4d1d2'],
  fibre: 'rgba(150,112,122,0.26)',
  epidermis: '#f1ecef',
  cell: ['#d9cdd9', '#d3c6d5', '#dfd5de', '#ccc0d1', '#d7ccda'],
  nucleus: ['#8f8ab0', '#9893b7', '#8580a8', '#a09bbd'],
  nucleolus: 'rgba(90,84,130,0.5)',
  basal: ['#77729f', '#807ba6', '#6e6997'],
  basalCell: '#c3b7cb',
  pigment: 'rgba(150,122,100,0.45)',
  granule: '#6f6a98',
  corneum: ['#cfb9c1', '#c7b1bd', '#d9c6cb', '#bda8b8'],
  corneumFill: 'rgba(236,226,226,0.5)',
  junction: 'rgba(170,140,152,0.5)',
  fibroblast: '#8d87ab',
  lymph: ['#6b6694', '#74709c', '#625d8b'],
  redcell: '#c99ba0',
  wall: '#cdb4bb',
  gland: '#ddd2dc',
  foamEdge: 'rgba(170,146,160,0.7)',
  sheath: '#d6cad8',
  hair: ['#9a8064', '#c2ab8a', '#7f684f']
};

/* ---------------------------------------------------------------- geometry */

/** Anatomic sites. Each page of the site sits on a different one. */
export const SITES = {
  /** Trunk: basket-weave corneum, gentle rete, a follicle. */
  trunk: { corneum: 24, compact: false, epidermis: 62, rete: [22, 92], spacing: [66, 142], infiltrate: 1, follicles: [0.71], eccrine: 2 },
  /** Volar: thick compact corneum and long regular rete. A fingertip. */
  volar: { corneum: 46, compact: true, epidermis: 46, rete: [30, 48], spacing: [38, 52], infiltrate: 0.15, follicles: [], eccrine: 1 },
  /** Scalp: many follicles. */
  scalp: { corneum: 14, compact: false, epidermis: 34, rete: [8, 22], spacing: [80, 150], infiltrate: 0.3, follicles: [0.16, 0.38, 0.63, 0.86], eccrine: 1 },
  /** Eyelid: thin and quiet. */
  eyelid: { corneum: 10, compact: false, epidermis: 30, rete: [4, 14], spacing: [90, 170], infiltrate: 0.2, follicles: [0.82], eccrine: 1 },
  /** Shin: flattened rete with prominent vessels. */
  shin: { corneum: 18, compact: false, epidermis: 44, rete: [12, 34], spacing: [70, 120], infiltrate: 0.7, follicles: [], eccrine: 2 }
};

export function buildSection({
  width,
  height,
  seed = 7,
  site = 'trunk',
  surface = 40,
  scale = 1,
  dissolve = 0.45
}) {
  const p = { ...SITES[site] };
  const k = scale;
  const rnd = mulberry(seed * 9973 + 11);
  const pick = (arr) => Math.floor(rnd() * arr);
  const W = width;
  const H = height;
  const STEP = 2;
  const n = Math.ceil(W / STEP) + 41;
  const X0 = -40;

  /* Surface and dermo-epidermal junction, sampled every 2px. */
  const S = new Float32Array(n);
  const D = new Float32Array(n);

  const ridges = [];
  for (let x = X0 - 60; x < W + 120; ) {
    const gap = lerp(p.spacing[0], p.spacing[1], rnd()) * k;
    x += gap;
    ridges.push({ x, d: lerp(p.rete[0], p.rete[1], Math.pow(rnd(), 1.3)) * k, w: gap * lerp(0.29, 0.41, rnd()) });
  }

  const follicles = p.follicles.map((fx, i) => ({
    x: fx * W + (rnd() - 0.5) * 20,
    r: lerp(17, 22, rnd()) * k,
    lean: (i % 2 ? -1 : 1) * lerp(0.1, 0.24, rnd()),
    id: i
  }));

  for (let i = 0; i < n; i += 1) {
    const x = X0 + i * STEP;
    let s = surface + noise1(x / (420 * k), seed) * 13 * k + noise1(x / (120 * k), seed + 3) * 5 * k;
    if (p.compact) s += Math.sin(x / (21 * k)) * 3.2 * k;
    for (const f of follicles) {
      const u = (x - f.x) / (f.r * 1.5);
      s += Math.exp(-u * u) * 20 * k;
    }
    let d = p.corneum * k + p.epidermis * k * (1 + noise1(x / (200 * k), seed + 5) * 0.12);
    for (const r of ridges) {
      const u = Math.abs((x - r.x) / r.w);
      if (u < 2.2) d += r.d * Math.exp(-(u ** 3));
    }
    S[i] = s;
    D[i] = s + d + noise1(x / (17 * k), seed + 9) * 2 * k;
  }

  const idx = (x) => clamp((x - X0) / STEP, 0, n - 1.001);
  const sample = (arr, x) => {
    const t = idx(x);
    const i = Math.floor(t);
    return lerp(arr[i], arr[i + 1], t - i);
  };
  const surf = (x) => sample(S, x);
  const junc = (x) => sample(D, x);

  /* ---- epidermis: a jittered honeycomb whose corners are shared ---------- */
  const cells = [];
  const cw = 15.5 * k;
  const rows = [p.corneum * k - 2 * k];
  let depth = rows[0];
  const maxDepth = (p.corneum + p.epidermis + p.rete[1] + 30) * k;
  while (depth < maxDepth) {
    const t = clamp((depth - p.corneum * k) / (30 * k), 0, 1);
    depth += lerp(4.2, 13.4, smooth(t)) * k;
    rows.push(depth);
  }
  const corner = (r, j) => {
    const h1 = hash(r * 613 + j * 17, seed + 21) - 0.5;
    const h2 = hash(r * 401 + j * 29, seed + 22) - 0.5;
    const x = X0 + j * cw * 0.5 + h1 * cw * 0.46 + noise1(j * 0.21 + r * 3.1, seed + 23) * cw * 0.22;
    const rowH = (rows[r + 1] ?? rows[r] + 13 * k) - rows[r];
    const up = (j & 1) !== (r & 1);
    return [x, surf(x) + rows[r] + (up ? -0.21 : 0.21) * rowH + h2 * rowH * 0.42];
  };
  const cols = Math.ceil((W + 80) / cw) + 1;
  for (let r = 0; r < rows.length - 1; r += 1) {
    const o = r & 1;
    const rowH = rows[r + 1] - rows[r];
    for (let i = 0; i < cols; i += 1) {
      const j = 2 * i + o;
      const pts = [corner(r, j), corner(r, j + 1), corner(r, j + 2), corner(r + 1, j + 2), corner(r + 1, j + 1), corner(r + 1, j)];
      let cx = 0;
      let cy = 0;
      for (const q of pts) { cx += q[0] / 6; cy += q[1] / 6; }
      if (cx < -20 || cx > W + 20) continue;
      if (cy > junc(cx) - 5 * k) continue;
      const slope = (surf(cx + 6) - surf(cx - 6)) / 12;
      cells.push({
        pts, cx, cy,
        tone: hash(i + r * 97, seed + 31),
        nx: cx + (rnd() - 0.5) * 2 * k,
        ny: cy + (rnd() - 0.5) * 1.6 * k,
        nrx: lerp(4.9, 3.9, clamp(rowH / (13 * k), 0, 1)) * k * lerp(0.86, 1.14, rnd()),
        nry: clamp(rowH * 0.29, 1.1 * k, 3.9 * k) * lerp(0.86, 1.12, rnd()),
        rot: Math.atan(slope) + (rnd() - 0.5) * (rowH > 10 * k ? 1.4 : 0.2),
        granular: r > 0 && r < 4,
        flat: rowH < 6 * k
      });
    }
  }

  /* ---- basal layer: walk the junction by arc length ---------------------- */
  const basal = [];
  const dots = [];
  {
    let acc = 0;
    let dotAcc = 0;
    let count = 0;
    for (let i = 1; i < n - 1; i += 1) {
      const x = X0 + i * STEP;
      const dx = STEP;
      const dy = D[i] - D[i - 1];
      const ds = Math.hypot(dx, dy);
      acc += ds;
      dotAcc += ds;
      const len = Math.hypot(2 * STEP, D[i + 1] - D[i - 1]) || 1;
      const nx = (D[i + 1] - D[i - 1]) / len;
      const ny = -(2 * STEP) / len;
      while (acc > 6.7 * k) {
        acc -= 6.7 * k;
        count += 1;
        const off = lerp(5.6, 7.4, rnd()) * k;
        basal.push({
          x: x + nx * off, y: D[i] + ny * off,
          rot: Math.atan2(ny, nx) + (rnd() - 0.5) * 0.28,
          rx: lerp(4.4, 5.6, rnd()) * k, ry: lerp(2.3, 3, rnd()) * k,
          tone: rnd(), melanocyte: count % 11 === 6, cap: rnd() < 0.5,
          nx, ny
        });
      }
      while (dotAcc > 2.1 * k) {
        dotAcc -= 2.1 * k;
        const spread = (rnd() + rnd() - 1) * 2.6 * k;
        dots.push({ x: x + nx * spread * 0.6 + (rnd() - 0.5) * 2, y: D[i] - ny * (1.2 * k) + ny * spread, r: lerp(0.55, 1.75, Math.pow(rnd(), 2)) * k, tone: rnd(), a: lerp(0.45, 1, rnd()) });
      }
    }
  }

  /* ---- stratum corneum ---------------------------------------------------- */
  const strands = [];
  const nStrand = p.compact ? 15 : Math.max(4, Math.round(p.corneum / 3.1));
  for (let s = 0; s < nStrand; s += 1) {
    const t = s / (nStrand - 1);
    let x = -30 + rnd() * 40;
    while (x < W + 30) {
      const run = lerp(p.compact ? 160 : 70, p.compact ? 420 : 210, rnd()) * k;
      const drop = !p.compact && t < 0.25 && rnd() < 0.3;
      if (!drop) strands.push({ x0: x, x1: x + run, t, phase: s * Math.PI + (rnd() - 0.5) * 0.7, amp: (p.compact ? 0.8 : 2.3) * k, f: 1 / ((p.compact ? 26 : 13) * k), w: lerp(0.8, 1.9, rnd()) * k, tone: rnd() });
      x += run + (p.compact ? 1 : rnd() * 9 * k);
    }
  }
  const flakes = [];
  if (!p.compact) {
    const m = Math.round(W / (150 * k));
    for (let i = 0; i < m; i += 1) {
      const x = rnd() * W;
      flakes.push({ x, y: surf(x) - lerp(4, 22, Math.pow(rnd(), 1.6)) * k, len: lerp(14, 46, rnd()) * k, bend: (rnd() - 0.5) * 12 * k, rot: (rnd() - 0.5) * 0.5, w: lerp(0.8, 1.7, rnd()) * k, tone: rnd() });
    }
  }

  /* ---- dermis -------------------------------------------------------------- */
  const flow = (x, y) =>
    noise2(x / (210 * k), y / (90 * k), seed + 41) * 0.62 + noise2(x / (70 * k), y / (38 * k), seed + 43) * 0.3;
  const fadeStart = H * (1 - dissolve);
  const keep = (y) => (y < fadeStart ? 1 : Math.pow(clamp(1 - (y - fadeStart) / (H - fadeStart), 0, 1), 1.25));

  const fine = [];
  const nFine = Math.round((W * 48 * k) / (34 * k * k));
  for (let i = 0; i < nFine; i += 1) {
    const x = rnd() * (W + 40) - 20;
    const y = junc(x) + Math.pow(rnd(), 1.2) * 52 * k;
    if (y > H + 10 || rnd() > keep(y)) continue;
    fine.push({ x, y, a: flow(x, y) + (rnd() - 0.5) * 1.6, l: lerp(8, 24, rnd()) * k, w: lerp(0.8, 2.2, rnd()) * k, tone: rnd() });
  }

  const bundles = [];
  const area = Math.max(0, W * (H - surface - (p.corneum + p.epidermis) * k));
  const nBundle = Math.round(area / (190 * k * k));
  for (let i = 0; i < nBundle; i += 1) {
    const x = rnd() * (W + 200) - 120;
    const top = junc(clamp(x, 0, W)) + 20 * k;
    const y = lerp(top, H + 16, rnd());
    if (y < top || rnd() > keep(y)) continue;
    const deep = clamp((y - top) / (110 * k), 0, 1);
    const len = lerp(46, 190, rnd()) * k * lerp(0.6, 1, deep);
    const w = lerp(2.4, 10.5, Math.pow(rnd(), 1.5)) * k * lerp(0.55, 1, deep);
    const cross = rnd() < 0.16 ? (rnd() < 0.5 ? -1 : 1) * lerp(0.5, 1.1, rnd()) : 0;
    const pts = [];
    let px = x;
    let py = y;
    const ph = rnd() * 6.28;
    const steps = Math.max(4, Math.round(len / (9 * k)));
    let ok = true;
    for (let s = 0; s <= steps; s += 1) {
      pts.push([px, py]);
      const a = flow(px, py) + cross + Math.sin(s * 0.9 + ph) * 0.17;
      px += Math.cos(a) * 9 * k;
      py += Math.sin(a) * 9 * k;
      if (px > 0 && px < W && py < junc(px) + 7 * k) { ok = pts.length > 4; break; }
    }
    if (ok) bundles.push({ pts, w, tone: rnd(), t2: rnd(), y });
  }

  const fibro = [];
  const nFib = Math.round(area / (1500 * k * k));
  for (let i = 0; i < nFib; i += 1) {
    const x = rnd() * W;
    const y = lerp(junc(x) + 14 * k, H, rnd());
    if (rnd() > keep(y)) continue;
    fibro.push({ x, y, a: flow(x, y) + (rnd() - 0.5) * 0.4, rx: lerp(4.5, 8.5, rnd()) * k, ry: lerp(1.1, 2, rnd()) * k });
  }

  /* Vessels with cuffs of lymphocytes, just below the papillae and deeper. */
  const vessels = [];
  const lymph = [];
  const nearFollicle = (x, y, pad) => follicles.some((f) => Math.abs(x - (f.x + (y - surf(f.x)) * f.lean)) < f.r + pad);
  const nV = Math.max(2, Math.round(W / (190 * k)));
  for (let i = 0; i < nV; i += 1) {
    const x = ((i + 0.25 + rnd() * 0.5) / nV) * W;
    const plexus = rnd() < 0.62;
    const y = junc(x) + (plexus ? lerp(24, 46, rnd()) : lerp(90, 180, rnd())) * k;
    if (y > fadeStart + (H - fadeStart) * 0.4 || nearFollicle(x, y, 26 * k)) continue;
    const rx = lerp(9, 17, rnd()) * k;
    const ry = lerp(5, 9, rnd()) * k;
    const rot = (rnd() - 0.5) * 0.9;
    const reds = [];
    const nr = Math.round(lerp(3, 9, rnd()));
    for (let q = 0; q < nr; q += 1) {
      const a = rnd() * 6.28;
      const rr = Math.sqrt(rnd()) * 0.62;
      reds.push([Math.cos(a) * rx * rr, Math.sin(a) * ry * rr]);
    }
    const endo = [];
    const ne = Math.round(lerp(5, 8, rnd()));
    for (let q = 0; q < ne; q += 1) endo.push((q / ne) * 6.28 + rnd() * 0.5);
    vessels.push({ x, y, rx, ry, rot, reds, endo });
    const cuff = Math.round(lerp(10, 44, rnd()) * p.infiltrate);
    for (let q = 0; q < cuff; q += 1) {
      const a = rnd() * 6.28;
      const rr = 1.15 + Math.abs(rnd() + rnd() + rnd() - 1.5) * 1.7;
      const lx = x + Math.cos(a) * rx * rr * 1.12;
      const ly = y + Math.sin(a) * (ry + 4 * k) * rr;
      if (ly < junc(lx) + 4 * k || ly > H) continue;
      lymph.push({ x: lx, y: ly, r: lerp(2.5, 3.4, rnd()) * k, tone: rnd() });
    }
  }
  const strays = Math.round((W / (13 * k)) * p.infiltrate);
  for (let i = 0; i < strays; i += 1) {
    const x = rnd() * W;
    const y = junc(x) + lerp(5, 70, Math.pow(rnd(), 1.4)) * k;
    if (y < H && rnd() < keep(y)) lymph.push({ x, y, r: lerp(2.3, 3.1, rnd()) * k, tone: rnd() });
  }

  /* Eccrine coils: little rings of cuboidal cells. */
  const coils = [];
  for (let e = 0; e < p.eccrine; e += 1) {
    const gx = lerp(0.12, 0.9, (e + rnd() * 0.7) / p.eccrine) * W;
    const gy = junc(gx) + lerp(110, 170, rnd()) * k;
    if (gy > H - 50 * k || nearFollicle(gx, gy, 60 * k)) continue;
    const m = 4 + pick(3);
    for (let q = 0; q < m; q += 1) {
      const a = (q / m) * 6.28 + rnd();
      const rr = q === 0 ? 0 : lerp(19, 25, rnd()) * k;
      coils.push({ x: gx + Math.cos(a) * rr * 1.2, y: gy + Math.sin(a) * rr * 0.86, r: lerp(9, 12.5, rnd()) * k, sq: lerp(0.78, 1, rnd()), rot: rnd() * 3.1, m: 10 + pick(4), ph: rnd() * 6 });
    }
  }

  /* Follicles: a sheathed tube ending in a bulb around its dermal papilla. */
  for (const f of follicles) {
    f.y0 = surf(f.x);
    f.len = Math.min(H - f.y0 - 34 * k, 268 * k);
    f.axis = (t) => [f.x + t * f.len * f.lean + Math.sin(t * 2.6) * 7 * k * Math.sign(f.lean), f.y0 + t * f.len];
    /* Radius along the shaft: straight, then swelling, then closed. */
    f.rad = (t) => {
      const swell = Math.exp(-(((t - 0.9) / 0.085) ** 2)) * 0.52;
      const close = t > 0.9 ? Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.1) ** 2)) : 1;
      return f.r * (0.94 + 0.07 * Math.sin(t * 13 + f.id) + swell) * close;
    };
    f.cells = [];
    const rowsN = Math.floor(f.len / (5.2 * k));
    for (let i = 7; i < rowsN; i += 1) {
      const t = i / rowsN;
      const [cx, cy] = f.axis(t);
      const r = f.rad(t);
      const bulb = t > 0.79;
      for (const side of [-1, 1]) {
        if (r > 6 * k) f.cells.push({ x: cx + side * (r - 4.4 * k), y: cy, rx: 4 * k, ry: 2.1 * k, rot: side * 0.32 + f.lean, tone: rnd(), edge: true });
        const inner = r - 9.6 * k;
        if (inner > 5 * k && (i % 2 === 0 || bulb)) f.cells.push({ x: cx + side * inner + (rnd() - 0.5) * 2 * k, y: cy + 2 * k, rx: 3 * k, ry: 2.4 * k, rot: rnd() * 3, tone: rnd(), edge: bulb });
        if (bulb && inner > 11 * k) f.cells.push({ x: cx + side * (inner - 6 * k) + (rnd() - 0.5) * 2 * k, y: cy, rx: 2.9 * k, ry: 2.4 * k, rot: rnd() * 3, tone: rnd(), edge: true });
      }
    }
    const sy = f.y0 + 118 * k;
    const side = f.lean > 0 ? -1 : 1;
    f.seb = [];
    if (sy < fadeStart + 30 * k && f.len > 180 * k) {
      const [ax] = f.axis((sy - f.y0) / f.len);
      const cx = ax + side * (f.r + 27 * k);
      for (let gy = -3; gy <= 3; gy += 1) {
        for (let gx = -3; gx <= 3; gx += 1) {
          const ox = (gx + (gy & 1 ? 0.5 : 0)) * 14 * k + (rnd() - 0.5) * 3 * k;
          const oy = gy * 12 * k + (rnd() - 0.5) * 3 * k;
          if ((ox / (33 * k)) ** 2 + (oy / (41 * k)) ** 2 < 1) f.seb.push({ x: cx + ox, y: sy + oy + ox * side * -0.3, r: lerp(7.2, 8.6, rnd()) * k, tone: rnd() });
        }
      }
    }
  }

  return { W, H, k, S, D, n, X0, STEP, surf, junc, cells, basal, dots, strands, flakes, fine, bundles, fibro, vessels, lymph, coils, follicles, fadeStart, corneum: p.corneum * k, compact: p.compact, seed };
}

/* ------------------------------------------------------------------- paint */

const TAU = Math.PI * 2;
const tone = (arr, t) => arr[Math.min(arr.length - 1, Math.floor(t * arr.length))];

function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.2, rx), Math.max(0.2, ry), rot, 0, TAU);
}

/** Polygon as a soft blob: quadratic curves through edge midpoints. */
function blob(ctx, pts, cx, cy, inset) {
  const q = pts.map(([x, y]) => [lerp(x, cx, inset), lerp(y, cy, inset)]);
  ctx.beginPath();
  for (let i = 0; i < q.length; i += 1) {
    const a = q[i];
    const b = q[(i + 1) % q.length];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    if (i === 0) {
      const z = q[q.length - 1];
      ctx.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2);
    }
    // Two-thirds of the way to the corner keeps cells polygonal, not round.
    ctx.quadraticCurveTo(a[0], a[1], mx, my);
  }
  ctx.closePath();
}

function trace(ctx, scene, arr, { from = 0, close = null, dy = 0 } = {}) {
  ctx.beginPath();
  for (let i = from; i < scene.n; i += 1) {
    const x = scene.X0 + i * scene.STEP;
    if (i === from) ctx.moveTo(x, arr[i] + dy);
    else ctx.lineTo(x, arr[i] + dy);
  }
  if (close) close(ctx);
}

export function paintSection(ctx, scene, stain = 'he') {
  const c = STAINS[stain];
  const { W, H, k, S, D } = scene;
  const glow = c.additive;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  /* ---- dermis ground, dissolving toward the deep margin */
  ctx.save();
  trace(ctx, scene, D, { close: (g) => { g.lineTo(W + 60, H + 40); g.lineTo(-60, H + 40); g.closePath(); } });
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, c.dermis[0]);
  g.addColorStop(clamp(scene.fadeStart / H, 0, 0.98), c.dermis[0]);
  g.addColorStop(1, c.dermis[1]);
  ctx.fillStyle = g;
  ctx.fillRect(-60, 0, W + 120, H);

  /* fine papillary fibres */
  for (const f of scene.fine) {
    ctx.strokeStyle = tone(c.bundle, f.tone);
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = f.w;
    const dx = Math.cos(f.a) * f.l;
    const dy = Math.sin(f.a) * f.l;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.quadraticCurveTo(f.x + dx * 0.5 - dy * 0.18, f.y + dy * 0.5 + dx * 0.12, f.x + dx, f.y + dy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  /* reticular collagen: ribbon with a pale cleft, then its own fibres */
  const path = (pts, ox, oy) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + ox, pts[0][1] + oy);
    for (let i = 1; i < pts.length - 1; i += 1) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2 + ox;
      const my = (pts[i][1] + pts[i + 1][1]) / 2 + oy;
      ctx.quadraticCurveTo(pts[i][0] + ox, pts[i][1] + oy, mx, my);
    }
    const l = pts[pts.length - 1];
    ctx.lineTo(l[0] + ox, l[1] + oy);
  };
  for (const b of scene.bundles) {
    path(b.pts, 0, 0);
    ctx.strokeStyle = c.bundleEdge;
    ctx.lineWidth = b.w + 2.6 * k;
    ctx.stroke();
    ctx.strokeStyle = tone(c.bundle, b.tone);
    ctx.lineWidth = b.w;
    ctx.stroke();
    if (b.w > 3.6 * k) {
      ctx.lineWidth = 0.8 * k;
      ctx.strokeStyle = c.fibre;
      path(b.pts, 0, b.w * 0.24);
      ctx.stroke();
      ctx.strokeStyle = c.fibreLight;
      path(b.pts, 0, -b.w * 0.2);
      ctx.stroke();
      if (b.w > 7 * k) {
        ctx.strokeStyle = c.fibre;
        path(b.pts, 0, -b.w * 0.36);
        ctx.stroke();
      }
    }
  }

  /* fibroblasts */
  ctx.fillStyle = c.fibroblast;
  ctx.globalAlpha = glow ? 0.75 : 0.86;
  for (const f of scene.fibro) { ellipse(ctx, f.x, f.y, f.rx, f.ry, f.a); ctx.fill(); }
  ctx.globalAlpha = 1;

  /* eccrine coils */
  for (const e of scene.coils) {
    ctx.fillStyle = c.bundleEdge;
    ellipse(ctx, e.x, e.y, e.r + 3.4 * k, (e.r + 3.4 * k) * e.sq, e.rot);
    ctx.fill();
    ctx.fillStyle = c.gland;
    ellipse(ctx, e.x, e.y, e.r + 1.6 * k, (e.r + 1.6 * k) * e.sq, e.rot);
    ctx.fill();
    ctx.fillStyle = c.lumen;
    ellipse(ctx, e.x, e.y, e.r * 0.3, e.r * 0.26 * e.sq, e.rot);
    ctx.fill();
    for (let i = 0; i < e.m; i += 1) {
      const a = (i / e.m) * TAU + e.ph;
      const rr = i % 3 === 0 ? 0.58 : 0.84;
      const ux = Math.cos(a) * e.r * rr;
      const uy = Math.sin(a) * e.r * rr * e.sq;
      ctx.fillStyle = tone(c.nucleus, (i * 0.37) % 1);
      ellipse(ctx, e.x + ux * Math.cos(e.rot) - uy * Math.sin(e.rot), e.y + ux * Math.sin(e.rot) + uy * Math.cos(e.rot), 2.4 * k, 1.9 * k, a);
      ctx.fill();
    }
  }

  /* vessels */
  for (const v of scene.vessels) {
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.rot);
    ctx.fillStyle = c.bundleEdge;
    ellipse(ctx, 0, 0, v.rx + 3.2 * k, v.ry + 3.2 * k);
    ctx.fill();
    ctx.fillStyle = c.lumen;
    ctx.strokeStyle = c.wall;
    ctx.lineWidth = 1.9 * k;
    ellipse(ctx, 0, 0, v.rx, v.ry);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.redcell;
    for (const [rx, ry] of v.reds) {
      ctx.globalAlpha = 0.9;
      ellipse(ctx, rx, ry, 2.7 * k, 2.2 * k, rx);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.fibroblast;
    for (const a of v.endo) {
      ellipse(ctx, Math.cos(a) * v.rx, Math.sin(a) * v.ry, 3.8 * k, 1.4 * k, Math.atan2(v.ry * Math.cos(a), -v.rx * Math.sin(a)));
      ctx.fill();
    }
    ctx.restore();
  }

  /* lymphocytes */
  for (const l of scene.lymph) {
    if (glow) { ctx.globalAlpha = 0.22; ctx.fillStyle = tone(c.lymph, l.tone); ellipse(ctx, l.x, l.y, l.r * 1.9, l.r * 1.9); ctx.fill(); ctx.globalAlpha = 0.95; }
    ctx.fillStyle = tone(c.lymph, l.tone);
    ellipse(ctx, l.x, l.y, l.r, l.r * 0.94);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  /* follicles */
  for (const f of scene.follicles) {
    for (const s of f.seb) {
      ctx.fillStyle = c.foam;
      ctx.strokeStyle = c.foamEdge;
      ctx.lineWidth = 1.1 * k;
      ellipse(ctx, s.x, s.y, s.r, s.r * 0.9);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 0.6 * k;
      ellipse(ctx, s.x - s.r * 0.35, s.y - s.r * 0.2, s.r * 0.36, s.r * 0.32); ctx.stroke();
      ellipse(ctx, s.x + s.r * 0.38, s.y + s.r * 0.12, s.r * 0.36, s.r * 0.32); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = tone(c.nucleus, s.tone);
      ellipse(ctx, s.x, s.y + s.r * 0.12, 2.5 * k, 2.1 * k, s.tone * 3);
      ctx.fill();
    }
    const outline = (pad) => {
      ctx.beginPath();
      for (let i = 0; i <= 60; i += 1) { const t = i / 60; const [x, y] = f.axis(t); const px = x - f.rad(t) - pad; if (i) ctx.lineTo(px, y + (i === 60 ? pad : 0)); else ctx.moveTo(px, y); }
      for (let i = 60; i >= 0; i -= 1) { const t = i / 60; const [x, y] = f.axis(t); ctx.lineTo(x + f.rad(t) + pad, y + (i === 60 ? pad : 0)); }
      ctx.closePath();
    };
    outline(3.4 * k);
    ctx.fillStyle = c.bundleEdge;
    ctx.fill();
    outline(0);
    ctx.fillStyle = c.sheath;
    ctx.fill();
    for (const q of f.cells) {
      ctx.fillStyle = tone(q.edge ? c.basal : c.nucleus, q.tone);
      ctx.globalAlpha = q.edge ? 0.95 : 0.78;
      ellipse(ctx, q.x, q.y, q.rx, q.ry, q.rot);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const [bx, by] = f.axis(0.93);
    ctx.fillStyle = c.papillary;
    ellipse(ctx, bx, by, 6.6 * k, 11 * k, -f.lean);
    ctx.fill();
    ctx.fillStyle = c.fibroblast;
    for (let i = 0; i < 6; i += 1) { ellipse(ctx, bx + ((i % 2) - 0.5) * 5 * k, by + (i - 2.5) * 3.1 * k, 2.5 * k, 1.1 * k, 1.2 + i); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  /* ---- epidermis */
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < scene.n; i += 1) {
    const x = scene.X0 + i * scene.STEP;
    if (i === 0) ctx.moveTo(x, S[i] + scene.corneum * 0.7);
    else ctx.lineTo(x, S[i] + scene.corneum * 0.7);
  }
  for (let i = scene.n - 1; i >= 0; i -= 1) ctx.lineTo(scene.X0 + i * scene.STEP, D[i]);
  ctx.closePath();
  ctx.fillStyle = c.epidermis;
  ctx.fill();
  ctx.clip();

  for (const q of scene.cells) {
    blob(ctx, q.pts, q.cx, q.cy, q.flat ? 0.02 : 0.045);
    ctx.fillStyle = tone(c.cell, q.tone);
    ctx.fill();
  }
  for (const q of scene.cells) {
    if (glow) { ctx.globalAlpha = 0.2; ctx.fillStyle = tone(c.nucleus, q.tone); ellipse(ctx, q.nx, q.ny, q.nrx * 1.5, q.nry * 1.6, q.rot); ctx.fill(); }
    ctx.globalAlpha = q.flat ? 0.72 : 0.92;
    ctx.fillStyle = tone(c.nucleus, q.tone);
    ellipse(ctx, q.nx, q.ny, q.nrx, q.nry, q.rot);
    ctx.fill();
    if (!q.flat) {
      ctx.fillStyle = c.nucleolus;
      ctx.globalAlpha = 0.75;
      ellipse(ctx, q.nx + Math.cos(q.tone * 9) * 1.3 * k, q.ny + Math.sin(q.tone * 9) * 1.1 * k, 0.95 * k, 0.95 * k);
      ctx.fill();
    } else if (q.granular) {
      ctx.fillStyle = c.granule;
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < 5; i += 1) {
        const a = q.tone * 40 + i * 1.7;
        ellipse(ctx, q.nx + Math.cos(a) * 5.4 * k, q.ny + Math.sin(a * 1.7) * 1.7 * k, 0.72 * k, 0.6 * k);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;

  for (const b of scene.basal) {
    ctx.fillStyle = c.basalCell;
    ctx.globalAlpha = 0.7;
    ellipse(ctx, b.x, b.y, b.rx * 1.7, b.ry * 1.24, b.rot);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const b of scene.basal) {
    if (b.melanocyte) {
      ctx.fillStyle = c.halo;
      ellipse(ctx, b.x, b.y, 5.6 * k, 4.6 * k, b.rot);
      ctx.fill();
      ctx.fillStyle = tone(c.basal, b.tone);
      ellipse(ctx, b.x, b.y, 2.8 * k, 2.4 * k, b.rot);
      ctx.fill();
      continue;
    }
    if (glow) { ctx.globalAlpha = 0.24; ctx.fillStyle = tone(c.basal, b.tone); ellipse(ctx, b.x, b.y, b.rx * 1.5, b.ry * 1.8, b.rot); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = tone(c.basal, b.tone);
    ellipse(ctx, b.x, b.y, b.rx, b.ry, b.rot);
    ctx.fill();
    if (b.cap) {
      ctx.fillStyle = c.pigment;
      ellipse(ctx, b.x + b.nx * b.rx * 0.95, b.y + b.ny * b.rx * 0.95, 2 * k, 1.5 * k, b.rot + 1.57);
      ctx.fill();
    }
  }
  ctx.restore();

  /* ---- junction */
  if (c.junctionDots) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    trace(ctx, scene, D, { dy: 0.8 * k });
    ctx.strokeStyle = 'rgba(120,230,90,0.10)';
    ctx.lineWidth = 13 * k; ctx.stroke();
    ctx.strokeStyle = 'rgba(130,235,100,0.20)';
    ctx.lineWidth = 6 * k; ctx.stroke();
    ctx.strokeStyle = 'rgba(160,250,130,0.34)';
    ctx.lineWidth = 2.2 * k; ctx.stroke();
    for (const d of scene.dots) {
      ctx.globalAlpha = d.a;
      ctx.fillStyle = tone(c.junctionDots, d.tone);
      ellipse(ctx, d.x, d.y, d.r, d.r);
      ctx.fill();
    }
    ctx.restore();
  } else {
    trace(ctx, scene, D, { dy: 0.4 * k });
    ctx.strokeStyle = c.junction;
    ctx.lineWidth = 1.2 * k;
    ctx.stroke();
  }

  /* ---- stratum corneum */
  ctx.beginPath();
  for (let i = 0; i < scene.n; i += 1) {
    const x = scene.X0 + i * scene.STEP;
    if (i === 0) ctx.moveTo(x, S[i]);
    else ctx.lineTo(x, S[i]);
  }
  for (let i = scene.n - 1; i >= 0; i -= 1) ctx.lineTo(scene.X0 + i * scene.STEP, S[i] + scene.corneum);
  ctx.closePath();
  ctx.fillStyle = c.corneumFill;
  ctx.fill();
  for (const s of scene.strands) {
    ctx.beginPath();
    const st = 4 * k;
    let first = true;
    for (let x = s.x0; x <= s.x1; x += st) {
      const env = Math.sin(clamp((x - s.x0) / (s.x1 - s.x0), 0, 1) * Math.PI);
      const y = scene.surf(x) + s.t * scene.corneum + Math.sin(x * s.f + s.phase) * s.amp * (0.45 + 0.55 * env);
      if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = tone(c.corneum, s.tone);
    ctx.globalAlpha = lerp(0.62, 0.95, s.t);
    ctx.lineWidth = s.w;
    ctx.stroke();
  }
  for (const f of scene.flakes) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.beginPath();
    ctx.moveTo(-f.len / 2, 0);
    ctx.quadraticCurveTo(0, f.bend, f.len / 2, 0);
    ctx.strokeStyle = tone(c.corneum, f.tone);
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = f.w;
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  /* ---- hair shafts leave the skin and cross into clear glass */
  for (const f of scene.follicles) {
    const up = 96 * k;
    const hair = (w, col, from) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      const [sx, sy] = f.axis(from);
      ctx.moveTo(sx, sy);
      for (let t = from; t >= 0; t -= 0.04) { const [x, y] = f.axis(t); ctx.lineTo(x, y); }
      ctx.quadraticCurveTo(f.x - up * 0.45 * f.lean, f.y0 - up * 0.5, f.x - up * f.lean * 2.1, f.y0 - up);
      ctx.stroke();
    };
    hair(6.2 * k, c.hair[2], 0.84);
    hair(4.6 * k, c.hair[0], 0.84);
    hair(1.5 * k, c.hair[1], 0.8);
  }

  /* ---- unevenness of the stain itself */
  if (!glow) {
    ctx.globalCompositeOperation = 'source-atop';
    const r2 = mulberry(scene.seed + 99);
    for (let i = 0; i < Math.ceil(W / 240); i += 1) {
      const x = r2() * W;
      const y = lerp(H * 0.2, H * 0.9, r2());
      const r = lerp(120, 300, r2());
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      const cool = r2() < 0.5;
      gr.addColorStop(0, cool ? 'rgba(120,100,200,0.10)' : 'rgba(240,90,130,0.10)');
      gr.addColorStop(1, 'rgba(240,90,130,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  ctx.restore();
}

/** Subcutaneous fat: the deepest layer, used once, at the foot of every page. */
export function paintFat(ctx, { width, height, seed = 3, scale = 1 }, stain = 'he') {
  const c = STAINS[stain];
  const rnd = mulberry(seed * 131 + 5);
  const k = scale;
  const cw = 46 * k;
  const ch = 38 * k;
  const jit = (r, j) => {
    const x = j * cw * 0.5 + (hash(r * 71 + j * 13, seed) - 0.5) * cw * 0.42;
    const up = (j & 1) !== (r & 1);
    return [x - cw, r * ch + (up ? -0.17 : 0.17) * ch + (hash(r * 37 + j * 91, seed + 1) - 0.5) * ch * 0.42];
  };
  ctx.save();
  ctx.lineJoin = 'round';
  const rows = Math.ceil(height / ch) + 2;
  const cols = Math.ceil(width / cw) + 4;
  for (let r = -1; r < rows; r += 1) {
    const o = ((r % 2) + 2) % 2;
    for (let i = 0; i < cols; i += 1) {
      const j = 2 * i + o;
      const pts = [jit(r, j), jit(r, j + 1), jit(r, j + 2), jit(r + 1, j + 2), jit(r + 1, j + 1), jit(r + 1, j)];
      let cx = 0;
      let cy = 0;
      for (const q of pts) { cx += q[0] / 6; cy += q[1] / 6; }
      blob(ctx, pts, cx, cy, 0.0);
      ctx.fillStyle = c.fat;
      ctx.fill();
      ctx.strokeStyle = c.fatEdge;
      ctx.lineWidth = lerp(1, 2.2, rnd()) * k;
      ctx.stroke();
      if (rnd() < 0.3) {
        const q = pts[Math.floor(rnd() * 6)];
        ctx.fillStyle = tone(c.nucleus, rnd());
        ellipse(ctx, lerp(q[0], cx, 0.1), lerp(q[1], cy, 0.1), 4.2 * k, 1.7 * k, rnd() * 3);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
