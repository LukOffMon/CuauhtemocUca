// SBL~Tree sin internet: guarda el sitio y lo actualiza en segundo plano cuando hay conexión.
const VERSION = 'sbl-21';
const CORE = ['./', 'index.html', 'data.js', 'engine.js', 'visual.js', 'figures.js', 'photos.js', 'tiktok.js', 'exinfo.js', 'creators.js', 'studies.js', 'ideas.js', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sbl-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.includes('/sbl-tree/')) return;
  // red primero (contenido siempre al día); sin conexión, la copia guardada
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
