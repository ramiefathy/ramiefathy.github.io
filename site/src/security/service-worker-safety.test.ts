import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const source = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
const origin = 'https://reference.test';
const icon = '/favicon.svg';
const request = (path: string, headers = {}, method = 'GET') => new Request(new URL(path, origin), { headers, method });
function response(policy = 'public, max-age=31536000, immutable', type = 'image/svg+xml') {
  return { status: 200, type: 'basic', redirected: false,
    headers: new Headers({ 'Content-Type': type, 'Cache-Control': policy }), clone() { return this; } };
}
function harness() {
  const events: Record<string, (event: any) => void> = {};
  const cache = { put: vi.fn(async () => {}), match: vi.fn(async (): Promise<any> => undefined) };
  const caches = { open: vi.fn(async () => cache), keys: vi.fn(async () =>
    ['rf-site-static-v1', 'rf-site-static-v2', 'rf-site-static-v3', 'another-app-cache']), delete: vi.fn(async () => true) };
  const fetch = vi.fn(async (_req: Request) => response());
  const self = { location: { origin }, addEventListener: (name: string, cb: (e: any) => void) => { events[name] = cb; },
    skipWaiting: vi.fn(async () => {}), clients: { claim: vi.fn(async () => {}) } };
  vm.runInNewContext(source, { self, caches, fetch, URL, Request, Response });
  const dispatch = (req: Request) => {
    const respondWith = vi.fn();
    events.fetch({ request: req, respondWith });
    return respondWith.mock.calls[0]?.[0];
  };
  const lifecycle = (name: string) => {
    const waitUntil = vi.fn(); events[name]({ waitUntil }); return waitUntil.mock.calls[0][0];
  };
  return { dispatch, lifecycle, cache, caches, fetch, self };
}

describe('site service worker clinical-data boundary', () => {
  it.each(['/', '/about', '/v/stain/', '/style.css', '/apps/biologic-monitoring-dashboard/data.js',
    '/apps/dermatology-scribe/index.html', '/research/dermoscopy-llm-dashboard', '/data/dermoscopy-llm-eval.json',
    '/?token=synthetic', '/favicon.svg?v=1'])('never intercepts or serves stale bytes for %s', (path) => {
    const h = harness();
    expect(h.dispatch(request(path))).toBeUndefined();
    expect(h.cache.match).not.toHaveBeenCalled(); expect(h.fetch).not.toHaveBeenCalled();
  });
  it('does not handle authenticated, cross-origin, or non-GET requests', () => {
    const h = harness();
    for (const req of [request(icon, { Authorization: 'Bearer synthetic' }), request(icon, {}, 'POST'),
      request('https://other.invalid/favicon.svg')]) expect(h.dispatch(req)).toBeUndefined();
  });
  it('only precaches the explicit public icons, never the homepage', async () => {
    const h = harness(); await h.lifecycle('install');
    expect(h.fetch.mock.calls.map(([r]) => new URL(r.url).pathname)).toEqual(['/favicon.ico', icon, '/favicon-stain.svg']);
    expect(h.fetch.mock.calls.every(([r]) => r.credentials === 'omit')).toBe(true);
    expect(h.cache.put).toHaveBeenCalledTimes(3);
  });
  it('uses fresh responses and waits for the bounded cache write', async () => {
    const h = harness(); const result = await h.dispatch(request(icon));
    expect(result.status).toBe(200); expect(h.fetch).toHaveBeenCalledOnce();
    expect(h.cache.put).toHaveBeenCalledOnce(); expect(h.cache.match).not.toHaveBeenCalled();
  });
  it.each(['error', 'redirect', 'private', 'no-store', 'mutable', 'html', 'theme'])('rejects %s during install, online and offline', async (kind) => {
    const h = harness();
    const item = response(kind === 'theme' ? 'private, no-store' : kind === 'mutable' ? 'public' :
      `public, immutable, ${kind}`, ['html','theme'].includes(kind) ? 'text/html' : 'image/svg+xml');
    if (kind === 'error') item.status = 404;
    if (kind === 'redirect') item.redirected = true;
    h.fetch.mockResolvedValue(item);
    await h.lifecycle('install'); await h.dispatch(request(icon)); expect(h.cache.put).not.toHaveBeenCalled();
    h.fetch.mockRejectedValue(new Error('offline')); h.cache.match.mockResolvedValue(item);
    expect((await h.dispatch(request(icon))).status).toBe(503);
  });
  it('purges both older site versions but preserves unrelated app caches', async () => {
    const h = harness(); await h.lifecycle('activate');
    expect(h.caches.delete.mock.calls).toEqual([['rf-site-static-v1'], ['rf-site-static-v2']]);
    expect(h.self.clients.claim).toHaveBeenCalledOnce();
  });
  it('replaces the old worker when optional precaching fails', async () => {
    const h = harness(); h.fetch.mockRejectedValue(new Error('denied')); await h.lifecycle('install');
    expect(h.self.skipWaiting).toHaveBeenCalledOnce();
  });
  it('returns only its own public icon when offline', async () => {
    const h = harness(); h.fetch.mockRejectedValue(new Error('offline')); const cached = response();
    h.cache.match.mockResolvedValue(cached); expect(await h.dispatch(request(icon))).toBe(cached);
    expect(h.caches.open).toHaveBeenCalledWith('rf-site-static-v3');
  });
  it('returns an explicit offline error when both network and storage fail', async () => {
    const h = harness(); h.fetch.mockRejectedValue(new Error('offline')); h.caches.open.mockRejectedValue(new Error('denied'));
    expect((await h.dispatch(request(icon))).status).toBe(503);
  });
});
