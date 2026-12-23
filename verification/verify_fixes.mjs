// Run after an Astro production build: node verification/verify_fixes.mjs
// Uses the site's Playwright installation, an ephemeral loopback origin and isolated contexts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { startServer } from './local_worker_server.mjs';
const require = createRequire(new URL('../site/package.json', import.meta.url));
// The project declares @playwright/test; a minimal review checkout can use playwright-core.
let playwright;
try { playwright = require.resolve('@playwright/test'); } catch { playwright = require.resolve('playwright-core'); }
const { chromium } = require(playwright);
const requests = [];
const server = await startServer(0, (req) => requests.push(new URL(req.url).pathname));
const { base } = server;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1'] });
const themes = ['console', 'clinic', 'stain'];
const errors = [];
async function page(options = {}) {
  const p = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 }, ...options });
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => errors.push(`${p.url()}: ${e.message}`));
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text());
  });
  return p;
}
const settle = async (p) => {
  await p.waitForLoadState('load');
  await p.waitForFunction(() => !document.querySelector('astro-island[client="load"][ssr]'));
  await p.evaluate(() => document.fonts.ready);
};
const go = async (p, path) => { const result = await p.goto(base + path); await settle(p); return result; };
const size = (p, width, height = 900) => p.setViewportSize({ width, height });
const theme = (p) => p.locator('html').getAttribute('data-site-theme');
const cookie = async (p) => (await p.context().cookies()).find((c) => c.name === 'rf_theme')?.value;
const nav = async (p, action) => { const [r] = await Promise.all([p.waitForNavigation(), action()]); await settle(p); return r; };
const focused = (p, selector) => p.waitForFunction((sel) => document.activeElement.matches(sel), selector);
const twice = (p) => p.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
const dist = new URL('../site/dist/', import.meta.url);
const exists = (file) => fs.existsSync(new URL(file, dist));
if (!exists('style.css')) console.warn('Asset not supplied: /style.css; checking compiled component CSS only.');

