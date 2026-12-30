// Biblioteca de estudios, videos por tema, guías largas y las piezas nuevas del motor (calendario, semanas y nota).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
for(const f of ['data', 'studies', 'exinfo', 'figures', 'photos', 'tiktok', 'engine', 'biblio', 'youtube', 'temas-tiktok', 'miradas']) require(`../${f}.js`);
const E = globalThis.SBLEngine, B = globalThis.SBLBiblio, Y = globalThis.SBLYouTube, C = globalThis.SBLClips;

test('estudios: PMID únicos, tema válido y toda cifra citada existe', () => {
  const ids = new Set(B.studies.map(s => s.id)), topics = new Set(B.topics.map(t => t.id));
  assert.equal(ids.size, B.studies.length); assert.equal(topics.size, B.topics.length); assert.ok(ids.size > 800);
  for(const s of B.studies){ assert.match(String(s.id), /^\d{7,8}$/); assert.ok(topics.has(s.topic), s.id); assert.ok(B.TYPES[s.type] && s.t && s.a && s.j && s.y >= 2000, s.id); assert.ok(s.url.includes(s.id)); }
  for(const t of B.topics){ assert.ok(B.GROUPS[t.g] && /^[ABCDF]$/.test(t.ev) && t.act, t.id); const refs = [...t.says.matchAll(/\[(\d+)\]/g)].map(m => m[1]); assert.ok(refs.length, t.id + ' sin cita'); for(const r of refs) assert.ok(ids.has(+r), `${t.id}: ${r}`); }
});
test('videos: enlaces válidos, sin repetir y ligados a un músculo, tema o colección que existe', () => {
  const topics = new Set(B.topics.map(t => t.id)), shelves = new Set(C.SHELVES.map(s => s[0]));
  assert.equal(new Set(C.all.map(c => c.id)).size, C.all.length); assert.ok(C.all.length > 500);
  for(const c of C.all){ assert.match(c.id, /^\d{19}$/); assert.match(c.user, /^[\w.]+$/); assert.ok(c.title.length > 6, c.id); assert.ok(E.MUSCLES[c.m] || topics.has(c.topic) || shelves.has(c.shelf), c.id); }
  assert.ok(C.all.filter(c => c.user === 'franperezjurado').length > 60);
  assert.equal(new Set(Y.guides.map(g => g.id)).size, Y.guides.length);
  for(const g of Y.guides){ assert.match(g.id, /^[\w-]{11}$/); assert.match(g.date, /^20\d\d-\d\d-\d\d$/); assert.ok(g.about.length > 30 && g.secs >= 240, g.id); assert.ok(g.ex ? E.libOf(g.ex) : topics.has(g.topic) || g.label, g.id); }
});
const plans = [2, 3, 4, 5, 6].flatMap(days => E.splitsFor(days).flatMap(s => [0, 2, 3].map(level => E.generate({days, split: s.id, level}))));
test('variedad: casi ningún día repite un ejercicio con la misma función', () => {
  const dup = plans.reduce((a, g) => a + g.days.reduce((b, d) => b + d.ex.reduce((c, e, i) => c + d.ex.slice(0, i).filter(x => E.redundant(x, e)).length, 0), 0), 0);
  assert.ok(dup / plans.length < .3, `${dup} en ${plans.length}`);
});
test('calendario: cada sesión una vez y sin choques cuando hay forma de evitarlos', () => {
  for(const g of plans){ const c = E.calendar(g), s = c.week.map(w => w.session).filter(x => x != null); assert.equal(c.week.length, 7); assert.deepEqual(s.slice().sort(), g.days.map((_, i) => i)); if(g.days.length <= 3) assert.equal(c.clashes.length, 0, g.split.id); }
  assert.equal(E.calendar(E.generate({days: 3, school: 'fbeod'})).alternate, true);
});
test('semanas: la descarga baja, el RIR no sube antes de ella y no se pasa el máximo del músculo', () => {
  for(const g of plans){ const W = E.weeks(g), n = W.length; assert.equal(n, g.meso.length); assert.ok(W[n - 1].deload && W[n - 1].sets < W[0].sets * .75); assert.ok(W[n - 2].sets >= W[0].sets);
    for(const k of Object.keys(W[0].ex)) for(let i = 1; i < n - 1; i++){ assert.ok(+W[i].ex[k].rir <= +W[i - 1].ex[k].rir); assert.ok(W[i].ex[k].sets >= W[0].ex[k].sets && W[i].ex[k].sets <= 5); } }
  const one = E.generate({days: 3, school: 'fbeod'}), W = E.weeks(one); assert.equal(W[0].sets, W[W.length - 2].sets);
});
test('nota: suma sus partes, va de 0 a 100 y propone arreglo en lo que falla', () => {
  for(const g of plans){ const q = E.quality(g); assert.equal(q.score, q.checks.reduce((a, c) => a + c.pts, 0)); assert.equal(q.checks.reduce((a, c) => a + c.max, 0), 100); assert.ok(q.score >= 0 && q.score <= 100); for(const c of q.checks) assert.ok(c.ok || c.fix.trim(), c.id); }
});
test('rutinas listas: solo usan ejercicios de la biblioteca', () => { assert.ok(E.TEMPLATES.length >= 6); for(const t of E.TEMPLATES){ const r = E.template(t.id, {}); assert.equal(r.ex.length, t.ex.length, t.id); for(const n of t.ex) assert.ok(E.libOf(n), n); } });

test('miradas: temas con fuentes y videos que existen; 10 atletas con rutina sensata', () => {
  const M = globalThis.SBLMiradas, ids = new Set([...C.all.map(c => c.id), ...E.LIB.flatMap(e => globalThis.SBLTikTok.videosOf(e.n).map(v => v.id))]);
  assert.ok(M.TOPICS.length >= 14); assert.equal(new Set(M.TOPICS.map(t => t.id)).size, M.TOPICS.length);
  for(const t of M.TOPICS){ assert.match(t.ev, /^[ABCD]$/); for(const k of ['uni', 'tec', 'nic', 'verdict', 'act']) assert.ok(t[k].length > 20, t.id + k); for(const s of t.src) assert.ok(globalThis.SBL.SOURCES[s], t.id + ' ' + s); assert.ok(t.v.length); for(const v of t.v) assert.ok(ids.has(v), t.id + ' ' + v); }
  assert.equal(M.ATHLETES.length, 10);
  for(const a of M.ATHLETES){ for(const k of Object.keys(a.p)) assert.ok(k in E.DEFAULT_PROFILE, a.id + ' ' + k); const g = E.generate(a.p); assert.ok(E.quality(g).score >= 85, a.id); assert.ok(g.summary.complete, a.id); }
  for(const f of globalThis.SBL.FUNCTIONS) for(const x of f.fn) assert.ok(x.length === 5 && ['correcto', 'matiz', 'corregido'].includes(x[3]), f.m);
});
