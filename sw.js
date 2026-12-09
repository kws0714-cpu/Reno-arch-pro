const CACHE = 'reno-arch-pro-pwa-v1';
const PREFIX = 'reno-arch-pro-pwa-';
const APP = new URL('./reno-arch-pro-beta.html', self.location.href).href;
const ASSETS = [APP, ...['manifest.json','icon-192.png','icon-512.png'].map(p => new URL(p,self.location.href).href)];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const canonical = new URL(url.pathname, url.origin).href;
  if (!ASSETS.includes(canonical)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, {cache:'no-cache'});
      if (response.ok) await cache.put(canonical,response.clone());
      if (response.ok || response.status < 500) return response;
      return (await cache.match(canonical)) || response;
    } catch (error) {
      return (await cache.match(canonical)) || Response.error();
    }
  })());
});
