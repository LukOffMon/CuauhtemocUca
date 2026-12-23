/* Contenido: node --test grey-spell/tests/historias.test.mjs */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const dir = new URL('..', import.meta.url), w = {}; w.window = w; vm.createContext(w);
for (const f of ['historias-fr.js', 'historias.js']) vm.runInContext(fs.readFileSync(new URL(f, dir), 'utf8'), w);
const H = w.GS.hist;
for (const c of ['fr', 'pt', 'sv', 'ru', 'de', 'en']) test('historias de ' + c, () => {
  assert.equal(H[c].eps.length, c === 'fr' ? 48 : 16);
  for (const e of H[c].eps) {
    const ls = e.l.trim().split('\n'); let mias = 0;
    for (const l of ls) { const m = l.match(/^([^:=]+): ([^=]+)=([^=]+)$/); assert.ok(m, e.t + ': ' + l); if (m[1] === H[c].me) mias++; }
    assert.ok(mias >= 2, e.t + ': tu papel tiene muy pocas líneas');
    for (const q of e.q.trim().split('\n')) { const p = q.split('|').map(x => x.trim()); assert.equal(p.length, 4, e.t + ': ' + q); assert.equal(new Set(p.slice(1)).size, 3, e.t + ': opciones repetidas'); }
  }
  for (const p of w.GS.PARES[c].trim().split('\n')) { const [a, b, d] = p.split('|'); assert.ok(a && b && d && a !== b, p); }
});
test('la copia sin internet lista archivos que existen', () => {
  const sw = fs.readFileSync(new URL('sw.js', dir), 'utf8'), files = sw.match(/FILES = \[(.*?)\]/)[1].match(/'([^']+)'/g).map(x => x.slice(1, -1)).filter(x => x !== './');
  for (const f of files) assert.ok(fs.existsSync(new URL(f, dir)), f);
  for (const m of fs.readFileSync(new URL('index.html', dir), 'utf8').matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|woff2))/g)) assert.ok(files.includes(m[1]), m[1] + ' falta en sw.js');
});
