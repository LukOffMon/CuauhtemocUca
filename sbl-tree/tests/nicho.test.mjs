// Etapas, rutina enfocada, guías de nicho y máquinas.
import test from 'node:test'; import assert from 'node:assert/strict'; import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
for(const f of ['engine', 'etapas', 'guias-abiertas', 'nicho', 'maquinas']) require(`../${f}.js`);
const {SBLEngine: E, SBLEtapas: X, SBLNicho: N, SBLMaquinas: M} = globalThis, db = require('../maquinas.json'), model = require('../maquinas-modelo.json');
const every = f => { for(let t = 0; t < 9; t++) for(let r = 0; r < 3; r++) for(let g = 0; g < 3; g++) for(let m = 0; m < 3; m++) for(let n = 0; n < 3; n++) f({t, r, g, m, n}, X.place({t, r, g, m, n})); };

test('quince etapas: todas alcanzables y nadie nuevo cae en una avanzada', () => {
  assert.equal(X.STAGES.length, 15); const seen = new Set();
  every((a, s) => { seen.add(s.id); if(a.t < 3) assert.ok(s.id <= 3 && s.lens === 'universal' && s.feed === 'base', JSON.stringify(a)); if(a.t < 5) assert.ok(s.id <= 6); });
  assert.equal(seen.size, 15); assert.equal(X.place({}).id, 1); assert.equal(X.place({t: 99}).id >= 13, true);
  for(const s of X.STAGES){ assert.ok(E.generate({level: s.level, lens: s.lens}).days.length, s.name); assert.ok(X.FEED[s.feed]); }
  assert.equal(X.timeFrom(['2026-01-01'], '2026-12-30'), 0); assert.equal(X.timeFrom(Array(6).fill('2026-01-01'), '2026-12-30'), 3);
});

test('rutina enfocada: solo el músculo pedido, sin repetir en el día, y cuello nunca al fallo', () => {
  for(const m of Object.keys(E.MUSCLES)) for(const days of [1, 3, 6]) for(const level of [0, 3]){
    const r = E.focus({level, lens: level ? 'nicho' : 'universal'}, [m], {days, minutes: 20}); assert.ok(!r.error, m + ' ' + r.error);
    for(const d of r.days){ assert.ok(d.ex.length); assert.equal(new Set(d.ex.map(e => e.n)).size, d.ex.length); for(const e of d.ex) assert.equal(E.libOf(e.n).m, m); } }
  const c = E.focus({level: 3, lens: 'nicho'}, ['cuello'], {days: 3, minutes: 20});
  for(const d of E.custom({level: 3}, c.days, c.name).days) for(const e of d.ex) assert.doesNotMatch(String(e.rir), /^(RIR )?0/);
});

test('guías de nicho: con estudio y límite; las no verificadas no tocan al motor', () => {
  for(const a of N.ART){ assert.ok(a.src.length && a.limit && a.use, a.id); a.src.forEach(s => assert.match(s[1], /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/)); a.ex.forEach(n => assert.equal(E.libOf(n)?.n, n)); if(a.m) assert.ok(E.MUSCLES[a.m]); }
  assert.equal(new Set(N.OPEN.map(g => g.id)).size, N.OPEN.length);
  for(const g of N.OPEN){ assert.match(g.id, /^\d{19}$/); assert.ok(N.TOP[g.th] && N.STATE[g.k], g.t); if(g.k === 'c') assert.ok(g.note, g.t + ' pide precaución sin explicarla');
    assert.ok(g.t && g.why.length > 80 && g.steps.length >= 6 && g.err && g.know, g.id + ' incompleta'); assert.doesNotMatch(JSON.stringify(g), /TikTok|desliza|https?:/i, g.t); }
  assert.equal(N.OPEN.length, 85); assert.equal(Object.keys(globalThis.SBLGuiasAbiertas).length, 85); assert.equal(new Set(N.OPEN.map(g => g.t)).size, 85);
});

