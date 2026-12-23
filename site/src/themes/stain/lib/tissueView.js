import { paintDermoscopy } from './dermoscopy.js';
import { buildSection, paintSection, paintFat } from './tissue.js';

const idle = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 700 }) : setTimeout(fn, 60));
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDark = () => document.documentElement.dataset.stain === 'if';

function fit(canvas, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, 4096 / w);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return ctx;
}

/** Redraw when the width really changes (mobile toolbars only change height). */
function onWidth(el, draw) {
  let last = 0;
  let timer = 0;
  const ro = new ResizeObserver(([entry]) => {
    const w = Math.round(entry.contentRect.width);
    if (!w || Math.abs(w - last) < 2) return;
    const first = last === 0;
    last = w;
    clearTimeout(timer);
    if (first) draw();
    else timer = setTimeout(draw, 140);
  });
  ro.observe(el);
  return () => { ro.disconnect(); clearTimeout(timer); };
}

/**
 * Draw a section into `.tissue` (two stacked canvases, one per stain) and run
 * its lens. Each stain is painted once; the lens is only a clip-path on the
 * upper canvas, so moving it costs nothing.
 *
 * data-site, data-seed, data-surface, data-scale   the drawing
 * data-aged                                        paint the light stain faded
 * data-lens="roam"                                 lens always on; drifts once, then stays put
 */
export function mountTissue(el) {
  const he = el.querySelector('.tissue__he');
  const fl = el.querySelector('.tissue__if');
  const lens = el.querySelector('.lens');
  if (!he || !fl) return () => {};
  const roam = el.dataset.lens === 'roam';
  let scene = null;
  let raf = 0;
  let seen = true;
  let held = false;
  let gone = false;
  const at = { x: 0, y: 0 };
  const to = { x: 0, y: 0 };
  /* The opening drift: once, under five seconds, then the lens rests. */
  const DRIFT = 3400;
  let born = 0;
  let touched = false;
  let lr = 0;

  const place = () => {
    el.style.setProperty('--lx', `${at.x.toFixed(1)}px`);
    el.style.setProperty('--ly', `${at.y.toFixed(1)}px`);
    if (lens) lens.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
  };

  /* It travels along the junction, where the two stains differ most. */
  const drift = (t) => {
    const e = t * t * (3 - 2 * t);
    const { W, H } = scene;
    const end = W < 640 ? 0.66 : 0.6;
    to.x = W * (0.24 + (end - 0.24) * e);
    to.y = Math.min(scene.junc(to.x) - 6, H - lr - 8);
  };

  const draw = () => {
    if (gone) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const narrow = w < 640;
    const scale = Number(el.dataset.scale || 1) * (narrow ? 0.82 : w > 1700 ? 1.15 : 1);
    scene = buildSection({
      width: w,
      height: h,
      seed: Number(el.dataset.seed || 7),
      site: el.dataset.site || 'trunk',
      surface: Number(el.dataset.surface || 36) * (narrow ? 0.86 : 1),
      scale
    });
    const light = el.dataset.aged !== undefined ? 'faded' : 'he';
    const jobs = [() => paintSection(fit(he, w, h), scene, light), () => paintSection(fit(fl, w, h), scene, 'if')];
    if (isDark()) jobs.reverse();
    jobs[0]();
    el.classList.add('is-ready');
    idle(() => { if (!gone) jobs[1](); });
    if (roam) {
      lr = Math.round(Math.min(126, w * 0.19, h * 0.34));
      el.style.setProperty('--lr', `${lr}px`);
      if (touched) {
        at.x = to.x = Math.min(at.x, w);
        at.y = to.y = Math.min(at.y, h);
      } else {
        const done = still() || (born && performance.now() - born > DRIFT);
        drift(done ? 1 : 0);
        at.x = to.x;
        at.y = to.y;
        if (!born) born = performance.now();
      }
    }
    place();
    wake();
  };

  const tick = (now) => {
    raf = 0;
    if (gone || !seen || !scene) return;
    const drifting = roam && !touched && !still() && now - born < DRIFT;
    if (drifting) drift(Math.max(0, (now - born) / DRIFT));
    const k = still() ? 1 : touched ? 0.24 : 0.09;
    at.x += (to.x - at.x) * k;
    at.y += (to.y - at.y) * k;
    place();
    if (drifting || Math.hypot(to.x - at.x, to.y - at.y) > 0.3) wake();
  };
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  const move = (event) => {
    const b = el.getBoundingClientRect();
    to.x = event.clientX - b.left;
    to.y = event.clientY - b.top;
    if (!roam && !held) {
      at.x = to.x;
      at.y = to.y;
      el.style.setProperty('--lr', `${Math.round(Math.min(64, b.height * 0.42))}px`);
      el.classList.add('is-lit');
    }
    held = true;
    touched = true;
    wake();
  };
  const leave = () => {
    held = false;
    if (!roam) { el.classList.remove('is-lit'); el.style.setProperty('--lr', '0px'); }
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerdown', move);
  el.addEventListener('pointerleave', leave);
  el.addEventListener('pointercancel', leave);

  const io = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); });
  io.observe(el);
  const stop = onWidth(el, draw);
  wake();

  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    stop();
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerdown', move);
    el.removeEventListener('pointerleave', leave);
    el.removeEventListener('pointercancel', leave);
  };
}

/** Where the hero lens is now, in viewport pixels; used to open the other stain from it. */
export function lensOrigin(el) {
  const lens = el?.querySelector('.lens');
  if (!lens) return null;
  const b = lens.getBoundingClientRect();
  if (b.bottom < 0 || b.top > innerHeight || !b.width) return null;
  return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2 };
}

export function mountScope(el) {
  const canvas = el.querySelector('canvas');
  return onWidth(el, () => {
    const w = el.clientWidth;
    if (w) paintDermoscopy(fit(canvas, w, w), w);
  });
}

export function mountFat(el) {
  const canvas = el.querySelector('canvas');
  const draw = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w && h) paintFat(fit(canvas, w, h), { width: w, height: h, scale: w < 640 ? 0.8 : 1 }, isDark() ? 'if' : 'he');
  };
  const stop = onWidth(el, draw);
  window.addEventListener('stainchange', draw);
  return () => { stop(); window.removeEventListener('stainchange', draw); };
}
