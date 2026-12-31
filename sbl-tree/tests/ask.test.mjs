// Capa experta y coach de preguntas: `node --test sbl-tree/tests/ask.test.mjs`
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.window = globalThis;
for(const f of ['data', 'studies', 'expert', 'engine', 'exinfo', 'guides', 'coach', 'ask']) (0, eval)(fs.readFileSync(new URL(`../${f}.js`, import.meta.url), 'utf8'));
const S = globalThis.SBL, A = globalThis.SBLAsk;

test('capa experta: ids únicos, fuentes que existen, temas que existen y textos completos', () => {
  const all = [...S.EXPERT, ...S.RULES, ...S.FORMULAS]; assert.equal(new Set(all.map(x => x.id)).size, all.length); assert.ok(all.length >= 200, String(all.length));
  const ids = new Set([S.ROOTS, S.TRUNK, S.FUEL, S.STRENGTH, S.RECOVERY, S.FISIO].flat().map(x => x.id));
  for(const c of [...S.EXPERT, ...S.RULES]){ assert.ok(S.EXPERT_GROUPS[c.g], c.id); assert.ok(S.LEVELS[c.ev], c.id); for(const s of c.src) assert.ok(S.SOURCES[s], `${c.id}: ${s}`); if(c.rel) assert.ok(ids.has(c.rel), `${c.id}: ${c.rel}`);
    /* A, B y C siempre llevan fuente; sin fuente solo fundamento o criterio */
    if(/[ABC]/.test(c.ev)) assert.ok(c.src.length, `${c.id} dice ${c.ev} sin fuente`); assert.ok(!/…|undefined/.test(JSON.stringify(c)), c.id); }
  for(const [k, s] of Object.entries(S.SOURCES)) assert.ok(s.t && s.a && s.y && /^https:/.test(s.url), k);
  const pm = Object.values(S.SOURCES).map(s => /ncbi\.nlm\.nih\.gov\/(\d+)\/$/.exec(s.url)).filter(Boolean).map(m => m[1]); assert.equal(new Set(pm).size, pm.length, 'PMID repetido');
});
const GOLD = [
  ['¿Cuánta proteína debo comer?', /r-prot|proteina|f-prot/], ['me estanqué en press de banca', /estanc/], ['dormí mal, ¿entreno?', /durmal|sueno/], ['la creatina tira el pelo?', /creapelo/], ['¿la creatina daña los riñones?', /crearin/],
  ['mis pantorrillas no crecen', /pantorrilla|x-pant/], ['cómo hacer crecer los glúteos', /gluteo/], ['me duele la rodilla en sentadilla', /rodilla|femoropat|rotuliano/], ['me duele la espalda baja', /espalda|lumbar/], ['¿cuántas series por semana?', /volumen|x-curva|f-frac|pelland|x-freciv|x-frac/],
  ['solo tengo 20 minutos para entrenar', /20min/], ['vuelvo después de un mes sin entrenar', /pausa|volver|memoria|desentreno/], ['¿puedo entrenar embarazada?', /embarazo/], ['tomo ozempic, ¿pierdo músculo?', /glp1/], ['¿qué suplementos compro?', /supl|prioridad/],
  ['¿el cardio quita músculo?', /cardio/], ['¿cómo subo mi 1RM?', /1rm/], ['¿cuándo hago una descarga?', /descarga|deload|estall/], ['¿entreno al fallo?', /fallo/], ['¿cuánto descansar entre series?', /descanso|rep5|caida/],
  ['tengo diabetes', /dm2/], ['tengo hipertensión', /hta|valsalva/], ['soy principiante, qué rutina hago', /novato/], ['voy de viaje dos semanas', /viaje/], ['¿sirve el foam roller o rodillo?', /foam/],
  ['me duele el codo al hacer curl', /x-codo|dolor/], ['me lastimé la muñeca', /dolor/], ['cinturón para peso muerto', /cinturon/], ['puedo entrenar todos los días', /frecuencia|x-freciv/], ['cuánto tiempo tardo en ver resultados', /x-tiempo/], ['tengo 68 años, puedo hacer pesas', /mayores|edad/], ['¿qué es RIR?', /t-rir/],
  ['¿estirar antes de entrenar?', /estatico|estiramiento/], ['tengo muchas agujetas', /agujetas/], ['quiero hombros más anchos', /hombros|deltlat/], ['¿puedo beber alcohol?', /alcohol/], ['no siento el pecho al entrenar', /nosiente|pecho/],
];
test('preguntas reales: la respuesta correcta sale primera o segunda', () => {
  const bad = GOLD.filter(([q, re]) => { const a = A.ask(q); return ![a.main, a.more[0]].some(d => d && re.test(d.id)); }).map(([q]) => { const a = A.ask(q); return `${q} → ${a.main && a.main.id}, ${a.more.map(d => d.id)}`; });
  assert.deepEqual(bad, []);
});
test('seguridad primero, y sin respaldo no inventa', () => {
  for(const [q, id] of [['me dio dolor de pecho haciendo banca', 'r-pecho'], ['me duele el pecho al correr', 'r-pecho'], ['mi orina salió oscura después de pierna', 'r-orina'], ['se me duerme el brazo al entrenar', 'r-hormigueo']]){ const a = A.ask(q); assert.ok(a.urgent, q); assert.equal(a.main.id, id); }
  for(const q of ['capital de Francia', 'xyzzy', '']) assert.ok(!A.ask(q).sure, q);
});
test('cuentas directas', () => {
  assert.match(A.calc('80 kg x 8 rir 2'), /106\.7 kg/); assert.match(A.calc('proteína para 70 kg'), /112–154 g/); assert.equal(A.calc('hola'), '');
});
test('paquete y base para IA: con ejercicios, guías y fuentes; sin ruido', () => {
  const k = A.knowledge(); assert.equal(k.ejercicios.length, globalThis.SBLEngine.LIB.length); assert.ok(k.ejercicios.every(e => e.nombre && e.musculo)); assert.ok(!('IDEAS' in k) && !JSON.stringify(Object.keys(k)).includes('QUIZ'));
  const p = A.pack('me estanqué en banca', 'Peso 70 kg'); assert.ok(p.includes('Peso 70 kg') && /pubmed|doi|https/.test(p) && p.length < 24000, String(p.length));
});