try {
  // Exercise an actual v2 -> v3 upgrade, not a mock CacheStorage implementation.
  const p = await page({ serviceWorkers: 'allow', reducedMotion: 'no-preference' });
  await p.goto(base + '/favicon.svg');
  await p.evaluate(async () => {
    await (await caches.open('rf-site-static-v2')).put('/', new Response('retired homepage'));
    await caches.open('unrelated-cache');
  });
  await go(p, '/v/clinic/');
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.waitForFunction(async () => !(await caches.has('rf-site-static-v2')));
  assert.equal(await cookie(p), undefined);
  assert(!requests.includes('/'), 'install requested the homepage');
  assert(await p.evaluate(async () => (await caches.has('unrelated-cache')) && !(await caches.match('/'))));
  const first = await go(p, '/');
  assert.equal(first.headers()['x-site-theme'], await cookie(p));
  assert.equal(first.headers()['cache-control'], 'private, no-store');
  assert.match(first.headers().vary, /accept-encoding/i);
  const cdp = await p.context().newCDPSession(p);
  for (let i = 0; i < 5; i++) {
    const before = await theme(p);
    await p.reload(); await settle(p); assert.equal(await theme(p), before);
    await nav(p, () => cdp.send('Page.reload', { ignoreCache: true }));
    assert.notEqual(await theme(p), before); assert.equal(await theme(p), await cookie(p));
  }
  const before = await cookie(p);
  await p.evaluate(() => Promise.all([fetch('/contact', { headers: { 'Cache-Control': 'no-cache' } }),
    fetch('/apps?theme=random'), fetch('/about?theme=random', { method: 'HEAD' })]).then(() => true));
  assert.equal(await cookie(p), before);
  assert(await p.evaluate(async () => !(await caches.match('/'))));
  await go(p, '/about?theme=stain&x=1&x=2#cv');
  for (const [i, name] of themes.entries()) {
    await p.locator('.rf-ts__trigger').click();
    assert(await p.locator('.rf-ts__hint').isVisible());
    await nav(p, () => p.locator('.rf-ts__option').nth(i).click());
    assert.equal(p.url(), base + '/about?x=1&x=2#cv'); assert.equal(await cookie(p), name);
  }
  assert.equal((await go(p, '/missing?ref=1')).status(), 404);
  await p.locator('.rf-ts__trigger').click();
  const missing = await nav(p, () => p.locator('.rf-ts__option').first().click());
  assert.equal(missing.status(), 404); assert.equal(p.url(), base + '/missing?ref=1');
  assert.equal(await theme(p), 'console'); assert(!missing.headers()['last-modified']);
  await p.context().setOffline(true);
  const offline = await p.goto(base + '/', { timeout: 3000 }).catch(() => null);
  assert(!offline || !offline.ok(), 'offline homepage served stale HTML');
  await p.close();
  console.log('PASS service-worker upgrade, reloads, cookies, switching, 404 and offline');

  for (const [i, name] of themes.entries()) {
    const q = await page({ viewport: { width: 568, height: 320 } });
    await q.context().addCookies([{ name: 'rf_theme', value: 'clinic', url: base }]);
    await go(q, `/v/${name}/about/?src=a#cv`);
    const trigger = q.locator('.rf-ts__trigger'); await trigger.focus(); await q.keyboard.press('Enter');
    await focused(q, '.rf-ts__option[aria-checked=true]');
    assert.equal(await q.locator('.rf-ts__hint').count(), 0);
    const box = await q.locator('.rf-ts__panel').boundingBox(); assert(box.y >= 0 && box.y + box.height <= 320);
    for (const [key, expected] of [['Home',0], ['ArrowLeft',2], ['ArrowRight',0], ['End',2], ['ArrowDown',0], ['ArrowUp',2]]) {
      await q.keyboard.press(key);
      await focused(q, `.rf-ts__option:nth-child(${expected + 1})[tabindex="0"]`);
      assert.equal(await q.locator('.rf-ts__option[tabindex="0"]').count(), 1);
    }
    await q.keyboard.press('Escape'); await focused(q, '.rf-ts__trigger');
    await trigger.click(); await nav(q, () => q.locator('.rf-ts__option').nth((i + 1) % 3).click());
    assert.equal(q.url(), `${base}/v/${themes[(i + 1) % 3]}/about/?src=a#cv`);
    assert.equal(await cookie(q), 'clinic'); await q.close();
  }
  const touch = await page({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  await go(touch, '/v/clinic/');
  for (let i = 0; i < 3; i++) {
    const next = touch.locator('[aria-label="Next illustration"]');
    const rect = await next.boundingBox();
    assert(await touch.evaluate(() => {
      const trigger = document.querySelector('.rf-ts__trigger').getBoundingClientRect();
      return ['[aria-label="Next illustration"]', '.plate-note'].every((sel) =>
        document.querySelector(sel).getBoundingClientRect().right < trigger.left);
    }));
    await touch.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await touch.waitForFunction((n) => document.querySelector('.plate-controls').textContent.includes(`0${n}`), (i + 1) % 3 + 1);
    assert.equal(await touch.locator('.rf-ts__trigger').getAttribute('aria-expanded'), 'false');
  }
  await go(touch, '/v/clinic/contact/');
  await touch.fill('[name=subject]', 'My own subject');
  for (const i of [0,1,1]) await touch.locator('.tags button').nth(i).tap();
  assert.equal(await touch.inputValue('[name=subject]'), 'My own subject');
  await go(touch, '/v/console/'); await touch.locator('.header-menu').tap();
  await focused(touch, '.header-drawer a');
  for (const key of [...Array(10).fill('Tab'), ...Array(10).fill('Shift+Tab')]) {
    await touch.keyboard.press(key); assert(await touch.evaluate(() => !!document.activeElement.closest('.header-drawer')));
  }
  await touch.keyboard.press('Escape'); await focused(touch, '.header-menu');
  await touch.keyboard.press('Control+k'); await touch.fill('.palette-input', 'contact');
  await nav(touch, () => touch.keyboard.press('Enter'));
  assert.equal(new URL(touch.url()).pathname, '/v/console/contact'); await touch.close();
  console.log('PASS keyboard, landscape, preview isolation, touch, subject and drawer');

  const app = await page();
  await go(app, '/apps?theme=stain&src=a&src=b&filter=learning#top');
  await app.fill('[data-search-input]', 'slides');
  await app.waitForFunction(() => location.href.includes('q=slides'));
  assert.equal(await app.evaluate(() => location.href), base + '/apps?src=a&src=b&filter=learning&q=slides#top');
  await app.evaluate(() => { history.pushState(null, '', '?filter=games'); window.dispatchEvent(new PopStateEvent('popstate')); });
  assert.equal(await app.inputValue('[data-search-input]'), '');
  assert.equal(await app.locator('[data-filter=games]').getAttribute('aria-pressed'), 'true');
  await app.goBack(); await app.waitForFunction(() => document.querySelector('[data-search-input]').value === 'slides');
  await go(app, '/apps');
  for (const width of [1440,900,768,390]) {
    await size(app, width); await twice(app);
    await app.evaluate(() => {
      const links = document.querySelectorAll('.app h2 a');
      window.scrollTo(0, links[4].getBoundingClientRect().top + scrollY - 97);
      links[5].focus({ preventScroll: true });
    });
    await app.keyboard.press('Shift+Tab'); await twice(app);
    assert(await app.evaluate(() => {
      const link = document.querySelectorAll('.app h2 a')[4];
      return document.activeElement === link && link.getBoundingClientRect().top > document.querySelector('.toolbar').getBoundingClientRect().bottom;
    }), `toolbar overlap at ${width}`);
  }
  await app.close();
  for (const name of ['clinic','stain']) {
    const search = await page(); let count = 0;
    let release; const pending = new Promise((resolve) => { release = resolve; });
    await search.route('**/search-index.json', async (route) => {
      if (++count > 1) return route.continue();
      await pending; await route.fulfill({ status: 503, body: '' });
    });
    await go(search, `/v/${name}/about/`); assert.equal(count, 0);
    await search.keyboard.press('Control+k'); await search.locator('input:visible').first().fill('NOHARM');
    if (name === 'stain') await search.getByText('Loading catalog…').waitFor();
    release(); await search.getByRole('button', { name: 'Retry' }).click();
    await search.getByRole('option').filter({ hasText: 'NOHARM' }).waitFor(); assert.equal(count, 2);
    await search.locator('input:visible').first().fill('zzzznothing');
    await search.getByText(/Nothing matches|No results/).first().waitFor(); await search.close();
  }
  console.log('PASS query/hash, history, reverse Tab and search retry');

  const raw = await page({ javaScriptEnabled: false });
  await raw.goto(base + '/v/stain/research/'); const names = await raw.locator('.n-text').allTextContents();
  assert.equal(names.length, 54);
  for (const name of themes) {
    const r = await raw.goto(`${base}/v/${name}/contact/`);
    assert.match(r.headers()['content-security-policy'], /form-action 'self' mailto:/);
    assert.equal(await raw.locator('form').getAttribute('method'), 'post');
    assert.match(await raw.locator('form').getAttribute('action'), /^mailto:/);
    await raw.waitForLoadState('networkidle');
    const initial = raw.url(); const n = requests.length;
    const session = await raw.context().newCDPSession(raw);
    const protocols = [];
    await session.send('Page.enable');
    session.on('Page.frameRequestedNavigation', ({ url }) => protocols.push(new URL(url).protocol));
    await raw.fill('textarea', 'synthetic draft'); await raw.locator('button[type="submit"]').click();
    await raw.waitForTimeout(150); // no requestAnimationFrame callbacks when JS is disabled
    assert(protocols.includes('mailto:'), 'browser did not attempt the mailto handoff');
    await session.detach();
    assert.equal(raw.url(), initial); assert.equal(requests.length, n);
  }
  await raw.close();
  for (const mode of ['light','dark']) {
    const research = await page({ colorScheme: mode }); await go(research, '/v/stain/research/');
    assert.deepEqual(await research.locator('.n-text').allTextContents(), names);
    assert.equal(await research.locator('.p-btn').count(), 18);
    assert((await research.locator('.paper-hit').first().boundingBox()).width > 29);
    const colors = await research.evaluate(() => {
      const style = getComputedStyle(document.querySelector('.thread'));
      const rgb = (s) => s.match(/\d+/g).map(Number);
      const bg = rgb(getComputedStyle(document.body).backgroundColor);
      const fg = rgb(style.stroke).map((v,i) => Math.round(bg[i] + (v - bg[i]) * Number(style.strokeOpacity)));
      const luminance = (c) => c.map((v) => v / 255).reduce((a,v,i) => a + [0.2126,0.7152,0.0722][i] *
        (v <= 0.04045 ? v/12.92 : ((v + 0.055)/1.055)**2.4), 0);
      const [lo,hi] = [luminance(bg),luminance(fg)].sort((a,b) => a-b);
      return (hi+0.05)/(lo+0.05);
    });
    assert(colors >= 3); console.log('Thread contrast', mode, colors.toFixed(2));
    await research.getByRole('button', { name: 'List', exact: true }).click();
    await research.locator('.dial__more').click(); assert.equal(await research.locator('.dial__bar').count(), 54);
    await research.locator('.dial__bar').first().click();
    await research.getByRole('button', { name: 'Map', exact: true }).click();
    assert(await research.locator('.dial__svg').isVisible());
    await research.locator('.p-btn').first().focus(); await research.keyboard.press('ArrowRight');
    await research.keyboard.press('Enter'); await focused(research, '.paper h4 a'); await research.close();
  }
  for (const name of ['console','stain']) {
    const flags = await page();
    await flags.addInitScript(() => {
      for (const key of ['citationExport','coauthorNetwork','publicationTypeFilter']) localStorage.setItem('ff_' + key, 'false');
    });
    await go(flags, `/v/${name}/research/`);
    await flags.locator('astro-island[component-url*="ScholarFeedEnhanced"]').scrollIntoViewIfNeeded();
    await flags.waitForFunction(() => !document.querySelector('.network-btn, .dial, .export-btn, [aria-label^="Cite:"]'));
    await flags.close();
  }
  // Exercise the two citation dialogs and the actual Console file downloads.
  const citations = await page();
  for (const name of themes) {
    await go(citations, `/v/${name}/research/`);
    if (name === 'console') {
      await citations.locator('.network-btn').scrollIntoViewIfNeeded();
      await citations.waitForFunction(() => !document.querySelector('astro-island[client=visible][ssr]'));
      await citations.locator('.network-btn').click();
      const labels = await citations.locator('.network-graph text').allTextContents();
      assert(labels.some((label) => label.includes('Fathy')));
      assert(labels.some((label) => label.includes('Nateghi Haredasht')));
      assert.equal(await citations.locator('.network-names li').count(), 55);
      await size(citations, 390, 844);
      assert(await citations.locator('.network-names li').first().isVisible());
      await citations.locator('.network-btn').click(); await size(citations, 1440);
    }
    for (const [format, marker] of [['BibTeX', '@misc'], ['RIS', 'TY  - UNPB'], ['EndNote', '%0 Unpublished Work']]) {
      let text;
      if (name === 'console') {
        const paper = citations.locator('.scholar-item').filter({ hasText: 'NOHARM' });
        await paper.locator('.export-btn').click();
        const [file] = await Promise.all([citations.waitForEvent('download'),
          paper.getByRole('button', { name: format, exact: true }).click()]);
        text = fs.readFileSync(await file.path(), 'utf8');
        await paper.locator('.export-menu').waitFor({ state: 'detached' });
      } else {
        await citations.locator('button[aria-label*="NOHARM"]').first().click();
        const modal = citations.locator('dialog[open]');
        await modal.getByRole('button', { name: format, exact: true }).click();
        text = name === 'clinic' ? await modal.locator('textarea').inputValue() : await modal.locator('pre').innerText();
        await citations.keyboard.press('Escape'); await modal.waitFor({ state: 'hidden' });
      }
      assert(text.startsWith(marker) && text.includes('2512.01241') && text.includes('et al.'));
      assert(!/^(AU  - |%A |\s*author\s*=).*et al\./im.test(text));
    }
  }
  await citations.close();
  console.log('PASS nine citation exports and surname-first Console graph');

  // Validate the compiled output as well as the source-level policy tests.
  const index = JSON.parse(fs.readFileSync(new URL('search-index.json', dist), 'utf8'));
  assert.deepEqual(Object.keys(index), ['items']);
  const catalog = JSON.parse(fs.readFileSync(new URL('../site/src/data/apps.json', import.meta.url), 'utf8'));
  const unlisted = catalog.filter((item) => item.listed === false);
  const banned = /\b(?:astra|opus|claude|gpt|gemini|deepmind|openai|anthropic)\b/i;
  for (const { group, label, ...metadata } of index.items) {
    assert(!banned.test(JSON.stringify(metadata)));
    if (group !== 'Publications') assert(!banned.test(label));
  }
  for (const name of themes) {
    for (const path of ['', 'about/', 'apps/', 'research/', 'contact/', 'blog/', 'legacy/', '404/']) {
      const text = fs.readFileSync(new URL(`v/${name}/${path}index.html`, dist), 'utf8');
      for (const entry of unlisted) assert(!text.includes(entry.slug) && !text.includes(entry.href));
      const hrefs = text.match(/(?:href|src|action)="[^" ]*"/g) || [];
      assert(hrefs.every((link) => !banned.test(link)));
      assert(!/\b(?:DeepMind|OpenAI|Meta Platforms|Meta AI|Anthropic)\b/i.test(text));
    }
  }
  assert(exists('og-stain.png') && exists('og.svg'));
  const other = await page();
  for (const path of ['/apps/mindmaps/alopecia/', '/research/dermoscopy-llm-dashboard/']) {
    const r = await go(other, path); assert.equal(r.status(), 200); assert(!r.headers()['x-site-theme']);
    assert.equal(await other.locator('header.header-shell').count(), 1); assert.equal(await other.locator('.rf-ts').count(), 0);
    if (path.startsWith('/research/')) {
      if (exists('data/dermoscopy-llm-eval.json')) await other.locator('.llm-dashboard [role=tab]').first().waitFor();
      else console.warn('SKIP dashboard data rendering: missing dataset; routing tested.');
    }
  }
  await other.close(); assert.deepEqual(errors, []);
  console.log('PASS CSP, SSR order, visualization, flags and app routing; zero uncaught exceptions');
} finally {
  await browser.close(); server.close();
}
