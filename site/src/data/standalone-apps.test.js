import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const asset = (app, file) => readFileSync(new URL(`../../public/apps/${app}/${file}`, import.meta.url), 'utf8');
const windows = [];
function page(app) {
  const { window: w } = new JSDOM(asset(app, 'index.html'), {
    url: `https://example.org/apps/${app}/`, runScripts: 'outside-only'
  });
  windows.push(w);
  w.scrollTo = () => {};
  return w;
}
function start(w, extra = '') {
  const code = [...w.document.scripts].map((script) => script.textContent).join('\n;\n');
  const result = w.eval(code + '\n;' + extra);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  return result;
}
afterEach(() => {
  windows.splice(0).forEach((w) => w.close());
  vi.useRealTimers();
});

describe('Diloti', () => {
  it('scores declaration-backed replies finitely and chooses the seed-39 sweep', () => {
    const w = page('diloti');
    start(w);
    const D = w.Diloti;
    const r = D.rng(39);
    const st = D.newRound(0, r);
    D.applyMove(st, D.generateMoves(st, 1).find((m) => m.key === '5H|capture|||3'));
    D.applyMove(st, D.generateMoves(st, 0).find((m) => m.key === '8S|group|10||1,2,4'));
    const options = D.evaluateMoves(st, 1, 'hard', D.rng(777));
    expect(options.length).toBeGreaterThan(1);
    expect(options.every(({ s }) => Number.isFinite(s))).toBe(true);
    const reply = D.chooseMove(st, 1, 'hard', D.rng(3));
    expect(reply.card.id).toBe('10D');
    expect(D.applyMove(st, reply).xeri).toBe(true);
  });
  it.each([300, 900])('pauses the AI at %i ms and resumes exactly once', (elapsed) => {
    vi.useFakeTimers();
    const w = page('diloti');
    w.setTimeout = setTimeout;
    w.clearTimeout = clearTimeout;
    // The first random value on new game makes the human the dealer.
    start(w);
    const game = w.__diloti;
    game.open();
    const rng = w.Diloti.rng(1);
    w.Math.random = vi.fn(rng).mockReturnValueOnce(0.1);
    game.R.home.querySelector('[data-act="new"]').click();
    const st = game.get().st;
    expect(st.turn).toBe(1);
    vi.advanceTimersByTime(elapsed);
    const preview = game.ui.preview;
    expect(!!preview).toBe(elapsed > 700);
    game.R.bMenu.click();
    vi.advanceTimersByTime(5000);
    expect(st.history).toHaveLength(0);
    expect(game.ui.preview).toBe(preview);
    game.R.modal.querySelector('[data-act="close-modal"]').click();
    vi.advanceTimersByTime(5000);
    expect(st.history).toHaveLength(1);
    if (preview) expect(st.history[0].card.id).toBe(preview.m.card.id);
  });
  it('offers partial and full takes and blocks impossible scores on both sides', () => {
    const w = page('diloti');
    start(w);
    const byId = (id) => w.document.getElementById(id);
    byId('presets').querySelector('[data-p="2"]').click();
    expect(byId('labResult').querySelectorAll('.opt')).toHaveLength(3);
    const valid = { cards: 26, aces: 2, ten: 'you', two: 'opp', xy: 1, xo: 0 };
    expect(w.__roundScore(valid).split).toBe(true);
    expect(w.__roundScore({ ...valid, cards: 52 })).toBeNull();
    expect(w.__roundScore({ ...valid, cards: 0, aces: 0, ten: 'opp' })).toBeNull();
    expect(w.__roundScore({ ...valid, cards: 0, aces: 0, ten: 'opp', xy: 0 }).ty).toBe(0);
    byId('cardsYou').value = '0';
    byId('cardsYou').dispatchEvent(new w.Event('input'));
    expect(byId('addRound').disabled).toBe(true);
    byId('addRound').click();
    expect(JSON.parse(w.localStorage.getItem('diloti-game')).n).toBe(0);
  });
});

