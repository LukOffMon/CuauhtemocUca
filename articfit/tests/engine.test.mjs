// Pruebas del motor de ArticFit. Sin dependencias: node --test articfit/tests/engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('../engine.js'); require('../foods.js'); require('../recipes.js'); require('../ideas.js');
const E = globalThis.ArticEngine; E.setFoods(globalThis.ArticFoods); E.setRecipes(globalThis.ArticRecipes);
const P = {sex: 'h', age: 30, kg: 80, cm: 178, goal: 'mantener', act: 'pasos', diet: 'balanceada', protein: 2};

test('datos: alimentos y recetas válidos, 100 ideas', () => {
  const ids = new Set(); for(const f of E.FOODS){ assert.ok(!ids.has(f.id), 'repetido ' + f.id); ids.add(f.id);
    assert.ok(f.kcal >= 0 && f.p >= 0 && f.c >= 0 && f.f >= 0, f.id);
    const atw = f.p * 4 + f.c * 4 + f.f * 9; if(f.kcal > 40 && f.cat !== 'bebida') assert.ok(Math.abs(atw - f.kcal) / f.kcal < .25, `${f.id}: ${f.kcal} kcal vs ${Math.round(atw)} por Atwater`); }
  for(const r of E.RECIPES){ for(const [id] of r.ing) assert.ok(E.foodOf(id), `${r.id}: falta ${id}`); assert.ok(r.per.kcal > 50 && r.steps.length && r.meal.length, r.id); }
  assert.ok(E.FOODS.length >= 150 && E.RECIPES.length >= 50);
  assert.equal(globalThis.ArticIdeas.length, 100);
});
test('metabolismo, pasos, entreno y objetivos', () => {
  assert.equal(E.bmr(P), Math.round(10 * 80 + 6.25 * 178 - 5 * 30 + 5));
  assert.equal(E.bmr({...P, sex: 'm'}), Math.round(10 * 80 + 6.25 * 178 - 5 * 30 - 161));
  assert.equal(E.bmr({...P, bf: 15}), Math.round(370 + 21.6 * 80 * .85));
  assert.equal(E.stepsKcal(3000, P), 0); assert.ok(E.stepsKcal(10000, P) > 150 && E.stepsKcal(10000, P) < 300);
  assert.equal(E.trainKcal(60, P, 'moderado'), Math.round(2.5 * 80));
  assert.equal(E.sessionMinutes({start: '18:00', end: '19:15'}), 75); assert.equal(E.sessionMinutes({}), 60);
  const b = E.dayBurn(P, '2026-12-02', {steps: {'2026-12-02': 10000}, sessions: [{date: '2026-12-02', start: '18:00', end: '19:00', finished: true}]});
  assert.equal(b.total, Math.round(E.bmr(P) * 1.2 + b.stepsKcal + b.trainKcal)); assert.ok(b.trainKcal > 0 && b.stepsKcal > 0);
  const T = E.targets(P, {}, '2026-12-02'), Tc = E.targets({...P, goal: 'perder'}, {}, '2026-12-02'), Tb = E.targets({...P, goal: 'ganar'}, {}, '2026-12-02');
  assert.ok(Tc.kcal < T.kcal && Tb.kcal > T.kcal); assert.equal(T.protein, 160); assert.ok(T.fat >= 48);
  assert.ok(Math.abs(T.protein * 4 + T.carbs * 4 + T.fat * 9 - T.kcal) < 15, 'los macros suman las calorías');
  const K = E.targets({...P, diet: 'keto'}, {}, '2026-12-02'); assert.ok(K.carbs <= 40 && K.fat > T.fat);
  assert.ok(E.targets({...P, sex: 'm', kg: 45, cm: 150, goal: 'perder_rapido', age: 60, act: 'sedentario'}, {}, '2026-12-02').kcal >= 1200);
});
test('interpretar descripciones en español', () => {
  const g = t => E.parseMeal(t).map(i => i.food ? `${i.food.id}:${i.grams}` : '?');
  assert.deepEqual(g('2 huevos revueltos con 1 tortilla y media taza de frijoles'), ['huevo:100', 'tortilla-maiz:26', 'frijol-negro:86']);
  assert.deepEqual(g('150g de pechuga de pollo, 1 taza de arroz y brócoli'), ['pechuga-pollo-cocida:150', 'arroz-blanco-cocido:158', 'brocoli:91']);
  assert.deepEqual(g('1 y media taza de avena'), ['avena:120']);
  assert.deepEqual(g('pollo frito 200 g'), ['pechuga-pollo-cocida:200', 'aceite-vegetal:20']);
  assert.deepEqual(g('licuado de proteína con leche descremada'), ['whey:30', 'leche-descremada:250']);
  assert.deepEqual(g('un plátano grande'), ['platano:168']);
  assert.deepEqual(g('3 tacos al pastor'), ['taco-pastor:270']);
  assert.deepEqual(g('pan con mantequilla y mermelada'), ['pan-blanco:25', 'mantequilla:14', 'mermelada:20']);
  assert.equal(E.parseMeal('xyzzy plutonio')[0].food, null);
});
test('dietas: cuadran los objetivos con cada preferencia', () => {
  const T = E.targets({...P, goal: 'perder'}, {}, '2026-12-02');
  for(const prefs of [{meals: 3}, {meals: 4}, {meals: 5}, {meals: 6}, {meals: 4, diet: 'vegetariana'}, {meals: 3, diet: 'vegana'}, {meals: 4, sinGluten: true}, {meals: 4, sinLactosa: true}]){
    const fits = [1, 2, 3, 4, 5].map(s => E.planDay(T, prefs, s)); for(const d of fits){ assert.ok(d.fit >= 70, `${JSON.stringify(prefs)} ajuste ${d.fit}`);
      for(const m of d.meals){ if(prefs.diet === 'vegana') assert.ok(m.recipe.tags.includes('vegana'), m.recipe.n); if(prefs.sinLactosa) assert.ok(m.recipe.tags.includes('sin lactosa'), m.recipe.n); } }
    assert.ok(fits.reduce((a, d) => a + d.fit, 0) / fits.length >= 85, JSON.stringify(prefs)); }
  const K = E.targets({...P, diet: 'keto'}, {}, '2026-12-02'); assert.ok(E.planDay(K, {meals: 4, keto: true}, 3).fit >= 80);
  const w = E.planWeek(T, {meals: 4}, 2); assert.equal(w.length, 7); const sh = E.shopping(w); assert.ok(sh.length > 10 && sh.every(x => x.g > 0));
});
test('tendencia de peso y gasto adaptativo', () => {
  const days = E.lastDays('2026-12-02', 21), log = {}, ws = [];
  days.forEach((d, i) => { log[d] = {kcal: 2200}; ws.push({date: d, kg: 80 - i * .05}); });
  const a = E.adaptive(log, ws, '2026-12-02'); assert.ok(a.ok); assert.ok(a.tdee > 2200 && a.tdee < 2700, String(a.tdee));
  assert.equal(E.adaptive({}, [], '2026-12-02').ok, false);
});

