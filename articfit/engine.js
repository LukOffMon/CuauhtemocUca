/* ArticFit · motor de nutrición. Sin dependencias; corre en el navegador y en Node (pruebas).
   Calcula metabolismo y objetivos, interpreta descripciones de comida en español, arma dietas con recetas
   y estima el gasto del día con pasos y entrenamientos de Astra Hik's.
   Referencias principales: Mifflin-St Jeor (1990), Katch-McArdle, Morton 2018 (proteína 1.6–2.2 g/kg),
   Helms 2014 (déficit y proteína en definición), Compendium of Physical Activities 2024 (MET),
   Hall 2008 (≈7 700 kcal por kg de cambio de peso, aproximación). */
'use strict';
(function(root){
const R = n => Math.round(n), R1 = n => Math.round(n * 10) / 10;
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/* ---------- metabolismo y objetivos ---------- */
const ACT = {
  pasos: {name: 'Con mis pasos y entrenamientos (recomendado)', f: 1.2},
  sedentario: {name: 'Sedentario (< 5 000 pasos, sin ejercicio)', f: 1.2},
  ligero: {name: 'Ligero (5–7 500 pasos o 1–3 entrenamientos)', f: 1.375},
  moderado: {name: 'Moderado (7 500–10 000 pasos o 3–5 entrenamientos)', f: 1.55},
  alto: {name: 'Alto (> 10 000 pasos y 5–6 entrenamientos)', f: 1.725},
  muyalto: {name: 'Muy alto (trabajo físico + entrenamiento diario)', f: 1.9},
};
const GOALS = {
  perder: {name: 'Perder grasa', rate: -0.5, note: 'Déficit para bajar ~0.5 % de tu peso por semana: rápido sin perder músculo (Helms 2014).'},
  perder_rapido: {name: 'Perder grasa rápido', rate: -0.9, note: '~0.9 % por semana. Más hambre y riesgo de perder músculo; úsalo por pocas semanas.'},
  recomp: {name: 'Recomposición', rate: -0.1, note: 'Casi en mantenimiento con proteína alta: para novatos o regresos.'},
  mantener: {name: 'Mantener', rate: 0, note: 'Calorías de mantenimiento.'},
  ganar: {name: 'Ganar músculo (limpio)', rate: 0.25, note: '~0.25 % por semana: el superávit chico basta y limita la grasa.'},
  ganar_rapido: {name: 'Ganar músculo (principiante)', rate: 0.5, note: '~0.5 % por semana: los principiantes pueden aprovechar un superávit algo mayor.'},
};
const DIETS = {
  balanceada: {name: 'Balanceada', fatPct: .28},
  alta_carbo: {name: 'Alta en carbohidratos (rendimiento)', fatPct: .22},
  baja_carbo: {name: 'Baja en carbohidratos', fatPct: .40},
  keto: {name: 'Cetogénica (< 50 g de carbohidratos)', fatPct: .70, carbMax: 40},
};
function bmr(p){
  const kg = +p.kg, cm = +p.cm, age = +p.age, bf = +p.bf;
  if(bf > 3 && bf < 60) return R(370 + 21.6 * kg * (1 - bf / 100)); /* Katch-McArdle con % de grasa */
  return R(10 * kg + 6.25 * cm - 5 * age + (p.sex === 'm' ? -161 : 5)); /* Mifflin-St Jeor */
}
/* paso → kilómetros: zancada ≈ 0.415 × estatura (hombres) o 0.413 (mujeres) */
const stride = p => (+p.cm || 170) / 100 * (p.sex === 'm' ? .413 : .415);
/* gasto NETO de caminar ≈ 0.5 kcal/kg/km a paso normal (por encima del reposo). El factor sedentario (1.2) ya incluye ~3 000 pasos de vida diaria. */
const STEP_BASE = 3000, WALK_NET = .5;
function stepsKcal(steps, p){ const extra = Math.max(0, (+steps || 0) - STEP_BASE); return R(extra * stride(p) / 1000 * (+p.kg || 70) * WALK_NET); }
/* entrenamiento: (MET − 1) × kg × horas. Pesas con descansos ≈ 3.5 MET (Compendium 2024, 02050 moderado); duro ≈ 5 */
const TRAIN_MET = {suave: 3, moderado: 3.5, duro: 5};
function trainKcal(minutes, p, intensity){ const met = TRAIN_MET[intensity || p.trainInt || 'moderado'] || 3.5; return R((met - 1) * (+p.kg || 70) * (+minutes || 0) / 60); }
/* minutos de una sesión de Astra: fin − inicio; si no hay horas, 60 */
function sessionMinutes(s){ const t = x => { const m = /^(\d{1,2}):(\d{2})/.exec(x || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const a = t(s.start), b = t(s.end); if(a == null || b == null) return 60; const d = (b - a + 1440) % 1440; /* puede terminar después de medianoche */ return d > 0 && d < 300 ? d : 60; }
function astraOn(date, sessions){ return (sessions || []).filter(s => s && s.date === date && (s.finished || (s.exercises || []).length)); }
/* gasto del día: BMR × factor + pasos (netos) + entrenamientos (netos); con «pasos» el factor es 1.2 y se suma lo medido */
function dayBurn(p, date, ctx = {}){
  const b = bmr(p), mode = p.act || 'pasos', f = (ACT[mode] || ACT.pasos).f;
  if(mode !== 'pasos') return {bmr: b, base: R(b * f), steps: 0, stepsKcal: 0, train: 0, trainKcal: 0, total: R(b * f), mode};
  const steps = +((ctx.steps || {})[date] || 0), ses = astraOn(date, ctx.sessions), min = ses.reduce((a, s) => a + sessionMinutes(s), 0) + (+((ctx.manualTrain || {})[date] || 0));
  const sk = stepsKcal(steps, p), tk = trainKcal(min, p);
  return {bmr: b, base: R(b * f), steps, stepsKcal: sk, train: min, trainKcal: tk, total: R(b * f + sk + tk), mode, sessions: ses.length};
}
/* gasto «típico» para fijar el objetivo: promedio de los últimos 7 días con datos, o 7 500 pasos y 3 entrenos/semana si no hay */
function typicalBurn(p, ctx = {}, today){
  const mode = p.act || 'pasos', b = bmr(p);
  if(mode !== 'pasos') return R(b * (ACT[mode] || ACT.sedentario).f);
  const days = lastDays(today, 7), stepVals = days.map(d => +((ctx.steps || {})[d] || 0)).filter(x => x > 0);
  const avgSteps = stepVals.length >= 3 ? stepVals.reduce((a, x) => a + x, 0) / stepVals.length : (+p.stepsGoal || 7500);
  const ses = days.reduce((a, d) => a + astraOn(d, ctx.sessions).reduce((x, s) => x + sessionMinutes(s), 0), 0);
  const trainPerDay = (ses > 0 ? ses : (+p.trainDays || 3) * 60) / 7;
  return R(b * 1.2 + stepsKcal(avgSteps, p) + trainKcal(trainPerDay, p));
}
/* objetivos de macros. La proteína se calcula por kg (o por kg magro si hay % de grasa alto); la grasa tiene piso de 0.6 g/kg */
function targets(p, ctx = {}, today){
  p = Object.assign({sex: 'h', age: 28, kg: 75, cm: 175, bf: '', goal: 'mantener', act: 'pasos', diet: 'balanceada', protein: 2, meals: 4}, p);
  const tdee = +p.tdeeOverride > 0 ? +p.tdeeOverride : (ctx.adaptive && ctx.adaptive.tdee ? ctx.adaptive.tdee : typicalBurn(p, ctx, today));
  const g = GOALS[p.goal] || GOALS.mantener, kg = +p.kg;
  let kcal = R(tdee + g.rate / 100 * kg * 7700 / 7);
  const floor = p.sex === 'm' ? 1200 : 1500; const warn = [];
  if(kcal < floor){ warn.push(`Tu objetivo quedaría por debajo de ${floor} kcal: se ajustó al mínimo seguro. Considera un déficit más lento.`); kcal = floor; }
  const leanKg = +p.bf > 3 ? kg * (1 - +p.bf / 100) : null;
  const protKg = Math.max(1.2, Math.min(3, +p.protein || 2));
  const pBase = leanKg && +p.bf > (p.sex === 'm' ? 32 : 25) ? leanKg * (protKg + .3) : kg * protKg; /* con mucha grasa corporal, por kg magro */
  const protein = R(pBase);
  const D = DIETS[p.diet] || DIETS.balanceada;
  let fat = R(Math.max(kg * .6, kcal * D.fatPct / 9));
  let carbs = R((kcal - protein * 4 - fat * 9) / 4);
  /* cetogénica: carbohidratos fijos (≤ 40 g) y la grasa completa el resto */
  if(D.carbMax){ carbs = D.carbMax; fat = R((kcal - protein * 4 - carbs * 4) / 9); }
  if(carbs < 0){ carbs = 0; fat = R((kcal - protein * 4) / 9); warn.push('Las calorías apenas cubren la proteína y la grasa mínima.'); }
  const fiber = R(kcal / 1000 * 14), water = R1(kg * 35 / 1000 + (ctx.trainToday ? .5 : 0));
  return {kcal, protein, carbs, fat, fiber, water, tdee, bmr: bmr(p), goal: g, diet: D, warn, weeklyKg: R1(g.rate / 100 * kg * 10) / 10, protKg};
}
/* el día de entrenamiento suma las calorías netas del entreno en carbohidratos (y ~10 % en descanso se queda igual) */
function dayTargets(T, burnDay, typical){ const diff = burnDay - typical; if(Math.abs(diff) < 60) return T;
  const add = Math.max(-300, Math.min(500, diff)), c = Math.max(0, T.carbs + R(add * .8 / 4)), f = T.fat + R(add * .2 / 9);
  return Object.assign({}, T, {kcal: T.kcal + R(add), carbs: c, fat: f, adjusted: R(add)}); }
/* TDEE adaptativo: con ≥ 14 días de peso y comida registrada, gasto = ingesta media − cambio de peso × 7 700 / días */
function adaptive(log, weights, today){
  const days = lastDays(today, 28).filter(d => log[d] && log[d].kcal > 0);
  const ws = (weights || []).filter(w => w.date >= (days[0] || today) && w.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  if(days.length < 14 || ws.length < 6) return {ok: false, need: `Faltan datos: ${Math.max(0, 14 - days.length)} días de comida y ${Math.max(0, 6 - ws.length)} pesajes.`};
  const intake = days.reduce((a, d) => a + log[d].kcal, 0) / days.length;
  const tr = trend(ws), span = (Date.parse(ws[ws.length - 1].date) - Date.parse(ws[0].date)) / 864e5 || 1;
  const dKg = tr[tr.length - 1].t - tr[0].t, tdee = R(intake - dKg * 7700 / span);
  return {ok: true, tdee, intake: R(intake), perWeek: R1(dKg / span * 7 * 10) / 10, days: days.length};
}
/* tendencia del peso: media móvil exponencial (α = 0.1), como las básculas inteligentes */
function trend(ws){ let t = null; return ws.map(w => { t = t == null ? +w.kg : t + .1 * (+w.kg - t); return {date: w.date, kg: +w.kg, t: R1(t * 10) / 10}; }); }
function lastDays(today, n){ const out = [], d = new Date((today || new Date().toISOString().slice(0, 10)) + 'T12:00:00'); for(let i = n - 1; i >= 0; i--){ const x = new Date(d); x.setDate(d.getDate() - i); out.push(x.toISOString().slice(0, 10)); } return out; }

/* ---------- alimentos ---------- */
let FOODS = [], BYID = {};
function setFoods(list){ FOODS = list; BYID = Object.fromEntries(list.map(f => [f.id, f])); }
const foodOf = id => BYID[id] || null;
function macrosOf(food, grams){ const k = (+grams || 0) / 100; return {kcal: R(food.kcal * k), p: R1(food.p * k), c: R1(food.c * k), f: R1(food.f * k), fib: R1((food.fib || 0) * k), g: R(+grams || 0)}; }
function sum(items){ const t = {kcal: 0, p: 0, c: 0, f: 0, fib: 0}; for(const i of items) for(const k in t) t[k] += +i[k] || 0; for(const k in t) t[k] = k === 'kcal' ? R(t[k]) : R1(t[k]); return t; }

/* ---------- interpretar una descripción en español ---------- */
const NUMW = {un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, medio: .5, media: .5, 'un cuarto': .25, cuarto: .25, 'tres cuartos': .75, par: 2, 'un par': 2, docena: 12};
const UNITS = [
  [/^(kg|kilos?|kilogramos?)$/, 'kg'], [/^(g|gr|grs|gramos?)$/, 'g'], [/^(ml|mililitros?)$/, 'ml'], [/^(l|lt|litros?)$/, 'l'],
  [/^(tazas?)$/, 'taza'], [/^(cdas?|cucharadas?)$/, 'cda'], [/^(cditas?|cucharaditas?)$/, 'cdita'], [/^(piezas?|pzas?|pz|unidades?)$/, 'pz'],
  [/^(rebanadas?|rodajas?)$/, 'rebanada'], [/^(latas?)$/, 'lata'], [/^(scoops?|medidas?|cucharones?)$/, 'scoop'], [/^(punos?|puñados?|punados?)$/, 'puno'],
  [/^(vasos?)$/, 'vaso'], [/^(porcion(es)?|platos?|raciones?)$/, 'porcion'], [/^(oz|onzas?)$/, 'oz'], [/^(palmas?)$/, 'palma'], [/^(dientes?)$/, 'diente'],
];
const GENERIC = {kg: 1000, g: 1, ml: 1, l: 1000, taza: 240, cda: 15, cdita: 5, vaso: 250, oz: 28.35, palma: 100, puno: 30, diente: 4};
const SIZE = {chico: .7, chica: .7, pequeno: .7, pequena: .7, mediano: 1, mediana: 1, grande: 1.4, enorme: 1.8};
/* palabras de cocción: «frito» suma ~10 % del peso en aceite; «empanizado» suma pan molido y aceite */
const COOK = {frito: .1, frita: .1, fritos: .1, fritas: .1, capeado: .12, empanizado: .12, empanizada: .12};
const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'con', 'en', 'y', 'a', 'al', 'mi', 'para', 'tipo', 'estilo', 'sin', 'un', 'una', 'unos', 'unas', 'poco', 'poquito', 'algo']);
function parseQty(words){
  let i = 0, q = null;
  const w0 = words[0] || '', frac = /^(\d+)\/(\d+)$/.exec(w0), num = /^(\d+(?:[.,]\d+)?)$/.exec(w0), glued = /^(\d+(?:[.,]\d+)?)(kg|g|gr|ml|l|oz)$/.exec(w0);
  if(glued){ return {q: parseFloat(glued[1].replace(',', '.')), unit: UNITS.find(([re]) => re.test(glued[2]))[1], i: 1}; }
  if(frac){ q = +frac[1] / +frac[2]; i = 1; }
  else if(num){ q = parseFloat(num[1].replace(',', '.')); i = 1; if(/^\d+\/\d+$/.test(words[1] || '')){ const f = words[1].split('/'); q += +f[0] / +f[1]; i = 2; } else if(words[1] === 'y' && /^(medio|media)$/.test(words[2] || '')){ q += .5; i = 3; } }
  else { const two = (words[0] || '') + ' ' + (words[1] || ''); if(NUMW[two] != null){ q = NUMW[two]; i = 2; } else if(NUMW[w0] != null){ q = NUMW[w0]; i = 1; if(/^(y|e)$/.test(words[1] || '') && /^(medio|media)$/.test(words[2] || '')){ q += .5; i = 3; } } }
  let unit = null; const u = UNITS.find(([re]) => re.test(words[i] || '')); if(u){ unit = u[1]; i++; if(words[i] === 'de') i++; }
  else if(q != null && words[i] === 'de') i++;
  if(q != null && (words[i] === 'de')) i++;
  return {q, unit, i};
}
function tokens(s){ return norm(s).replace(/[^a-z0-9ñ/.,\s]/g, ' ').split(/\s+/).filter(Boolean); }
const stem = w => w.replace(/(es|s)$/, '');
/* busca el alimento que mejor coincide con las palabras (nombre y alias) */
function matchFood(text){
  const ws = tokens(text).filter(w => !STOP.has(w) && !SIZE[w] && !COOK[w] && !/^\d/.test(w)).map(stem); if(!ws.length) return null;
  let best = null, bs = 0;
  for(const f of FOODS){
    for(const name of [f.n, ...(f.al || [])]){
      const ns = tokens(name).filter(w => !STOP.has(w)).map(stem); if(!ns.length) continue;
      const hit = ns.filter(w => ws.includes(w)).length; if(!hit) continue;
      const s = hit / ns.length * 2 + hit / ws.length - (name === f.n ? 0 : .05) + (ns[0] === ws[0] ? .3 : 0);
      if(s > bs){ bs = s; best = f; }
    }
  }
  return bs >= 1.1 ? best : null;
}
function gramsFor(food, q, unit, sizeMul){
  q = q == null ? 1 : q; const U = food.u || {};
  let g;
  if(unit === 'g' || unit === 'ml') g = q;
  else if(unit && U[unit]) g = q * U[unit];
  else if(unit && GENERIC[unit]) g = q * GENERIC[unit];
  else if(unit === 'porcion' || !unit) g = q * (food.por || 100);
  else g = q * (food.por || 100);
  return R(g * (sizeMul || 1));
}
/* "2 huevos revueltos con 1 tortilla y media taza de frijoles" → [{food, grams, text}] */
function parseMeal(text){
  const parts = norm(text).replace(/\s+\+\s+/g, ',').split(/,|;|\n|(?<=\D)\s+y\s+|\s+y\s+(?!medi[oa]\b)|\s+con\s+|\s+mas\s+|\s+acompanad[oa]s?\s+de\s+/).map(x => x.trim()).filter(Boolean);
  const out = [];
  for(const part of parts){
    const ws = tokens(part); if(!ws.length) continue;
    let {q, unit, i} = parseQty(ws), restW = ws.slice(i);
    /* cantidad al final o en medio: «pollo frito 200 g», «arroz 1 taza» */
    if(q == null){ for(let k = 0; k < restW.length; k++){ const g = /^(\d+(?:[.,]\d+)?)(kg|g|gr|ml|oz)?$/.exec(restW[k]); if(!g) continue; const u2 = g[2] ? UNITS.find(([re]) => re.test(g[2]))[1] : (UNITS.find(([re]) => re.test(restW[k + 1] || '')) || [])[1];
      if(g[2] || u2){ q = parseFloat(g[1].replace(',', '.')); unit = g[2] ? u2 : u2; restW = restW.slice(0, k).concat(restW.slice(k + (g[2] ? 1 : 2))); break; } } }
    const rest = restW.join(' ');
    const food = matchFood(rest); const sizeMul = ws.map(w => SIZE[w]).find(Boolean) || 1;
    if(!food){ out.push({text: part, food: null}); continue; }
    const grams = gramsFor(food, q, unit, sizeMul), item = {text: part, food, grams, q: q ?? 1, unit: unit || (food.u && food.u.pz ? 'pz' : 'porcion'), ...macrosOf(food, grams)};
    out.push(item);
    const cook = ws.map(w => COOK[w]).find(Boolean), oil = BYID['aceite-vegetal'];
    if(cook && oil && !/aceite/.test(rest)) out.push({text: 'aceite de la fritura (estimado)', food: oil, grams: R(grams * cook), auto: true, ...macrosOf(oil, R(grams * cook))});
  }
  return out;
}

/* ---------- recetas y dietas ---------- */
let RECIPES = [];
function setRecipes(list){ RECIPES = list.map(r => Object.assign(r, recipeInfo(r))); }
/* macros por porción y etiquetas de dieta a partir de los ingredientes */
function recipeInfo(r){
  const ing = r.ing.map(([id, g]) => ({food: foodOf(id), g})).filter(x => x.food), per = sum(ing.map(x => macrosOf(x.food, x.g / (r.serv || 1))));
  const has = t => ing.some(x => (x.food.t || []).includes(t)), meat = ing.some(x => ['carne', 'ave', 'pescado'].includes(x.food.cat));
  const tags = new Set(r.tags || []); if(!meat) tags.add('vegetariana'); if(!meat && !has('lacteo') && !has('huevo') && !has('miel')) tags.add('vegana');
  if(!has('gluten')) tags.add('sin gluten'); if(!has('lacteo')) tags.add('sin lactosa');
  const pPct = per.kcal ? per.p * 4 / per.kcal : 0; if(pPct >= .3) tags.add('alta en proteína'); if(per.c <= 15) tags.add('baja en carbohidratos');
  return {per, tags: [...tags], gPer: R(ing.reduce((a, x) => a + x.g, 0) / (r.serv || 1)), pPct};
}
const MEAL_SPLIT = {2: [['comida', .55], ['cena', .45]], 3: [['desayuno', .3], ['comida', .4], ['cena', .3]], 4: [['desayuno', .25], ['comida', .35], ['colacion', .15], ['cena', .25]],
  5: [['desayuno', .22], ['colacion', .1], ['comida', .33], ['colacion', .12], ['cena', .23]], 6: [['desayuno', .2], ['colacion', .1], ['comida', .28], ['colacion', .1], ['cena', .22], ['colacion', .1]]};
const MEAL_NAME = {desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', colacion: 'Colación'};
function rng(seed){ let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e6) / 1e6; }; }
/* skip: recetas que la persona marcó «no lo consigo» (ids); nunca vuelven a salir en el plan */
function okFor(r, prefs){ const t = r.tags; const ex = prefs.exclude || [];
  if(prefs.skip && prefs.skip.includes(r.id)) return false;
  if(prefs.diet === 'vegetariana' && !t.includes('vegetariana')) return false; if(prefs.diet === 'vegana' && !t.includes('vegana')) return false;
  if(prefs.sinGluten && !t.includes('sin gluten')) return false; if(prefs.sinLactosa && !t.includes('sin lactosa')) return false;
  if(prefs.keto && r.per.c > 12) return false; if(prefs.maxTime && r.time > prefs.maxTime) return false;
  if(ex.length && r.ing.some(([id]) => { const f = foodOf(id); return f && ex.some(x => norm(f.n).includes(norm(x)) || (f.al || []).some(a => norm(a).includes(norm(x)))); })) return false;
  return true; }
/* error de una combinación frente al objetivo: la proteína y las calorías pesan más */
function err(t, T){ return Math.abs(t.kcal - T.kcal) / T.kcal * 3 + Math.abs(t.p - T.protein) / Math.max(1, T.protein) * 3 + Math.abs(t.c - T.carbs) / Math.max(30, T.carbs) + Math.abs(t.f - T.fat) / Math.max(20, T.fat); }
/* arma un día: elige una receta por tiempo de comida y ajusta porciones en pasos de 0.25 para acercarse al objetivo */
function planDay(T, prefs = {}, seed = 1, avoid = new Set()){
  const R0 = rng(seed), split = MEAL_SPLIT[prefs.meals || 4] || MEAL_SPLIT[4];
  const meals = split.map(([type, share], i) => {
    let pool = RECIPES.filter(r => r.meal.includes(type) && okFor(r, prefs)); if(!pool.length) pool = RECIPES.filter(r => okFor(r, prefs)); if(!pool.length) pool = RECIPES.filter(r => !(prefs.skip || []).includes(r.id)); if(!pool.length) pool = RECIPES.slice();
    const fresh = pool.filter(r => !avoid.has(r.id)); const P = fresh.length ? fresh : pool;
    const goal = {kcal: T.kcal * share, protein: T.protein * share, carbs: T.carbs * share, fat: T.fat * share};
    const ranked = P.map(r => { const k = Math.max(.5, Math.min(3, Math.round(goal.kcal / Math.max(1, r.per.kcal) * 4) / 4)); return {r, k, e: err(scale(r.per, k), goal) + R0() * .35}; }).sort((a, b) => a.e - b.e);
    const pick = ranked[0]; avoid.add(pick.r.id);
    return {type, name: MEAL_NAME[type], share, recipe: pick.r, serv: pick.k, ...scale(pick.r.per, pick.k), extras: []};
  });
  /* ajuste fino: 1) porciones ±0.25 2) extras de proteína, carbohidrato o grasa */
  const tot = () => sum(meals.map(m => sum([scale(m.recipe.per, m.serv), ...m.extras])));
  for(let it = 0; it < 30; it++){ const t = tot(); let best = null, be = err(t, T);
    for(const m of meals) for(const d of [-.25, .25]){ const k = m.serv + d; if(k < .5 || k > 3) continue; const t2 = sum([t, scale(m.recipe.per, d)]); const e = err(t2, T); if(e < be - .005){ be = e; best = [m, d]; } }
    if(!best) break; best[0].serv += best[1]; }
  const ADD = prefs.diet === 'vegana' ? [['p', 'tofu-firme', 100], ['c', 'arroz-blanco-cocido', 100], ['f', 'almendras', 15]] : prefs.diet === 'vegetariana' ? [['p', 'yogur-griego-0', 150], ['c', 'platano', 120], ['f', 'almendras', 15]] : [['p', prefs.sinLactosa ? 'pechuga-pollo-cocida' : 'yogur-griego-0', prefs.sinLactosa ? 100 : 150], ['c', prefs.keto ? 'aguacate' : 'platano', prefs.keto ? 70 : 120], ['f', 'almendras', 15]];
  for(let it = 0; it < 6; it++){ const t = tot(), gap = {p: T.protein - t.p, c: T.carbs - t.c, f: T.fat - t.f};
    const need = Object.entries(gap).filter(([k, v]) => v > (k === 'p' ? 15 : k === 'c' ? 30 : 12)).sort((a, b) => b[1] / (b[0] === 'p' ? 1 : 2) - a[1] / (a[0] === 'p' ? 1 : 2))[0]; if(!need) break;
    const [, id, g] = ADD.find(a => a[0] === need[0]); const f = foodOf(id); if(!f) break;
    if(t.kcal + f.kcal * g / 100 > T.kcal * 1.06) break;
    const target = meals.slice().sort((a, b) => a.extras.length - b.extras.length || (a.type === 'colacion' ? -1 : 1))[0];
    target.extras.push({id, name: f.n, food: f, grams: g, ...macrosOf(f, g)}); }
  meals.forEach(m => Object.assign(m, sum([scale(m.recipe.per, m.serv), ...m.extras])));
  const total = tot(); return {meals, total, fit: fitScore(total, T)};
}
const scale = (per, k) => ({kcal: R(per.kcal * k), p: R1(per.p * k), c: R1(per.c * k), f: R1(per.f * k), fib: R1((per.fib || 0) * k)});
/* qué tan cerca quedó: 100 = exacto */
function fitScore(t, T){ return Math.max(0, R(100 - err(t, T) * 25)); }
function planWeek(T, prefs = {}, seed = 1){ const avoid = new Set(); return Array.from({length: 7}, (_, i) => { if(i % 3 === 0) avoid.clear(); return planDay(T, prefs, seed * 31 + i * 7, avoid); }); }
/* lista del súper: suma los gramos de cada ingrediente de los días elegidos */
function shopping(days){ const g = {};
  for(const d of days) for(const m of d.meals){ for(const [id, gr] of m.recipe.ing) g[id] = (g[id] || 0) + gr / (m.recipe.serv || 1) * m.serv; for(const x of m.extras) g[x.id] = (g[x.id] || 0) + x.grams; }
  return Object.entries(g).map(([id, gr]) => ({food: foodOf(id), g: R(gr)})).filter(x => x.food).sort((a, b) => a.food.cat.localeCompare(b.food.cat) || a.food.n.localeCompare(b.food.n, 'es')); }
/* unidades legibles: 360 g de huevo → 6 piezas */
function friendly(food, g){ const U = food.u || {}; for(const u of ['rebanada', 'pz', 'lata', 'scoop', 'taza', 'cda']) if(U[u] && g >= U[u] * .5){ const n = Math.round(g / U[u] * 2) / 2; return `${n} ${u === 'pz' ? (n === 1 ? 'pieza' : 'piezas') : u === 'cda' ? 'cda' : u + (n === 1 ? '' : u === 'taza' ? 's' : 's')}`; } return `${R(g)} g`; }

/* ---------- puntaje de calidad del día ---------- */
function dayScore(t, T){ if(!t.kcal) return 0; const p = Math.min(1, t.p / T.protein), k = 1 - Math.min(1, Math.abs(t.kcal - T.kcal) / T.kcal), fib = Math.min(1, t.fib / T.fiber);
  return R(p * 45 + k * 40 + fib * 15); }

root.ArticEngine = {ACT, GOALS, DIETS, TRAIN_MET, STEP_BASE, WALK_NET, bmr, stride, stepsKcal, trainKcal, sessionMinutes, dayBurn, typicalBurn, targets, dayTargets, adaptive, trend, lastDays,
  setFoods, foodOf, macrosOf, sum, parseMeal, matchFood, gramsFor, setRecipes, recipeInfo, planDay, planWeek, shopping, friendly, fitScore, dayScore, MEAL_SPLIT, MEAL_NAME, norm,
  get FOODS(){ return FOODS; }, get RECIPES(){ return RECIPES; }};
})(typeof window !== 'undefined' ? window : globalThis);