describe('Countcraft learning progress', () => {
  const app = 'countcraft-blackjack-academy';
  const key = 'countcraft-academy-v2';
  it('preserves incompatible profiles across two visits until confirmed recovery', () => {
    let raw = JSON.stringify({ version: 2, xp: 250, lessons: Array(11).fill({ passed: true }) }, null, 2);
    const original = raw;
    for (let i = 0; i < 2; i++) {
      const w = page(app);
      w.localStorage.setItem(key, raw);
      start(w);
      w.dispatchEvent(new w.Event('pagehide'));
      expect(w.document.querySelector('#saveRecovery').hidden).toBe(false);
      expect(w.CountcraftDiagnostics.getSummary().saved).toBe(false);
      const blob = vi.fn(() => 'blob:example');
      w.URL.createObjectURL = blob;
      w.URL.revokeObjectURL = vi.fn();
      w.HTMLAnchorElement.prototype.click = () => {};
      w.document.querySelector('#downloadOriginal').click();
      expect(blob.mock.calls[0][0].size).toBe(Buffer.byteLength(original));
      raw = w.localStorage.getItem(key);
      expect(raw).toBe(original);
    }
  });
  it('migrates a compatible profile and covers unseen skills while preserving due reviews', () => {
    const w = page(app);
    w.localStorage.setItem('countcraft-academy-v1', JSON.stringify({ version: 1, xp: 250, lessons: Array(12).fill({}) }));
    const L = start(w, 'Learning');
    expect(JSON.parse(w.localStorage.getItem(key)).xp).toBe(250);
    expect(w.CountcraftDiagnostics.runChecks().every((x) => x.pass)).toBe(true);
    const m = L.fresh();
    let now = Date.now();
    for (let round = 0; round < 13; round++) {
      const selected = L.targets(m, 3, now);
      for (let i = 0; i < 9; i++) L.record(m, selected[i % 3], true, { now: ++now });
    }
    expect(Object.values(m.skills).filter((s) => s.attempts)).toHaveLength(15);
    const fresh = L.fresh();
    for (const skill of ['decks', 'crowd', 'running']) L.record(fresh, skill, false, { now });
    expect(L.targets(fresh, 3, now + L.DAY).sort()).toEqual(['crowd', 'decks', 'running']);
  });
});

describe('DermatoTarget Atlas', () => {
  const app = 'dermatotarget-atlas';
  it('preserves the selected disease and anchor on all 600 pair URLs', () => {
    const w = page(app);
    const targets = JSON.parse(asset(app, 'data/targets.json'));
    // Keep lazy evidence requests pending. The selected header must be correct immediately.
    w.fetch = () => new Promise(() => {});
    const { DB, views, targetHref } = w.eval(asset(app, 'app.js') + '\n;({DB,views,targetHref})');
    DB.targets = targets;
    DB.meta = JSON.parse(asset(app, 'data/meta.json'));
    expect(targets).toHaveLength(600);
    for (const target of targets) {
      const query = new URLSearchParams({ d: target.disease_key });
      const view = views.target(target.gene, query);
      expect(!!view.querySelector('h1 .anchor-flag')).toBe(target.is_anchor);
      expect(view.querySelector('[aria-current="page"]').getAttribute('href')).toBe(targetHref(target));
      expect(view.querySelector('h2').textContent).toContain(target.disease_name);
    }
  }, 20000);
  it('groups readiness tiers in both directions', () => {
    const w = page(app);
    w.fetch = () => new Promise(() => {});
    const { DB, views } = w.eval(asset(app, 'app.js') + '\n;({DB,views})');
    DB.diseases = JSON.parse(asset(app, 'data/diseases.json'));
    const all = JSON.parse(asset(app, 'data/targets.json'));
    DB.targets = ['supported', 'robust', 'tentative'].map((tier) => all.find((t) => t.readiness.tier === tier));
    const view = views.targets();
    const sort = () => [...view.querySelectorAll('th')].find((th) => th.textContent.includes('Readiness')).click();
    const tiers = () => [...view.querySelectorAll('tbody .tier')].map((cell) => cell.textContent);
    sort();
    expect(tiers()).toEqual(['tentative', 'supported', 'robust']);
    sort();
    expect(tiers()).toEqual(['robust', 'supported', 'tentative']);
  });
});
