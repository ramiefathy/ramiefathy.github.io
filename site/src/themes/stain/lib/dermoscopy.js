/**
 * A pigmented lesion as a dermatoscope shows it, drawn procedurally: reticular
 * network that thins toward the margin, an off-centre blotch with a blue-white
 * veil, peripheral globules on one side and streaks on the other.
 * An illustration, not an image of a patient or a diagnosis.
 */
function rng(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TAU = Math.PI * 2;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const SKIN = [246, 214, 206];
const TAN = [205, 146, 92];
const BROWN = [120, 68, 38];
const DARK = [54, 28, 34];

export function paintDermoscopy(ctx, size, seed = 9) {
  const rnd = rng(seed);
  const S = size;
  const c = S / 2;
  const waves = Array.from({ length: 5 }, (_, i) => ({ k: i + 2, a: (0.1 / (i + 1)) * (0.6 + rnd()), p: rnd() * TAU }));
  const margin = (th) => S * 0.352 * (1 + waves.reduce((s, w) => s + w.a * Math.sin(th * w.k + w.p), 0));
  /* 1 deep inside the lesion, falling to 0 just past its margin. */
  const inside = (x, y) => {
    const dx = x - c;
    const dy = (y - c) * 1.1;
    const q = Math.hypot(dx, dy) / margin(Math.atan2(dy, dx));
    return Math.min(1, Math.max(0, (1.12 - q) / 0.62));
  };

  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, c - 1, 0, TAU);
  ctx.clip();
  const bg = ctx.createRadialGradient(c * 0.86, c * 0.8, S * 0.06, c, c, c);
  bg.addColorStop(0, '#fbe6df');
  bg.addColorStop(0.72, rgba(SKIN, 1));
  bg.addColorStop(1, '#efc6bc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  /* background vessels */
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i += 1) {
    const a = rnd() * TAU;
    const r = S * (0.36 + rnd() * 0.12);
    const x = c + Math.cos(a) * r;
    const y = c + Math.sin(a) * r;
    ctx.strokeStyle = 'rgba(200,80,86,0.2)';
    ctx.lineWidth = S * 0.0028;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rnd() - 0.5) * S * 0.05, y + (rnd() - 0.5) * S * 0.05, x + (rnd() - 0.5) * S * 0.07, y + (rnd() - 0.5) * S * 0.07);
    ctx.stroke();
  }

  /* diffuse pigment */
  for (let i = 0; i < 1200; i += 1) {
    const x = c + (rnd() - 0.5) * S * 0.86;
    const y = c + (rnd() - 0.5) * S * 0.86;
    const m = inside(x, y);
    if (m <= 0.02) continue;
    const r = S * (0.03 + rnd() * 0.05);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const col = mix(TAN, BROWN, Math.min(1, m * m * 0.55 + rnd() * 0.12));
    g.addColorStop(0, rgba(col, 0.05 + m * 0.12));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* pigment network: a jittered honeycomb with shared corners */
  const w = S / 25;
  const h = w * 0.86;
  const pts = new Map();
  const corner = (row, j) => {
    const key = row * 1000 + j;
    if (!pts.has(key)) {
      const up = (j & 1) !== (row & 1);
      pts.set(key, [j * w * 0.5 + (rnd() - 0.5) * w * 0.42, row * h + (up ? -0.17 : 0.17) * h + (rnd() - 0.5) * h * 0.42]);
    }
    return pts.get(key);
  };
  const strut = (a, b) => {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const m = inside(mx, my);
    if (m <= 0.03) return;
    const th = Math.atan2(my - c, mx - c);
    const heavy = 0.75 + 0.55 * Math.max(0, Math.sin(th - 0.6));
    ctx.strokeStyle = rgba(mix(BROWN, DARK, m * 0.7), 0.22 + m * 0.62);
    ctx.lineWidth = S * (0.0016 + 0.0098 * Math.pow(m, 1.15) * heavy) * (0.7 + rnd() * 0.6);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(mx + (rnd() - 0.5) * w * 0.16, my + (rnd() - 0.5) * w * 0.16, b[0], b[1]);
    ctx.stroke();
  };
  for (let r = 0; r < S / h + 1; r += 1) {
    for (let j = 0; j < (S / w) * 2 + 2; j += 1) {
      strut(corner(r, j), corner(r, j + 1));
      if ((j & 1) === (r & 1)) strut(corner(r, j), corner(r + 1, j));
    }
  }

  /* off-centre blotch, then a blue-white veil over part of it */
  const bx = c + S * 0.09;
  const by = c - S * 0.06;
  for (let i = 0; i < 46; i += 1) {
    const a = rnd() * TAU;
    const d = Math.sqrt(rnd()) * S * 0.1;
    const x = bx + Math.cos(a) * d * 1.25;
    const y = by + Math.sin(a) * d * 0.9;
    const r = S * (0.03 + rnd() * 0.04);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(DARK, 0.4));
    g.addColorStop(1, rgba(DARK, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const veil = ctx.createRadialGradient(bx + S * 0.03, by - S * 0.015, 0, bx + S * 0.03, by, S * 0.13);
  veil.addColorStop(0, 'rgba(150,168,214,0.62)');
  veil.addColorStop(0.6, 'rgba(136,152,204,0.3)');
  veil.addColorStop(1, 'rgba(136,152,204,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, S, S);

  /* peripheral globules, lower left */
  for (let i = 0; i < 38; i += 1) {
    const th = 2.05 + rnd() * 1.5;
    const r = margin(th) * (0.86 + rnd() * 0.26);
    ctx.fillStyle = rgba(mix(BROWN, DARK, rnd()), 0.86);
    ctx.beginPath();
    ctx.ellipse(c + Math.cos(th) * r, c + (Math.sin(th) * r) / 1.1, S * (0.0055 + rnd() * 0.008), S * (0.005 + rnd() * 0.0068), rnd() * 3, 0, TAU);
    ctx.fill();
  }
  /* streaks, upper right */
  for (let i = 0; i < 15; i += 1) {
    const th = -1.3 + i * 0.085 + (rnd() - 0.5) * 0.11;
    const r0 = margin(th) * (0.7 + rnd() * 0.1);
    const r1 = margin(th) * (0.96 + rnd() * 0.2);
    ctx.strokeStyle = rgba(mix(BROWN, DARK, 0.6), 0.78);
    ctx.lineWidth = S * (0.005 + rnd() * 0.004);
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(th) * r0, c + (Math.sin(th) * r0) / 1.1);
    ctx.lineTo(c + Math.cos(th) * r1, c + (Math.sin(th) * r1) / 1.1);
    ctx.stroke();
  }

  /* lens falloff */
  const rim = ctx.createRadialGradient(c, c, c * 0.7, c, c, c);
  rim.addColorStop(0, 'rgba(50,20,40,0)');
  rim.addColorStop(1, 'rgba(70,24,48,0.13)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, S, S);
  ctx.restore();
}
