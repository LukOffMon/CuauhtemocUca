/* Grey~Spell: copia local para usar sin internet. Sube VERSION al publicar cambios. */
const VERSION = 'gs-v5.0.1';
const FILES = ['./', 'index.html', 'estilo.css', 'app.js', 'motor.js', 'historias-fr.js', 'historias.js', 'fonts/sofia-sans-latin-wght-normal.woff2', 'fonts/sofia-sans-latin-ext-wght-normal.woff2', 'fonts/sofia-sans-cyrillic-wght-normal.woff2', 'fonts/sofia-sans-condensed-latin-wght-normal.woff2', 'fonts/sofia-sans-condensed-latin-ext-wght-normal.woff2', 'fonts/sofia-sans-condensed-cyrillic-wght-normal.woff2', 'data1.js', 'data2.js', 'data3.js', 'data-pt.js', 'data-sv.js', 'data-ru.js', 'data-de.js', 'data-en.js', 'icons.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin === location.origin) {
    e.respondWith(fetch(r).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
  }
});
