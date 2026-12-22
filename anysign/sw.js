// AnySign: funciona sin internet y muestra los avisos con la app cerrada. Al publicar cambios, sube VERSION y los ?v= de index.html.
const VERSION = 'anysign-1';
const CORE = ['./', 'index.html', 'engine.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/badge.png', 'fonts/archivo-400.woff2', 'fonts/archivo-600.woff2', 'fonts/archivo-700.woff2', '../cuenta/cuenta.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('anysign-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin || !(url.pathname.includes('/anysign/') || url.pathname.endsWith('/cuenta/cuenta.js'))) return;
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
self.addEventListener('push', e => { let d = {}; try{ d = e.data.json(); }catch(x){}
  e.waitUntil(self.registration.showNotification(d.t || 'AnySign', {body: d.b || 'Tienes un recordatorio', tag: d.k, icon: 'icons/icon-192.png', badge: 'icons/badge.png', silent: !!d.q, data: {id: d.id, d: d.d}, actions: d.id ? [{action: 'done', title: 'Hecho'}, {action: 'snooze', title: '10 min más'}, {action: 'tomorrow', title: 'Mañana'}] : []})); });
const saveAct = a => new Promise((ok, no) => { const r = indexedDB.open('anysign', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('acts', {autoIncrement: true}); }; r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('acts', 'readwrite'); t.objectStore('acts').add(a); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => no(t.error); }; });
self.addEventListener('notificationclick', e => { e.notification.close(); const d = e.notification.data || {};
  e.waitUntil((async () => { if(e.action && d.id) await saveAct({k: e.action, id: d.id, d: d.d});
    const L = (await self.clients.matchAll({type: 'window', includeUncontrolled: true})).filter(c => c.url.includes('/anysign/')); L.forEach(c => c.postMessage('acts'));
    if(e.action === 'done') return; // queda en cola y se aplica al abrir; posponer sí abre la app para reprogramar el aviso
    if(L[0]) return L[0].focus(); return self.clients.openWindow('./#/hoy'); })()); });
