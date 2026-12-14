/* mhun — minimal offline support. Keep the legacy worker URL for upgrades. */
const CACHE = 'mhun-shell-v10';
const SHELL = ['/','/offline.html','/main.css','/css/normalize-min.css','/css/animations.css','/js/main.js'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, {cache:'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE && (key.startsWith('mhun-shell-') || key === 'pwabuilder-offline')).map(key => caches.delete(key)))));
});

async function networkFirst(request, key, fallback) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && key && response.type === 'basic' && !response.redirected) {
      try { await cache.put(key, response.clone()); } catch (_) { /* Cache failure must not block online access. */ }
    }
    return response;
  } catch (_) {
    return (key && await cache.match(key)) || (fallback && await cache.match(fallback)) || Response.error();
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    const key = !url.search && (url.pathname === '/' || url.pathname === '/index.html') ? '/' : null;
    event.respondWith(networkFirst(request, key, '/offline.html'));
    return;
  }
  if (SHELL.includes(url.pathname) && !url.search) {
    event.respondWith(networkFirst(request, url.pathname));
  }
});