test('recetas marcadas «no lo consigo» nunca salen en el plan', () => {
  const T = {kcal: 2200, protein: 150, carbs: 220, fat: 70, fiber: 30};
  const ids = E.planWeek(T, {meals: 4}, 3).flatMap(d => d.meals.map(m => m.recipe.id)), skip = [...new Set(ids)].slice(0, 4);
  const again = E.planWeek(T, {meals: 4, skip}, 3).flatMap(d => d.meals.map(m => m.recipe.id));
  for(const id of skip) assert.ok(!again.includes(id), id);
});
test('sesión de Astra que cruza la medianoche cuenta su duración real', () => {
  assert.equal(E.sessionMinutes({start: '23:30', end: '00:45'}), 75); assert.equal(E.sessionMinutes({start: '18:00', end: '19:10'}), 70); assert.equal(E.sessionMinutes({start: '18:00', end: '17:00'}), 60); assert.equal(E.sessionMinutes({start: '18:00'}), 60);
});

test('témpano: la masa crece con lo registrado y la luz llega al agua en la meta', async () => {
  const {readFileSync} = await import('node:fs');
  const tempano = new Function(readFileSync(new URL('../tempano.js', import.meta.url), 'utf8') + ';return tempano')();
  const meta = {kcal: 2000, protein: 150, carbs: 200, fat: 60}, nivel = a => Number(tempano({kcal: 2000 * a, p: 150 * a, c: 200 * a, f: 60 * a}, meta).match(/id="nivel"><rect x="0" y="([\d.]+)"/)[1]);
  const cima = a => Math.min(...tempano({kcal: 2000 * a, p: 150 * a, c: 200 * a, f: 60 * a}, meta).match(/id="contorno"><polygon points="([^"]+)"/)[1].split(' ').map(q => Number(q.split(',')[1])));
  assert.ok(cima(0) - cima(1) > 60); assert.equal(nivel(1), 200); assert.ok(nivel(.5) > 200);
});
