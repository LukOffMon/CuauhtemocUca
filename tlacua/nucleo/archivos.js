// Abrir, guardar y enviar documentos. Formato propio: .tlacua (ver ALCANCE.md).
import { db, nuevoId, ID } from './db.js';
import { limpiar, aTexto, esc } from './limpiar.js';
import { mdAHtml, htmlAMd } from './markdown.js';
import { leerDocx, leerOdt, crearDocx } from './docx.js';
import { rtfAHtml } from './rtf.js';
import { leerZip, comprime, descomprime } from './zip.js';
import { absorber, incrustar, mediosDe, aBase64, deBase64, urlDe, guardaMedio, reduce } from './medios.js';

export const FORMATOS = { tlacua: 'Tlacua', docx: 'Word', pdf: 'PDF', md: 'Markdown', html: 'Página web', txt: 'Texto' };
export const COLORES = ['azul', 'verde', 'amarillo', 'naranja', 'morado', 'rosa', 'gris'];
export const ACEPTA = '.tlacua,.docx,.odt,.rtf,.md,.markdown,.html,.htm,.txt,.csv,.tsv,.enex,.zip,text/*,image/*';
const PAPELES = ['cuadro', 'raya', 'punto', 'blanco'];

// ───── contraseña
const VUELTAS = 310000;
async function clave(pass, sal, vueltas) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: vueltas }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// ───── .tlacua
export async function empaca(notas, libretas, { pass } = {}) {
  const medios = {}, usadas = new Set(notas.map(n => n.libreta).filter(Boolean)), nom = Object.fromEntries(libretas.map(l => [l.id, l.nombre]));
  for (const n of notas) for (const id of mediosDe(n)) if (!medios[id]) { const m = await db.dame('medios', id); if (m) medios[id] = { tipo: m.blob.type, datos: await aBase64(m.blob) }; }
  const dentro = {
    notas: notas.map(({ id, titulo, html, libreta, creada, editada, papel, fijada, audios, repaso }) => ({ id, titulo, html, ...(nom[libreta] && { libreta: nom[libreta] }), creada, editada, papel, ...(fijada && { fijada }), ...(audios?.length && { audios }), ...(repaso && { repaso }) })),
    libretas: libretas.filter(l => usadas.has(l.id)).map(l => ({ nombre: l.nombre, color: l.color })), medios
  };
  const cab = { formato: 'tlacua', version: 1, creado: new Date().toISOString() };
  if (!pass) return JSON.stringify({ ...cab, ...dentro });
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await clave(pass, sal, VUELTAS), new TextEncoder().encode(JSON.stringify(dentro)));
  return JSON.stringify({ ...cab, cifrado: { alg: 'AES-256-GCM', kdf: 'PBKDF2-SHA-256', vueltas: VUELTAS, sal: await aBase64(new Blob([sal])), iv: await aBase64(new Blob([iv])), datos: await aBase64(new Blob([c])) } });
}
const fecha = f => Number.isFinite(f) && f > 0 && f < 4e12 ? f : Date.now();
/* pide(): función que devuelve la contraseña o null */
async function desempaca(texto, pide) {
  let j; try { j = JSON.parse(texto); } catch { throw new Error('El archivo .tlacua está incompleto o dañado'); }
  if (j?.formato !== 'tlacua') throw new Error('No es un documento de Tlacua');
  if (j.version > 1) throw new Error('Este documento es de una versión más nueva de Tlacua. Actualiza la app y vuelve a intentar');
  if (j.cifrado) {
    const c = j.cifrado, v = Math.min(5e6, Math.max(1000, +c.vueltas || VUELTAS));
    for (let intento = 0; ; intento++) {
      const pass = await pide?.(intento); if (!pass) throw new Error('Falta la contraseña');
      try { j = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64(c.iv) }, await clave(pass, deBase64(c.sal), v), deBase64(c.datos)))); break; } catch { /* contraseña equivocada: vuelve a preguntar */ }
    }
  }
  if (!Array.isArray(j.notas)) throw new Error('El documento no trae notas');
  /* cada medio entra con identificador nuevo: un archivo ajeno no puede reemplazar los tuyos */
  const cambio = {}, medios = j.medios || {};
  const mete = async id => {
    if (cambio[id] !== undefined) return cambio[id]; const m = Object.hasOwn(medios, id) ? medios[id] : null; cambio[id] = '';
    if (m && /^(image\/(png|jpeg|gif|webp|bmp|avif)|audio\/[\w.+-]+(;.*)?)$/.test(m.tipo)) try { cambio[id] = await guardaMedio(new Blob([deBase64(m.datos)], { type: m.tipo })); } catch { /* medio dañado */ }
    return cambio[id];
  };
  const notas = [];
  for (const n of j.notas.slice(0, 20000)) {
    if (!n || typeof n !== 'object') continue;
    const original = limpiar(n.html, { propio: true }); let html = original;
    for (const id of new Set([...html.matchAll(/ data-m="([\w-]{4,40})"/g)].map(m => m[1]))) html = html.replaceAll(` data-m="${id}"`, ` data-m="${await mete(id)}"`);
    const audios = [];
    for (const a of Array.isArray(n.audios) ? n.audios : []) { if (!ID.test(a?.id || '')) continue; const k = await mete(a.id); if (!k) continue; html = html.replaceAll(` data-a="${a.id}"`, ` data-a="${k}"`); audios.push({ id: k, nombre: String(a.nombre || 'Grabación').slice(0, 120), dur: +a.dur || 0, fecha: fecha(a.fecha) }); }
    const repaso = {}; for (const [k, r] of Object.entries(n.repaso || {})) if (/^[a-z0-9]{1,10}$/.test(k) && Number.isInteger(r?.caja)) repaso[k] = { caja: Math.min(5, Math.max(0, r.caja)), toca: +r.toca || 0 };
    const lib = (j.libretas || []).find(l => l?.nombre === n.libreta);
    notas.push({ idOrigen: ID.test(n.id || '') ? n.id : '', htmlOrigen: original, titulo: String(n.titulo || '').slice(0, 300), html, libreta: String(n.libreta || '').slice(0, 60), color: COLORES.includes(lib?.color) ? lib.color : '', creada: fecha(n.creada), editada: fecha(n.editada), papel: PAPELES.includes(n.papel) ? n.papel : 'cuadro', fijada: !!n.fijada, audios, repaso });
  }
  return notas;
}

