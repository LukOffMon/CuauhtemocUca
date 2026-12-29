// Pruebas del coach (cargas, estado del día, mesociclo, tiempo). Sin dependencias: node --test sbl-tree/tests/coach.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
for(const f of ['engine', 'data', 'studies', 'exinfo', 'coach']) require(`../${f}.js`);
const C = globalThis.SBLCoach, E = globalThis.SBLEngine, S = globalThis.SBL;
const sets = (l, u = 'kg') => l.map(([reps, w, rir, t]) => ({reps: String(reps), w: String(w ?? ''), u, ...(rir != null ? {rir: String(rir)} : {}), ...(t ? {t} : {})}));
const T = C.target('6–10 reps · RIR 1–2 · 2–3 min', '6');

test('lee el rango y el RIR de la nota, sin confundirlos con los minutos', () => {
  assert.deepEqual(T, {lo: 6, hi: 10, rir: {lo: 1, hi: 2}});
  assert.deepEqual(C.target('agarre abierto · 2–3 min', '8'), {lo: 8, hi: 8, rir: null});
  assert.equal(C.next({sets: sets([[8, 60]]), target: C.target('', '')}), null);
});
test('qué toca hoy: sube solo al tope del rango, suma reps, baja, repite', () => {
  const n = (l, o = {}, u) => C.next({sets: sets(l, u), target: T, t: 'c', ...o});
  assert.equal(n([[6, 60], [6, 60]]).dir, 'reps'); /* antes decía «sube el peso» al llegar al mínimo */
  const up = n([[10, 60], [10, 60]]); assert.deepEqual([up.dir, up.w, up.delta, up.reps], ['sube', 62.5, 2.5, 6]);
  assert.equal(n([[10, 60, 0], [10, 60, 0]]).dir, 'repite');
  assert.equal(n([[8, 60, 5], [8, 60, 5]]).dir, 'sube');
  assert.equal(n([[4, 60], [4, 60]]).dir, 'baja');
  assert.equal(n([[10, 60], [10, 60]], {hold: true}).dir, 'repite');
  assert.equal(n([[10, 60]], {gap: 30}).dir, 'pausa'); assert.ok(n([[10, 60]], {gap: 30}).w < 55);
  assert.equal(n([[10, 60]], {deload: true}).w, 60);
  assert.equal(n([[10, 143], [10, 143]], {}, 'lb').w, 148);
  assert.equal(n([[10, 6], [10, 6]], {}, 'pl').w, 7);
  assert.equal(n([[12, ''], [9, '']], {}, 'indf').dir, 'reps');
  assert.equal(n([[8, 40, null, 'c'], [10, 60]]).w, 62.5); /* el calentamiento no cuenta */
  assert.equal(C.next({sets: sets([[10, 5]]), target: T, t: 'i'}).dir, 'reps'); /* 5 → 6 kg es 20 %: primero más reps */
});
test('aplicar la sugerencia respeta top set, apoyo y calentamiento', () => {
  const L = sets([[8, 30, null, 'c'], [10, 60], [10, 55]]), s = C.next({sets: L, target: T, t: 'c'});
  assert.deepEqual(L.map(st => C.applyTo(st, s, T).w), ['30', '62.5', '57.5']);
});
test('dentro de la sesión: carga siguiente y descanso extra', () => {
  assert.equal(C.live(sets([[8, 60, 5]])[0], T, 'c').w, 62.5); assert.ok(C.live(sets([[4, 60]])[0], T, 'c').w < 60); assert.equal(C.live(sets([[8, 60, 1]])[0], T, 'c'), null);
  const l = sets([[10, 60], [7, 60]]); l[0].ok = 1; assert.equal(C.extraRest(l, 1), 30); assert.equal(C.extraRest(l, 0), 0);
});
test('1RM con RIR y solo donde la estimación aguanta', () => {
  assert.equal(C.e1rm(100, 1, 0), 100); assert.ok(C.e1rm(100, 5, 2) > C.e1rm(100, 5, 0)); assert.ok(isNaN(C.e1rm(100, 12, 3)));
  assert.ok(Math.abs(C.loadFor(C.e1rm(100, 5, 0), 5) - 100) < 1e-9);
});
test('estado del día: sin respuestas no opina; cansado recorta', () => {
  assert.equal(C.readiness({}), null); assert.equal(C.readiness({sleep: 2, sore: 2, energy: 5}).score, 100);
  const r = C.readiness({sleep: 0, sore: 0, energy: 2}); assert.equal(r.lv, 'rojo'); assert.equal(r.cut, 1); assert.ok(r.hold);
});
test('mesociclo: respeta las semanas elegidas y descarga al final', () => {
  assert.deepEqual([4, 5, 6, 8].map(w => C.meso('2026-01-05', w, '2026-02-02').deload), [true, false, false, false]);
  assert.equal(C.meso('2026-01-05', 6, '2026-02-16').deload, true); assert.equal(C.meso('2026-01-05', 6, '2026-02-23').n, 2);
  assert.equal(C.meso('2026-01-05', 6, '2026-01-01'), null);
  assert.equal(C.meso('2026-03-02', 6, '2026-04-13').week, 7); /* cruza el cambio de horario */
});
test('sesión de hoy: descarga, recorte por tiempo y músculos cubiertos', () => {
  const L = E.generate({days: 4, level: 2, minutes: 90}).days[0].ex.map(e => ({sets: e.sets, t: e.t, m: e.m}));
  assert.deepEqual(C.fit(L, {deload: true}).n, L.map(e => Math.max(1, Math.ceil(e.sets / 2))));
  for(const min of [20, 30, 45, 60]){ const f = C.fit(L, {minutes: min}); assert.ok(f.min <= min, `${min}: ${f.min}`); assert.ok(f.n.filter(x => x).length >= 3); }
  assert.deepEqual(C.fit(L, {}).n, L.map(e => e.sets));
  assert.equal(C.fit([{sets: 3, t: 'c', m: 'pecho', up: true}], {push: true}).n[0], 4);
});
test('estancamiento: nombra la causa que se ve en tus datos', () => {
  const P = o => [0, 7, 14, 21].map(d => ({date: new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10), rir: 1, ...o}));
  const k = (o, w) => C.plateau(P(o), w).map(x => x.k);
  assert.deepEqual(k({rir: 4}), ['esfuerzo']); assert.deepEqual(k({sleep: 0}), ['recuperacion']); assert.deepEqual(k({}, {sets: 3, min: 6, max: 20}), ['volumen']); assert.deepEqual(k({}), ['variante']);
});
test('peso raro, récords por rango, meta y tendencia de peso', () => {
  assert.deepEqual(C.odd(60, {w: '132', u: 'kg', reps: '8'}), {unit: 'lb'}); assert.deepEqual(C.odd(60, {w: '600', u: 'kg'}), {high: true}); assert.equal(C.odd(60, {w: '65', u: 'kg'}), null);
  const b = C.bands([{date: '2026-01-01', sets: sets([[5, 100], [8, 80], [8, 85]])}]); assert.equal(b[1].best.kg, 100); assert.equal(b[2].best.kg, 85); assert.equal(b[0].best, null);
  const pts = [0, 7, 14, 21].map((d, i) => ({date: `2026-01-${String(1 + d).padStart(2, '0')}`, rm: 100 + i})); assert.equal(C.goalEta(pts, 105, '2026-01-22').weeks, 2); assert.ok(C.goalEta(pts, 103, '2026-01-22').done);
  const w = C.bodyTrend([1, 8, 15, 22].map((d, i) => ({date: `2026-01-${String(d).padStart(2, '0')}`, kg: 80 - i * .5})), '2026-01-22'); assert.ok(Math.abs(w.week + .5) < 1e-6); assert.equal(C.bodyTrend([], '2026-01-22'), null);
});
test('calentamiento y discos en cualquier unidad', () => {
  for(const [w, u] of [[100, 'kg'], [225, 'lb'], [10, 'pl']]){ const l = C.warmup({w, u, reps: '8'}, 'c'); assert.ok(l.length && l.every((x, i) => x.w < w && (!i || x.w > l[i - 1].w)), u); }
  assert.deepEqual(C.plates(100, 20, 'kg'), {list: [25, 15], rest: 0}); assert.equal(C.plates(101, 20, 'kg').rest, 1);
});
test('evidencia: cada consejo cita una fuente con ficha y el mismo año', () => {
  for(const [k, e] of Object.entries(C.EVID)){ const s = S.SOURCES[e.src]; assert.ok(s, `${k} → ${e.src}`); assert.ok(e.s.includes(String(s.y)), `${k}: ${e.s} vs ${s.y}`); }
});
test('rutina viva: placas, nombres propios, RIR y descarga', () => {
  const P = {...E.DEFAULT_PROFILE, days: 3}, n = E.generate(P).days[0].ex[0].n, m = E.libOf(n).m, day = i => `2026-01-${String(5 + i * 4).padStart(2, '0')}`;
  const run = f => E.adapt(P, [0, 1, 2, 3].map(i => ({date: day(i), finished: true, exercises: [{name: n, sets: f(i)}]})), '2026-01-18').muscles.find(x => x.m === m).status;
  assert.equal(run(i => sets([[10, 5 + i]], 'pl')), 'progresa');
  assert.equal(run(i => sets([[8, 60, i]])), 'progresa'); assert.equal(run(() => sets([[8, 60]])), 'estancado');
  assert.equal(E.adapt(P, [{date: day(3), finished: true, exercises: [{name: 'Mi máquina rara', m, sets: sets([[8, 60], [8, 60]])}]}], '2026-01-18').muscles.find(x => x.m === m).done, 2);
  assert.ok(E.helpersOf('Bench press').length || E.helpersOf('Kelsos').length);
});
