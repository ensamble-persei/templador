/* Guarda la página en el aparato para usarla sin conexión. */
const CACHE = 'templar-e8d80e4c75';
const FILES = ['./', 'index.html', 'snd/flautado.wav', 'snd/lleno.wav', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
/* Borra versiones viejas propias y, de otras memorias del mismo sitio, lo que haya quedado guardado bajo esta carpeta. */
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => {
  if (k === CACHE) return null;
  if (k.startsWith('templar-')) return caches.delete(k);
  return caches.open(k).then(c => c.keys().then(rs => Promise.all(rs.filter(r => r.url.startsWith(self.registration.scope)).map(r => c.delete(r)))));
}))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => {
    const net = fetch(e.request).then(r => { if (r && r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; });
    return hit || net;
  }));
});
