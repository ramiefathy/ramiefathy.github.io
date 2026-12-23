// Optional layout / axe gate after building site/dist. Requires axe-core.
// node verification/verify_matrix.mjs  (uses the same browser as verify_fixes)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { startServer } from './local_worker_server.mjs';
const require = createRequire(new URL('../site/package.json', import.meta.url));
const axe = process.env.AXE_PATH || require.resolve('axe-core/axe.min.js');
let playwright;
try { playwright = require.resolve('@playwright/test'); } catch { playwright = require.resolve('playwright-core'); }
const { chromium } = require(playwright);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--host-resolver-rules=MAP * ~NOTFOUND,EXCLUDE 127.0.0.1'] });
const server = await startServer();
const missing = new Set();
const issues = [];
let pages = 0, scans = 0;
const widths = [[1440,900],[900,1000],[820,1000],[768,1024],[390,844],[320,600]];
const routes = ['', 'about', 'apps', 'research', 'blog', 'contact', 'legacy', '404'];
const absentLegacyCss = !fs.existsSync(new URL('../site/dist/style.css', import.meta.url));
try {
  for (const surface of ['console', 'clinic', 'he', 'if']) {
    const edition = ['he', 'if'].includes(surface) ? 'stain' : surface;
    const page = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce',
      colorScheme: surface === 'if' ? 'dark' : 'light' });
    page.setDefaultTimeout(8000);
    page.on('pageerror', (error) => issues.push(`${page.url()}: ${error.message}`));
    page.on('response', (r) => { if (r.status() >= 400) missing.add(new URL(r.url()).pathname); });
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().startsWith('Failed to load resource')) issues.push(msg.text());
    });
    await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
    for (const [width, height] of widths) {
      await page.setViewportSize({ width, height });
      for (const route of routes) {
        const id = `${surface} ${route || 'home'} ${width}`;
        const res = await page.goto(`${server.base}/v/${edition}/${route ? route + '/' : ''}`);
        assert.equal(res.status(), 200, id);
        await page.locator('astro-island[client=visible] > :first-child').evaluateAll((nodes) => {
          for (const node of nodes) node.scrollIntoView({ block: 'center' });
        });
        await page.waitForFunction(() => !document.querySelector('astro-island[client=load][ssr],astro-island[client=visible][ssr]'))
          .catch(() => { throw new Error(`Hydration timeout: ${id}; ${issues.join('; ')}`); });
        await page.evaluate(() => document.fonts.ready);
        const stats = await page.evaluate(() => {
          const clips = [...document.querySelectorAll('clipPath[id]')].map((e) => e.id);
          const slides = [...document.querySelectorAll('.glass-slide__label')];
          return {
            edition: document.documentElement.dataset.siteTheme, stain: document.documentElement.dataset.stain,
            overflow: document.documentElement.scrollWidth - innerWidth,
            slideBleed: Math.max(0, ...slides.map((e) => e.scrollWidth - e.clientWidth)),
            duplicateClips: clips.length - new Set(clips).size,
            hasSwitcher: !!document.querySelector('.rf-ts__trigger')?.offsetWidth,
          };
        });
        assert.equal(stats.edition, edition, id);
        if (edition === 'stain') assert.equal(stats.stain, surface, id);
        assert(stats.hasSwitcher && !stats.duplicateClips && !stats.slideBleed && stats.overflow <= 0, `${id}: ${JSON.stringify(stats)}`);
        pages++;
        if (width !== 390) continue;
        await page.addScriptTag({ path: axe });
        if (!route) await page.locator('.rf-ts__trigger').click();
        const violations = await page.evaluate(async () => {
          const report = await window.axe.run({ runOnly: { type: 'tag', values: [
            'wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice',
          ] } });
          return report.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`);
        });
        for (const v of violations) issues.push(`${id} ${v}`);
        scans++;
      }
    }
    await page.close();
  }
  if (absentLegacyCss && missing.delete('/style.css')) console.warn('Not supplied: legacy /style.css. No substitute CSS injected.');
  assert.deepEqual([...missing], []); assert.deepEqual(issues, []);
  console.log(`PASS: ${pages} layouts; ${scans} axe scans; no detected violations, uncaught exceptions or overflow`);
} finally { await browser.close(); server.close(); }
