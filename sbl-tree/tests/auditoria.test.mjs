import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
for(const file of ['engine','exinfo','maquinas','etapas','start','storage','data','studies','expert','visual','creators','coach','biblio','ask','guides']) require('../' + file + '.js');
const E = SBLEngine, M = SBLMaquinas, ST = SBLStart;
const html = file => fs.readFileSync(new URL(file + '/index.html', import.meta.url), 'utf8');
const tree = html('..'), astra = html('../../astra-hiks');
const part = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); assert.ok(i >= 0 && j > i, a); return s.slice(i, j); };
const names = g => g.days.flatMap(d => d.ex.map(e => e.n));

test('AT-03 | etapa 15 solo cambia el plan tras aceptarla, con versión y regreso al anterior', () => {
  const state = new Map(), store = SBLStorage.create(() => ({getItem:k => state.get(k) ?? null, setItem:(k,v) => state.set(k,v)}));
  const P = {...ST.profile(ST.DEFAULTS), planVersion:1, swaps:{'0-1':'Press de banca'}}, original = E.generate(P);
  assert.ok(store.set('profile', P)); assert.ok(store.set('start', ST.DEFAULTS));
  const updated = ST.profile({level:2,days:3}, {...P, prefer:'libre', warm:'', rep:'propio'});
  assert.deepEqual([updated.prefer,updated.warm,updated.rep],['libre','','propio']);
  const stage = SBLEtapas.of(15), proposed = ST.proposal(P, stage);
  store.set('etapa', {id:stage.id});
  assert.equal(ST.active(P).short, 'Desde cero'); assert.deepEqual(E.generate(P).days, original.days);
  assert.equal(ST.active(proposed).short, 'Avanzado'); assert.deepEqual(proposed.swaps, P.swaps);
  assert.equal(store.get('start').level, 0);
  const setProfile = new Function('P', 'E', 'store', part(tree,'function setProfile(', '/* ejercicios que no hay') + ';return setProfile;')(P,E,store);
  Object.defineProperty(P,'avoid',{get:()=>[],enumerable:true,configurable:true});
  const prev = {...P}; assert.ok(setProfile(proposed)); assert.equal(P.planVersion,3); assert.equal(P.level,3);
  assert.ok(setProfile(prev)); assert.equal(P.planVersion,4); assert.deepEqual(E.generate(P).days,original.days);
  assert.ok(Object.getOwnPropertyDescriptor(P,'avoid').get);
});