// ───── abrir
export function decodifica(u) {
  if (u[0] === 0xFF && u[1] === 0xFE) return new TextDecoder('utf-16le').decode(u);
  if (u[0] === 0xFE && u[1] === 0xFF) return new TextDecoder('utf-16be').decode(u);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { return new TextDecoder('windows-1252').decode(u); }
}
export const textoAHtml = t => t.replace(/\r\n?/g, '\n').split('\n').map(l => `<p>${esc(l) || '<br>'}</p>`).join('');
export function csvAHtml(t, sep) {
  sep ||= [',', ';', '\t'].map(s => [s, t.split('\n', 1)[0].split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const f = [[]]; let c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; } else if (x === '"' && !c) q = true; else if (x === sep) { f.at(-1).push(c); c = ''; } else if (x === '\n') { f.at(-1).push(c); c = ''; f.push([]); } else if (x !== '\r') c += x; }
  if (c || f.at(-1).length) f.at(-1).push(c); else f.pop();
  return `<table>${f.slice(0, 5000).map((r, i) => `<tr>${r.map(x => `<${i ? 'td' : 'th'}>${esc(x)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>`;
}
const NO = {
  pdf: 'Tlacua todavía no abre PDF. Ábrelo en Google Docs o Word y guárdalo como .docx', doc: 'Es un Word antiguo. Ábrelo y guárdalo como .docx', pages: 'En Pages, usa Archivo > Exportar a > Word y abre el .docx',
  gdoc: 'Es solo un acceso directo. En Google Docs usa Archivo > Descargar > Microsoft Word (.docx)', xlsx: 'Guarda la hoja como .csv y ábrela otra vez', pptx: 'Tlacua no abre presentaciones'
};
const suelta = async (titulo, html, extra = {}) => ({ titulo: titulo.slice(0, 300), html: await absorber(limpiar(html)), ...extra });
/* si la nota empieza con su título principal, ese título pasa a ser el de la nota */
function conTitulo(nombre, html) { const m = /^\s*<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html); if (!m || /<img/.test(m[1])) return [nombre, html]; const t = aTexto(`<p>${m[1]}</p>`).trim(); return t ? [t, html.slice(m[0].length)] : [nombre, html]; }

async function abreUno(nombre, buf, tipo, pide, hondo = 0) {
  const u = new Uint8Array(buf), base = nombre.split('/').pop(), partes = base.replace(/\.tlacua\.txt$/i, '.tlacua').split('.'), ext = partes.length > 1 ? partes.pop().toLowerCase() : '', tit = partes.join('.');
  if (NO[ext]) throw new Error(NO[ext]);
  if (/^image\//.test(tipo) || /^(png|jpe?g|gif|webp|bmp|avif|heic)$/.test(ext)) {
    if (/svg/.test(tipo)) throw new Error('Las imágenes SVG no se pueden abrir');
    const id = await guardaMedio(await reduce(new Blob([buf], { type: tipo || `image/${ext === 'jpg' ? 'jpeg' : ext}` }))); return [{ titulo: tit, html: `<p><img data-m="${id}" alt=""></p><p><br></p>` }];
  }
  if (u[0] === 0x50 && u[1] === 0x4b && u[2] === 3) {
    const z = leerZip(buf);
    if (z.has('word/document.xml')) return [await suelta(...conTitulo(tit, limpiar(await leerDocx(buf))))];
    if (z.has('content.xml')) return [await suelta(...conTitulo(tit, limpiar(await leerOdt(buf))))];
    if (hondo) throw new Error('Hay un ZIP dentro de otro ZIP');
    const r = []; let sirve = 0;
    for (const [n, f] of z) {
      if (n.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(n) || !/\.(tlacua|docx|odt|rtf|md|markdown|html?|txt|csv)$/i.test(n)) continue;
      if (++sirve > 2000) break; const d = await f(), carpeta = n.split('/').slice(-2, -1)[0];
      try { for (const x of await abreUno(n, d.slice().buffer, '', pide, 1)) r.push({ libreta: carpeta?.slice(0, 60) || '', ...x }); } catch { /* sigue con los demás */ }
    }
    if (!r.length) throw new Error('El ZIP no trae documentos que Tlacua pueda abrir'); return r;
  }
  const t = decodifica(u);
  if (/^\s*\{\s*"formato"\s*:\s*"tlacua"/.test(t)) return desempaca(t, pide);
  if (ext === 'tlacua') throw new Error('El archivo .tlacua está dañado o no es de Tlacua');
  if (/^\{\\rtf/.test(t)) return [await suelta(tit, rtfAHtml(t))];
  if (ext === 'enex') {
    const x = new DOMParser().parseFromString(t, 'application/xml'), r = [];
    for (const n of x.getElementsByTagName('note')) r.push(await suelta(n.getElementsByTagName('title')[0]?.textContent || 'Nota de Evernote', n.getElementsByTagName('content')[0]?.textContent || ''));
    if (!r.length) throw new Error('El archivo de Evernote no trae notas'); return r;
  }
  if (/^(html?|xhtml)$/.test(ext) || tipo === 'text/html') return [await suelta(...conTitulo(tit || new DOMParser().parseFromString(t, 'text/html').title, limpiar(t)))];
  if (/^(md|markdown)$/.test(ext) || tipo === 'text/markdown') return [await suelta(...conTitulo(tit, mdAHtml(t)))];
  if (/^(csv|tsv)$/.test(ext)) return [await suelta(tit, csvAHtml(t, ext === 'tsv' ? '\t' : ''))];
  if (/\u0000/.test(t.slice(0, 4000))) throw new Error('Tlacua no abre este tipo de archivo');
  if (/^(py|js|ts|java|c|cpp|cs|css|json|xml|sql|sh|r|m|php|rb|go|rs|kt|swift|yml|yaml)$/.test(ext)) return [{ titulo: base, html: `<pre>${esc(t)}</pre><p><br></p>` }];
  return [{ titulo: tit, html: limpiar(textoAHtml(t.replace(/\n+$/, '')), { propio: true }) }];
}
/* devuelve {notas, errores}; un archivo malo no detiene a los demás */
export async function abrirArchivos(lista, pide) {
  const notas = [], errores = [];
  for (const f of lista) try { if (f.size > 300 * 1048576) throw new Error('Pesa más de 300 MB'); notas.push(...await abreUno(f.name, await f.arrayBuffer(), f.type, pide)); } catch (e) { errores.push(`${f.name}: ${e.message}`); }
  return { notas, errores };
}

// ───── guardar
export const nombreArchivo = s => (s || 'Nota').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').slice(0, 80) || 'Nota';
const HOJA = 'body{font:17px/1.6 system-ui,sans-serif;color:#2C2536;max-width:44rem;margin:2rem auto;padding:0 1rem}img{max-width:100%}table{border-collapse:collapse;width:100%}td,th{border:1px solid #8D8797;padding:.4rem .6rem;text-align:left}blockquote{margin:1rem 0;padding:.2rem 1rem;border-left:4px solid #F7A3B5}pre{background:#EEF2F8;padding:1rem;overflow:auto}mark{background:#FFE46B}mark[data-c="2"]{background:#FFC0CD}mark[data-c="3"]{background:#BDEBC4}mark[data-c="4"]{background:#B9DEFF}[data-al=center]{text-align:center}[data-al=right]{text-align:right}ul[data-tipo]{list-style:none;padding-left:1.4rem}ul[data-tipo]>li::before{content:"☐ ";margin-left:-1.4rem}ul[data-tipo]>li[data-hecho]::before{content:"☑ "}[data-tinta=roja]{color:#C2283F}[data-tinta=azul]{color:#1F45C4}[data-tinta=verde]{color:#1F7A4D}[data-tinta=gris]{color:#6B6575}';
const titulo1 = n => n.titulo || aTexto(n.html).split('\n').find(x => x.trim())?.trim().slice(0, 80) || 'Nota';
export async function exportar(n, formato, libretas = [], op = {}) {
  const t = titulo1(n), nom = nombreArchivo(t), f = (dato, ext, tipo) => new File([dato], `${nom}.${ext}`, { type: tipo });
  switch (formato) {
    case 'tlacua': return f(await empaca([n], libretas, op), 'tlacua', 'application/x-tlacua+json');
    case 'docx': return f(await crearDocx(n.titulo, n.html, i => urlDe(i.dataset.m)), 'docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    case 'md': return f((n.titulo ? `# ${n.titulo}\n\n` : '') + htmlAMd(await incrustar(n.html)), 'md', 'text/markdown');
    case 'html': return f(`<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t)}</title><style>${HOJA}</style></head><body>${n.titulo ? `<h1>${esc(n.titulo)}</h1>` : ''}${(await incrustar(n.html)).replace(/ data-[as]="[^"]*"/g, '')}</body></html>`, 'html', 'text/html');
    case 'txt': return f((n.titulo ? n.titulo + '\n\n' : '') + aTexto(n.html, { marcas: true }) + '\n', 'txt', 'text/plain');
  }
  throw new Error('Formato desconocido');
}

// ───── enlace: la nota viaja dentro de la dirección, después del #, y ningún servidor la recibe
const b64u = async u => (await aBase64(new Blob([u]))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function aEnlace(n, base) {
  const html = n.html.replace(/<img[^>]*>/g, '').replace(/ data-[as]="[^"]*"/g, '');
  return `${base}#n=1.${await b64u(await comprime(new TextEncoder().encode(JSON.stringify({ t: n.titulo, h: html, p: n.papel }))))}`;
}
export async function deEnlace(hash) {
  const m = /^#n=1\.([\w-]+)$/.exec(hash); if (!m) throw new Error('El enlace llegó cortado. Pide que te lo manden otra vez');
  try { const j = JSON.parse(new TextDecoder().decode(await descomprime(deBase64(m[1].replace(/-/g, '+').replace(/_/g, '/')), 20 * 1048576))); return { titulo: String(j.t || '').slice(0, 300), html: limpiar(j.h).replace(/<img[^>]*>/g, ''), papel: PAPELES.includes(j.p) ? j.p : 'cuadro' }; }
  catch { throw new Error('El enlace llegó cortado. Pide que te lo manden otra vez'); }
}
