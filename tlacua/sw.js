// Tlacua sin internet. Al publicar cambios, sube VERSION: la app avisa y se actualiza cuando la persona acepta.
const VERSION = 'tlacua-v1';
const TODO = ['./', 'sitio.css', 'sitio.js', 'movil/', 'movil/movil.css', 'movil/manifest.webmanifest', 'pc/', 'pc/pc.css', 'pc/manifest.webmanifest',
  ...['app', 'archivos', 'db', 'docx', 'editor', 'grabadora', 'instalar', 'limpiar', 'markdown', 'medios', 'qrcode.min', 'rtf', 'tarjetas', 'tema', 'trazo', 'ui', 'zip'].map(x => `nucleo/${x}.js`), 'nucleo/base.css',
  'fuentes/sofia-sans.woff2', 'fuentes/sofia-sans-condensed.woff2', 'iconos/tlacua.svg', 'iconos/qr-movil.svg', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png'];
const BASE = new URL('./', self.location).pathname;
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(TODO.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tlacua-v') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'activa') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  if (e.request.method === 'POST' && u.pathname.endsWith('/movil/recibir')) return e.respondWith(recibe(e.request));
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), r = await c.match(u.origin + u.pathname.replace(/index\.html$/, ''), { ignoreSearch: true }); if (r) return r;
    /* carpeta sin diagonal final: las rutas relativas fallarían si se sirviera tal cual */
    if (e.request.mode === 'navigate' && /\/(movil|pc)$/.test(u.pathname)) return Response.redirect(u.pathname + '/' + u.search, 302);
    try { return await fetch(e.request); } catch (x) { if (e.request.mode === 'navigate') return (await c.match(BASE)) || Response.error(); throw x; }
  })());
});
/* Compartir desde otra app en Android: se queda aquí hasta que Tlacua lo abre; no sale a la red */
async function recibe(q) {
  try {
    const f = await q.formData(), c = await caches.open('tlacua-recibido'); let i = 0;
    for (const a of f.getAll('archivos')) if (a && a.size) await c.put(`${BASE}recibido/${Date.now()}-${i++}`, new Response(a, { headers: { 'content-type': a.type || 'application/octet-stream', 'x-nombre': encodeURIComponent(a.name || 'archivo') } }));
    const t = [...new Set(['title', 'text', 'url'].map(k => String(f.get(k) || '').trim()).filter(Boolean))].join('\n');
    if (t && !i) await c.put(`${BASE}recibido/${Date.now()}-t`, new Response(t));
  } catch (e) { console.error(e); }
  return Response.redirect(`${BASE}movil/?recibido=1`, 303);
}
