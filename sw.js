// ميزانيتي — offline shell
// Everything the app needs is listed here and cached at install time, so a cold
// start with no network renders every screen and generates a PDF.
const V = 'mz-v6-1';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './fonts/naskh-arabic.woff2',
  './fonts/naskh-latin.woff2',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    // one failure must not abort the whole install
    await Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // nothing outside the app is needed

  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(r);
        if (res && res.ok) {
          const c = await caches.open(V);
          c.put('./index.html', res.clone());
        }
        return res;
      } catch (err) {
        return (await caches.match(r)) ||
               (await caches.match('./index.html')) ||
               (await caches.match('./')) ||
               new Response('غير متصل', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const hit = await caches.match(r, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(r);
      if (res && res.ok) {
        const c = await caches.open(V);
        c.put(r, res.clone());
      }
      return res;
    } catch (err) {
      return new Response('', { status: 504 });
    }
  })());
});
