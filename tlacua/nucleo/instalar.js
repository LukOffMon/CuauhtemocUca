// Qué dispositivo es, cómo se instala ahí y si ya está lista para usarse sin internet.
const ua = navigator.userAgent;
const ipad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
export const APARATO = /iPhone|iPod/.test(ua) ? 'iphone' : /iPad/.test(ua) || ipad ? 'ipad' : /Android/.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : /CrOS/.test(ua) ? 'chromeos' : 'linux';
export const ES_MOVIL = ['iphone', 'ipad', 'android'].includes(APARATO);
export const ES_APPLE_MOVIL = APARATO === 'iphone' || APARATO === 'ipad';
/* navegadores dentro de otras apps: no instalan ni guardan bien */
export const DENTRO_DE = (/Instagram/.exec(ua) || /TikTok|musical_ly|BytedanceWebview/i.exec(ua) && ['TikTok'] || /FBAN|FBAV/.exec(ua) && ['Facebook'] || /\bLine\//.exec(ua) && ['LINE'] || /; wv\)/.exec(ua) && ['otra app'] || [''])[0];
const NAV = /Edg(A|iOS)?\//.test(ua) ? 'edge' : /SamsungBrowser/.test(ua) ? 'samsung' : /Firefox|FxiOS/.test(ua) ? 'firefox' : /OPR\//.test(ua) ? 'opera' : /CriOS|Chrome\//.test(ua) ? 'chrome' : 'safari';
export const instalada = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;

let oferta = null; const oyentes = new Set();
export const alCambiar = f => { oyentes.add(f); return () => oyentes.delete(f); };
const avisa = () => oyentes.forEach(f => f());
addEventListener('beforeinstallprompt', e => { e.preventDefault(); oferta = e; avisa(); });
addEventListener('appinstalled', () => { oferta = null; avisa(); });
export const puedeDirecto = () => !!oferta;
export async function instalarDirecto() { if (!oferta) return false; const o = oferta; oferta = null; await o.prompt(); const r = await o.userChoice; avisa(); return r.outcome === 'accepted'; }

/* pasos: [texto]; donde: título corto */
export function pasos() {
  if (DENTRO_DE) return { donde: `Estás dentro de ${DENTRO_DE}`, pasos: [`Toca los tres puntos de ${DENTRO_DE} y elige «Abrir en el navegador»${ES_APPLE_MOVIL ? ' o «Abrir en Safari»' : ''}.`, 'Vuelve a entrar a Tlacua desde ahí para instalarla.'] };
  switch (APARATO) {
    case 'iphone': case 'ipad': return { donde: APARATO === 'ipad' ? 'En tu iPad' : 'En tu iPhone', pasos: [NAV === 'safari' ? 'Toca el botón Compartir de Safari (el cuadro con una flecha hacia arriba). Si no lo ves, está dentro de los tres puntos.' : 'Toca el botón Compartir del navegador (el cuadro con una flecha hacia arriba).', 'Baja y elige «Agregar a inicio».', 'Toca «Agregar». Tlacua queda en tu pantalla de inicio, junto a tus otras apps.'], nota: 'Instálala antes de escribir. En iPhone y iPad, la app del inicio guarda aparte de Safari: lo que escribas aquí no aparece allá, salvo que lo pases con un respaldo.' };
    case 'android': return { donde: 'En tu Android', pasos: [NAV === 'samsung' ? 'Toca el menú de abajo a la derecha (tres líneas).' : 'Toca el menú del navegador (tres puntos).', NAV === 'samsung' ? 'Elige «Agregar página a» y luego «Pantalla de inicio».' : 'Elige «Agregar a la pantalla principal» o «Instalar app».', 'Confirma con «Instalar». Tlacua queda con tus otras apps.'] };
    case 'mac': return NAV === 'safari' ? { donde: 'En tu Mac', pasos: ['En la barra de menús, abre Archivo.', 'Elige «Agregar al Dock».', 'Confirma con «Agregar».'] } : { donde: 'En tu Mac', pasos: ['Abre Tlacua en Chrome o Edge.', 'Haz clic en el ícono de instalar, al final de la barra de direcciones.', 'Confirma con «Instalar».'] };
    default: return NAV === 'edge' ? { donde: 'En Windows, con Edge', pasos: ['Haz clic en el ícono de instalar, al final de la barra de direcciones. También está en el menú de tres puntos, en Aplicaciones.', 'Confirma con «Instalar».', 'Búscala en el menú Inicio como «Tlacua», clic derecho y elige «Anclar a Inicio».'] }
      : NAV === 'firefox' ? { donde: 'Con Firefox', pasos: ['Firefox no instala Tlacua completa. Abre esta página en Edge o Chrome.', 'Instálala desde el ícono al final de la barra de direcciones.'], nota: 'Si prefieres seguir en Firefox, también funciona sin internet: guarda la página en marcadores.' }
      : { donde: APARATO === 'windows' ? 'En Windows, con Chrome' : 'En tu computadora', pasos: ['Haz clic en el ícono de instalar, al final de la barra de direcciones. También está en el menú de tres puntos, en «Transmitir, guardar y compartir».', 'Confirma con «Instalar».', APARATO === 'windows' ? 'Búscala en el menú Inicio como «Tlacua», clic derecho y elige «Anclar a Inicio».' : 'Búscala con tus otras aplicaciones.'] };
  }
}

// ───── service worker
let reg;
export async function registra(alActualizar) {
  if (!('serviceWorker' in navigator)) return;
  try {
    reg = await navigator.serviceWorker.register(new URL('../sw.js', import.meta.url), { scope: new URL('../', import.meta.url).pathname, updateViaCache: 'none' });
    const listo = w => { if (w?.state === 'installed' && navigator.serviceWorker.controller) alActualizar?.(() => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('activa'); }); avisa(); };
    if (reg.waiting) listo(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => listo(w)); });
    addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) reg.update().catch(() => {}); });
    await navigator.serviceWorker.ready; avisa();
  } catch (e) { console.warn('Sin service worker', e); }
}
export async function sinConexion() { if (!window.caches) return false; for (const k of await caches.keys()) if (k.startsWith('tlacua-v')) { const c = await caches.open(k); if (await c.match(new URL('./app.js', import.meta.url).href)) return !!navigator.serviceWorker?.controller || !!reg?.active; } return false; }
export async function protege() { try { return await navigator.storage?.persisted?.() || await navigator.storage?.persist?.() || false; } catch { return false; } }
