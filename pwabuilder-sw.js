/* MHUN — minimal offline support. Keep the legacy worker URL for upgrades. */
const CACHE = 'mhun-shell-v6';
const SHELL = ['/','/offline.html','/main.css','/css/normalize-min.css','/css/animations.css','/js/main.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE && (key.startsWith('mhun-shell-') || key === 'pwabuilder-offline')).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request)) || (url.pathname === '/index.html' ? await cache.match('/') : undefined) || (await cache.match('/offline.html')) || Response.error();
    }));
    return;
  }
  if (SHELL.includes(url.pathname) && !url.search) {
    event.respondWith(fetch(request).catch(async () => (await (await caches.open(CACHE)).match(request)) || Response.error()));
  }
});
