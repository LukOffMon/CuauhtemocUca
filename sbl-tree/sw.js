// AstraTree sin internet: guarda el sitio y lo actualiza en segundo plano cuando hay conexión.
const VERSION = 'sbl-45';
// lo obligatorio para abrir; lo de OPT se guarda si se puede y no frena la instalación
const CORE = ['./', 'index.html', 'arbol.js', 'fonts/national-park-regular.woff2', 'fonts/national-park-bold.woff2', 'storage.js', 'data.js', 'engine.js', 'visual.js', 'figures.js', 'photos.js', 'tiktok.js', 'exinfo.js', 'creators.js', 'studies.js', 'expert.js', 'coach.js', 'ask.js', 'start.js', 'disena.js', 'biblio.js', 'youtube.js', 'temas-tiktok.js', 'miradas.js', 'etapas.js', 'guias-abiertas.js', 'nicho.js', 'maquinas.js', 'vistas.js', 'crear.js', 'guides.js', 'ideas.js', 'manifest.webmanifest'];
const OPT = ['maquinas.json', 'maquinas-modelo.json', 'icons/icon-192.png', 'icons/icon-512.png', 'PLAN-MAESTRO.md', 'PENDIENTES.md', 'creadores/README.md', 'creadores/t_nutrition_fitness.md', 'creadores/jacoboestreichercoaching.md', 'creadores/devliftsss.md', 'creadores/clarkybateman.md', 'creadores/scientificallyjacked.md', 'creadores/keenanrmalloy.md', 'creadores/yo_talks.md', 'creadores/bigprotalks.md', 'creadores/toosa_got_it.md', 'creadores/jacksongoesnd.md', 'creadores/coach_mundy_.md', 'creadores/form_function_fit.md', 'creadores/lemrant_da_lifta.md', 'creadores/franperezjurado.md', 'creadores/tren.baby2.md'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => { const all = l => l.map(u => new Request(u, {cache: 'reload'})); return c.addAll(all(CORE)).then(() => Promise.allSettled(all(OPT).map(r => c.add(r)))); }).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sbl-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin || !(url.pathname.includes('/sbl-tree/') || url.pathname.endsWith('/cuenta/cuenta.js'))) return;
  // los archivos con ?v= no cambian: salen de la caché al instante. Lo demás, red primero
  if(url.searchParams.has('v')) return e.respondWith(caches.open(VERSION).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if(r.ok) c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())))));
  // red primero (contenido siempre al día); sin conexión, la copia guardada
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
