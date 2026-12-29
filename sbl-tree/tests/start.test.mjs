import {test} from 'node:test'; import assert from 'node:assert/strict'; import {createRequire} from 'node:module';
globalThis.window = globalThis;
const require = createRequire(import.meta.url); for(const f of ['data', 'engine', 'exinfo', 'guides', 'tiktok', 'start']) require(`../${f}.js`);
const E = globalThis.SBLEngine, A = globalThis.SBLStart;
test('empieza aquí: toda combinación da una rutina completa y propia del nivel', () => {
  for(const L of A.LEVELS) for(const goal of Object.keys(A.GOALS)) for(const equip of ['gym', 'casa']) for(const days of [2, 3, 4, 5, 6]){
    const p = A.profile({level: L.id, goal, equip, days}), g = E.generate(p);
    assert.equal(g.days.length, Math.min(days, L.maxDays)); assert.ok(g.days.every(d => d.ex.length >= 3), JSON.stringify(p));
    if(!L.id){ assert.equal(p.tech, ''); assert.ok(g.ind.rir[0] >= 3, 'principiante con margen'); }
    for(const e of g.days[0].ex) assert.ok(globalThis.SBLGuides.guide(e.n) && globalThis.SBLTikTok.videoOf(e.n), e.n);
  }
});
test('empieza aquí: respeta el perfil guardado, limpia técnicas al principiante y tolera datos raros', () => {
  assert.equal(A.profile({level: 2}, {sleep: 6, tech: 'myo'}).sleep, 6); assert.equal(A.profile({level: 2}, {tech: 'myo'}).tech, 'myo');
  assert.equal(A.profile({level: 0}, {tech: 'myo', prio: 'pecho'}).tech, ''); const x = A.profile({level: 99, days: 'x', goal: 'zzz'});
  assert.deepEqual([x.level, x.days, x.goal], [0, 3, 'hipertrofia']);
  for(const L of A.LEVELS){ assert.equal(L.weeks.length, 4); assert.ok(L.weeks.every(w => w[1].length === 3)); }
});

test('videos en español: ejercicio de la biblioteca, id válido y sin repetir', () => {
  const l = globalThis.SBLEngine.LIB.flatMap(e => globalThis.SBLTikTok.spanishOf(e.n));
  const src = require('node:fs').readFileSync(new URL('../tiktok.js', import.meta.url), 'utf8').split('const MAP_ES = {')[1].split('};')[0];
  assert.equal(l.length, (src.match(/\d{19}/g) || []).length); assert.equal(new Set(l.map(v => v.id)).size, l.length); assert.ok(l.length > 250);
});
