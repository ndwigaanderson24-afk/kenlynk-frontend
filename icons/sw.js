/* KenLynk service worker: makes the site installable and keeps the shell
   available when the connection drops. Live data is never cached. */
const CACHE = 'kenlynk-shell-v1';
const SHELL = ['./', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  // Only handle page navigations on our own origin: network first, cached copy if offline.
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('./', copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./').then(r => r || Response.error()))
  );
});
