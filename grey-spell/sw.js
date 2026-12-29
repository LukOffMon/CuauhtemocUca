/* Grey~Spell: copia local para usar sin internet. Sube V al publicar cambios (y el ?v= de index.html, iguales). */
const V = '6.0.0', VERSION = 'gs-v' + V;
const FILES = ['./', 'estilo.css', 'app.js', 'extras.js', 'glosas.js', 'motor.js', 'historias-fr.js', 'historias.js', 'data1.js', 'data2.js', 'data3.js', 'data-pt.js', 'data-sv.js', 'data-ru.js', 'data-de.js', 'data-en.js', 'icons.js', 'manifest.webmanifest', 'fonts/sofia-sans-latin-wght-normal.woff2', 'fonts/sofia-sans-latin-ext-wght-normal.woff2', 'fonts/sofia-sans-cyrillic-ru-wght-normal.woff2', 'fonts/sofia-sans-condensed-latin-wght-normal.woff2', 'fonts/sofia-sans-condensed-latin-ext-wght-normal.woff2', 'fonts/sofia-sans-condensed-cyrillic-ru-wght-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];
const URLS = FILES.map(f => /\.(js|css|webmanifest)$/.test(f) ? f + '?v=' + V : f);
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(URLS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gs-v') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const guarda = (r, res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(r, copy)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  /* la página: primero la red, y la copia si no contesta en 3 s. Así una versión nueva llega sola. */
  if (r.mode === 'navigate') {
    const copia = () => caches.match('./', { cacheName: VERSION }), red = fetch(r).then(res => guarda('./', res));
    e.respondWith(Promise.race([red, new Promise((_, no) => setTimeout(no, 3000))]).catch(() => copia().then(m => m || red)).catch(() => copia())); return;
  }
  /* lo demás lleva versión en su dirección, así que la copia siempre es la correcta: abre al instante */
  e.respondWith(caches.match(r, { cacheName: VERSION }).then(m => m || fetch(r).then(res => guarda(r, res)).catch(() => caches.match(r, { cacheName: VERSION, ignoreSearch: true }))));
});
