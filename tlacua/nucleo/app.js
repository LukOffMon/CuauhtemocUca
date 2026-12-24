// Tlacua: la app. La comparten movil/ y pc/; <html data-version> dice cuál es.
import { $, $$, h, icono, pintaIconos, boton, aviso, dialogo, confirmar, preguntar, menu, cierraMenu, coloca, descargar, cuando, reloj, peso, plural } from './ui.js';
import { db, nuevoId, ID } from './db.js';
import { Editor } from './editor.js';
import { Grabadora, recupera } from './grabadora.js';
import { limpiar, aTexto, esc } from './limpiar.js';
import { guardaMedio, reduce, urlDe, mediosDe } from './medios.js';
import { abrirArchivos, exportar, empaca, aEnlace, deEnlace, FORMATOS, COLORES, ACEPTA, textoAHtml } from './archivos.js';
import { deHtml, toca, califica } from './tarjetas.js';
import * as inst from './instalar.js';

const PC = document.documentElement.dataset.version === 'pc';
const S = { notas: new Map(), libretas: [], filtro: { tipo: 'todas' }, q: '', n: null, sucio: false, base: null, ultV: 0, aj: { tema: 'auto', letra: 'sofia', tam: 17, papel: 'cuadro', ultRespaldo: 0 } };
const canal = window.BroadcastChannel ? new BroadcastChannel('tlacua') : null;
const DIA = 864e5, sinAc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const tituloDe = n => n.titulo || (n.texto || '').split('\n').find(x => x.trim())?.trim().slice(0, 90) || 'Nota sin título';
const etiquetas = n => [...new Set([...(n.texto || '').matchAll(/(?:^|\s)#([\p{L}\d][\p{L}\d_-]{1,30})/gu)].map(m => m[1].toLowerCase()))];
const vivas = () => [...S.notas.values()].filter(n => !n.borrada);
const libretaDe = n => S.libretas.find(l => l.id === n.libreta);
let ed, grab;

// ═════ arranque
async function inicia() {
  pintaIconos();
  try { const [ns, ls, aj] = await Promise.all([db.todo('notas'), db.todo('libretas'), db.dame('kv', 'ajustes')]); ns.forEach(n => S.notas.set(n.id, n)); S.libretas = ls.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); Object.assign(S.aj, aj); }
  catch (e) { console.error(e); document.body.append(h('div', { clase: 'grave', role: 'alert' }, h('h1', {}, 'Este navegador no deja guardar'), h('p', {}, 'Tlacua guarda tus notas dentro del navegador, y aquí ese espacio está bloqueado. Pasa en algunas ventanas privadas. Abre Tlacua en una ventana normal.'))); return; }
  aplicaAjustes();
  ed = new Editor($('#papel'), { cambio, estado: pintaBarra, archivos: metArchivos, tocaEnlace, tocaImagen, tiempo: () => grab.activa && grab.nota === S.n?.id ? { a: grab.id, s: grab.segundos() } : null, irA: oye, sugerir, teclaSugerencia });
  grab = new Grabadora({ tic: s => { $('#grabando').hidden = false; $('#grabando b').textContent = reloj(s); }, fin: finGrabacion, error: m => aviso(m, { dura: 8000 }) });
  await rescate(); await primeraVez();
  barra(); eventos(); pintaLibretas(); pintaLista();
  await limpiaPapelera(); await ruta(true); await llegadas();
  inst.registra(activa => aviso('Hay una versión nueva de Tlacua', { accion: 'Actualizar', fn: async () => { await guardar(); activa(); }, dura: 0 }));
  recupera().then(async l => { for (const a of l) await ponAudio(a, a.nota, true); }).catch(console.error);
  if (S.notas.size > 1) inst.protege();
}
/* si la app se cerró a media palabra, lo último está en localStorage */
async function rescate() {
  try { const u = JSON.parse(localStorage.getItem('tlacua-urgente') || 'null'); localStorage.removeItem('tlacua-urgente'); if (!u || !ID.test(u.id)) return; const n = S.notas.get(u.id); if (n && n.editada >= u.editada) return;
    const x = { ...(n || nota()), ...u, html: limpiar(u.html, { propio: true }) }; x.texto = aTexto(x.html); S.notas.set(x.id, x); await db.pon('notas', x); } catch (e) { console.warn(e); }
}
const nota = (x = {}) => ({ id: nuevoId(), titulo: '', html: '<p><br></p>', texto: '', libreta: S.filtro.tipo === 'libreta' ? S.filtro.v : '', papel: S.aj.papel, fijada: false, borrada: 0, creada: Date.now(), editada: Date.now(), audios: [], repaso: {}, ...x });
async function agrega(x) { const n = nota(x); n.texto = aTexto(n.html); S.notas.set(n.id, n); await db.pon('notas', n); return n; }
async function primeraVez() {
  const s = localStorage.getItem('tlacua-sitio'); localStorage.removeItem('tlacua-sitio');
  if (!await db.dame('kv', 'visto')) {
    await db.pon('kv', 1, 'visto');
    if (!S.notas.size) {
      const l = { id: nuevoId(), nombre: 'Biología', color: 'verde' }; S.libretas.push(l); await db.pon('libretas', l);
      await agrega({ titulo: 'Conoce Tlacua', libreta: l.id, creada: Date.now() - 1000, editada: Date.now() - 1000, html: limpiar(`<p>Esta nota es tuya: cámbiala o bórrala.</p><h2>Escribe</h2><ul data-tipo="tareas"><li data-hecho="1">Abrir Tlacua</li><li>Escribir <code>/</code> en un renglón vacío para ver todo lo que puedes poner</li><li>Tocar el micrófono para grabar la clase: cada renglón recuerda su minuto</li></ul><h2>Estudia</h2><p>La <mark data-c="1">mitocondria</mark> produce la mayor parte del <mark data-c="2">ATP</mark> de la célula.</p><p>Mitosis :: División que da dos células iguales a la original</p><p>Lo resaltado se puede tapar. Lo resaltado y los renglones con <code>::</code> también salen como tarjetas en Repasar.</p><blockquote data-tono="ojo">Todo se guarda en este dispositivo y en ningún otro lado. Haz un respaldo de vez en cuando desde Ajustes.</blockquote>`, { propio: true }) });
    }
  }
  if (s) { const n = await agrega({ titulo: 'Mi primera nota', html: limpiar(textoAHtml(s.slice(0, 20000)), { propio: true }) }); history.replaceState(null, '', location.pathname + location.search + '#/n/' + n.id); }
}
async function limpiaPapelera() {
  const viejas = [...S.notas.values()].filter(n => n.borrada && Date.now() - n.borrada > 30 * DIA); for (const n of viejas) await destruye(n, false);
  if (viejas.length) await barreMedios();
}
async function destruye(n, barre = true) { S.notas.delete(n.id); await db.quita('notas', n.id); for (const v of await db.deNota(n.id)) await db.quita('versiones', v.id); if (barre) await barreMedios(); }
/* quita imágenes y audios que ya ninguna nota ni versión usa. Los de la última hora se respetan: pueden estar en uso en otra ventana */
async function barreMedios() {
  const usa = new Set([...S.notas.values(), ...await db.todo('versiones')].flatMap(mediosDe));
  if (S.n) mediosDe({ html: ed.valor(), audios: S.n.audios }).forEach(x => usa.add(x));
  for (const m of await db.todo('medios')) if (!usa.has(m.id) && Date.now() - m.creado > 36e5) await db.quita('medios', m.id);
}

// ═════ guardar
let tG;
function cambio() { if (!S.n) return; S.sucio = true; $('#estado').textContent = 'Guardando…'; clearTimeout(tG); tG = setTimeout(guardar, 400); }
async function guardar() {
  clearTimeout(tG); if (!S.sucio || !S.n) return; S.sucio = false;
  const n = S.n, html = ed.valor(), titulo = $('#titulo').value.trim().replace(/\s+/g, ' ').slice(0, 300);
  if (html === n.html && titulo === n.titulo) { pintaEstado(); return; }
  const antes = S.base && S.base.html !== html && Date.now() - S.ultV > 6e5 ? S.base : null;
  Object.assign(n, { html, titulo, texto: aTexto(html), editada: Date.now() });
  try {
    await db.pon('notas', n); canal?.postMessage({ id: n.id });
    if (antes) { S.ultV = Date.now(); S.base = { html, titulo }; await guardaVersion(n.id, antes); }
    if (S.n === n && !S.sucio) pintaEstado(); pintaLista();
  } catch (e) { S.sucio = true; console.error(e); $('#estado').textContent = 'Sin guardar'; aviso(e?.name === 'QuotaExceededError' ? 'No se pudo guardar: ya no hay espacio. Descarga esta nota o borra notas con audio' : 'No se pudo guardar. Descarga la nota para no perderla', { accion: 'Descargar', fn: async () => descargar(await exportar({ ...n, html }, 'html')), dura: 0 }); }
}
async function guardaVersion(id, v) { if (!v.html || v.html === '<p><br></p>') return; await db.pon('versiones', { nota: id, fecha: Date.now(), html: v.html, titulo: v.titulo, audios: S.notas.get(id)?.audios || [] }); const l = await db.deNota(id); for (const x of l.slice(0, Math.max(0, l.length - 40))) await db.quita('versiones', x.id); }
function urgente() {
  if (!S.sucio || !S.n) return;
  try { localStorage.setItem('tlacua-urgente', JSON.stringify({ id: S.n.id, titulo: $('#titulo').value.trim(), html: ed.valor(), editada: Date.now() })); } catch { /* sin espacio: queda el guardado normal */ }
  guardar().then(() => { if (!S.sucio) localStorage.removeItem('tlacua-urgente'); });
}
function pintaEstado() { const n = S.n; if (!n) return; const p = (n.texto.match(/[\p{L}\p{N}]+/gu) || []).length; const g = `Guardado ${cuando(n.editada).toLowerCase()}`; $('#estado').textContent = PC ? `${plural(p, 'palabra', 'palabras')}. ${g}` : g; }

// ═════ navegación
const idRuta = () => /^#\/n\/([\w-]{4,40})/.exec(location.hash)?.[1];
async function ruta(primera) {
  if (/^#n=/.test(location.hash)) return;
  const n = S.notas.get(idRuta());
  if (n) return muestra(n);
  if (PC) { const l = filtradas(); if (l[0]) return muestra(l[0]); }
  await cierra(); document.body.dataset.vista = 'lista'; if (!primera && !PC) pintaLista();
}
const ve = id => { if (idRuta() === id) return ruta(); location.hash = '#/n/' + id; };
async function muestra(n) {
  if (S.n === n) { document.body.dataset.vista = 'nota'; return; }
  await cierra(); S.n = n; S.base = { html: n.html, titulo: n.titulo }; S.ultV = 0; tapar(false);
  document.body.dataset.vista = 'nota'; $('#hoja').scrollTop = 0; $('#titulo').value = n.titulo; altoTitulo(); ed.carga(n.html); ponPapel(); pintaEstado(); pintaAudios(); pintaLista(); pintaNotaCab(); plantillas();
  $('#papel').contentEditable = String(!n.borrada); $('#titulo').readOnly = !!n.borrada; $('#enPapelera').hidden = !n.borrada;
  document.title = tituloDe(n) + ' | Tlacua';
}
async function cierra() {
  const n = S.n; if (!n) return; await guardar(); para(); S.n = null; document.title = 'Tlacua';
  if (!n.borrada && !n.titulo && !n.texto.trim() && !/<(img|table|hr)/.test(n.html) && !n.audios?.length && !(grab.activa && grab.nota === n.id)) { await destruye(n, false); pintaLista(); }
}
async function nueva(x = {}, enfoca = true) {
  if (S.filtro.tipo === 'papelera' || S.filtro.tipo === 'etiqueta') filtra({ tipo: 'todas' });
  if (S.q) { S.q = ''; $('#buscar').value = ''; }
  await guardar(); const n = await agrega(x); ve(n.id); if (!PC || enfoca) setTimeout(() => (PC ? $('#titulo') : $('#papel')).focus(), 60); return n;
}

// ═════ lista
function filtradas() {
  const f = S.filtro, q = sinAc(S.q.trim()).split(/\s+/).filter(Boolean);
  return [...S.notas.values()].filter(n => (f.tipo === 'papelera' ? n.borrada : !n.borrada) && (f.tipo !== 'libreta' || n.libreta === f.v) && (f.tipo !== 'etiqueta' || etiquetas(n).includes(f.v)) && (!q.length || (t => q.every(p => t.includes(p)))(sinAc(n.titulo + ' ' + n.texto + ' ' + (libretaDe(n)?.nombre || '')))))
    .sort((a, b) => (b.fijada - a.fijada) || b.editada - a.editada);
}
let tope = 80;
function pintaLista() {
  const l = filtradas(), q = sinAc(S.q.trim()).split(/\s+/).filter(Boolean)[0];
  $('#lista').replaceChildren(...l.slice(0, tope).map(n => {
    const lib = libretaDe(n), t = tituloDe(n), cuerpo = (n.titulo ? n.texto : n.texto.replace(t, '')).replace(/\s+/g, ' ').trim(); let i = q ? sinAc(cuerpo).indexOf(q) : 0; i = Math.max(0, i - 24);
    const trozo = (i ? '…' : '') + cuerpo.slice(i, i + 110), k = q ? sinAc(trozo).indexOf(q) : -1;
    return h('li', {}, h('a', { href: '#/n/' + n.id, clase: 'nota' + (S.n === n ? ' actual' : ''), 'aria-current': S.n === n && 'true', style: lib && `--lib:var(--${lib.color})`, 'data-id': n.id },
      h('b', {}, t), h('span', { clase: 'trozo' }, k >= 0 ? [trozo.slice(0, k), h('mark', {}, trozo.slice(k, k + q.length)), trozo.slice(k + q.length)] : trozo),
      h('small', {}, n.fijada && icono('fijar'), n.audios?.length ? icono('micro') : null, h('span', {}, cuando(n.editada)), lib && S.filtro.tipo !== 'libreta' && h('span', { clase: 'de' }, lib.nombre))));
  }));
  if (l.length > tope) $('#lista').append(h('li', {}, boton('Ver más notas', () => { tope += 200; pintaLista(); })));
  $('#sinNotas').hidden = !!l.length; if (!l.length) $('#sinNotas').textContent = S.q ? `Nada coincide con «${S.q}».` : S.filtro.tipo === 'papelera' ? 'La papelera está vacía. Lo que borres se queda aquí 30 días.' : S.filtro.tipo === 'libreta' ? 'Esta libreta está vacía. Toca Nueva nota para empezarla.' : 'Todavía no hay notas. Toca Nueva nota o abre un archivo.';
  $('#tituloLista').textContent = S.filtro.tipo === 'papelera' ? 'Papelera' : S.filtro.tipo === 'libreta' ? S.libretas.find(x => x.id === S.filtro.v)?.nombre || 'Notas' : S.filtro.tipo === 'etiqueta' ? '#' + S.filtro.v : 'Todas las notas';
  $('#vaciar').hidden = S.filtro.tipo !== 'papelera' || !l.length;
  const v = vivas(); $('#porRepasar').textContent = pendientes(v).length || ''; $('#avisoRespaldo').hidden = !(v.length > 4 && Date.now() - Math.max(S.aj.ultRespaldo, Math.min(...v.map(n => n.creada))) > 10 * DIA && Date.now() > (S.aj.pospuesto || 0));
  const cuenta = v.map(n => n.libreta).sort().join(); if (S.cuenta !== cuenta) { S.cuenta = cuenta; pintaLibretas(); }
  if (PC) pintaEtiquetas(v);
}
function pintaLibretas() {
  const v = vivas(), f = S.filtro, b = (texto, filtro, color, i, n) => h('button', { type: 'button', clase: 'lib' + (color ? ' tapa' : ''), style: color && `--lib:var(--${color})`, 'aria-pressed': String(f.tipo === filtro.tipo && f.v === filtro.v), onclick: () => filtra(filtro), oncontextmenu: filtro.tipo === 'libreta' && (e => { e.preventDefault(); menuLibreta(filtro.v, e.currentTarget); }) }, i && icono(i), h('span', {}, texto), n != null && h('small', {}, String(n)));
  $('#libretas').replaceChildren(b('Todas', { tipo: 'todas' }, '', 'notas', v.length), ...S.libretas.map(l => b(l.nombre, { tipo: 'libreta', v: l.id }, l.color, '', v.filter(n => n.libreta === l.id).length)), h('button', { type: 'button', clase: 'lib', onclick: () => creaLibreta() }, icono('mas'), h('span', {}, 'Libreta')), b('Papelera', { tipo: 'papelera' }, '', 'basura'));
}
function pintaEtiquetas(v) { const c = {}; v.forEach(n => etiquetas(n).forEach(e => { c[e] = (c[e] || 0) + 1; })); $('#etiquetas').replaceChildren(...Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([e]) => h('button', { type: 'button', clase: 'eti', 'aria-pressed': String(S.filtro.tipo === 'etiqueta' && S.filtro.v === e), onclick: () => filtra(S.filtro.v === e ? { tipo: 'todas' } : { tipo: 'etiqueta', v: e }) }, '#' + e))); }
function filtra(f) { S.filtro = f; tope = 80; pintaLibretas(); pintaLista(); $('#lista').scrollTop = 0; $('#menuLib').hidden = f.tipo !== 'libreta'; }
async function creaLibreta(id) {
  const l = S.libretas.find(x => x.id === id); let color = l?.color || COLORES[S.libretas.length % COLORES.length];
  const col = h('fieldset', { clase: 'colores' }, h('legend', {}, 'Color de la tapa'), COLORES.map(c => h('label', { style: `--c:var(--${c})` }, h('input', { type: 'radio', name: 'c', value: c, checked: c === color, onchange: () => { color = c; } }), h('span', {}, c))));
  const nom = (await preguntar(l ? 'Editar libreta' : 'Libreta nueva', 'Nombre', l?.nombre || '', { si: l ? 'Guardar' : 'Crear', extra: col }))?.trim().slice(0, 60); if (!nom) return null;
  const x = l || { id: nuevoId() }; Object.assign(x, { nombre: nom, color }); if (!l) S.libretas.push(x); S.libretas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); await db.pon('libretas', x); canal?.postMessage({ lib: 1 }); pintaLibretas(); pintaLista(); pintaNotaCab(); return x;
}
function menuLibreta(id, ancla) {
  menu(ancla, [{ texto: 'Editar nombre y color', i: 'libreta', fn: () => creaLibreta(id) }, { texto: 'Descargar la libreta', i: 'bajar', fn: async () => { const l = S.libretas.find(x => x.id === id); await guardar(); descargar(new File([await empaca(vivas().filter(n => n.libreta === id), S.libretas)], `${l.nombre.replace(/[\\/:*?"<>|]/g, ' ')}.tlacua`, { type: 'application/x-tlacua+json' })); } },
    { texto: 'Quitar la libreta', i: 'basura', fn: async () => { if (!await confirmar('Quitar la libreta', 'Las notas no se borran: quedan en Todas.', 'Quitar libreta')) return; for (const n of S.notas.values()) if (n.libreta === id) { n.libreta = ''; await db.pon('notas', n); } S.libretas = S.libretas.filter(x => x.id !== id); await db.quita('libretas', id); filtra({ tipo: 'todas' }); pintaNotaCab(); } }]);
}

// ═════ nota abierta
function altoTitulo() { const t = $('#titulo'); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function ponPapel() { $('#hoja').dataset.papel = S.n?.papel || 'cuadro'; }
function pintaNotaCab() {
  const n = S.n, s = $('#deLibreta'); if (!n) return; const l = libretaDe(n);
  s.replaceChildren(h('option', { value: '' }, 'Sin libreta'), ...S.libretas.map(x => h('option', { value: x.id }, x.nombre)), h('option', { value: '+' }, 'Libreta nueva…')); s.value = l ? l.id : ''; s.style.setProperty('--lib', l ? `var(--${l.color})` : 'transparent');
  $('#cuando').textContent = new Date(n.creada).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
}
async function toca1(n, x) { Object.assign(n, x); await db.pon('notas', n); canal?.postMessage({ id: n.id }); pintaLista(); }
async function borra(n) { if (S.n === n) await guardar(); if (grab.activa && grab.nota === n.id) grab.termina(); await toca1(n, { borrada: Date.now() }); pintaLibretas(); S.n = null; if (PC) { history.replaceState(null, '', '#/'); await ruta(); } else history.length > 1 ? history.back() : (location.hash = '#/'); aviso('La nota está en la papelera', { accion: 'Deshacer', fn: async () => { await toca1(n, { borrada: 0 }); pintaLibretas(); ve(n.id); } }); }
function menuNota(ancla) {
  const n = S.n; if (!n) return;
  menu(ancla, [{ texto: n.fijada ? 'Quitar de arriba' : 'Fijar arriba', i: 'fijar', fn: () => toca1(n, { fijada: !n.fijada }) }, { texto: 'Papel', i: 'notas', fn: () => menuPapel(ancla) }, { texto: 'Índice de la nota', i: 'indice', fn: indice }, { texto: 'Versiones anteriores', i: 'reloj', fn: versiones },
    { texto: 'Duplicar', i: 'mas', fn: async () => { await guardar(); const c = await agrega({ ...structuredClone(n), id: nuevoId(), titulo: tituloDe(n) + ' (copia)', creada: Date.now(), editada: Date.now(), fijada: false }); ve(c.id); } }, { texto: 'Descargar o imprimir', i: 'bajar', fn: enviar }, { texto: 'Mandar a la papelera', i: 'basura', fn: () => borra(n) }], { titulo: 'Esta nota' });
}
const PAPEL = { cuadro: 'Cuadrícula', raya: 'Rayas', punto: 'Puntos', blanco: 'Blanco' };
const menuPapel = a => menu(a, Object.entries(PAPEL).map(([k, t]) => ({ texto: t, activo: S.n.papel === k, fn: async () => { S.aj.papel = k; guardaAjustes(); await toca1(S.n, { papel: k }); ponPapel(); } })), { titulo: 'Papel' });
function indice() {
  const l = $$('h1,h2,h3', ed.r).filter(x => x.textContent.trim()), n = S.n, mencionan = vivas().filter(x => x !== n && x.html.includes(`#nota:${n.id}"`));
  const d = dialogo('Índice', [l.length ? h('ul', { clase: 'indice' }, l.map(x => h('li', { clase: x.nodeName.toLowerCase() }, h('button', { type: 'button', onclick: () => { d.close(); x.scrollIntoView({ block: 'start', behavior: 'smooth' }); ed.cursor(x, 0); } }, x.textContent)))) : h('p', {}, 'Esta nota no tiene títulos. Escribe # y un espacio al empezar un renglón para hacer uno.'),
    mencionan.length ? [h('h3', {}, 'Notas que enlazan a esta'), h('ul', { clase: 'indice' }, mencionan.map(x => h('li', {}, h('button', { type: 'button', onclick: () => { d.close(); ve(x.id); } }, tituloDe(x)))))] : null], { clase: 'chica' });
}
async function versiones() {
  await guardar(); const n = S.n, l = (await db.deNota(n.id)).reverse();
  const d = dialogo('Versiones anteriores', l.length ? [h('p', { clase: 'suave' }, 'Tlacua guarda una copia cada 10 minutos mientras escribes, hasta 40.'), h('ul', { clase: 'versiones' }, l.map(v => { const p = h('div', { clase: 'vista', hidden: true }); return h('li', {}, h('div', { clase: 'fila' }, h('span', {}, new Date(v.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })), boton('Ver', () => { p.hidden = !p.hidden; p.textContent = aTexto(v.html, { marcas: true }).slice(0, 4000); }),
    boton('Recuperar', async () => { await guardaVersion(n.id, { html: n.html, titulo: n.titulo }); Object.assign(n, { html: v.html, titulo: v.titulo, texto: aTexto(v.html), editada: Date.now(), audios: [...(n.audios || []), ...(v.audios || []).filter(a => !n.audios?.some(b => b.id === a.id))] }); await db.pon('notas', n); S.n = null; d.close(); await muestra(n); aviso('Versión recuperada. La de antes también quedó guardada'); }, { clase: 'btn fuerte' })), p); }))] : h('p', {}, 'Aún no hay versiones. Tlacua guarda una copia cada 10 minutos mientras escribes.'));
}
function plantillas() {
  const c = $('#plantillas'), n = S.n; c.hidden = !n || !!n.borrada || !ed.estaVacio(); if (c.hidden) return;
  const hoy = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long' });
  c.replaceChildren(h('span', {}, 'Empezar con'), ...Object.entries({
    Clase: `<h2>Tema</h2><p><br></p><h2>Ideas clave</h2><ul><li><br></li></ul><h2>Dudas</h2><blockquote data-tono="duda"><br></blockquote><h2>Tarea</h2><ul data-tipo="tareas"><li><br></li></ul>`,
    Cornell: `<table><tbody><tr><th>Preguntas</th><th>Apuntes, ${hoy}</th></tr><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><h2>Resumen</h2><p><br></p>`,
    Examen: `<h2>Temas que entran</h2><ul data-tipo="tareas"><li><br></li></ul><h2>Conceptos</h2><p>Concepto :: definición</p><h2>Ejercicios que me cuestan</h2><ol><li><br></li></ol>`
  }).map(([t, x]) => h('button', { type: 'button', clase: 'eti', onclick: () => { ed.haz(() => { ed.r.innerHTML = limpiar(x, { propio: true }); const p = $$('p,li,td', ed.r).find(y => !y.textContent); if (p) ed.cursor(p, 0); }); if (!$('#titulo').value) $('#titulo').value = `${t}, ${hoy}`; altoTitulo(); cambio(); plantillas(); } }, t)));
}

// ═════ barra de formato
const TIPOS = [['p', '', 'Texto normal', 'letras'], ['h1', '', 'Título grande', 'titulo'], ['h2', '', 'Título mediano', 'titulo'], ['h3', '', 'Título chico', 'titulo'], ['blockquote', '', 'Cita', 'cita'], ['blockquote', 'ojo', 'Importante', 'ojo'], ['blockquote', 'idea', 'Idea', 'idea'], ['blockquote', 'duda', 'Duda', 'duda'], ['pre', '', 'Código', 'codigo']];
const MARCAS = [['1', 'Amarillo'], ['2', 'Rosa'], ['3', 'Verde'], ['4', 'Azul']], TINTA = [['roja', 'Roja'], ['azul', 'Azul'], ['verde', 'Verde'], ['gris', 'Gris']];
const eligeTipo = a => { const x = ed.activo(); menu(a, TIPOS.map(([t, tono, texto, i]) => ({ texto, ...(tono ? { muestra: 'tono-' + tono } : { i }), activo: x.tipo === t && x.tono === tono, fn: () => ed.tipo(t, tono) }))); };
const eligeMarca = a => { const x = ed.activo(); menu(a, [...MARCAS.map(([c, texto]) => ({ texto, muestra: 'm' + c, activo: x.mark === c, fn: () => { S.aj.marca = c; ed.envuelve('mark', 'c', c); } })), { texto: 'Quitar', i: 'cerrar', fn: () => ed.envuelve('mark', 'c', '') }], { titulo: 'Marcador' }); };
const eligeTinta = a => { const x = ed.activo(); menu(a, [...TINTA.map(([c, texto]) => ({ texto, muestra: 't-' + c, activo: x.tinta === c, fn: () => ed.envuelve('span', 'tinta', c) })), { texto: 'Tinta normal', i: 'cerrar', fn: () => ed.envuelve('span', 'tinta', '') }, { texto: 'Superíndice', i: 'letras', fn: () => ed.envuelve('sup') }, { texto: 'Subíndice', i: 'letras', fn: () => ed.envuelve('sub') }, { texto: 'Quitar todo el formato', i: 'raya', fn: () => ed.limpiaFormato() }], { titulo: 'Tinta y letra' }); };
const LISTAS = [['ul', 'Lista', 'lista'], ['ol', 'Lista numerada', 'numeros'], ['tareas', 'Pendientes', 'tareas']];
function opInserta() {
  return [{ texto: 'Pendientes', i: 'tareas', k: 'tareas checklist lista', fn: () => ed.lista('tareas') }, { texto: 'Lista', i: 'lista', k: 'viñetas puntos', fn: () => ed.lista('ul') }, { texto: 'Lista numerada', i: 'numeros', k: 'numeros', fn: () => ed.lista('ol') },
    { texto: 'Imagen o foto', i: 'imagen', k: 'imagen foto camara', fn: () => eligeArchivos('image/*', metArchivos) }, { texto: 'Dibujo', i: 'dibujo', k: 'dibujar mano lapiz', fn: ponDibujo }, { texto: 'Tabla', i: 'tabla', k: 'tabla cuadro', fn: () => ed.inserta(`<table><tbody><tr>${'<th><br></th>'.repeat(3)}</tr>${`<tr>${'<td><br></td>'.repeat(3)}</tr>`.repeat(2)}</tbody></table>`) },
    { texto: 'Enlace', i: 'enlace', k: 'link url', fn: pideEnlace }, { texto: 'Enlazar otra nota', i: 'notas', k: 'nota enlazar', fn: () => { ed.texto('[['); ed.sugiere(); } }, { texto: 'Línea divisoria', i: 'raya', k: 'linea separador', fn: () => ed.inserta('<hr>') }, { texto: 'Fecha de hoy', i: 'reloj', k: 'fecha hoy', fn: () => ed.texto(new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) }];
}
const opTabla = () => [['fila', 'Agregar fila', 'mas'], ['columna', 'Agregar columna', 'mas'], ['quitaFila', 'Quitar fila', 'cerrar'], ['quitaColumna', 'Quitar columna', 'cerrar'], ['quitaTabla', 'Quitar tabla', 'basura']].map(([a, texto, i]) => ({ texto, i, fn: () => ed.tabla(a) }));
function barra() {
  const b = (id, i, texto, fn, atajo) => h('button', { type: 'button', id: 'b-' + id, clase: 'her', title: texto + (atajo && PC ? ` (${atajo})` : ''), 'aria-label': texto, onclick: e => fn(e.currentTarget) }, icono(i)), sep = () => h('i', { clase: 'sep' });
  const B = { mas: b('mas', 'mas', 'Insertar', a => menu(a, opInserta(), { titulo: 'Insertar' })), tipo: b('tipo', 'titulo', 'Tipo de renglón', eligeTipo), b: b('b', 'negrita', 'Negrita', () => ed.comando('bold'), 'Ctrl+B'), i: b('i', 'cursiva', 'Cursiva', () => ed.comando('italic'), 'Ctrl+I'), u: b('u', 'subrayado', 'Subrayado', () => ed.comando('underline'), 'Ctrl+U'), s: b('s', 'tachado', 'Tachado', () => ed.comando('strikeThrough')), mark: b('mark', 'marcador', 'Marcador', eligeMarca, 'Ctrl+Shift+H'), tinta: b('tinta', 'color', 'Tinta y letra', eligeTinta),
    ul: b('ul', 'lista', 'Lista', () => ed.lista('ul')), ol: b('ol', 'numeros', 'Lista numerada', () => ed.lista('ol')), tareas: b('tareas', 'tareas', 'Pendientes', () => ed.lista('tareas')), al: b('al', 'alinear', 'Alinear', a => menu(a, [['', 'Izquierda'], ['center', 'Centro'], ['right', 'Derecha']].map(([v, texto]) => ({ texto, activo: ed.activo().al === v, fn: () => ed.alinea(v) })))), tabla: b('tabla', 'tabla', 'Cambiar la tabla', a => menu(a, opTabla(), { titulo: 'Tabla' })),
    img: b('img', 'imagen', 'Imagen o foto', () => eligeArchivos('image/*', metArchivos)), dib: b('dib', 'dibujo', 'Dibujar', ponDibujo), micro: b('micro', 'micro', 'Grabar la clase', graba), des: b('des', 'deshacer', 'Deshacer', () => ed.deshacer(), 'Ctrl+Z'), reh: b('reh', 'rehacer', 'Rehacer', () => ed.rehacer(), 'Ctrl+Y') };
  const orden = PC ? ['des', 'reh', '|', 'tipo', '|', 'b', 'i', 'u', 's', 'mark', 'tinta', '|', 'tareas', 'ul', 'ol', 'al', '|', 'mas', 'dib', 'tabla', '|', 'micro'] : ['mas', 'tipo', 'b', 'mark', 'tareas', 'micro', 'des', 'reh', 'i', 'u', 'tinta', 'ul', 'ol', 'dib', 'tabla', 's', 'al'];
  $('#barra').replaceChildren(...orden.map(x => x === '|' ? sep() : B[x])); $('#barra').addEventListener('mousedown', e => e.preventDefault());
}
function pintaBarra() {
  if (!ed || !$('#b-b')) return; const x = ed.activo(), p = (id, v) => $('#b-' + id)?.setAttribute('aria-pressed', String(!!v));
  p('b', x.b); p('i', x.i); p('u', x.u); p('s', x.s); p('mark', x.mark); p('tinta', x.tinta); p('ul', x.lista === 'ul'); p('ol', x.lista === 'ol'); p('tareas', x.lista === 'tareas'); p('tipo', /^(h\d|blockquote|pre)$/.test(x.tipo || '')); $('#b-tabla').hidden = !x.tabla; if (PC) $('#b-dib').hidden = !!x.tabla; /* así la barra no brinca a dos renglones */ $('#b-des').disabled = ed.pos < 1 && !ed.tH; $('#b-reh').disabled = ed.pos >= ed.hist.length - 1;
  if ($('#plantillas') && !$('#plantillas').hidden) plantillas();
}

// ═════ menú «/» y enlaces [[ ]]
let sug = null;
function sugerir(x) {
  sug?.el.remove(); sug = null; if (!x) return; let ops;
  if (x.tipo === 'menu') { const q = sinAc(x.texto); ops = [...TIPOS.map(([t, tono, texto, i]) => ({ texto, ...(tono ? { muestra: 'tono-' + tono } : { i }), k: tono + ' ' + t, fn: () => ed.tipo(t, tono) })), ...opInserta(), { texto: 'Grabar la clase', i: 'micro', k: 'audio', fn: graba }].filter(o => sinAc(o.texto + ' ' + (o.k || '')).split(' ').some(p => p.startsWith(q))); if (!q) ops = [...ops.slice(9), ...ops.slice(0, 9)]; }
  else { const q = sinAc(x.texto); ops = vivas().filter(n => n !== S.n && sinAc(tituloDe(n)).includes(q)).sort((a, b) => b.editada - a.editada).slice(0, 7).map(n => ({ texto: tituloDe(n), i: 'notas', fn: () => ponNota(n) })); if (x.texto.trim()) ops.push({ texto: `Crear «${x.texto.trim()}»`, i: 'mas', fn: async () => ponNota(await agrega({ titulo: x.texto.trim(), libreta: S.n.libreta })) }); }
  if (!ops.length) return;
  const e = h('div', { clase: 'menu sug', role: 'listbox', 'aria-label': 'Sugerencias' }, ops.map((o, i) => h('button', { type: 'button', role: 'option', onmousedown: v => v.preventDefault(), onclick: () => elige(i) }, o.muestra ? h('i', { clase: 'muestra ' + o.muestra }) : icono(o.i), h('span', {}, o.texto))));
  document.body.append(e); sug = { el: e, ops, x, i: 0 }; resalta(); coloca(e, x.rect);
}
const resalta = () => $$('button', sug.el).forEach((b, i) => { b.classList.toggle('activo', i === sug.i); b.setAttribute('aria-selected', String(i === sug.i)); if (i === sug.i) b.scrollIntoView({ block: 'nearest' }); });
function elige(i) { const { ops, x } = sug; sugerir(null); ed.borraAntes(x.largo); ops[i].fn($('#b-mas')); }
function teclaSugerencia(e) {
  if (!sug) return false; const n = sug.ops.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { sug.i = (sug.i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; resalta(); } else if (e.key === 'Enter' || e.key === 'Tab') elige(sug.i); else if (e.key === 'Escape') sugerir(null); else return false;
  e.preventDefault(); e.stopPropagation(); return true;
}
const ponNota = n => { ed.inserta(`<a href="#nota:${n.id}">${esc(tituloDe(n))}</a>\u200B`); };
async function pideEnlace() { const t = ed.toma().toString(), u = await preguntar('Poner enlace', t ? `Dirección para «${t.slice(0, 40)}»` : 'Dirección', '', { tipo: 'text', si: 'Poner' }); if (u?.trim() && !ed.enlaza(u.trim())) aviso('Esa dirección no es válida. Escríbela completa, como https://ejemplo.com'); }
function tocaEnlace(a) {
  const u = a.getAttribute('href') || '';
  if (u.startsWith('#nota:')) { const n = S.notas.get(u.slice(6)) || vivas().find(x => tituloDe(x) === a.textContent); return n && !n.borrada ? ve(n.id) : aviso('Esa nota ya no está'); }
  menu(a, [{ texto: 'Abrir', i: 'enviar', nota: u.replace(/^https?:\/\//, '').slice(0, 34), fn: () => window.open(a.href, '_blank', 'noopener') }, { texto: 'Copiar dirección', i: 'enlace', fn: () => copia(a.href) }, { texto: 'Quitar enlace', i: 'cerrar', fn: () => ed.haz(() => a.replaceWith(...a.childNodes)) }]);
}
function tocaImagen(i) {
  menu(i, [...[['33', 'Chica'], ['66', 'Mediana'], ['', 'Completa']].map(([v, texto]) => ({ texto, activo: (i.dataset.an || '') === v, fn: () => ed.haz(() => { if (v) i.dataset.an = v; else delete i.dataset.an; }) })), { texto: 'Descargar', i: 'bajar', fn: async () => { const m = await db.dame('medios', i.dataset.m); if (m) descargar(new File([m.blob], `imagen.${m.blob.type.split('/')[1].replace('jpeg', 'jpg')}`, { type: m.blob.type })); } }, { texto: 'Quitar', i: 'basura', fn: () => ed.haz(() => { const p = i.parentElement; i.remove(); if (!p.firstChild) p.append(document.createElement('br')); ed.cursor(p, 0); }) }], { titulo: 'Imagen' });
}
async function ponImagen(b) { try { const id = await guardaMedio(await reduce(b)); ed.inserta(`<p><img data-m="${id}" alt=""></p>`); } catch (e) { aviso(e.message); } }
async function ponDibujo() { ed.toma(); const { dibujar } = await import('./trazo.js'), b = await dibujar(); if (b) await ponImagen(b); }
function eligeArchivos(acepta, fn) { const i = h('input', { type: 'file', accept: acepta, multiple: true, hidden: true, onchange: () => { fn([...i.files]); i.remove(); } }); document.body.append(i); i.click(); }
/* imágenes sueltas entran en la nota abierta; documentos se vuelven notas */
async function metArchivos(fs) { const im = fs.filter(f => /^image\/(?!svg)/.test(f.type)), otros = fs.filter(f => !im.includes(f)); if (S.n && !S.n.borrada && document.body.dataset.vista === 'nota') for (const f of im) await ponImagen(f); else otros.push(...im); if (otros.length) await importa(otros); }

// ═════ audio
let son = null;
async function graba() {
  if (grab.activa) return grab.termina(); if (!S.n) return;
  if (!S.aj.avisoGraba) { if (!await confirmar('Grabar la clase', 'El audio se queda en este dispositivo. Pide permiso a quien vas a grabar y deja Tlacua abierta: si la pantalla se apaga, la grabación puede cortarse.', 'Empezar a grabar')) return; S.aj.avisoGraba = 1; guardaAjustes(); }
  const id = S.n.id; await grab.empieza(id); if (grab.activa) { $('#b-micro')?.setAttribute('aria-pressed', 'true'); ed.toma(); }
}
async function finGrabacion(a) { $('#grabando').hidden = true; $('#b-micro')?.setAttribute('aria-pressed', 'false'); if (a) await ponAudio(a, a.nota); }
async function ponAudio(a, notaId, rescatado) {
  let n = S.notas.get(notaId); if (!n) n = await agrega({ titulo: 'Grabación recuperada' });
  if (S.n === n) await guardar(); (n.audios ||= []).push({ id: a.id, nombre: `Grabación ${n.audios.length + 1}`, dur: a.dur, fecha: a.fecha }); await db.pon('notas', n); if (S.n === n) pintaAudios(); pintaLista(); aviso(rescatado ? `Se recuperó una grabación en «${tituloDe(n)}»` : 'Grabación guardada. Toca el minuto de un renglón para oírlo');
}
function pintaAudios() {
  const l = S.n?.audios || []; ed.r.classList.toggle('conAudio', l.length > 0 || !!ed.r.querySelector('[data-s]'));
  $('#audios').replaceChildren(...l.map(a => h('div', { clase: 'audio', 'data-id': a.id }, h('button', { type: 'button', clase: 'solo play', 'aria-label': 'Oír ' + a.nombre, onclick: () => son?.id === a.id && !son.el.paused ? son.el.pause() : oye(a.id) }, icono('tocar')), h('span', { clase: 'nom' }, a.nombre), h('input', { type: 'range', min: 0, max: Math.max(1, a.dur), value: 0, step: 1, 'aria-label': 'Posición', oninput: e => oye(a.id, +e.target.value) }), h('small', {}, reloj(a.dur)),
    h('button', { type: 'button', clase: 'solo', 'aria-label': 'Opciones de ' + a.nombre, onclick: e => menu(e.currentTarget, [{ texto: 'Más lento o rápido', i: 'reloj', fn: () => menu($(`.audio[data-id="${a.id}"]`), [.75, 1, 1.25, 1.5, 2].map(v => ({ texto: v + '×', activo: (S.aj.vel || 1) === v, fn: () => { S.aj.vel = v; guardaAjustes(); if (son) son.el.playbackRate = v; } }))) }, { texto: 'Cambiar nombre', i: 'letras', fn: async () => { const t = await preguntar('Nombre de la grabación', 'Nombre', a.nombre); if (t?.trim()) { a.nombre = t.trim().slice(0, 120); await db.pon('notas', S.n); pintaAudios(); } } }, { texto: 'Descargar', i: 'bajar', fn: async () => { const m = await db.dame('medios', a.id); if (m) descargar(new File([m.blob], `${a.nombre}.${/mp4/.test(m.blob.type) ? 'm4a' : /ogg/.test(m.blob.type) ? 'ogg' : 'webm'}`, { type: m.blob.type })); } },
      { texto: 'Borrar grabación', i: 'basura', fn: async () => { if (!await confirmar('Borrar grabación', `«${a.nombre}» dura ${reloj(a.dur)}. No se puede recuperar.`, 'Borrar grabación')) return; para(); const n = S.n; n.audios = n.audios.filter(x => x.id !== a.id); $$(`[data-a="${a.id}"]`, ed.r).forEach(x => { delete x.dataset.s; delete x.dataset.a; delete x.dataset.r; }); ed.listo(); await guardar(); await db.pon('notas', n); await db.quita('medios', a.id); pintaAudios(); } }]) }, icono('puntos')))));
}
async function oye(id, s) {
  if (!S.n?.audios?.some(a => a.id === id)) return aviso(grab.id === id && grab.activa ? 'Termina la grabación para oírla' : 'Ese audio no está en esta nota');
  if (son?.id !== id) { para(); const u = await urlDe(id); if (!u) return aviso('El audio ya no está en este dispositivo'); const el = new Audio(u); son = { id, el }; el.playbackRate = S.aj.vel || 1; el.ontimeupdate = marcaRenglon; el.onplay = el.onpause = el.onended = () => { const b = $(`.audio[data-id="${id}"] .play`); b?.replaceChildren(icono(el.paused ? 'tocar' : 'pausa')); }; }
  try { if (s != null) son.el.currentTime = s; await son.el.play(); } catch { aviso('No se pudo reproducir el audio'); }
}
function marcaRenglon() { if (!son) return; const t = son.el.currentTime, r = $(`.audio[data-id="${son.id}"] input`); if (r) r.value = t; let u = null; for (const e of $$(`[data-a="${son.id}"]`, ed.r)) if (+e.dataset.s <= t + .3 && (!u || +e.dataset.s >= +u.dataset.s)) u = e; $$('.suena', ed.r).forEach(e => { if (e !== u) { e.classList.remove('suena'); if (!e.className) e.removeAttribute('class'); } }); u?.classList.add('suena'); }
function para() { if (!son) return; son.el.pause(); son.el.ontimeupdate = null; son = null; $$('.suena').forEach(e => e.classList.remove('suena')); }

// ═════ estudiar
let tapado = false;
function tapar(v = !tapado) { tapado = v; const b = $('#tapar'); if (v && !ed.r.querySelector('mark')) { tapado = false; return aviso('Resalta algo con el marcador y aquí lo tapas para estudiar'); } ed.r.classList.toggle('tapado', v); ed.r.contentEditable = String(!v && !S.n?.borrada); $$('mark.visto', ed.r).forEach(m => { m.removeAttribute('class'); }); b.setAttribute('aria-pressed', String(v)); if (v) { cierraMenu(); aviso('Toca cada hueco para ver qué dice'); } }
const pendientes = l => l.flatMap(n => n.html.includes('<mark') || n.texto.includes('::') ? cartas(n).filter(t => toca(t, n.repaso)).map(t => ({ ...t, n })) : []);
const memo = new WeakMap();
function cartas(n) { const m = memo.get(n); if (m?.html === n.html) return m.l; const l = deHtml(n.html); memo.set(n, { html: n.html, l }); return l; }
async function repasar(soloNota) {
  await guardar(); const base = soloNota ? [soloNota] : vivas(); let cola = pendientes(base), total = base.flatMap(n => cartas(n).map(t => ({ ...t, n })));
  const caja = h('div', { clase: 'estudio' }); let hechas = 0, bien = 0;
  const d = dialogo(soloNota ? 'Repasar esta nota' : 'Repasar', caja, { clase: 'grande', alCerrar: pintaLista });
  const nada = () => caja.replaceChildren(h('h3', {}, hechas ? 'Repaso terminado' : total.length ? 'Hoy no toca nada' : 'Aún no hay tarjetas'), h('p', {}, hechas ? `Supiste ${bien} de ${hechas}. Las que fallaste salen antes; las que sabes, cada vez más tarde.` : total.length ? 'Ya repasaste lo de hoy. Puedes adelantar todo si tienes examen.' : 'Salen solas de tus notas: resalta una palabra con el marcador, o escribe «concepto :: definición» en un renglón.'), h('div', { clase: 'fila' }, total.length ? boton('Repasar todo', () => { cola = [...total]; hechas = bien = 0; sig(); }) : null, boton('Cerrar', () => d.close(), { clase: 'btn fuerte' })));
  const sig = () => {
    const t = cola[0]; if (!t) return nada();
    const res = h('div', { clase: 'reverso', hidden: true }, t.reverso), ver = boton('Ver respuesta', () => { res.hidden = false; ver.replaceWith(notas); notas.querySelector('.fuerte').focus(); }, { clase: 'btn fuerte ancho' });
    const pon = async r => { cola.shift(); hechas++; if (r === 2) bien++; const n = S.notas.get(t.n.id); if (n) { (n.repaso ||= {})[t.id] = califica(n.repaso[t.id], r); await db.pon('notas', n); } if (r === 0) cola.splice(Math.min(4, cola.length), 0, t); sig(); };
    const notas = h('div', { clase: 'fila tres' }, boton('No la sabía', () => pon(0)), boton('A medias', () => pon(1)), boton('La sabía', () => pon(2), { clase: 'btn fuerte' }));
    caja.replaceChildren(h('p', { clase: 'suave' }, `Faltan ${cola.length}. De «${tituloDe(t.n)}»`), h('div', { clase: 'tarjeta' }, h('div', { clase: 'frente' }, t.frente), res), ver); ver.focus();
  };
  sig();
}

// ═════ enviar y descargar
const copia = async t => { try { await navigator.clipboard.writeText(t); aviso('Copiado'); } catch { await preguntar('Copia este texto', 'Texto', t, { si: 'Listo' }); } };
const sitio = new URL('../', import.meta.url).href;
async function imprime(n) {
  const c = h('div', { id: 'impresion', clase: 'texto' }); c.innerHTML = limpiar(n.html, { propio: true }); if (n.titulo) c.prepend(h('h1', { clase: 'tit' }, n.titulo));
  for (const i of $$('img', c)) { i.src = await urlDe(i.dataset.m); await i.decode().catch(() => {}); }
  $('#impresion')?.remove(); document.body.append(c); const t = document.title; document.title = tituloDe(n); print(); document.title = t; addEventListener('afterprint', () => c.remove(), { once: true });
}
async function enviar() {
  await guardar(); const n = S.n; if (!n) return; let f = S.aj.formato || 'tlacua';
  const pass = h('input', { type: 'password', autocomplete: 'new-password', placeholder: 'Opcional' }), cPass = h('label', { clase: 'campo' }, 'Contraseña para abrirlo', pass, h('small', {}, 'Si se olvida, el documento no se puede recuperar.')), ex = h('p', { clase: 'suave' });
  const D = { tlacua: 'Lo abre Tlacua, con imágenes, audio y tarjetas.', docx: 'Para Word, Google Docs y LibreOffice.', pdf: 'Se abre la ventana de imprimir: elige «Guardar como PDF».', md: 'Texto con formato para Obsidian, Notion o GitHub.', html: 'Se abre en cualquier navegador, con imágenes.', txt: 'Solo el texto.' };
  const ops = h('div', { clase: 'formatos', role: 'radiogroup', 'aria-label': 'Formato' }, Object.entries(FORMATOS).map(([k, t]) => h('label', {}, h('input', { type: 'radio', name: 'fmt', value: k, checked: k === f, onchange: () => { f = k; pinta(); } }), h('span', {}, t))));
  const crea = () => exportar(n, f, S.libretas, { pass: pass.value });
  const ocupado = async (b, fn) => { b.disabled = true; try { await fn(); } catch (e) { if (e.name !== 'AbortError') { console.error(e); aviso('No se pudo preparar el archivo: ' + e.message); } } finally { b.disabled = false; } };
  const bEnv = boton('Enviar archivo', e => ocupado(e.currentTarget, async () => {
    let a = await crea(); if (!navigator.canShare?.({ files: [a] })) { const b = new File([a], a.name + '.txt', { type: 'text/plain' }); if (f === 'tlacua' && navigator.canShare?.({ files: [b] })) a = b; else { descargar(a); return aviso('Este navegador no puede enviar ese formato directo. Se descargó: adjúntalo donde quieras', { dura: 8000 }); } }
    try { await navigator.share({ files: [a], title: tituloDe(n) }); } catch (x) { if (x.name === 'NotAllowedError') { descargar(a); aviso('Se descargó para que lo adjuntes'); } else throw x; }
  }), { clase: 'btn fuerte', i: 'enviar' }), bBaj = boton('Descargar', e => ocupado(e.currentTarget, async () => { if (f === 'pdf') { d.close(); return imprime(n); } const a = await crea(); descargar(a); aviso(`Descargado: ${a.name}`); }), { i: 'bajar' });
  const pinta = () => { S.aj.formato = f; guardaAjustes(); cPass.hidden = f !== 'tlacua'; ex.textContent = D[f]; bEnv.hidden = f === 'pdf' || !navigator.share; bBaj.lastChild.data = f === 'pdf' ? 'Hacer PDF' : 'Descargar'; bBaj.className = 'btn' + (bEnv.hidden ? ' fuerte' : ''); };
  const url = await aEnlace(n, sitio), pierde = /<img/.test(n.html) || n.audios?.length, texto = () => `${tituloDe(n)}\n${url}`, largo = url.length > 12000;
  const qr = h('div', { clase: 'qr', hidden: true });
  const enl = largo ? h('p', { clase: 'suave' }, 'La nota es muy larga para un enlace. Mándala como archivo.') : [h('p', { clase: 'suave' }, `La nota viaja dentro del enlace: quien lo tenga puede leerla.${pierde ? ' Sin imágenes ni audio.' : ''}`),
    h('div', { clase: 'fila' }, boton('Copiar enlace', () => copia(url), { i: 'enlace' }), h('a', { clase: 'btn', href: `https://wa.me/?text=${encodeURIComponent(texto())}`, target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'), url.length < 6000 ? h('a', { clase: 'btn', href: `mailto:?subject=${encodeURIComponent(tituloDe(n))}&body=${encodeURIComponent(texto())}` }, 'Correo') : null, url.length < 1800 ? boton('Código QR', async () => { qr.hidden = !qr.hidden; if (!qr.firstChild) { await cargaQR(); new window.QRCode(qr, { text: url, width: 260, height: 260, correctLevel: 1 }); qr.removeAttribute('title'); } }) : null), qr];
  const d = dialogo('Enviar o descargar', [h('h3', {}, 'Como archivo'), ops, ex, cPass, h('div', { clase: 'fila' }, bEnv, bBaj), h('h3', {}, 'Como enlace'), enl], { clase: 'media' }); pinta();
}
const cargaQR = () => window.QRCode ? Promise.resolve() : new Promise((ok, no) => document.head.append(h('script', { src: new URL('./qrcode.min.js', import.meta.url).href, onload: ok, onerror: no })));

// ═════ abrir archivos
const pideClave = i => preguntar('Documento con contraseña', i ? 'Esa no fue. Prueba otra vez' : 'Contraseña', '', { tipo: 'password', si: 'Abrir' });
async function importa(fs) {
  if (!fs.length) return; await guardar(); aviso('Abriendo…', { dura: 0 }); const { notas, errores } = await abrirArchivos(fs, pideClave); let ya = 0, ult;
  try {
    for (const x of notas) {
      const { idOrigen, htmlOrigen, color, libreta, ...n } = x, igual = S.notas.get(idOrigen); if (igual && !igual.borrada && igual.titulo === n.titulo && aTexto(igual.html) === aTexto(htmlOrigen)) { ya++; ult = igual; continue; }
      let l = libreta && S.libretas.find(y => sinAc(y.nombre) === sinAc(libreta)); if (libreta && !l) { l = { id: nuevoId(), nombre: libreta, color: color || COLORES[S.libretas.length % COLORES.length] }; S.libretas.push(l); await db.pon('libretas', l); }
      ult = await agrega({ ...n, id: idOrigen && !igual ? idOrigen : nuevoId(), libreta: l ? l.id : S.filtro.tipo === 'libreta' ? S.filtro.v : '' });
    }
  } catch (e) { errores.push('No hay espacio para guardar todo'); console.error(e); }
  canal?.postMessage({ lib: 1 }); $('#aviso')?.remove(); if (S.filtro.tipo === 'papelera') S.filtro = { tipo: 'todas' }; pintaLibretas(); pintaLista(); const nuevas = notas.length - ya;
  if (errores.length) dialogo('No todo se pudo abrir', [nuevas ? h('p', {}, `Se abrieron ${plural(nuevas, 'nota', 'notas')}.`) : null, h('ul', {}, errores.map(e => h('li', {}, e)))], { clase: 'chica' });
  else aviso(nuevas ? `Se ${nuevas === 1 ? 'abrió 1 nota' : `abrieron ${nuevas} notas`}${ya ? `. ${ya} ya las tenías` : ''}` : 'Ya tenías esa nota');
  if (ult && notas.length === 1) ve(ult.id);
}
/* lo que llega de fuera: enlace, compartir de Android, doble clic en Windows */
async function llegadas() {
  if (location.hash.startsWith('#n=')) {
    const hash = location.hash; history.replaceState(null, '', location.pathname + '#/');
    try { const x = await deEnlace(hash), v = h('div', { clase: 'vista texto' }); v.innerHTML = x.html; let ok = false; const d = dialogo('Te mandaron una nota', [h('h3', {}, x.titulo || 'Sin título'), v, h('div', { clase: 'fila fin' }, boton('No guardar', () => d.close()), boton('Guardar en mis notas', () => { ok = true; d.close(); }, { clase: 'btn fuerte' }))], { clase: 'media', alCerrar: async () => { if (ok) { const n = await agrega({ titulo: x.titulo, html: x.html, papel: x.papel }); ve(n.id); } } }); } catch (e) { aviso(e.message, { dura: 9000 }); }
    ruta();
  }
  const q = new URLSearchParams(location.search);
  if (q.has('recibido') && window.caches) {
    history.replaceState(null, '', location.pathname + '#/'); const c = await caches.open('tlacua-recibido'), fs = []; let texto = '';
    for (const r of await c.keys()) { const x = await c.match(r), nom = decodeURIComponent(x.headers.get('x-nombre') || ''); if (nom) fs.push(new File([await x.blob()], nom, { type: x.headers.get('content-type') || '' })); else texto = await x.text(); await c.delete(r); }
    if (fs.length) await importa(fs); if (texto.trim()) { const n = await agrega({ html: limpiar(textoAHtml(texto), { propio: true }) }); ve(n.id); }
  }
  if (q.has('nueva')) { history.replaceState(null, '', location.pathname + '#/'); await nueva(); }
  if (q.has('repasar')) { history.replaceState(null, '', location.pathname + '#/'); repasar(); }
  if (q.has('instalar')) { history.replaceState(null, '', location.pathname + location.hash); if (!inst.instalada()) instalar(); }
  window.launchQueue?.setConsumer(async p => { if (p.files?.length) importa(await Promise.all(p.files.map(f => f.getFile()))); });
}

// ═════ instalar
async function instalar() {
  const caja = h('div', { clase: 'instalar' }); let baja;
  const pinta = async () => {
    const p = inst.pasos(), off = await inst.sinConexion(), ya = inst.instalada();
    caja.replaceChildren(...[ya ? h('p', {}, 'Ya estás usando Tlacua como app.') : [h('p', {}, 'Instalada, Tlacua se abre desde su propio ícono y funciona sin internet.'), inst.puedeDirecto() ? boton('Instalar ahora', async () => { if (await inst.instalarDirecto()) aviso(PC ? 'Instalada. Búscala en el menú Inicio como «Tlacua»' : 'Instalada. Búscala con tus otras apps', { dura: 8000 }); }, { clase: 'btn fuerte ancho', i: 'instalar' }) : null, h('h3', {}, inst.puedeDirecto() ? 'O hazlo a mano' : p.donde), h('ol', { clase: 'pasos' }, p.pasos.map(t => h('li', {}, t))), p.nota && h('p', { clase: 'ojo' }, p.nota)],
      h('p', { clase: 'lista-ok' + (off ? ' si' : '') }, icono(off ? 'listo' : 'reloj'), off ? 'Lista para usarse sin internet. Haz la prueba en modo avión.' : 'Guardando la app para usarla sin internet…'), h('div', { clase: 'fila fin' }, boton(ya ? 'Cerrar' : 'Seguir en el navegador', () => d.close()))].flat(2).filter(Boolean));
  };
  const d = dialogo('Pon Tlacua en tu inicio', caja, { clase: 'media', alCerrar: () => { baja(); clearInterval(t); } }); baja = inst.alCambiar(pinta); let n = 0; const t = setInterval(async () => { if (++n > 20 || await inst.sinConexion()) { clearInterval(t); pinta(); } }, 1000); await pinta();
}

// ═════ ajustes y respaldo
const guardaAjustes = () => db.pon('kv', { ...S.aj }, 'ajustes').catch(console.error);
function aplicaAjustes() { const r = document.documentElement, a = S.aj; r.dataset.tema = a.tema; r.dataset.letra = a.letra; r.style.setProperty('--tam', a.tam + 'px'); r.style.setProperty('--r', ({ 15: 25, 17: 28, 19: 32, 22: 37 }[a.tam] || 28) + 'px'); try { localStorage.setItem('tlacua-tema', a.tema); } catch { /* sin localStorage */ } }
const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
async function respaldo(pass) { await guardar(); const a = new File([await empaca(vivas(), S.libretas, { pass })], `Tlacua respaldo ${hoyISO()}.tlacua`, { type: 'application/x-tlacua+json' }); S.aj.ultRespaldo = Date.now(); guardaAjustes(); pintaLista(); return a; }
let tC;
async function aCarpeta(pide) {
  const dir = await db.dame('kv', 'carpeta'); if (!dir) return false; const op = { mode: 'readwrite' };
  if (await dir.queryPermission(op) !== 'granted' && !(pide && await dir.requestPermission(op) === 'granted')) return false;
  const a = await respaldo(), w = await (await dir.getFileHandle('Tlacua respaldo.tlacua', { create: true })).createWritable(); await w.write(a); await w.close(); return true;
}
async function ajustes() {
  const a = S.aj, sel = (t, k, ops, fn) => h('label', { clase: 'campo linea' }, t, h('select', { onchange: e => { a[k] = k === 'tam' ? +e.target.value : e.target.value; aplicaAjustes(); guardaAjustes(); fn?.(); } }, ops.map(([v, x]) => h('option', { value: v, selected: String(a[k]) === String(v) }, x))));
  const uso = await navigator.storage?.estimate?.().catch(() => null), segura = await navigator.storage?.persisted?.().catch(() => false), dir = window.showDirectoryPicker ? await db.dame('kv', 'carpeta') : null, pass = h('input', { type: 'password', autocomplete: 'new-password', placeholder: 'Opcional' });
  const d = dialogo('Ajustes', [
    h('h3', {}, 'Cómo se ve'), sel('Tema', 'tema', [['auto', 'Como el dispositivo'], ['claro', 'Claro'], ['oscuro', 'Oscuro']]), sel('Letra', 'letra', [['sofia', 'Sofia Sans'], ['serif', 'Con remates'], ['mono', 'De máquina']]), sel('Tamaño', 'tam', [[15, 'Chica'], [17, 'Normal'], [19, 'Grande'], [22, 'Muy grande']]),
    h('h3', {}, 'Respaldo'), h('p', { clase: 'suave' }, `Tus notas viven solo en este dispositivo. ${a.ultRespaldo ? 'Último respaldo: ' + new Date(a.ultRespaldo).toLocaleDateString('es-MX', { dateStyle: 'long' }) + '.' : 'Todavía no has hecho un respaldo.'}`), h('label', { clase: 'campo' }, 'Contraseña del respaldo', pass),
    h('div', { clase: 'fila' }, boton('Descargar respaldo', async () => { descargar(await respaldo(pass.value)); aviso('Respaldo descargado. Guárdalo fuera de este dispositivo'); }, { clase: 'btn fuerte', i: 'bajar' }), navigator.canShare ? boton('Enviar respaldo', async () => { let f = await respaldo(pass.value); if (!navigator.canShare({ files: [f] })) f = new File([f], f.name + '.txt', { type: 'text/plain' }); try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') { descargar(f); aviso('Se descargó el respaldo'); } } }, { i: 'enviar' }) : null, boton('Abrir respaldo o archivos', () => { d.close(); eligeArchivos(ACEPTA, importa); }, { i: 'abrir' })),
    window.showDirectoryPicker ? [h('p', { clase: 'suave' }, dir ? `Respaldo automático en la carpeta «${dir.name}» mientras Tlacua está abierta.` : 'También puede respaldar sola en una carpeta. Si eliges una de Drive, OneDrive o Dropbox, tendrás copia en la nube.'), h('div', { clase: 'fila' }, boton(dir ? 'Cambiar carpeta' : 'Elegir carpeta', async () => { try { const x = await window.showDirectoryPicker({ id: 'tlacua', mode: 'readwrite' }); await db.pon('kv', x, 'carpeta'); await aCarpeta(true); d.close(); aviso(`Listo: el respaldo se guarda en «${x.name}»`); } catch (e) { if (e.name !== 'AbortError') aviso('No se pudo usar esa carpeta'); } }), dir ? boton('Dejar de usarla', async () => { await db.quita('kv', 'carpeta'); d.close(); aviso('Respaldo automático apagado'); }) : null)] : null,
    h('h3', {}, 'La app'), h('p', { clase: 'suave' }, `${uso?.usage ? `Este sitio usa ${peso(uso.usage)} en tu dispositivo. ` : ''}${segura ? 'El navegador protege este espacio y no lo borra solo.' : 'El navegador podría borrar este espacio si se llena. Instalar la app ayuda a evitarlo.'}`),
    h('div', { clase: 'fila' }, boton('Instalar y usar sin internet', () => { d.close(); instalar(); }, { i: 'instalar' }), h('a', { clase: 'btn', href: PC ? '../movil/' : '../pc/' }, PC ? 'Usar versión móvil' : 'Usar versión PC'), h('a', { clase: 'btn', href: '../' }, 'Sitio de Tlacua'), PC ? boton('Atajos de teclado', atajos) : null)
  ], { clase: 'media' });
}
const ATAJOS = [['Ctrl + K', 'Buscar notas y acciones'], ['Alt + N', 'Nota nueva'], ['Ctrl + S', 'Guardar una versión'], ['Ctrl + Shift + H', 'Marcador'], ['Ctrl + Alt + 1, 2, 3', 'Títulos'], ['Alt + R', 'Grabar o terminar'], ['Alt + T', 'Tapar lo resaltado'], ['Alt + Z', 'Modo enfoque'], ['/', 'Insertar, en un renglón'], ['[[', 'Enlazar otra nota'], ['Tab', 'Meter un nivel la lista']];
const atajos = () => dialogo('Atajos de teclado', h('dl', { clase: 'atajos' }, ATAJOS.map(([k, t]) => [h('dt', {}, k), h('dd', {}, t)])), { clase: 'chica' });
function paleta() {
  const acc = [['Nota nueva', 'mas', () => nueva()], ['Abrir archivos', 'abrir', () => eligeArchivos(ACEPTA, importa)], ['Enviar o descargar esta nota', 'enviar', enviar], ['Repasar tarjetas', 'repasar', () => repasar()], ['Grabar la clase', 'micro', graba], ['Modo enfoque', 'enfoque', enfoque], ['Índice de la nota', 'indice', indice], ['Ajustes y respaldo', 'ajustes', ajustes], ['Atajos de teclado', 'letras', atajos]];
  let ops = [], i = 0; const l = h('ul', { clase: 'pal' }), usa = o => { d.close(); o[2](); }, marca = () => $$('button', l).forEach((b, k) => { b.classList.toggle('activo', k === i); if (k === i) b.scrollIntoView({ block: 'nearest' }); });
  const pinta = () => { const q = sinAc(c.value.trim()); i = 0; ops = [...vivas().filter(n => !q || sinAc(tituloDe(n) + ' ' + n.texto).includes(q)).sort((a, b) => sinAc(tituloDe(b)).includes(q) - sinAc(tituloDe(a)).includes(q) || b.editada - a.editada).slice(0, q ? 12 : 5).map(n => [tituloDe(n), 'notas', () => ve(n.id)]), ...acc.filter(a => sinAc(a[0]).includes(q))]; l.replaceChildren(...ops.map(o => h('li', {}, h('button', { type: 'button', tabindex: -1, onclick: () => usa(o) }, icono(o[1]), h('span', {}, o[0]))))); if (!ops.length) l.append(h('li', { clase: 'suave' }, 'Nada coincide')); marca(); };
  const c = h('input', { type: 'search', placeholder: 'Busca una nota o una acción', 'aria-label': 'Buscar', oninput: pinta, onkeydown: e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (ops.length) i = (i + (e.key === 'ArrowDown' ? 1 : ops.length - 1)) % ops.length; marca(); } if (e.key === 'Enter' && ops[i]) { e.preventDefault(); usa(ops[i]); } } });
  const d = dialogo('Buscar', [c, l], { clase: 'media paleta' }); pinta(); c.focus();
}
function enfoque() { document.body.classList.toggle('enfoque'); if (document.body.classList.contains('enfoque')) aviso('Modo enfoque. Sal con Alt + Z o Escape'); }

// ═════ eventos
function eventos() {
  const clic = (id, f) => $(id)?.addEventListener('click', f);
  $$('[data-nueva]').forEach(b => b.addEventListener('click', () => nueva())); clic('#abrirArchivos', () => eligeArchivos(ACEPTA, importa)); clic('#irRepasar', () => repasar()); clic('#irAjustes', ajustes); clic('#volver', () => { location.hash = '#/'; });
  clic('#enviar', enviar); clic('#masNota', e => menuNota(e.currentTarget)); clic('#tapar', () => tapar()); clic('#repasarNota', () => repasar(S.n)); clic('#enfoque', enfoque); clic('#terminar', () => grab.termina()); clic('#menuLib', e => menuLibreta(S.filtro.v, e.currentTarget)); clic('#instala', instalar); if ($('#instala')) $('#instala').hidden = inst.instalada();
  clic('#respaldaYa', async () => { descargar(await respaldo()); aviso('Respaldo descargado. Guárdalo fuera de este dispositivo'); }); clic('#respaldaLuego', () => { S.aj.pospuesto = Date.now() + 7 * DIA; guardaAjustes(); pintaLista(); });
  clic('#restaurar', async () => { const n = S.n; await toca1(n, { borrada: 0 }); S.n = null; filtra({ tipo: 'todas' }); await muestra(n); ve(n.id); aviso('La nota volvió'); });
  clic('#borrarYa', async () => { const n = S.n; if (!await confirmar('Borrar para siempre', `«${tituloDe(n)}» no se podrá recuperar.`, 'Borrar para siempre')) return; S.n = null; S.sucio = false; await destruye(n); pintaLibretas(); pintaLista(); history.replaceState(null, '', '#/'); ruta(); });
  clic('#vaciar', async () => { const l = [...S.notas.values()].filter(n => n.borrada); if (!await confirmar('Vaciar la papelera', `Se borran para siempre ${plural(l.length, 'nota', 'notas')}. No se pueden recuperar.`, 'Vaciar papelera')) return; if (S.n?.borrada) S.n = null; for (const n of l) await destruye(n, false); await barreMedios(); history.replaceState(null, '', '#/'); filtra({ tipo: 'todas' }); ruta(); });
  $('#buscar').addEventListener('input', e => { S.q = e.target.value; tope = 80; pintaLista(); });
  $('#deLibreta').addEventListener('change', async e => { const v = e.target.value; const l = v === '+' ? await creaLibreta() : null; if (v === '+' && !l) return pintaNotaCab(); await toca1(S.n, { libreta: l ? l.id : v }); pintaNotaCab(); pintaLibretas(); });
  const t = $('#titulo'); t.addEventListener('input', () => { t.value.includes('\n') && (t.value = t.value.replace(/\n/g, ' ')); altoTitulo(); cambio(); }); t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const p = ed.r.firstElementChild; ed.r.focus(); if (p) ed.cursor(p.matches('p,h1,h2,h3,blockquote,pre') ? p : p.querySelector('li,td,th') || p, 0); } });
  ed.r.addEventListener('click', e => { if (tapado) { const m = e.target.closest('mark'); m?.classList.toggle('visto'); } });
  addEventListener('hashchange', async () => { cierraMenu(); sugerir(null); if (/^#n=/.test(location.hash)) return llegadas(); await ruta(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { urgente(); if (PC) aCarpeta().catch(console.warn); } }); addEventListener('pagehide', urgente);
  addEventListener('beforeunload', e => { if (grab.activa) e.preventDefault(); });
  document.addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); }); document.addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); importa([...e.dataTransfer.files]); } });
  addEventListener('focusin', e => { if (sug && !ed.r.contains(e.target)) sugerir(null); });
  canal && (canal.onmessage = async ({ data }) => {
    if (data.lib) { S.libretas = (await db.todo('libretas')).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')); for (const n of await db.todo('notas')) if (!S.notas.has(n.id)) S.notas.set(n.id, n); pintaLibretas(); }
    if (data.id) { const n = await db.dame('notas', data.id), v = S.notas.get(data.id); if (n) { if (S.n?.id === data.id) { if (S.sucio) await guardaVersion(n.id, n); else { S.notas.set(n.id, n); S.n = null; const y = $('#hoja').scrollTop; await muestra(n); $('#hoja').scrollTop = y; } } else if (v) Object.assign(v, n); else S.notas.set(n.id, n); } }
    pintaLista();
  });
  const vv = window.visualViewport; if (vv && !PC) { const f = () => { const k = Math.max(0, innerHeight - vv.height - vv.offsetTop); document.documentElement.style.setProperty('--teclado', (k > 60 ? k : 0) + 'px'); }; vv.addEventListener('resize', f); vv.addEventListener('scroll', f); }
  addEventListener('keydown', async e => {
    const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(); if ($('dialog[open]')) return;
    if (c && !e.shiftKey && !e.altKey && k === 'k') { e.preventDefault(); paleta(); }
    else if (c && !e.altKey && k === 's') { e.preventDefault(); await guardar(); if (S.n) { await guardaVersion(S.n.id, S.n); aviso('Guardado, y quedó una versión de este momento'); } }
    else if (c && !e.altKey && k === 'p' && !e.shiftKey && S.n) { e.preventDefault(); await guardar(); imprime(S.n); }
    else if (c && e.shiftKey && k === 'h') { e.preventDefault(); ed.envuelve('mark', 'c', S.aj.marca || '1'); }
    else if (c && e.altKey && /^Digit[0-3]$/.test(e.code)) { e.preventDefault(); ed.tipo(e.code === 'Digit0' ? 'p' : 'h' + e.code[5]); }
    else if (e.altKey && !c && e.code === 'KeyN') { e.preventDefault(); nueva(); } else if (e.altKey && !c && e.code === 'KeyR') { e.preventDefault(); graba(); } else if (e.altKey && !c && e.code === 'KeyT') { e.preventDefault(); tapar(); } else if (e.altKey && !c && e.code === 'KeyZ' && PC) { e.preventDefault(); enfoque(); }
    else if (e.key === 'Escape' && document.body.classList.contains('enfoque')) enfoque();
  });
  if (PC) setInterval(() => { const m = Math.max(0, ...vivas().map(n => n.editada)); if (m > S.aj.ultRespaldo) aCarpeta().catch(console.warn); }, 3e5);
  setInterval(pintaEstado, 6e4);
}
inicia();