test('máquinas: catálogo de más de 10,000 fichas con tipo conocido y enlace', () => {
  assert.ok(db.r.length > 10000);
  for(const r of db.r) if(!M.TYPES[db.t[r[0]]] || !r[2] || !/^https?:/.test(db.s[r[3]])) assert.fail(JSON.stringify(r));
  for(const [k, t] of Object.entries(M.TYPES)){ t.ex.forEach(n => assert.equal(E.libOf(n)?.n, n, k)); t.m.forEach(m => assert.ok(E.MUSCLES[m], k)); }
  assert.ok(M.search(db, 'cuello').total >= 20); assert.ok(M.search(db, 'hammer strength').total > 0); assert.equal(M.search(db, 'zzzqqq').total, 0);
});

test('máquinas: un ejercicio solo se quita si ninguna otra máquina lo permite', () => {
  assert.ok(!M.gone(['jalon']).includes('Jalón al pecho')); assert.ok(M.gone(['jalon', 'jalon-remo-combo']).includes('Jalón al pecho')); assert.deepEqual(M.gone([]), []);
});

test('foto: reconoce el centro de cada tipo y rechaza lo que no se parece a nada', () => {
  assert.equal(model.w.length, model.t.length); let ok = 0;
  model.t.forEach((t, i) => { assert.ok(M.typesOf(t).length, t); const n = Math.hypot(...model.c[i]), r = M.classify(model, model.c[i].map(x => x / n)); assert.ok(r.known); assert.equal(r.top.length, 5); if(r.top.slice(0, 3).some(x => x.cls === t)) ok++; });
  assert.ok(ok >= 42, ok + ' de 46'); assert.equal(M.classify(model, model.c[0].map(x => -x)).known, false);
});

test('rutina enfocada: ningún músculo ni día desaparece sin aviso', () => {
  const a = E.focus({}, ['pecho', 'dorsales'], {days: 1, minutes: 10}); assert.ok(a.sets.dorsales > 0 || a.notes.some(n => /Dorsales.* no cupo/i.test(n)), JSON.stringify(a));
  const b = E.focus({}, ['pecho'], {days: 6, minutes: 60}); assert.equal(b.days.at(-1).name.slice(-1), String.fromCharCode(64 + b.days.length)); assert.ok(b.days.length === 6 || b.notes.some(n => /en lugar de 6/.test(n)));
  const c = E.custom({}, [{name: 'x', ex: [{n: E.LIB.find(e => /isom[eé]tric/i.test(e.n)).n, sets: 2}]}]).days[0].ex[0]; assert.match(c.prog, /segundos/);
});
test('máquinas: fotos, zonas y preguntas pendientes según el plan', async () => {
  const fs = await import('node:fs'), M = globalThis.SBLMaquinas, E = globalThis.SBLEngine, zonas = M.AREAS.flatMap(a => a[2]); require('../photos.js');
  assert.equal(new Set(zonas).size, zonas.length); assert.deepEqual(Object.keys(M.TYPES).filter(t => !M.VAGUE.has(t)).sort(), [...zonas].sort());
  for(const t of zonas){ const f = M.photo(t); if(f) assert.ok(fs.existsSync(new URL(`../img/ex/${f.id}-0.webp`, import.meta.url)), t); assert.match(M.images(t), /^https:\/\/www\.google\.com\/search/); }
  assert.ok(zonas.filter(t => M.photo(t)).length >= 40);
  const plan = E.generate({days: 4}), q = M.pending(plan.days, {yes: [], no: []}); assert.ok(q.length > 5 && q.every(x => x.ex.length && !M.VAGUE.has(x.t)));
  /* al decir que sí a todo no quedan preguntas; al decir que no, el plan deja de usarla */
  assert.equal(M.pending(plan.days, {yes: zonas, no: []}).length, 0);
  const no = ['hack', 'pendulo', 'v-squat', 'prensa-hack'], g = E.generate({days: 4, avoid: M.gone(no)}); assert.ok(!g.days.some(d => d.ex.some(e => e.n === 'Sentadilla hack o péndulo')));
});
test('equipo en casa: solo filtra cuando se detalla', () => {
  const E = globalThis.SBLEngine, n = p => E.generate({equip: 'casa', days: 3, ...p}).days.flatMap(d => d.ex.map(e => E.gearOf(E.libOf(e.n))));
  assert.deepEqual(n({gear: 'pc'}), n({gear: ''})); assert.ok(!n({gear: 'xk'}).some(k => k && k !== 'k'));
});
