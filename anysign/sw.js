// AnySign: funciona sin internet y atiende los botones de los avisos. Al publicar cambios, sube VERSION y los ?v= de index.html.
importScripts('engine.js?v=6');
const VERSION = 'anysign-11';
const CORE = ['./', 'index.html', 'engine.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/badge.png', 'fonts/archivo-400.woff2', 'fonts/archivo-600.woff2', 'fonts/archivo-700.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('anysign-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  /* texto compartido desde otra app: se guarda aquí y no sale a la red */
  if(e.request.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/anysign/compartir')){ e.respondWith((async () => { try{ const f = await e.request.formData(), v = ['title', 'text', 'url'].map(k => String(f.get(k) || '').trim()).filter(Boolean); await saveAct({k: 'share', text: [...new Set(v)].join(' ').slice(0, 1500)}); }catch(x){} return Response.redirect('./#/', 303); })()); return; }
  if(e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.includes('/anysign/')) return;
  e.respondWith(fetch(e.request).then(r => { if(r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
const saveAct = a => new Promise((ok, no) => { const r = indexedDB.open('anysign', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('acts', {autoIncrement: true}); }; r.onerror = () => no(r.error); r.onsuccess = () => { const t = r.result.transaction('acts', 'readwrite'); t.objectStore('acts').add(a); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => no(t.error); }; });
self.addEventListener('notificationclick', e => { e.notification.close(); const d = e.notification.data || {};
  e.waitUntil((async () => { if(e.action && d.id) await saveAct({k: e.action, id: d.id, d: d.d});
    const L = (await self.clients.matchAll({type: 'window', includeUncontrolled: true})).filter(c => c.url.includes('/anysign/')); L.forEach(c => c.postMessage('acts'));
    if(e.action === 'done') return; // queda en cola y se aplica al abrir; posponer sí abre la app para reprogramar el aviso
    if(L[0]) return L[0].focus(); return self.clients.openWindow('./#/hoy'); })()); });
/* resumen del día con la app cerrada (Android y Windows): lee lo guardado en este dispositivo, una vez al día */
self.addEventListener('periodicsync', e => { if(e.tag === 'resumen') e.waitUntil(resumen()); });
async function resumen(now = new Date()){ const E = self.AnyEngine, h = now.getHours(), T = E.ds(now); if(h < 6 || h >= 21) return;
  const db = await new Promise((ok, no) => { const r = indexedDB.open('anysign', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('acts', {autoIncrement: true}); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const get = k => new Promise((ok, no) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  try{ const s = await get('state'); if(!s || await get('resumen') === T) return; const L = E.onDay(s.tasks, T).filter(t => !E.isDone(t, T)), old = E.overdue(s.tasks, T).length; if(!L.length && !old) return;
    await self.registration.showNotification(L.length ? `Hoy tienes ${L.length}` : `Se te ${old === 1 ? 'pasó 1' : `pasaron ${old}`}`, {body: [L.slice(0, 4).map(t => t.title + (t.time ? ', ' + E.time12(t.time) : '')).join('\n'), L.length && old ? `Atrasadas: ${old}` : ''].filter(Boolean).join('\n'), tag: 'resumen', icon: 'icons/icon-192.png', badge: 'icons/badge.png'});
    await new Promise((ok, no) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(T, 'resumen'); t.oncomplete = ok; t.onerror = no; }); }finally{ db.close(); } }
