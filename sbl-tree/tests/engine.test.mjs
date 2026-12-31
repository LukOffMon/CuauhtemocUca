// Pruebas del motor de rutinas y de la integridad de los datos. Sin dependencias: node --test sbl-tree/tests/engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('../engine.js'); require('../data.js'); require('../visual.js'); require('../figures.js');
const E = globalThis.SBLEngine, S = globalThis.SBL;

test('cada split genera días con ejercicios válidos y sin pasar el tope por sesión', () => {
  for(const sp of E.SPLITS){
    const g = E.generate({days: sp.days, split: sp.id, level: 2, minutes: 75});
    assert.equal(g.days.length, sp.d.length, sp.id);
    for(const d of g.days) for(const e of d.ex){
      assert.ok(E.libOf(e.n), `${sp.id}: ${e.n} no está en la biblioteca`);
      assert.ok(e.sets >= 1 && e.sets <= 5, `${e.n} series ${e.sets}`);
    }
    for(const v of Object.values(g.planned)) assert.ok(v >= 0);
  }
});
test('el volumen individual baja con mal sueño, estrés y edad, y sube con prioridad', () => {
  const base = E.individual({level: 2}).vol.pecho.start;
  assert.ok(E.individual({level: 2, sleep: 5.5, stress: 3}).vol.pecho.start < base);
  assert.ok(E.individual({level: 2, age: 70}).vol.pecho.start < base);
  assert.ok(E.individual({level: 2, prio: 'pecho'}).vol.pecho.start > base);
  assert.ok(E.individual({level: 3}).vol.pecho.start > E.individual({level: 0}).vol.pecho.start);
});
test('el evaluador detecta huecos', () => {
  const a = E.analyze([{name: 'Press de banca', sets: 3}, {name: 'Jalón al pecho', sets: 3}], 2);
  assert.ok(a.warn.some(w => /cuádriceps/i.test(w)));
  assert.equal(a.week.pecho, 6); assert.equal(a.week.triceps, 3);
  const ok = E.analyze(E.template('semimax', {}).ex.map(e => ({name: e.n, sets: e.sets})), 3);
  assert.deepEqual(ok.warn, []);
});
test('cambios de ejercicio solo dentro del mismo músculo', () => {
  const g0 = E.generate({days: 4, split: 'ul4'}); const e = g0.days[0].ex[0];
  const alt = E.alternatives(e.n)[0].n;
  assert.equal(E.generate({days: 4, split: 'ul4', swaps: {'0-0': alt}}).days[0].ex[0].n, alt);
  assert.equal(E.generate({days: 4, split: 'ul4', swaps: {'0-0': 'Curl femoral sentado'}}).days[0].ex[0].n, e.n);
});
test('calentamiento y discos', () => {
  assert.deepEqual(E.plates(100, 20, 'kg'), [25, 15]);
  assert.deepEqual(E.plates(225, 45, 'lb'), [45, 45]);
  assert.equal(E.warmup(100).length, 4);
});
test('biblioteca: 50+ ejercicios especializados, todos con técnica y sin nombres repetidos', () => {
  assert.ok(E.LIB.filter(e => e.x).length >= 50);
  assert.deepEqual(E.LIB.filter(e => !E.cue(e.n)).map(e => e.n), []);
  const n = E.LIB.map(e => e.n); assert.equal(new Set(n).size, n.length);
  for(const k of ['Keenan flap (cuff, a un brazo)', 'Keenan flap frontal (cuff)', 'Keenan flap sagital (cuff)']) assert.equal(E.libOf(k).m, 'dorsales');
  assert.equal(E.generate({days: 3, level: 0}).days.flatMap(d => d.ex).filter(e => E.libOf(e.n).x).length, 0);
});
test('músculos accesorios: existen, el generador no los programa y el evaluador sí los cuenta', () => {
  for(const m of ['manguito', 'serrato', 'cuello']) assert.ok(E.MUSCLES[m] && E.LIB.some(e => e.m === m), m);
  const g = E.generate({days: 4, split: 'ul4', level: 2});
  assert.equal(g.days.flatMap(d => d.ex).filter(e => E.EXTRA_MUSCLES.includes(e.m)).length, 0);
  const a = E.analyze([{name: 'Serratus punch en polea', sets: 2}, {name: 'Rotación externa en polea (brazo pegado)', sets: 2}], 2);
  assert.equal(a.week.serrato, 4); assert.equal(a.week.manguito, 4);
  for(const f of S.FUNCTIONS) for(const x of f.fn) assert.ok(['correcto', 'matiz', 'corregido'].includes(x[3]) && 'ABCD'.includes(x[4]), f.m);
});
test('reconoce nombres comunes', () => {
  for(const [n, m] of [['Matt Lats', 'dorsales'], ['Lateral Y rise', 'deltoides'], ['Peckfly', 'pecho'], ['TNF extension', 'triceps'], ['Panto', 'cuadriceps'], ['Curl de Isquiotibial acostado', 'isquios']]) assert.equal(E.guessMuscle(n), m, n);
});
test('datos: toda fuente citada existe y todo tema tiene clave y nivel', () => {
  const ids = new Set(Object.keys(S.SOURCES)), bad = [];
  for(const l of [S.ROOTS, S.FISIO, S.TRUNK, S.FUEL, S.STRENGTH, S.RECOVERY, S.MUSCLES, S.TABLES]) for(const i of l) for(const s of i.src || []) if(!ids.has(s)) bad.push(`${i.id}:${s}`);
  for(const g of S.GLOSSARY) for(const s of g[4]) if(!ids.has(s)) bad.push(`${g[0]}:${s}`);
  assert.deepEqual(bad, []);
  for(const i of [...S.TRUNK, ...S.FUEL, ...S.STRENGTH, ...S.RECOVERY]){ assert.ok(i.key, `${i.id} sin clave`); assert.ok('ABCD'.includes(i.ev), `${i.id} nivel`); }
  for(const s of Object.values(S.SOURCES)) assert.match(s.url, /^https:\/\//);
});
test('el quiz apunta a temas que existen', () => {
  const all = new Set([...S.TRUNK, ...S.FUEL, ...S.RECOVERY, ...S.STRENGTH, ...S.MUSCLES].map(t => t.id));
  for(const q of S.QUIZ){ assert.ok(all.has(q[3]), q[3]); assert.ok(q[2] < q[1].length); }
});
test('cadenas: orden de mejor a peor, cubre la biblioteca y respeta los estudios', () => {
  let n = 0;
  for(const m of Object.keys(E.MUSCLES)){ const ch = E.chain(m); for(let i = 1; i < ch.length; i++) assert.ok(ch[i - 1].score >= ch[i].score, m); n += ch.reduce((t, f) => t + 1 + f.variants.length, 0); }
  assert.equal(n, E.LIB.length);
  const pos = (m, name) => E.chain(m).flatMap(f => [f, ...f.variants]).findIndex(x => x.n === name);
  assert.ok(pos('isquios', 'Curl femoral sentado') < pos('isquios', 'Curl femoral acostado'));
  assert.ok(pos('pantorrillas', 'Elevación de talones de pie') < pos('pantorrillas', 'Elevación de talones sentado'));
  assert.equal(E.chain('triceps')[0].n, 'Extensión de tríceps sobre la cabeza (cable)');
});
test('patrones, gráficas y plan: todo ejercicio tiene patrón, toda fuente existe, 34 pasos', () => {
  const F = globalThis.SBLFigures;
  for(const e of E.LIB) assert.ok(F.PATTERNS.includes(F.patternOf(e.n, e.m)), e.n);
  const ids = new Set(Object.keys(S.SOURCES));
  for(const c of S.CHARTS) for(const s of c.src) assert.ok(ids.has(s), c.id + ':' + s);
  assert.equal(S.PLAN.length, 34);
  for(const p of S.PLAN){ assert.ok(p.t && p.obj && p.como && p.met && p.tool && 'ABCD'.includes(p.ev), p.t); for(const s of p.src) assert.ok(ids.has(s), p.t + ':' + s); }
});
test('fotos: cada foto asignada existe y apunta a un ejercicio real', async () => {
  const fs = await import('node:fs'); require('../photos.js'); require('../ideas.js');
  const P = globalThis.SBLPhotos, src = fs.readFileSync(new URL('../photos.js', import.meta.url), 'utf8');
  const map = JSON.parse(src.slice(src.indexOf('const MAP = ') + 12, src.indexOf('};', src.indexOf('const MAP = ')) + 1));
  require('../exinfo.js'); /* apodos de Astra (Reverse Curl, Kelsos…) → ejercicio de la biblioteca */
  for(const [n, id] of Object.entries(map)){
    assert.ok(E.LIB.some(e => e.n === n) || E.libOf(n) || ['Bicep Curl'].includes(n), n); /* «Bicep Curl»: nombre de Astra sin equivalente exacto en la biblioteca */
    for(const i of [0, 1]) assert.ok(fs.existsSync(new URL(`../img/ex/${id}-${i}.webp`, import.meta.url)), id);
    assert.equal(P.photoOf(n), id);
  }
  assert.equal(P.photoOf('Keenan flap (cuff, a un brazo)'), null);
});
test('El motor prioriza máquinas y poleas: en gimnasio no hay peso libre mientras quede una máquina sin usar para ese músculo', () => {
  for(const sp of E.SPLITS){
    for(const level of [1, 2, 3]){ const g = E.generate({days: sp.days, split: sp.id, level, minutes: 75, equip: 'gym'});
    for(const d of g.days) for(const e of d.ex){ const usedN = new Set(g.days.flatMap(dd => dd.ex.map(x => x.n))); const hasMachine = E.LIB.some(x => x.m === e.m && E.isMachine(x) && !usedN.has(x.n)); if(hasMachine) assert.ok(E.isMachine(e), `${sp.id}: ${e.n}`); } }
  }
  assert.ok(E.score(E.libOf('Press en máquina (pecho)')).score > E.score(E.libOf('Press de banca')).score);
  const free = E.generate({days: 3, level: 2, minutes: 75, equip: 'gym', prefer: 'libre'});
  assert.ok(free.days.flatMap(d => d.ex).some(e => !E.isMachine(e)));
  const casa = E.generate({days: 3, level: 2, minutes: 75, equip: 'casa'});
  assert.ok(casa.days.flatMap(d => d.ex).every(e => E.libOf(e.n).eq !== 'gym'));
});
test('450 ideas: 225 por producto, sin repetidas', async () => {
  if(!S.IDEAS) require('../ideas.js');
  for(const k of ['sbl', 'astra']){ const l = S.IDEAS[k]; assert.equal(l.length, 225, k); assert.equal(new Set(l.map(x => x.t)).size, 225, k); assert.ok(l.every(x => x.area && x.t)); }
});
test('la ejecución se enseña con video: todo ejercicio tiene uno y ya no hay dibujos', () => {
  require('../tiktok.js'); const T = globalThis.SBLTikTok, F = globalThis.SBLFigures;
  for(const e of E.LIB) assert.match(T.videoHTML(e.n, 'cover'), /class="ttk cover".*data-ttk-play="\d+"/, e.n);
  assert.deepEqual(Object.keys(F).sort(), ['PATTERNS', 'curveSVG', 'patternOf']);
});
test('videos de TikTok: cada ejercicio existe en la biblioteca y el enlace es válido', () => {
  require('../tiktok.js'); require('../photos.js');
  const T = globalThis.SBLTikTok;
  assert.ok(T.count >= 100, `solo ${T.count} videos`);
  const src = require('node:fs').readFileSync(new URL('../tiktok.js', import.meta.url), 'utf8');
  const names = [...src.matchAll(/^"(.+?)": \[/gm)].map(m => m[1]);
  for(const n of names){
    assert.ok(E.libOf(n), `${n} no está en la biblioteca`);
    const v = T.videoOf(n);
    assert.match(v.id, /^\d{17,20}$/, n); assert.match(v.user, /^[\w.]+$/, n);
    assert.ok(T.videoHTML(n).includes(`data-ttk-play="${v.id}"`), n);
  }
  assert.equal(T.videoOf('No existe'), null);
  assert.equal(T.videoHTML('No existe'), '');
});
test('fotos revisadas: las variantes que no coinciden ya no tienen foto', () => {
  const P = globalThis.SBLPhotos;
  for(const n of ['Kelso shrug', 'Kelsos', 'Pec deck a una mano', 'Sentadilla búlgara', 'Curl femoral sentado a una pierna']) assert.equal(P.photoOf(n), null, n);
  assert.ok(P.photoOf('Press de banca'));
});

test('errores comunes: 3 por ejercicio, todos con patrón propio (ninguno cae en el genérico)', () => {
  require('../exinfo.js'); const X = globalThis.SBLExInfo;
  for(const e of E.LIB){ const r = X.errs(e.n, e.m); assert.equal(r.length, 3, e.n); assert.ok(!/^Usar impulso: sube/.test(r[0]), e.n + ' usa el genérico'); }
  assert.match(X.errs('Kelso shrug')[0], /codos/);
  assert.match(X.errs('Peso muerto rumano')[0], /lumbar/);
});

test('dificultad técnica: 1–3 en todos; máquinas fáciles, sentadilla y peso muerto altos', () => {
  require('../exinfo.js'); const X = globalThis.SBLExInfo;
  for(const e of E.LIB){ const d = X.diff(e.n, e.m); assert.ok([1, 2, 3].includes(d.lv), e.n); assert.ok(d.label && d.why, e.n); }
  assert.equal(X.diff('Press en máquina (pecho)').lv, 1);
  assert.equal(X.diff('Sentadilla con barra').lv, 3);
  assert.equal(X.diff('Peso muerto rumano').lv, 3);
  assert.equal(X.diff('Press de banca').lv, 2);
});

test('generador v2: escuelas sin ejercicios repetidos, prioridad primero y principiante con tope', () => {
  for(const school of Object.keys(E.SCHOOLS)) for(const days of [2, 3, 4, 5, 6]) for(const level of [0, 2, 3]){
    const g = E.generate({school, days, level, prio: 'biceps'});
    assert.ok(g.days.length >= 2, school + days);
    const all = g.days.flatMap(d => d.ex.map(e => e.n));
    assert.equal(new Set(all).size, all.length, `${school} ${days}d nivel ${level} repite: ${all.filter((n, i) => all.indexOf(n) !== i)}`);
    for(const d of g.days){ const b = d.ex.findIndex(e => e.m === 'biceps'); if(b >= 0) assert.equal(b, 0, `${school} ${d.name}: prioridad no va primero`);
      if(level === 0) assert.ok(d.ex.reduce((a, e) => a + e.sets, 0) <= 16, `${school} principiante con más de 16 series`); }
  }
  assert.equal(E.generate({school: 'fbeod', days: 4}).days.length, 2);
  assert.ok(E.generate({school: 'minimal', days: 3}).days.every(d => d.ex.every(e => e.sets === 1)));
  assert.ok(E.generate({school: 'natcomp', days: 4}).days[0].ex.some(e => e.m === 'serrato'));
});

test('fase 1: tu gimnasio, molestias, balance de volumen y video en todo lo que usa el generador', () => {
  require('../tiktok.js');
  const T = globalThis.SBLTikTok;
  assert.equal(E.LIB.filter(e => !T.videoOf(e.n)).length, 0, 'todos los ejercicios con video');
  for(const school of Object.keys(E.SCHOOLS)) for(const days of [3, 4, 5]) for(const level of [1, 2, 3]){
    const g = E.generate({school, days, level, gear: 'ckq', pain: 'hl'});
    for(const d of g.days) for(const e of d.ex){
      const k = E.gearOf(e); if(k) assert.ok('ckq'.includes(k) || !E.LIB.some(x => x.m === e.m && (!E.gearOf(x) || 'ckq'.includes(E.gearOf(x)))), `${school}: ${e.n} usa equipo desmarcado (${k})`);
      for(const z of 'hl') assert.ok(!E.PAIN[z].re.test(e.n) || !E.LIB.some(x => x.m === e.m && !E.PAIN[z].re.test(x.n)), `${school}: ${e.n} carga ${E.PAIN[z].name}`);
    }
    const gym = E.generate({school, days, level});
    const w = {}; gym.days.forEach(d => d.ex.forEach(e => { w[e.m] = (w[e.m] || 0) + e.sets; e.h.forEach(h => w[h] = (w[h] || 0) + e.sets * .5); }));
    for(const m in w){ const v = gym.ind.vol[m]; if(v) assert.ok(w[m] <= v.max * (gym.school.vol || 1) + 1, `${school} ${days}d: ${m} ${w[m]} > máximo ${v.max}`); }
  }
  assert.ok(E.generate({pain: 'h'}).warn.some(w => /Hombro/.test(w)));
});

test('fase 2: guía de 5 pasos, errores propios y «fíjate en» para los 40 que más usa el generador', () => {
  require('../guides.js'); const GD = globalThis.SBLGuides, X = globalThis.SBLExInfo;
  const c = {}; for(const school of Object.keys(E.SCHOOLS)) for(const days of [2, 3, 4, 5, 6]) for(const level of [0, 1, 2, 3]) for(const equip of ['gym', 'casa']) E.generate({school, days, level, equip}).days.forEach(d => d.ex.forEach(e => c[e.n] = (c[e.n] || 0) + 1));
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([n]) => n);
  const missing = top.filter(n => !GD.guide(n)); assert.ok(missing.length <= 4, 'sin guía: ' + missing.join(', '));
  for(const n of GD.names){ const g = GD.guide(n); assert.ok(E.libOf(n), 'la guía apunta a un ejercicio que no existe: ' + n);
    for(const k of ['set', 'up', 'down', 'feel', 'ok', 'easy', 'hard']) assert.ok(g[k] && g[k].length > (k === 'feel' ? 3 : 10), n + ' sin ' + k);
    assert.equal(g.err.length, 3, n); assert.ok(g.look.length >= 2, n); assert.deepEqual(X.errs(n), g.err); }
  assert.match(GD.learnHTML('Jalón al pecho'), /Aprende en 5 pasos/);
});

test('fase 3: superseries y minutos, rutina viva con historial de Astra y ajustes del bloque', () => {
  const ss = E.generate({level: 2, days: 4, minutes: 60, ss: '1'}), no = E.generate({level: 2, days: 4, minutes: 60});
  assert.ok(ss.days.every(d => d.min > 0) && no.days.every(d => d.min > 0));
  assert.ok(ss.days.some(d => d.ex.some(e => e.ss === 'A1')) && ss.days.every(d => d.ex.filter(e => e.ss).length % 2 === 0));
  for(const d of ss.days) for(let i = 0; i < d.ex.length; i++) if(d.ex[i].ss && d.ex[i].ss[1] === '1') assert.equal(d.ex[i + 1].ss, d.ex[i].ss[0] + '2', 'la pareja va seguida');
  /* historial: 4 semanas con el plan; ejercicios pares suben de peso, impares se quedan igual */
  const P = {level: 2, days: 4}, plan = E.generate(P), ses = [];
  for(let w = 0; w < 4; w++) plan.days.forEach((d, i) => { const dt = new Date('2026-11-05T12:00:00'); dt.setDate(dt.getDate() + w * 7 + i * 2);
    ses.push({date: dt.toISOString().slice(0, 10), finished: true, exercises: d.ex.map((e, k) => ({name: e.n, sets: Array.from({length: e.sets}, () => ({w: String(50 + (k % 2 ? 0 : w * 3)), u: 'kg', reps: '8'}))}))}); });
  const a = E.adapt(P, ses, '2026-12-02');
  assert.equal(a.weeks, 4); assert.ok(a.muscles.length >= 10);
  assert.ok(a.muscles.some(m => m.status === 'progresa') && a.muscles.some(m => m.status === 'estancado'));
  assert.ok(a.swaps.length > 0 && a.swaps.every(w => E.libOf(w.to).m === E.libOf(w.from).m), 'el reemplazo es del mismo músculo');
  assert.equal(E.adapt(P, [], '2026-12-02').weeks, 0);
  /* el ajuste +1 suma series a ese músculo */
  const sum = (g, m) => g.days.flatMap(d => d.ex).filter(e => e.m === m).reduce((x, e) => x + e.sets, 0);
  assert.ok(sum(E.generate({level: 2, days: 4, adj: {pecho: 1}}), 'pecho') >= sum(E.generate({level: 2, days: 4}), 'pecho'));
  assert.ok(sum(E.generate({level: 2, days: 4, adj: {pecho: -1}}), 'pecho') < sum(E.generate({level: 2, days: 4}), 'pecho'));
});

test('fase 4: guía para todos, variantes, rutas, segundo video y datos finos', () => {
  require('../tiktok.js'); const GD = globalThis.SBLGuides, X = globalThis.SBLExInfo, T = globalThis.SBLTikTok;
  for(const e of E.LIB){ const g = GD.guideAny(e.n); assert.ok(g && g.set && g.up && g.down && g.feel && g.ok && g.look.length >= 2, 'sin guía: ' + e.n); const f = X.fine(e.n, e.m); assert.ok(f && ['baja', 'media', 'alta'].includes(f.fat), e.n); }
  assert.ok(E.LIB.filter(e => { const v = GD.variants(e.n); return v.easy || v.hard; }).length >= 150, 'variantes');
  for(const e of E.LIB){ const v = GD.variants(e.n); for(const x of [v.easy, v.hard].concat(v.pain.map(p => p[1]))) if(x) assert.equal(x.m, e.m, e.n + ' → ' + x.n); }
  for(const r of GD.ROUTES){ assert.equal(r.ex.length, 12); for(const n of r.ex) assert.equal((E.libOf(n) || {}).n, n, 'ruta con nombre inexistente: ' + n); }
  assert.ok(T.videosOf('Jalón al pecho').length >= 2); { const all = E.LIB.flatMap(e => T.videosOf(e.n)); assert.ok(all.length >= 600, 'ejecuciones: ' + all.length); assert.ok(all.every(v => /^\d{19}$/.test(v.id) && /^[\w.]+$/.test(v.user))); } assert.match(T.extraHTML('Dominadas'), /Más ejecuciones/);
  assert.equal(X.fine('Sentadilla con barra').fat, 'alta'); assert.equal(X.fine('Curl femoral sentado').fat, 'baja');
});
test('fase 5: rutinas siempre completas y filtros técnicos con efecto', () => {
  const core = Object.keys(E.MUSCLES).filter(m => !E.EXTRA_MUSCLES.includes(m));
  for(const school of Object.keys(E.SCHOOLS)) for(const sp of E.SPLITS) for(const level of [0, 1, 2, 3]) for(const minutes of [45, 120]) for(const equip of ['gym', 'casa']){
    const g = E.generate({school, days: sp.days, split: sp.id, level, minutes, equip});
    assert.ok(g.summary.complete, `${school} ${sp.id} nivel ${level} ${minutes} min ${equip}: incompleta`);
    for(const m of core) assert.ok(g.coverage[m], m);
    for(const e of g.days.flatMap(d => d.ex)) assert.ok(e.tempo && e.rest && e.rir && e.reps, e.n);
  }
  const base = {days: 4, level: 2, minutes: 90};
  const mev = E.generate({...base, vol: 'mev'}).summary.sets, mrv = E.generate({...base, vol: 'mrv'}).summary.sets;
  assert.ok(mev < mrv, `MEV ${mev} < MRV ${mrv}`);
  assert.ok(E.generate({...base, rep: 'alto'}).days.flatMap(d => d.ex).every(e => /^(1[0-9]|[4-9])/.test(e.reps)));
  assert.ok(E.generate({...base, rirm: 'cons'}).ind.rir[0] > E.generate(base).ind.rir[0]);
  assert.ok(E.generate({...base, tech: 'myo'}).days.flatMap(d => d.ex).some(e => /myo/i.test(e.tech)));
  assert.equal(E.generate({...base, tech: 'myo', level: 0}).days.flatMap(d => d.ex).filter(e => e.tech).length, 0, 'principiante sin técnicas de intensidad');
  assert.equal(E.generate({...base, meso: 4}).meso.length, 5);
  assert.ok(E.generate(base).days.every(d => d.ex.filter(e => e.warm).length <= 1 && d.warm));
  assert.ok(E.generate({...base, warm: ''}).days.every(d => !d.warm && !d.ex.some(e => e.warm)));
});
test('no disponible: el sustituto respeta músculo y patrón, y evita la misma máquina', () => {
  const pairs = [['Jalón al pecho', 'jalon'], ['Elevación lateral en máquina', 'elevacion'], ['Sentadilla hack o péndulo', 'sentadilla'], ['Pushdown con cuerda', 'ext-codo']];
  for(const [n, pat] of pairs){ const r = E.replacement(n), L = E.libOf(n);
    assert.ok(r, n); assert.equal(r.m, L.m, n); assert.equal(E.patternOf(r.n), pat, `${n} → ${r.n}`); assert.notEqual(r.n, n); }
  assert.ok(!/hack|p[eé]ndulo/i.test(E.replacement('Sentadilla hack o péndulo').n));
  assert.ok(!/^Extensión de rodilla/.test(E.replacement('Extensión de rodilla reclinado').n));
  // apodos (Kelsos → Kelso shrug) y nombres sin músculo conocido
  assert.equal(E.libOf(E.replacement('Kelsos').n).m, E.libOf('Kelso shrug').m);
  assert.equal(E.replacement('Ejercicio inventado xyz'), null);
});
test('no disponible: generate, template y adapt nunca lo usan; replaceUnavailable no repite', () => {
  for(const sp of E.SPLITS.filter(s => s.days === 4)){
    const g0 = E.generate({days: 4, split: sp.id}), avoid = g0.days.flatMap(d => d.ex.map(e => e.n)).slice(0, 6);
    const g1 = E.generate({days: 4, split: sp.id, avoid});
    const names = g1.days.flatMap(d => d.ex.map(e => e.n));
    for(const a of avoid) assert.ok(!names.includes(a), `${sp.id}: ${a} sigue`);
  }
  const t = E.template('semimax', {avoid: ['Jalón al pecho', 'kelsos']}).ex.map(e => e.n);
  assert.ok(!t.includes('Jalón al pecho') && !t.includes('Kelso shrug')); assert.equal(new Set(t).size, t.length);
  const r = E.replaceUnavailable([{n: 'Jalón al pecho'}, {n: 'Jalón a una mano arrodillado'}, {n: 'Press de banca'}], {avoid: ['Jalón al pecho']});
  assert.equal(r.length, 1); assert.notEqual(r[0].to.n, 'Jalón a una mano arrodillado');
  // un cambio elegido a mano hacia un ejercicio no disponible se ignora
  const g0 = E.generate({days: 4, split: 'ul4'}), alt = E.alternatives(g0.days[0].ex[0].n)[0].n;
  assert.notEqual(E.generate({days: 4, split: 'ul4', swaps: {'0-0': alt}, avoid: [alt]}).days[0].ex[0].n, alt);
});
test('la rutina viva también mide la fuerza de ejercicios con nombre propio (placas y peso corporal)', () => {
  const run = u => E.adapt({}, [1, 5, 9, 13, 17, 21].map((d, i) => ({date: `2026-12-${String(d).padStart(2, '0')}`, exercises: [{name: 'Mi jalón raro', m: 'dorsales', sets: [{reps: String(u === 'indf' ? 6 + i : 8), w: u === 'indf' ? '' : String(5 + i), u}]}]})), '2026-12-22').muscles.find(m => m.m === 'dorsales').status;
  assert.equal(run('pl'), 'progresa'); assert.equal(run('indf'), 'progresa');
});
test('miradas: acciones completas, universal sin nicho y cobertura creciente dentro del tiempo', () => {
  const all = new Set(E.ACTIONS.flatMap(a => a.ex));
  for(const e of E.LIB){ assert.ok(all.has(e.n), 'sin acción: ' + e.n); const b = E.biomech(e.n); assert.ok(b.score >= 0 && b.score <= 100 && b.parts.length === 6 && b.parts.every(q => q.why), e.n); }
  for(const a of E.ACTIONS){ assert.ok(E.MUSCLES[a.m] && /^[ABCD]$/.test(a.ev), a.id); for(const n of a.ex) assert.equal(E.libOf(n)?.n, n, a.id + ': ' + n); }
  for(const days of [2, 3, 4, 5, 6]) for(const level of [1, 2, 3]) for(const minutes of [45, 75, 120]) for(const equip of ['gym', 'casa']){
    const G = ['universal', 'tecnico', 'nicho'].map(lens => E.generate({lens, days, level, minutes, equip})), at = days + '/' + level + '/' + minutes + '/' + equip;
    assert.ok(G[0].days.every(d => d.ex.every(e => !E.libOf(e.n).z)), 'nicho en universal ' + at); assert.ok(G[1].days.every(d => d.ex.every(e => !E.libOf(e.n).z)));
    const nic = g => E.functionMap(g.days, {lens: 'nicho', level, equip}).done; assert.ok(nic(G[2]) >= nic(G[0]) - 1, at); /* con poco equipo y tiempo puede quedar una función abajo */
    for(const g of G){ assert.ok(g.days.every(d => d.min <= minutes + 15), at + ' ' + g.lens + ' ' + g.days.map(d => d.min)); for(const d of g.days){ assert.equal(new Set(d.ex.map(e => e.n)).size, d.ex.length, at); assert.ok(d.ex.every(e => e.sets >= 1 && E.libOf(e.n)), at); } }
  }
});
test('miradas: principiante, molestias, equipo y prioridad mandan sobre la mirada', () => {
  assert.deepEqual(E.generate({level: 0, lens: 'nicho'}).days, E.generate({level: 0}).days); assert.equal(E.generate({level: 0, lens: 'nicho'}).lens, 'universal');
  for(const lens of ['tecnico', 'nicho']){ const g = E.generate({lens, level: 3, days: 5, minutes: 90, pain: 'hr', avoid: ['Hip thrust en máquina']});
    for(const d of g.days) for(const e of d.ex){ assert.ok(!E.PAIN.h.re.test(e.n) && !E.PAIN.r.re.test(e.n), e.n); assert.notEqual(e.n, 'Hip thrust en máquina'); }
    assert.ok(E.generate({lens, level: 3, equip: 'casa'}).days.every(d => d.ex.every(e => E.libOf(e.n).eq !== 'gym'))); }
  const sets = p => E.generate({level: 2, days: 4, minutes: 60, ...p}).days.reduce((a, d) => a + d.ex.reduce((x, e) => x + (e.m === 'gluteos' ? e.sets : 0), 0), 0);
  assert.ok(sets({prio: 'gluteos'}) > sets({}));
  const ss = v => E.generate({level: 1, days: 3, minutes: 45, sleep: 5.5, stress: 3, ss: v}).days.some(d => d.ex.some(e => e.ss)); assert.ok(ss('') && ss('1') && !ss('0'));
});
/* ---- filtros a la medida ---- */
require('../exinfo.js');
const VIDEO = {level: 3, days: 3, school: 'fbeod', lens: 'nicho', goal: 'mixto', minutes: 120, prio: 'dorsales', prio2: 'espalda-media', ss: '0', vol: 'mrv', rep: 'bajo', rirm: 'cons', prefer: 'maquinas', phase: 'deficit'};
test('a la medida: lo que elige la persona manda sobre la escuela', () => {
  const g = E.generate(VIDEO), all = g.days.flatMap(d => d.ex);
  assert.ok(g.summary.sets >= 50, 'series ' + g.summary.sets); assert.ok(g.days.every(d => d.min >= 85 && d.min <= 123), 'minutos ' + g.days.map(d => d.min));
  assert.ok(g.functions.done >= 30, 'funciones ' + g.functions.done); assert.ok(g.summary.inRange >= 8, 'en rango ' + g.summary.inRange);
  for(const n of ['Press de banca', 'Dominadas', 'Sentadilla con barra']) assert.ok(!all.some(e => e.n === n), n);
  assert.ok(all.every(e => !/RIR 0/.test(e.rir)), 'RIR conservador'); assert.ok(all.filter(e => E.libOf(e.n).x).length > all.length * .5, 'especializados');
});
test('a la medida: cada filtro cambia la rutina y se cumple', () => {
  const base = {level: 3, days: 4, minutes: 90}, ok = (o, part) => { const g = E.generate({...base, ...o}), f = g.filters.filter(x => x.name.includes(part)); assert.ok(f.length && f.every(x => x.ok), JSON.stringify(o) + ' ' + JSON.stringify(g.filters)); return g; };
  ok({rare: 'raros'}, 'Selección de ejercicios'); ok({rare: 'probados'}, 'Selección de ejercicios'); ok({curve: 'abajo'}, 'Perfil de resistencia'); ok({uni: 'uni'}, 'Lateralidad'); ok({uni: 'bi'}, 'Lateralidad'); ok({iso: 'solo'}, 'Multiarticulares'); ok({iso: 'comp'}, 'Multiarticulares'); ok({dif: '1'}, 'Dificultad'); ok({mount: '1'}, 'Tiempo de preparación');
  ok({prefer: 'poleas'}, 'Preferir'); ok({prefer: 'libre'}, 'Preferir'); for(const n of ['3', '6', '10']) ok({exn: n, minutes: 120}, 'por sesión'); for(const n of ['1', '2', '3']) ok({spe: n}, 'por ejercicio'); ok({fill: '1', vol: 'mrv'}, 'Llenar');
  ok({mus: {pecho: {lv: 'no'}, cuello: {n: 9, f: 3}, deltoides: {n: 20}}}, 'Cuello'); ok({mus: {pecho: {lv: 'no'}}}, 'Sin pecho'); ok({mus: {deltoides: {n: 20}}}, 'Hombros');
  ok({fav: ['Katana extension', 'Press de banca']}, 'fijos'); for(const a of E.ACTIONS) ok({fn: [a.id]}, 'Funciones');
  const own = ok({mysplit: 'own', cs: [{name: 'Uno', m: ['pecho', 'cuello']}, {name: 'Dos', m: ['cuadriceps', 'isquios']}], mus: {cuello: {n: 6}}}, 'Cuello'); assert.equal(own.days.length, 2); assert.ok(own.days[0].ex.every(e => ['pecho', 'cuello'].includes(e.m)) && own.days[1].ex.every(e => ['cuadriceps', 'isquios'].includes(e.m)));
  assert.ok(E.generate({...base, rep: 'propio', repx: {c: '4-7', s: '9-11', i: '20'}}).days.flatMap(d => d.ex).filter(e => e.m !== 'cuello').every(e => e.reps === {c: '4–7', s: '9–11', i: '20'}[e.t]));
  assert.ok(E.generate({...base, rirm: '3'}).days.flatMap(d => d.ex).every(e => e.rir === 'RIR 3')); assert.ok(E.generate({...base, rest: 'corto'}).days.flatMap(d => d.ex).every(e => /s$/.test(e.rest)));
  const names = g => g.days.flatMap(d => d.ex.map(e => e.n)).join(); assert.notEqual(names(E.generate(base)), names(E.generate({...base, seed: 1}))); assert.equal(names(E.generate({...base, seed: 1})), names(E.generate({...base, seed: 1})));
  assert.deepEqual(E.generate(base).filters, []);
});
test('especificidad: seis niveles, cada perfil cae en el suyo y el principiante tiene tope', () => {
  assert.equal(E.SPEC.length, 6); const base = {level: 3, days: 5, minutes: 90};
  E.SPEC.forEach((x, i) => { assert.equal(E.specOf({...base, ...x.set}), i, x.name); assert.ok(x.name && x.desc && x.ev); });
  assert.equal(E.specMax({level: 0}), 2); assert.equal(E.specMax({level: 1}), 5);
  const fn = E.SPEC.map(x => E.functionMap(E.generate({...base, ...x.set}).days, {lens: 'nicho', level: 3}).done); assert.ok(fn[3] > fn[1] && fn[5] > fn[3], fn.join());
  /* los nombres dicen qué hace cada opción: sin creadores ni jerga de la comunidad */
  const txt = JSON.stringify([E.PICK, E.SPEC, E.LENSES, E.SCHOOLS]); assert.doesNotMatch(txt, /nicho[^":]|minimalis|maximalis|big ?pro|yo ?talks|toosa|keenan|escuela|mirada/i);
});
test('a la medida: ninguna combinación rompe el plan y un enlace manipulado se limpia', () => {
  let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n, one = a => a[rnd(a.length)], M = Object.keys(E.MUSCLES);
  for(let i = 0; i < 1500; i++){ const p = {level: rnd(4), days: 1 + rnd(7), minutes: one([20, 30, 45, 60, 90, 120, 180]), equip: one(['gym', 'gym', 'casa']), prefer: one(['maquinas', 'poleas', 'libre', 'corporal', 'todo']), lens: one(Object.keys(E.LENSES)), school: one(Object.keys(E.SCHOOLS)), goal: one(['hipertrofia', 'mixto', 'fuerza']), vol: one(['mev', 'mav', 'mrv']), rirm: one(['std', 'cons', 'fallo', '0', '4']), pain: one(['', 'h', 'rl', 'mat']), seed: rnd(5)};
    for(const [k, , , list] of E.PICK) if(rnd(3) === 0) p[k] = one(list)[0];
    if(rnd(2)) p.mus = {[one(M)]: {lv: one(['no', 'mant', 'mas', 'max']), f: one(['', 1, 2, 3])}, [one(M)]: {n: 1 + rnd(20)}}; if(rnd(3) === 0) p.fn = [one(E.ACTIONS).id]; if(rnd(3) === 0) p.fav = [one(E.LIB).n]; if(rnd(6) === 0){ p.mysplit = 'own'; p.cs = Array.from({length: 1 + rnd(5)}, () => ({name: 'x', m: [one(M), one(M)]})); }
    const at = JSON.stringify(p), g = E.generate(p), all = g.days.flatMap(d => d.ex); assert.ok(g.days.length && all.length, at); E.quality(g); E.weeks(g); E.calendar(g);
    for(const d of g.days) assert.equal(new Set(d.ex.map(e => e.n)).size, d.ex.length, at);
    for(const e of all){ assert.ok(e.sets >= 1 && e.sets <= 10 && Number.isInteger(e.sets) && E.libOf(e.n) && e.reps && e.rir && e.rest && e.tempo, at + e.n); if(e.m === 'cuello') assert.match(e.rir, /RIR 2–3/); } }
  const bad = E.generate({cs: 'x', mus: {zzz: {n: 5}, pecho: {n: 1e9, lv: '<b>'}}, fn: ['nada'], fav: ['<img>'], repx: 3, rare: 'hack', exn: '999', mysplit: 'own', seed: 'a'});
  assert.deepEqual([bad.profile.cs, bad.profile.mus, bad.profile.fn, bad.profile.fav, bad.profile.rare, bad.profile.exn, bad.profile.seed], [[], {}, [], [], '', '', 0]);
});