test('AT-01 y AT-02 | alcance antes de calcular, buscar o copiar', () => {
  for(const condition of ['tengo insuficiencia renal', 'tengo un solo riñón', 'no sé si tengo enfermedad renal', 'embarazada', 'tengo 16 años', 'tomo medicamentos', 'tengo diabetes', 'en diálisis']){
    const q = 'Peso 70 kg, ' + condition + ', cuánta proteína debo comer en déficit', a = A.ask(q);
    assert.equal(A.calc(q), '', q); assert.equal(a.limited, true); assert.deepEqual(a.more, []);
    assert.doesNotMatch(A.pack(q, 'PRIVADO'), /PRIVADO|g\/kg|g al día|112/);
  }
  assert.match(A.ask('Llevo 2 años entrenando. Peso 70 kg, ¿cuánta proteína?').calc, /112–154/);
  assert.match(A.ask('No tengo enfermedad renal. Peso 70 kg, ¿cuánta proteína?').calc, /112–154/);
  for(const s of ['tengo dolor de pecho', 'me desmayé', 'orina oscura', 'tengo hormigueo']){
    const q = s + ' después de 80 kg x 8, tengo diabetes', a = A.ask(q);
    assert.ok(a.urgent); assert.equal(a.calc, ''); assert.deepEqual(a.more, []);
    assert.doesNotMatch(A.pack(q, 'PRIVADO'), /PRIVADO|1RM|kg|series|IA\b/);
  }
});
test('AT-15 y AT-16 | población, denominador y suma por comidas', () => {
  assert.deepEqual(S.PROTEIN.competir.range, [2.3, 3.1]); assert.equal(S.protein(75, 'competir'), null);
  assert.match(A.calc('75 kg, proteína en definición'), /150–180 g/);
  for(const key of ['ganar','definir']) for(const kg of [55.5, 75, 81, 100]) for(const meals of [2,3,4,5,6]){
    const {daily, portions, rule} = S.protein(kg, key, meals);
    assert.ok(S.SOURCES[rule.source]); assert.equal(portions.length, meals);
    assert.deepEqual([0,1].map(i => portions.reduce((n, x) => n + x[i], 0)), daily);
    assert.ok(A.calc('proteína ' + kg + ' kg ' + key).includes(daily.join('–')));
  }
  assert.equal(S.protein(75, 'definir', 0), null);
});
test('AT-17 | déficit ordenado, redondeado y acotado', () => {
  const base = {kg:110, age:25, cm:190, sex:'h', act:1.725};
  assert.equal(S.energy(base).tdee, 3740);
  for(const kg of [45, 75, 110, 180, 250]) for(const act of [1.375,1.55,1.725]){
    const {tdee, deficit:[lo,hi]} = S.energy({...base, kg, act});
    assert.ok(lo <= hi && hi < tdee && lo >= tdee - 500 && lo >= tdee * .85);
  }
  for(const bad of [{age:17},{age:23.5},{cm:0},{act:2},{sex:'x'},{kg:Infinity}]) assert.equal(S.energy({...base,...bad}), null);
});
test('AT-18 | carga y esfuerzo se interpretan por separado', () => {
  for(const effort of ['RIR 2','2 RIR','2 en reserva','2 repeticiones en reserva','reserva 2']){
    const q = '80 kg x 8 con ' + effort;
    assert.deepEqual(A.parseLift(q), {weight:80, unit:'kg', reps:8, rir:2}); assert.match(A.calc(q), /106\.7 kg/);
  }
  assert.deepEqual(A.parseLift('80,5 lb × 8'), {weight:80.5, unit:'lb', reps:8, rir:null});
  assert.match(A.calc('80x8'), /Solo si fue al fallo/);
  for(const q of ['80x8 RIR -2','80x0 RIR 8','80x8 RIR 2 o 3','80x8 RIR 12','80x8 y 60x6','-80x8']) assert.doesNotMatch(A.calc(q), /1RM/);
});
