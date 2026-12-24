// Guardado local en IndexedDB. Nada sale de este navegador.
const CASAS = { notas: { keyPath: 'id' }, libretas: { keyPath: 'id' }, medios: { keyPath: 'id' }, trozos: { keyPath: ['id', 'n'] }, versiones: { keyPath: 'id', autoIncrement: true }, kv: {} };
let base;
export function abrir() {
  return base ||= new Promise((ok, no) => {
    const r = indexedDB.open('tlacua', 1);
    r.onupgradeneeded = () => { for (const [n, o] of Object.entries(CASAS)) { const s = r.result.createObjectStore(n, o); if (n === 'versiones') s.createIndex('nota', 'nota'); } };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
    r.onerror = () => { base = null; no(r.error); };
  });
}
async function op(casa, modo, fn) {
  const db = await abrir();
  return new Promise((ok, no) => {
    const t = db.transaction(casa, modo); let r;
    t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error || r?.error);
    r = fn(t.objectStore(casa));
  });
}
export const db = {
  todo: casa => op(casa, 'readonly', s => s.getAll()),
  dame: (casa, k) => op(casa, 'readonly', s => s.get(k)),
  pon: (casa, v, k) => op(casa, 'readwrite', s => k === undefined ? s.put(v) : s.put(v, k)),
  quita: (casa, k) => op(casa, 'readwrite', s => s.delete(k)),
  claves: casa => op(casa, 'readonly', s => s.getAllKeys()),
  deNota: id => op('versiones', 'readonly', s => s.index('nota').getAll(id)),
  trozos: id => op('trozos', 'readonly', s => s.getAll(IDBKeyRange.bound([id, 0], [id, Infinity]))),
  quitaTrozos: id => op('trozos', 'readwrite', s => s.delete(IDBKeyRange.bound([id, 0], [id, Infinity])))
};
export const nuevoId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b & 31]).join('');
export const ID = /^[\w-]{4,40}$/;
