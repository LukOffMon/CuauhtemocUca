// Imágenes y audios viven aparte de la nota: en el texto solo queda su identificador.
import { db, nuevoId } from './db.js';
const urls = new Map();
export async function urlDe(id) {
  if (urls.has(id)) return urls.get(id);
  const m = await db.dame('medios', id); if (!m) return '';
  const u = URL.createObjectURL(m.blob); urls.set(id, u); return u;
}
export async function guardaMedio(blob, extra = {}) { const id = nuevoId(); await db.pon('medios', { id, tipo: blob.type, blob, creado: Date.now(), ...extra }); return id; }
export async function pintaImagenes(raiz) {
  for (const i of raiz.querySelectorAll('img[data-m]')) if (!i.getAttribute('src')) { const u = await urlDe(i.dataset.m); if (u) i.src = u; else i.alt = i.alt || 'Imagen que ya no está en este dispositivo'; }
}
/* foto de celular (4 a 12 MB) a algo que quepa: 1600 px y WebP o JPEG */
export async function reduce(archivo, lado = 1600) {
  if (archivo.type === 'image/gif') return archivo;
  let b; try { b = await createImageBitmap(archivo); } catch { throw new Error('No se pudo leer la imagen'); }
  const k = Math.min(1, lado / Math.max(b.width, b.height)); if (k === 1 && archivo.size < 300000 && /png|jpeg|webp/.test(archivo.type)) return archivo;
  const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d');
  x.drawImage(b, 0, 0, c.width, c.height); b.close?.();
  const a = t => new Promise(ok => c.toBlob(ok, t, .85)); let r = await a('image/webp');
  if (r?.type !== 'image/webp') { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); r = await a('image/jpeg'); }
  return r;
}
export const aBase64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
export const deBase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const IMAGEN = /^image\/(png|jpeg|gif|webp|bmp|avif)$/;
/* cambia las imágenes incrustadas (data:) por medios guardados */
export async function absorber(html) {
  if (!html.includes('src="data:')) return html;
  const d = new DOMParser().parseFromString(html, 'text/html');
  for (const i of d.querySelectorAll('img[src^="data:"]')) {
    try { const [cab, dat] = i.getAttribute('src').split(','), tipo = /^data:([^;]+)/.exec(cab)[1]; if (!IMAGEN.test(tipo)) throw 0; i.dataset.m = await guardaMedio(await reduce(new Blob([deBase64(dat.replace(/\s/g, ''))], { type: tipo }))); i.removeAttribute('src'); } catch { i.remove(); }
  }
  return d.body.innerHTML;
}
/* lo contrario: para exportar un HTML que se abra solo */
export async function incrustar(html) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  for (const i of d.querySelectorAll('img[data-m]')) { const m = await db.dame('medios', i.dataset.m); if (!m) { i.remove(); continue; } i.src = `data:${m.blob.type};base64,${await aBase64(m.blob)}`; i.removeAttribute('data-m'); }
  return d.body.innerHTML;
}
export const mediosDe = n => [...new Set([...[...n.html.matchAll(/data-m="([\w-]{4,40})"/g)].map(m => m[1]), ...(n.audios || []).map(a => a.id)])];
