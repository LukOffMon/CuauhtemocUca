/* Diseñador de rutinas: ediciones, sugerencias, enlace y texto pegado. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const g = {}; for(const f of ['exinfo.js', 'engine.js']) new Function('window', 'globalThis', readFileSync(new URL('../' + f, import.meta.url), 'utf8'))(g, g);
globalThis.SBLExInfo = g.SBLExInfo;
const E = g.SBLEngine, P = {level: 1, days: 4, minutes: 75};
const RT = [{name: 'Torso', ex: [{n: 'Jalón al pecho', sets: 3}, {n: 'Press de banca', sets: 3, reps: '6-10'}, {n: 'Curl predicador', sets: 2}]}, {name: 'Pierna', ex: [{n: 'Prensa de pierna', sets: 3}, {n: 'Curl femoral sentado', sets: 3}]}];

test('un plan del generador pasa al diseñador y vuelve con el mismo volumen, nota y archivo', () => {
  for(const ss of ['', '1']) for(const days of [2, 3, 4, 5, 6]){ const plan = E.generate({...P, days, ss}), own = E.custom({...P, days}, E.toDays(plan));
    assert.deepEqual(own.planned, plan.planned); assert.deepEqual(own.days.map(d => d.min), plan.days.map(d => d.min)); assert.equal(E.quality(own).score, E.quality(plan).score); assert.equal(E.weeks(own).length, plan.meso.length); assert.match(E.toHiks(own), /^#ASTRA-HIKS 1/); }
});
test('edit devuelve una copia y respeta los límites', () => {
  const copy = JSON.stringify(RT), e = op => E.edit(RT, op);
  assert.equal(e({type: 'sets', d: 0, e: 0, by: 1})[0].ex[0].sets, 4); assert.equal(e({type: 'sets', d: 0, e: 0, by: -9})[0].ex[0].sets, 1); assert.equal(e({type: 'sets', d: 0, e: 0, by: 99})[0].ex[0].sets, 10);
  assert.equal(e({type: 'swap', d: 0, e: 1, n: 'Pullover en polea'})[0].ex[1].n, 'Pullover en polea'); assert.equal(e({type: 'del', d: 0, e: 1})[0].ex.length, 2);
  assert.deepEqual(e({type: 'move', d: 0, e: 2, to: 0})[0].ex.map(x => x.n), ['Curl predicador', 'Jalón al pecho', 'Press de banca']); assert.equal(e({type: 'move', d: 0, e: 0, toDay: 1})[1].ex.length, 3);
  assert.deepEqual(e({type: 'move', d: 0, e: 0, to: -1}), E.cleanDays(RT)); assert.equal(e({type: 'delDay', d: 0}).length, 1); assert.equal(e({type: 'dupDay', d: 0}).length, 3); assert.equal(e({type: 'half'})[0].ex[0].sets, 2);
  assert.equal(E.edit([RT[0]], {type: 'delDay', d: 0}).length, 1, 'siempre queda un día'); assert.deepEqual(e({type: 'sets', d: 9, e: 9, by: 1}), E.cleanDays(RT)); assert.equal(JSON.stringify(RT), copy);
});
test('superserie: une con el siguiente, se nota en el tiempo y no queda colgada al borrar', () => {
  const D = E.edit(RT, {type: 'ss', d: 0, e: 0}), pl = E.custom(P, D); assert.deepEqual(pl.days[0].ex.map(e => e.ss || ''), ['A1', 'A2', '']); assert.ok(pl.days[0].min < E.custom(P, RT).days[0].min);
  assert.equal(E.custom(P, E.edit(D, {type: 'del', d: 0, e: 1})).days[0].ex.some(e => e.ss), false); assert.equal(E.edit(RT, {type: 'ss', d: 0, e: 2})[0].ex[2].ss, undefined);
});
test('cada sugerencia sube la nota y autofix termina mejor de como empezó', () => {
  const rate = D => E.quality(E.custom(P, D)).raw, base = rate(RT), S = E.suggest(P, RT); assert.ok(S.length >= 3); S.forEach(s => assert.ok(rate(E.edit(RT, s.op)) > base, s.text));
  const fix = E.autofix(P, RT); assert.ok(fix.log.length && rate(fix.days) > base + 15, `${base} → ${rate(fix.days)}`);
  assert.deepEqual(E.suggest(P, [{name: 'Vacío', ex: []}]).filter(s => s.op.type !== 'add'), []);
});
test('ideas respeta casa, molestias y no disponibles, y no repite lo del día', () => {
  assert.ok(E.ideas({...P, equip: 'casa'}, RT, 0, 'pecho', 50).every(x => E.libOf(x.n).eq !== 'gym')); const top = E.ideas(P, RT, 0, 'dorsales', 50); assert.ok(!top.some(x => x.n === 'Jalón al pecho'));
  assert.ok(!E.ideas({...P, avoid: [top[0].n]}, RT, 0, 'dorsales', 50).some(x => x.n === top[0].n)); assert.ok(!E.ideas({...P, pain: 'h'}, RT, 0, 'pecho', 50).some(x => /fondos/i.test(x.n)));
});
test('el enlace conserva la rutina y rechaza basura', () => {
  const code = E.encode({name: 'Año 1', days: RT}); assert.match(code, /^[\w-]+$/); assert.deepEqual(E.decode(code), {name: 'Año 1', days: E.cleanDays(RT)});
  for(const bad of ['', 'x', '%%%', btoa('[]'), btoa('{"a":1}'), btoa('["a",[["b",[["<img src=x>",3]]]]]')]) assert.equal(E.decode(bad), null);
  const x = E.cleanDays([{name: '<b>Hola</b>', ex: [{n: 'Jalón al pecho', sets: 1e9, reps: '<script>'}]}])[0]; assert.ok(!/[<>]/.test(JSON.stringify(x))); assert.equal(x.ex[0].sets, 10);
});
test('texto pegado: varios días, formatos comunes y lo que no reconoce', () => {
  const r = E.fromText('Torso\n1. Jalón al pecho 3x8-12\n- Press de banca: 4 × 6–10\nLat Pulldown 2\nDía 2:\nPrensa de pierna 3 series de 10\nCurl femoral sentado\nzzz qqq 3x10');
  assert.deepEqual(r.days.map(d => [d.name, d.ex.map(x => [x.n, x.sets, x.reps || ''])]), [['Torso', [['Jalón al pecho', 3, '8–12'], ['Press de banca', 4, '6–10'], ['Jalón al pecho', 2, '']]], ['Día 2', [['Prensa de pierna', 3, '10'], ['Curl femoral sentado', 2, '']]]]); assert.deepEqual(r.unknown, ['zzz qqq']);
});
test('express cabe en el tiempo pedido y balance avisa cuando un lado domina', () => {
  const day = E.toDays(E.generate(P))[0]; for(const m of [20, 30, 45]){ const x = E.express(P, day, m); assert.ok(x.min <= m + 3, `${m}: ${x.min}`); assert.ok(x.day.ex.length >= 2); }
  const b = E.balance(E.custom(P, [{name: 'a', ex: [{n: 'Press de banca', sets: 6}, {n: 'Jalón al pecho', sets: 1}]}])); assert.equal(b.pairs[0].ok, false); assert.match(b.pairs[0].tip, /jalón/);
});

test('una rutina casi vacía no saca buena nota', () => { const n = E.LIB[0].n, q = d => E.quality(E.custom({level: 1, days: 3}, d)).score; const one = q([{name: 'Día 1', ex: [{n, s: 3}]}, {name: 'Día 2', ex: []}]); assert.ok(one < 25, String(one)); assert.ok(E.quality(E.generate({level: 1, days: 4})).score >= 85); });
