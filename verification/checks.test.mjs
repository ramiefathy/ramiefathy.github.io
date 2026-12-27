import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(new URL('../site/package.json', import.meta.url))('playwright');

test('tablet checks reject missing, hidden, nonfinite and out-of-range content', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const measure = readFileSync(new URL('./tablet_geometry.js', import.meta.url), 'utf8');
  for (const width of [768, 820]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const kind of ['cv', 'labels']) {
      const evaluate = () => page.evaluate('(' + measure + ')(\'' + kind + '\')');
      const cls = kind === 'cv' ? 'cv__what' : 'glass-slide__label';
      await page.setContent('');
      assert.equal(await evaluate(), false);
      await page.setContent(`<div class="${cls}" style="width:450px">Visible</div>`);
      assert.equal(await evaluate(), true);
      const box = page.locator('div');
      await box.evaluate(el => el.style.display = 'none');
      assert.equal(await evaluate(), false);
      await box.evaluate(el => { el.style.display = 'block'; el.style.width = '5px'; });
      assert.equal(await evaluate(), false);
      await box.evaluate(el => { el.style.width = '450px'; el.getBoundingClientRect = () => ({ width: Infinity, height: 12 }); });
      assert.equal(await evaluate(), false);
    }
  }
});

test('record connection failures and HTTP errors but ignore navigation cancellation', async (t) => {
  const { observeAssets } = await import('./observe_assets.mjs');
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const missing = new Set();
  observeAssets(page, missing);
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/broken.png') return route.abort('connectionrefused');
    if (path === '/gone.png') return route.fulfill({ status: 404 });
    if (path === '/pending') return;
    return route.fulfill({ contentType: 'text/html', body: '<img src="/broken.png"><img src="/gone.png">' });
  });
  await page.goto('http://127.0.0.1/');
  const pending = page.waitForRequest('**/pending');
  await page.evaluate(() => { fetch('/pending').catch(() => {}); });
  await pending;
  const cancelled = page.waitForEvent('requestfailed', r => r.url().endsWith('/pending'), { timeout: 4000 });
  await page.goto('about:blank');
  assert.equal((await cancelled).failure().errorText, 'net::ERR_ABORTED');
  assert.deepEqual([...missing].sort(), ['/broken.png: net::ERR_CONNECTION_REFUSED', '/gone.png']);
});
