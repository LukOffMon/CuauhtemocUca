// Service worker de Mi Horario Escolar: permite abrir la app sin internet.
// La página se pide primero a la red (así ves la versión más nueva), pero si la señal
// está lenta se abre la copia guardada sin hacerte esperar.
const VERSION = '5.0.0'; // súbela junto con APP_VERSION y los ?v= de la página
const CACHE = 'mi-horario-v' + VERSION;
const PAGE = 'Mi%20Horario%20Escolar.html';
const PAGE_URL = new URL(PAGE, self.registration.scope).href;
const v = f => `mi-horario/${f}?v=${VERSION}`;
const CORE = [PAGE, v('estilos.css'), v('motor.js'), v('extras.js'), v('qrcode.min.js'), 'mi-horario/inter.woff2', 'mi-horario/iconos-solid.woff2', 'mi-horario/iconos-regular.woff2', 'mi-horario/iconos-brands.woff2',
    'mi-horario.webmanifest', 'mi-horario-icon.svg', 'mi-horario-icon-192.png', 'mi-horario-icon-512.png'];
const WAIT = 2500;

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith('mi-horario-') && k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});
const put = (key, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return res; };
self.addEventListener('fetch', e => {
    const req = e.request, url = new URL(req.url);
    // Solo los archivos de Mi Horario (no toca otras apps del repositorio ni lo que se pide a Moodle)
    if (req.method !== 'GET' || url.origin !== location.origin) return;
    const page = /\/Mi(?:%20| )Horario(?:%20| )Escolar\.html$/.test(url.pathname);
    if (page) {
        const net = fetch(req).then(res => put(PAGE_URL, res));
        const saved = () => caches.match(PAGE_URL);
        e.respondWith(Promise.race([net, new Promise((ok, no) => setTimeout(() => saved().then(r => r ? ok(r) : no(new Error('sin copia'))), WAIT))])
            .catch(() => saved().then(r => r || net)));
        e.waitUntil(net.catch(() => {}));
        return;
    }
    if (/\/mi-horario\/[^/]+\.(?:css|js|woff2)$/.test(url.pathname) || /\/mi-horario[^/]*\.(?:webmanifest|svg|png)$/.test(url.pathname))
        e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => put(req, res))));
});
self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        const w = list.find(c => c.url.includes('Mi%20Horario') || c.url.includes('Mi Horario'));
        return w ? w.focus() : self.clients.openWindow(PAGE + '#tareas');
    }));
});
