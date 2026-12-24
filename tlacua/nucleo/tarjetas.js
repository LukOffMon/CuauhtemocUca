// Tarjetas de repaso que salen solas de la nota: «término :: definición» y todo lo resaltado.
export const ESPERA = [0, 1, 3, 7, 16, 35]; // días hasta el siguiente repaso, por caja
const DIA = 864e5;
export function huella(s) { let a = 0x811c9dc5; for (const c of s) { a ^= c.codePointAt(0); a = Math.imul(a, 0x01000193); } return (a >>> 0).toString(36); }

/* renglones: [{texto, marcas:[...], hueco}] ; hueco es el renglón con lo resaltado cambiado por ____ */
export function deRenglones(renglones) {
  const r = [], vistos = new Set();
  for (const x of renglones) {
    const m = /^(.{1,300}?)\s*::\s+(\S[\s\S]*)$/.exec(x.texto.trim()); let t;
    if (m) t = { frente: m[1].trim(), reverso: m[2].trim() };
    else if (x.marcas?.length && x.hueco.replace(/[_\s.,;:]/g, '')) t = { frente: x.hueco.trim(), reverso: x.marcas.join(', ') };
    if (!t || !t.frente) continue;
    t.id = huella(t.frente + '|' + t.reverso); if (!vistos.has(t.id)) { vistos.add(t.id); r.push(t); }
  }
  return r;
}
export function deHtml(html) {
  const b = new DOMParser().parseFromString(html, 'text/html').body;
  return deRenglones([...b.querySelectorAll('p,li,h1,h2,h3,blockquote,td')].map(e => {
    const k = e.cloneNode(true); k.querySelectorAll('ul,ol').forEach(x => x.remove());
    const texto = k.textContent, marcas = [...k.querySelectorAll('mark')].map(x => x.textContent.trim()).filter(Boolean);
    k.querySelectorAll('mark').forEach(x => x.replaceWith('____')); return { texto, marcas, hueco: k.textContent };
  }));
}
export const toca = (t, repaso, ahora = Date.now()) => !(repaso?.[t.id]?.toca > ahora);
/* respuesta: 0 no la sabía, 1 a medias, 2 la sabía */
export function califica(previo, respuesta, ahora = Date.now()) {
  const caja = respuesta === 0 ? 0 : respuesta === 1 ? Math.max(1, previo?.caja || 0) : Math.min(ESPERA.length - 1, (previo?.caja || 0) + 1);
  const dias = respuesta === 1 ? 1 : ESPERA[caja];
  return { caja, toca: dias ? new Date(ahora).setHours(4, 0, 0, 0) + dias * DIA : ahora };
}
