// ArticFit sin internet: guarda la app y la actualiza en segundo plano cuando hay conexión.
const VERSION = 'articfit-1';
const CORE = ['./', 'index.html', 'engine.js', 'foods.js', 'recipes.js', 'ideas.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', '../cuenta/cuenta.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('articfit-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin || !(url.pathname.includes('/articfit/') || url.pathname.endsWith('/cuenta/cuenta.js'))) return;
  // red primero (siempre al día); sin conexión, la copia guardada
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
