import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const M = createRequire(import.meta.url)('../temas.js'), E = createRequire(import.meta.url)('../engine.js');

test('hay más de 30 temas, cada uno con su dibujo y sin repetir', () => {
  assert.ok(M.T.length >= 30); assert.equal(new Set(M.T.map(t => t.id)).size, M.T.length);
  const D = M.T.map(t => M.escena(t.id)); assert.equal(new Set(D).size, D.length);
  for(const d of D){ assert.match(d, /<svg/); assert.doesNotMatch(d, /NaN|undefined/); }
});
test('en todos los temas el texto se lee', () => {
  for(const t of M.T){ const v = M.vars(t); assert.ok(M.contraste(t.fg, t.bg) >= 7, t.id); assert.ok(M.contraste(t.fg, t.sup) >= 7, t.id); assert.doesNotMatch(JSON.stringify(v) + M.css(t), /NaN|undefined/, t.id); }
});
const uno = s => { const a = E.interpret(s, {now: new Date(2026, 11, 21, 10), tasks: [], lists: [], last: []}).actions; assert.equal(a.length, 1, s); return a[0].task; };
test('recordatorio y alarma en una sola frase', () => {
  for(const s of ['ponme una alarma y recordatorio a las 5 para comprar pan', 'comprar pan a las 5 con alarma', 'comprar pan a las 5 y ponme una alarma']){ const t = uno(s); assert.deepEqual([t.title, t.time, t.via], ['Comprar pan', '17:00', 'dos'], s); }
});
test('«me encargaron…» no se queda en el título', () => { assert.equal(uno('me encargaron llevar cartulina el jueves').title, 'Llevar cartulina'); assert.equal(uno('necesito comprar pan al rato').title, 'Comprar pan'); });
