// Documents, API responses and application data never enter Cache Storage.
const CACHE_PREFIX = 'rf-site-static-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const OFFLINE_ASSETS = ['/favicon.ico', '/favicon.svg', '/favicon-stain.svg'];

function publicIcon(response) {
  if (!response || response.status !== 200 || response.type !== 'basic' || response.redirected) return false;
  const policy = response.headers.get('Cache-Control') || '';
  return /^image\/(?:svg\+xml|x-icon|vnd\.microsoft\.icon)(?:;|$)/i.test(response.headers.get('Content-Type') || '') &&
    /\bpublic\b/i.test(policy) && /\bimmutable\b/i.test(policy) && !/\b(?:private|no-cache|no-store)\b/i.test(policy);
}

// The same guard applies to install, runtime writes and offline reads. Unversioned
// icons without explicit public immutable caching simply remain network-only.
async function loadIcon(request) {
  let response;
  try {
    response = await fetch(request);
  } catch {
    try {
      const cached = await (await caches.open(CACHE_NAME)).match(request);
      if (publicIcon(cached)) return cached;
    } catch { /* Storage can be disabled. */ }
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
  }
  if (publicIcon(response)) {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    } catch { /* Optional storage must not break a successful network request. */ }
  }
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await Promise.allSettled(OFFLINE_ASSETS.map((path) => loadIcon(new Request(
      new URL(path, self.location.origin), { credentials: 'omit', redirect: 'error' },
    ))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.mode === 'navigate' || request.destination === 'document' ||
      url.origin !== self.location.origin || url.search || request.headers.has('Authorization') ||
      !OFFLINE_ASSETS.includes(url.pathname)) return;
  event.respondWith(loadIcon(request));
});