test('AT-04 | ninguna escuela, fijo, cambio o importación recupera un veto', () => {
  const p = {days:2, level:0, equip:'gym', pain:'h', fav:['Press de banca'], swaps:{'0-1':'Press de banca'}};
  for(const school of Object.keys(E.SCHOOLS)){
    const g = E.generate({...p, school}); assert.ok(!names(g).some(n => E.PAIN.h.re.test(n)), school);
  }
  const avoid = E.LIB.filter(e => e.m === 'pecho' && !E.PAIN.h.re.test(e.n)).map(e => e.n);
  const none = {...p, avoid}, g = E.generate(none);
  assert.ok(!names(g).some(n => E.libOf(n).m === 'pecho')); assert.match(g.warn.join(' '), /Sin alternativa.*Pecho/i);
  assert.equal(E.replacement('Press de banca', none), null); assert.deepEqual(E.alternatives('Press de banca', none), []);
  assert.deepEqual(SBLGuides.variants('Press de banca', none), {easy:null,hard:null,pain:[]});
  assert.doesNotMatch(SBLGuides.learnHTML('Press de banca', false, n=>n, none), /Más fácil|Más difícil|Si te molesta/);
  const days = [{name:'A', ex:[{n:'Press de banca', sets:2}]}], imported = E.decode(E.encode({days,name:'Prueba'})).days;
  assert.deepEqual(E.custom(p, imported).blocked,['Press de banca']); assert.equal(names(E.custom(p, imported)).length,0);
  assert.equal(imported[0].ex.length,1);
  assert.equal(E.edit([{ex:[]}], {type:'add',d:0,n:'Press de banca'},p)[0].ex.length,0);
  const excluded = E.generate({avoid:E.LIB.map(e=>e.n), fill:'1', mus:{pecho:{n:10}}, exn:'5'});
  assert.deepEqual(names(excluded), []); assert.ok(!excluded.summary.complete);
});
test('AT-05 | la prescripción y la clave se derivan del ejercicio de destino', () => {
  const p = {...ST.profile(ST.DEFAULTS), rep:'propio', repx:{s:'11-14',c:'6-9',i:'15-20'}, rest:'largo'};
  const g = E.generate(p), i = g.days[1].ex.findIndex(e => e.m === 'pecho' && e.t !== 'c'); assert.ok(i >= 0);
  const old = g.days[1].ex[i];
  for(const n of ['Press de banca','Aperturas en máquina (pec deck)','Press inclinado con mancuernas']){
    const got = E.generate({...p, swaps:{[old.swapKey]:n}}).days[1].ex.find(e => e.swapKey === old.swapKey), expected = E.prescription(E.libOf(n), p, old.sets);
    for(const k of ['n','t','m','sets','tip','prog','rest','rir','reps','rs']) assert.equal(got[k],expected[k],n+' '+k);
    assert.equal(got.changedFrom, old.n); assert.equal(got.cue,E.cue(n).cue); assert.equal(got.tempo,E.TEMPO[got.t]);
  }
  assert.equal(E.prescription(E.libOf('Press de banca'), {goal:'fuerza',lift:'barra'}).reps, '3–5');
  const neck = E.prescription(E.libOf('Flexión de cuello con disco'), {...p,rirm:'fallo'});
  assert.match(neck.rir,/2–3/); assert.doesNotMatch(neck.tip,/al fallo/);
});
test('AT-06 | requisitos del catálogo y ausencia de poleas en todas las propuestas', () => {
  const no = ['polea-ajustable','cruce-poleas','jalon','jalon-remo-combo'], avoid = M.gone(no), p = {avoid, lens:'nicho', level:3, prefer:'poleas',fav:['Katana extension']};
  assert.equal(E.LIB.length,284);
  const cable = e => /polea|cable|cuff|katana|pushdown|face pull|keenan|pallof|patada a 45°|^jalón(?! diagonal en máquina)/i.test(e.n);
  for(const e of E.LIB){
    const req = M.requirements(e); assert.ok(req.label && req.groups.every(g => g.length && g.every(t => M.TYPES[t])),e.n);
    if(E.isMachine(e)) assert.ok(req.groups.length, e.n);
    if(cable(e)){ assert.ok(avoid.includes(e.n),e.n); assert.ok(!E.allowedFor({gear:'bkm'})(e),e.n); }
    const alt = E.replacement(e.n,p); if(alt) assert.ok(!cable(alt));
  }
  for(const lens of Object.keys(E.LENSES)) assert.ok(E.generate({...p,lens}).days.every(d => d.ex.every(e => !cable(e))));
  for(const t of E.TEMPLATES) assert.ok(E.template(t.id,p).ex.every(e => !cable(e)));
  for(const m of Object.keys(E.MUSCLES)) assert.ok(E.ideas(p,[{ex:[]}],0,m,100).every(e => !cable(e)));
  assert.ok(E.focus(p,['pecho','triceps']).days.every(d => d.ex.every(e => !cable(e))));
  const variant = SBLGuides.variants('Press de banca', p).easy;
  assert.ok(SBLGuides.learnHTML('Press de banca', false, null, p).includes(E.requirements(variant).label));
  const available = new Function('db','SBLE','localStorage',part(astra,'function gymVeto()', 'const unavKey =') + ';return unavail();');
  assert.deepEqual(available({unavail:{list:[]}},E,{getItem:()=>JSON.stringify({no})}),avoid);
  assert.ok(!M.gone(['jalon']).includes('Jalón al pecho'));
});
test('AT-07 | gráfica, evaluador y texto conservan directas e indirectas sin tope', () => {
  const ex = ['Press de banca','Aperturas en máquina (pec deck)'].map(n => ({n,sets:10}));
  const g = E.custom({},[{name:'A',ex}]);
  assert.equal(g.planned.pecho,20); assert.equal(g.coverage.pecho.own,20); assert.equal(g.coverage.pecho.peak,20);
  assert.equal(g.coverage.triceps.indirect,10); assert.equal(g.coverage.triceps.sets,5);
  assert.equal(E.analyze(ex,2).week.pecho,40); assert.match(E.volumeText(g),/Pecho: 20 directas/);
  assert.equal(E.toHiks(g).match(/x indf/g).length,20);
});
test('AT-08 | la ordenación solo opera en tablas simples y expone la dirección', () => {
  const sort = new Function(part(tree,'function canSort(', 'new MutationObserver') + ';return sortTable;')();
  const head = {dataset:{},setAttribute(k,v){this[k]=v;}, removeAttribute(k){delete this[k];}};
  const order = [], body = {rows:['10','2'].map(innerText => ({cells:[{innerText}]})),appendChild:r=>order.push(r.cells[0].innerText)};
  const t = {classList:{contains:()=>false},tHead:{rows:[{}]}, tBodies:[body],querySelectorAll:()=>[head],querySelector:()=>null};
  sort(t,0,head); assert.deepEqual(order,[]); t.classList.contains=()=>true; t.querySelector=()=>({colSpan:2});
  sort(t,0,head); assert.deepEqual(order,[]); t.querySelector=()=>null; sort(t,0,head);
  assert.deepEqual(order,['2','10']); assert.equal(head['aria-sort'],'ascending'); sort(t,0,head); assert.equal(head['aria-sort'],'descending');
});
test('AT-09 | el criterio editorial es compartido y se puede preferir peso libre', () => {
  assert.match(E.preference,/no predicen crecimiento/);
  for(const f of E.chain('pecho')) assert.equal(f.score,E.score(E.libOf(f.n)).score);
  const machines = p => E.generate({prefer:p,level:2}).summary.machines;
  assert.ok(machines('libre') < machines('maquinas'));
  assert.doesNotMatch(tree + astra, /puntaje de hipertrofia|de 100 para crecer/i);
});
test('AT-03 a AT-06 | Astra interpreta el plan y actualiza la nota sin reutilizar las cargas', () => {
  const {sblClean,sblGen,changeExercise} = new Function('SBLE','unavail','dispUnit',part(astra,'const SBL_NUM =','function sblSel(') + ';return {sblClean,sblGen,changeExercise};')(E,()=>[],()=>'kg');
  const p = {...E.DEFAULT_PROFILE,planVersion:4,level:3,gear:'kb',pain:'h',warm:'',avoid:['Curl martillo'],prefer:'libre'};
  const q = sblGen(sblClean(p)); assert.equal(q.planVersion,4); assert.deepEqual(E.generate(q).days,E.generate(p).days);
  const ex = {name:'Aperturas con cable bajas a altas',note:'vieja',sets:[{reps:15,w:45}]};
  assert.ok(!changeExercise(ex,E.libOf('Press de banca'),p));
  assert.ok(changeExercise(ex,E.libOf('Press inclinado con mancuernas'),p));
  assert.match(ex.note,/2–3 min/); assert.doesNotMatch(ex.note,/vieja/); assert.equal(ex.sets[0].w,''); assert.equal(ex.previous.sets[0].w,45);
});
test('AT-16 y AT-17 | los scripts de ambas páginas compilan y los cálculos se reflejan en la vista', () => {
  for(const page of [tree,astra]) for(const [,body] of page.matchAll(/<script>([\s\S]+?)<\/script>/g)) new vm.Script(body);
  const C = {w:80,r:8,kg:75,age:25,act:1.725,sex:'h',cm:190,pg:'definir',meals:4}, out = {};
  const calc = new Function('S','C','$','srcLinks',part(tree,'function calc(){','/* ---- Pregunta') + ';return calc;')(SBL,C,k=>out[k]??={},()=> '');
  calc(); assert.match(out['#o-prot'].innerHTML,/150–180 g/); assert.match(out['#o-prot'].innerHTML,/2 × 38–45 g y 2 × 37–45 g/);
  C.kg=110; calc(); assert.match(out['#o-kcal'].innerHTML,/3240–3370/);
});
const HTML = (await import('node:fs')).readFileSync(new URL('../index.html', import.meta.url), 'utf8'), SW = (await import('node:fs')).readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
test('AT-41: dolor y errores abren la vista que contiene su ancla', () => {
  for(const d of globalThis.SBLAsk.docs().filter(d => d.id === 'dolor' || d.id === 'errores')) assert.equal(d.sec, 'aprende');
  const v = HTML.slice(HTML.indexOf('V.aprende ='), HTML.indexOf('V.aprende =') + 4000); assert.ok(v.includes('id="dolor"') && v.includes('id="errores"'));
});
test('AT-14: ningún tema bibliográfico pierde sus citas al copiar', () => {
  for(const t of globalThis.SBLBiblio.topics){ const c = globalThis.SBLAsk.cite(t.refs); assert.equal(c.length, t.refs.length, t.id); assert.ok(c.every(x => /https?:/.test(x)), t.id); }
});
test('AT-10: ninguna afirmación de creadores lleva nivel A por un porcentaje sin fuente', () => {
  assert.doesNotMatch((JSON.stringify(globalThis.SBLCreators || '')), /95 % de los estancados/);
});
test('AT-34: el respaldo HTML del service worker es solo para navegar', async () => {
  const on = {}, hit = {'index.html': 'HTML'}, ctx = {self: {addEventListener: (k, f) => on[k] = f}, location: {origin: 'https://x'}, URL, Request: class {}, Response: {error: () => 'ERROR'}, fetch: () => Promise.reject(new Error('sin red')), caches: {match: async r => hit[typeof r === 'string' ? r : 'nada']}};
  (await import('node:vm')).runInNewContext(SW, ctx);
  const get = async mode => { let r; on.fetch({request: {method: 'GET', url: 'https://x/sbl-tree/a.json', mode}, respondWith: p => r = p}); return r; };
  assert.equal(await get('navigate'), 'HTML'); assert.equal(await get('cors'), 'ERROR');
});
test('árbol: cada rama es un músculo del motor y cada hoja clara un ejercicio', () => {
  require('../arbol.js'); const n = {}; for(const e of E.LIB) n[e.m] = (n[e.m] || 0) + 1;
  assert.deepEqual(Object.fromEntries(Object.entries(globalThis.SBLArbol.LOBES).map(([k, v]) => [k, v[1]]).sort()), Object.fromEntries(Object.entries(n).sort()));
  assert.equal(globalThis.SBLArbol.build().leaves.filter(f => f.ex).length, E.LIB.length);
});
