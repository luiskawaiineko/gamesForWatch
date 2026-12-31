const CACHE = 'bingo-v1';
const FILES = ['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('bingo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Responde desde la copia guardada y la actualiza en segundo plano
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const red = caches.open(CACHE).then(c => fetch(e.request).then(r => {
    if (r.ok) return c.put(e.request, r.clone()).then(() => r);
    return r;
  }));
  e.waitUntil(red.catch(()=>{}));
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => hit || red));
});
