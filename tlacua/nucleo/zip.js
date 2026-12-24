// ZIP mínimo: lee y crea lo que necesitan .docx, .odt y las carpetas exportadas.
const TABLA = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(u) { let c = ~0; for (let i = 0; i < u.length; i++) c = TABLA[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }
export const TOPE = 300 * 1048576;

/* comprime o descomprime con un tope, para que un archivo hecho a propósito no llene la memoria */
export async function pasa(u8, flujo, tope = TOPE) {
  const lector = new Blob([u8]).stream().pipeThrough(flujo).getReader(), partes = []; let n = 0;
  for (;;) { const { done, value } = await lector.read(); if (done) break; n += value.length; if (n > tope) { lector.cancel(); throw new Error('El archivo es demasiado grande'); } partes.push(value); }
  const r = new Uint8Array(n); let p = 0; for (const x of partes) { r.set(x, p); p += x.length; } return r;
}
export const comprime = u => pasa(u, new CompressionStream('deflate-raw'));
export const descomprime = (u, tope) => pasa(u, new DecompressionStream('deflate-raw'), tope);

export function leerZip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); let f = u.length - 22;
  while (f >= 0 && f > u.length - 65600 && v.getUint32(f, true) !== 0x06054b50) f--;
  if (f < 0 || v.getUint32(f, true) !== 0x06054b50) throw new Error('El archivo está dañado o no es un ZIP');
  const n = v.getUint16(f + 10, true), salida = new Map(); let p = v.getUint32(f + 16, true);
  for (let i = 0; i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('El archivo está dañado');
    const modo = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), loc = v.getUint32(p + 42, true);
    const nombre = new TextDecoder().decode(u.subarray(p + 46, p + 46 + ln));
    salida.set(nombre, async () => {
      const d = loc + 30 + v.getUint16(loc + 26, true) + v.getUint16(loc + 28, true), crudo = u.subarray(d, d + tam);
      if (modo === 0) return crudo; if (modo === 8) return descomprime(crudo); throw new Error('Compresión no compatible');
    });
    p += 46 + ln + le + lc;
  }
  return salida;
}

/* archivos: [[nombre, texto|Uint8Array]] */
export async function crearZip(archivos) {
  const cod = new TextEncoder(), partes = [], indice = []; let pos = 0;
  for (const [nombre, dato] of archivos) {
    const n = cod.encode(nombre), d = typeof dato === 'string' ? cod.encode(dato) : dato, c = await comprime(d);
    const cab = new DataView(new ArrayBuffer(26));
    [[0, 20], [2, 0x800], [4, 8], [6, 0], [8, 0x5C21]].forEach(([o, x]) => cab.setUint16(o, x, true));
    cab.setUint32(10, crc32(d), true); cab.setUint32(14, c.length, true); cab.setUint32(18, d.length, true); cab.setUint16(22, n.length, true); cab.setUint16(24, 0, true);
    const h = new Uint8Array(cab.buffer);
    partes.push(new Uint8Array([0x50, 0x4b, 3, 4]), h, n, c);
    const fin = new DataView(new ArrayBuffer(14)); fin.setUint32(10, pos, true);
    indice.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), h, new Uint8Array(fin.buffer), n);
    pos += 30 + n.length + c.length;
  }
  const largo = indice.reduce((s, x) => s + x.length, 0), f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, archivos.length, true); f.setUint16(10, archivos.length, true); f.setUint32(12, largo, true); f.setUint32(16, pos, true);
  const todo = [...partes, ...indice, new Uint8Array(f.buffer)], r = new Uint8Array(pos + largo + 22); let p = 0;
  for (const x of todo) { r.set(x, p); p += x.length; } return r;
}
