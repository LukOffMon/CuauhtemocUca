/* Motor SBL (AstraTree): calcula el volumen, el RIR y la rutina de cada persona.
   Lo usan SBL~Tree (sitio) y Astra Hik's (app). Sin dependencias; todo en el dispositivo.
   Reglas (ver sbl-tree/data.js para la evidencia):
   - Volumen semanal en series fraccionales: el músculo principal cuenta 1 y los que ayudan 0.5.
   - Punto de partida según experiencia, ajustado por sueño, estrés, edad, fase de dieta y recuperación.
   - Máximo ~11 series fraccionales por músculo por sesión; reparto en 2+ sesiones.
   - RIR según experiencia (los principiantes calculan peor su RIR y aprenden técnica).
   - Ejercicios estables y con tensión en estiramiento; 2–3 por músculo a la semana. */
'use strict';
(function(root){
const MUSCLES = {
  pecho: 'Pecho', dorsales: 'Dorsales', 'espalda-media': 'Espalda media y trapecio', deltoides: 'Hombros', biceps: 'Bíceps',
  triceps: 'Tríceps', antebrazo: 'Antebrazos', cuadriceps: 'Cuádriceps', isquios: 'Isquiotibiales', gluteos: 'Glúteos',
  aductores: 'Aductores', pantorrillas: 'Pantorrillas', abdomen: 'Abdomen',
};
/* músculos chicos o que ya reciben mucho trabajo indirecto: necesitan menos series directas */
const SIZE = {antebrazo: .55, aductores: .55, abdomen: .6, 'espalda-media': .7, biceps: .85, triceps: .85, gluteos: .85, pantorrillas: .9};
/* biblioteca: n nombre · m músculo · h ayudantes (0.5) · t c compuesto / s estirado / i aislado · eq gym|casa|ambos · k levantamiento principal de fuerza */
const LIB = [
  ['Press de banca', 'pecho', ['triceps', 'deltoides'], 'c', 'gym', 1],
  ['Press en máquina (pecho)', 'pecho', ['triceps', 'deltoides'], 'c', 'gym'],
  ['Press inclinado con mancuernas', 'pecho', ['triceps', 'deltoides'], 'c', 'ambos'],
  ['Aperturas en máquina (pec deck)', 'pecho', [], 's', 'gym'],
  ['Aperturas con cable bajas a altas', 'pecho', [], 's', 'gym'],
  ['Aperturas con mancuernas', 'pecho', [], 's', 'casa'],
  ['Fondos en paralelas', 'pecho', ['triceps', 'deltoides'], 'c', 'ambos'],
  ['Lagartijas con déficit', 'pecho', ['triceps', 'deltoides'], 'c', 'casa'],
  ['Jalón al pecho', 'dorsales', ['biceps', 'espalda-media'], 'c', 'gym'],
  ['Dominadas', 'dorsales', ['biceps', 'espalda-media'], 'c', 'ambos', 1],
  ['Jalón a una mano arrodillado', 'dorsales', ['biceps'], 'c', 'gym'],
  ['Pullover en polea', 'dorsales', [], 's', 'gym'],
  ['Keenan flap (cuff, a un brazo)', 'dorsales', [], 's', 'gym'],
  ['Pullover con mancuerna', 'dorsales', ['pecho'], 's', 'casa'],
  ['Remo con pecho apoyado', 'dorsales', ['espalda-media', 'biceps'], 'c', 'gym'],
  ['Remo con mancuerna a una mano', 'dorsales', ['espalda-media', 'biceps'], 'c', 'ambos'],
  ['Remo en máquina codos abiertos', 'espalda-media', ['dorsales', 'deltoides'], 'c', 'gym'],
  ['Remo con barra', 'espalda-media', ['dorsales', 'biceps'], 'c', 'casa'],
  ['Kelso shrug', 'espalda-media', [], 'i', 'ambos'],
  ['Encogimientos con mancuerna', 'espalda-media', [], 'i', 'ambos'],
  ['Elevación lateral con cable', 'deltoides', [], 's', 'gym'],
  ['Elevación lateral con mancuerna', 'deltoides', [], 'i', 'ambos'],
  ['Elevación lateral en máquina', 'deltoides', [], 'i', 'gym'],
  ['Press militar en máquina', 'deltoides', ['triceps'], 'c', 'gym'],
  ['Press militar con barra', 'deltoides', ['triceps'], 'c', 'ambos', 1],
  ['Pájaros en máquina (reverse pec deck)', 'deltoides', ['espalda-media'], 'i', 'gym'],
  ['Pájaros con mancuerna', 'deltoides', ['espalda-media'], 'i', 'casa'],
  ['Curl inclinado con mancuernas', 'biceps', [], 's', 'ambos'],
  ['Bayesian curl (polea detrás)', 'biceps', [], 's', 'gym'],
  ['Curl predicador', 'biceps', [], 'i', 'gym'],
  ['Curl martillo', 'biceps', ['antebrazo'], 'i', 'ambos'],
  ['Extensión de tríceps sobre la cabeza (cable)', 'triceps', [], 's', 'gym'],
  ['Extensión sobre la cabeza con mancuerna', 'triceps', [], 's', 'casa'],
  ['Katana extension', 'triceps', [], 's', 'gym'],
  ['JM press', 'triceps', ['pecho'], 'c', 'ambos'],
  ['Press cerrado', 'triceps', ['pecho', 'deltoides'], 'c', 'ambos'],
  ['Pushdown con cuerda', 'triceps', [], 'i', 'gym'],
  ['Curl de muñeca', 'antebrazo', [], 'i', 'ambos'],
  ['Extensión de muñeca', 'antebrazo', [], 'i', 'ambos'],
  ['Curl invertido', 'antebrazo', ['biceps'], 'i', 'ambos'],
  ['Sentadilla con barra', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'ambos', 1],
  ['Sentadilla hack o péndulo', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'gym'],
  ['Prensa de pierna', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'gym'],
  ['Extensión de rodilla reclinado', 'cuadriceps', [], 's', 'gym'],
  ['Sentadilla búlgara', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'ambos'],
  ['Sentadilla goblet profunda', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'casa'],
  ['Sissy squat', 'cuadriceps', [], 's', 'casa'],
  ['Curl femoral sentado', 'isquios', [], 's', 'gym'],
  ['Peso muerto rumano', 'isquios', ['gluteos', 'espalda-media'], 's', 'ambos'],
  ['Curl femoral acostado', 'isquios', [], 'i', 'gym'],
  ['Nordic curl', 'isquios', [], 's', 'casa'],
  ['Peso muerto convencional', 'isquios', ['gluteos', 'espalda-media', 'cuadriceps'], 'c', 'ambos', 1],
  ['Hip thrust', 'gluteos', ['isquios'], 'c', 'ambos'],
  ['Zancadas caminando', 'gluteos', ['cuadriceps', 'aductores'], 'c', 'ambos'],
  ['Abducción de cadera en máquina', 'gluteos', [], 'i', 'gym'],
  ['Hiperextensión 45° (glúteo)', 'gluteos', ['isquios'], 's', 'gym'],
  ['Aducción en máquina', 'aductores', [], 's', 'gym'],
  ['Copenhagen plank', 'aductores', [], 'i', 'casa'],
  ['Elevación de talones de pie', 'pantorrillas', [], 's', 'ambos'],
  ['Elevación de talones en prensa', 'pantorrillas', [], 's', 'gym'],
  ['Elevación de talones sentado', 'pantorrillas', [], 'i', 'ambos'],
  ['Crunch en polea', 'abdomen', [], 's', 'gym'],
  ['Elevación de piernas colgado', 'abdomen', [], 'c', 'ambos'],
  ['Ab wheel', 'abdomen', [], 's', 'casa'],
  ['Rotación con cable', 'abdomen', [], 'i', 'gym'],
].map(([n, m, h, t, eq, k]) => ({n, m, h, t, eq, k: !!k}));

/* splits ya hechos. Cada día: lista de [músculo, tipo de ejercicio] en orden de prioridad */
const D = (name, slots) => ({name, slots});
const FB_A = [['cuadriceps','c'],['pecho','c'],['dorsales','c'],['isquios','s'],['deltoides','s'],['triceps','s'],['pantorrillas','s']];
const FB_B = [['gluteos','c'],['dorsales','c'],['pecho','s'],['espalda-media','c'],['deltoides','i'],['biceps','s'],['abdomen','s']];
const FB_C = [['cuadriceps','s'],['pecho','c'],['dorsales','s'],['isquios','s'],['deltoides','s'],['triceps','c'],['biceps','i'],['pantorrillas','s']];
const UP_A = [['pecho','c'],['dorsales','c'],['deltoides','c'],['espalda-media','c'],['deltoides','s'],['triceps','s'],['biceps','s']];
const UP_B = [['dorsales','c'],['pecho','c'],['pecho','s'],['dorsales','s'],['deltoides','i'],['biceps','i'],['triceps','c']];
const LO_A = [['cuadriceps','c'],['isquios','s'],['gluteos','c'],['cuadriceps','s'],['pantorrillas','s'],['abdomen','s']];
const LO_B = [['gluteos','c'],['cuadriceps','c'],['isquios','s'],['aductores','s'],['pantorrillas','s'],['abdomen','i']];
const PUSH = [['pecho','c'],['deltoides','c'],['pecho','s'],['deltoides','s'],['triceps','s'],['triceps','i']];
const PULL = [['dorsales','c'],['dorsales','s'],['espalda-media','c'],['deltoides','i'],['biceps','s'],['biceps','i'],['antebrazo','i']];
const LEGS = [['cuadriceps','c'],['isquios','s'],['gluteos','c'],['cuadriceps','s'],['pantorrillas','s'],['abdomen','s']];
const SPLITS = [
  {id: 'fb2', days: 2, name: 'Full body ×2', why: 'Cada músculo 2 veces por semana con solo 2 días. Ideal si tienes poco tiempo.', d: [D('Full body A', FB_A.concat([['biceps','s']])), D('Full body B', FB_B.concat([['cuadriceps','s'],['triceps','s']]))]},
  {id: 'fb3', days: 3, name: 'Full body ×3', why: 'Frecuencia 3 por músculo, sesiones cortas por músculo. El más recomendado para principiantes.', d: [D('Full body A', FB_A), D('Full body B', FB_B), D('Full body C', FB_C)]},
  {id: 'ulf', days: 3, name: 'Torso / Pierna / Full body', why: 'Frecuencia ~2 por músculo con un día por zona y uno completo.', d: [D('Torso', UP_A), D('Pierna', LO_A), D('Full body', FB_C)]},
  {id: 'ul4', days: 4, name: 'Torso / Pierna ×2', why: 'El clásico: frecuencia 2, buen volumen por sesión y días de descanso fáciles de acomodar.', d: [D('Torso A', UP_A), D('Pierna A', LO_A), D('Torso B', UP_B), D('Pierna B', LO_B)]},
  {id: 'fb4', days: 4, name: 'Full body ×4', why: 'Frecuencia 4 con sesiones moderadas; reparte mucho volumen sin sesiones eternas.', d: [D('Full body A', FB_A), D('Full body B', FB_B), D('Full body C', FB_C), D('Full body D', FB_B.slice(0, 4).concat([['cuadriceps','s'],['triceps','s'],['pantorrillas','s']]))]},
  {id: 'antpost', days: 4, name: 'Anterior / Posterior ×2', why: 'Divide por cadena: empuje + cuádriceps, y jalón + cadena posterior.', d: [D('Anterior A', [['cuadriceps','c'],['pecho','c'],['deltoides','c'],['cuadriceps','s'],['deltoides','s'],['triceps','s'],['abdomen','s']]), D('Posterior A', [['isquios','s'],['dorsales','c'],['gluteos','c'],['espalda-media','c'],['biceps','s'],['pantorrillas','s']]), D('Anterior B', [['pecho','c'],['cuadriceps','c'],['pecho','s'],['deltoides','i'],['triceps','c'],['aductores','s']]), D('Posterior B', [['dorsales','c'],['gluteos','c'],['isquios','s'],['dorsales','s'],['deltoides','i'],['biceps','i'],['pantorrillas','s']])]},
  {id: 'ulppl', days: 5, name: 'Torso / Pierna + Empuje / Jalón / Pierna', why: 'Frecuencia ~2 con mucho volumen; muy popular en intermedios y avanzados.', d: [D('Torso', UP_A), D('Pierna A', LO_A), D('Empuje', PUSH), D('Jalón', PULL), D('Pierna B', LO_B)]},
  {id: 'ul5arm', days: 5, name: 'Torso / Pierna ×2 + Brazos y hombros', why: 'Torso/pierna con un día extra para brazos y deltoides (estética).', d: [D('Torso A', UP_A), D('Pierna A', LO_A), D('Torso B', UP_B), D('Pierna B', LO_B), D('Brazos y hombros', [['deltoides','s'],['biceps','s'],['triceps','s'],['deltoides','i'],['biceps','i'],['triceps','i'],['antebrazo','i']])]},
  {id: 'ppl6', days: 6, name: 'Empuje / Jalón / Pierna ×2', why: 'Frecuencia 2 con volumen alto por sesión de cada zona. Para quien recupera bien y tiene tiempo.', d: [D('Empuje A', PUSH), D('Jalón A', PULL), D('Pierna A', LEGS), D('Empuje B', [['pecho','c'],['pecho','s'],['deltoides','i'],['triceps','c'],['triceps','s']]), D('Jalón B', [['dorsales','s'],['dorsales','c'],['espalda-media','i'],['deltoides','i'],['biceps','i'],['antebrazo','i']]), D('Pierna B', LO_B)]},
  {id: 'ul6', days: 6, name: 'Torso / Pierna ×3', why: 'Frecuencia 3 con sesiones medianas; reparte mejor la fatiga que el PPL.', d: [D('Torso A', UP_A), D('Pierna A', LO_A), D('Torso B', UP_B), D('Pierna B', LO_B), D('Torso C', UP_A.slice(0, 3).concat([['pecho','s'],['dorsales','s'],['biceps','i'],['triceps','i']])), D('Pierna C', LEGS)]},
];

/* ---- perfil individual → volumen y RIR ---- */
const LEVELS = [
  {id: 0, name: 'Principiante (< 6 meses)', base: 8, rir: [2, 3], rirIso: [1, 2]},
  {id: 1, name: 'Novato (6 meses – 2 años)', base: 12, rir: [1, 3], rirIso: [0, 2]},
  {id: 2, name: 'Intermedio (2 – 5 años)', base: 15, rir: [1, 2], rirIso: [0, 1]},
  {id: 3, name: 'Avanzado (5+ años)', base: 18, rir: [1, 2], rirIso: [0, 1]},
];
const DEFAULT_PROFILE = {level: 1, days: 4, split: '', goal: 'hipertrofia', minutes: 75, prio: '', equip: 'gym', age: 25, sleep: 7, stress: 2, phase: 'mantener', sore: 'no'};
function factors(p){
  const f = [];
  const sl = +p.sleep;
  if(sl && sl < 6) f.push(['Duermes menos de 6 h', .85]); else if(sl && sl < 7) f.push(['Duermes 6–7 h', .93]);
  if(+p.stress >= 3) f.push(['Estrés alto', .85]); else if(+p.stress === 2) f.push(['Estrés medio', .97]);
  if(p.phase === 'deficit') f.push(['Estás en déficit', .9]); else if(p.phase === 'superavit') f.push(['Estás en superávit', 1.05]);
  const a = +p.age; if(a >= 65) f.push(['65 años o más', .75]); else if(a >= 50) f.push(['50 años o más', .9]);
  if(p.sore === 'si') f.push(['Llegas adolorido a la siguiente sesión', .85]);
  if(p.goal === 'fuerza') f.push(['Objetivo fuerza (menos volumen, más carga)', .8]);
  return f;
}
function individual(p){
  p = Object.assign({}, DEFAULT_PROFILE, p || {});
  const L = LEVELS[+p.level] || LEVELS[1];
  const f = factors(p), mult = f.reduce((a, [, x]) => a * x, 1);
  const vol = {};
  for(const m of Object.keys(MUSCLES)){
    const size = SIZE[m] || 1, pr = m === p.prio ? 1.35 : 1;
    const start = Math.max(4, Math.round(L.base * mult * size * pr));
    vol[m] = {start, max: Math.round(start * 1.5), min: Math.max(3, Math.round(start * .6)), maint: Math.max(2, Math.round(start / 3))};
  }
  return {p, level: L, factors: f, mult, vol, rir: L.rir, rirIso: L.rirIso, sessionCap: 11};
}

/* ---- generador ---- */
const REPS = {
  hipertrofia: {c: '6–10', s: '8–12', i: '10–15', small: '12–20'},
  mixto: {c: '5–8', s: '8–12', i: '10–15', small: '12–20'},
  fuerza: {c: '4–6', s: '6–10', i: '8–12', small: '10–15'},
};
const SMALL = ['deltoides', 'pantorrillas', 'abdomen', 'antebrazo'];
function splitsFor(days){ return SPLITS.filter(s => s.days === +days); }
function pick(m, t, p, used, idx){
  const okEq = e => p.equip === 'casa' ? e.eq !== 'gym' : true;
  let pool = LIB.filter(e => e.m === m && e.t === t && okEq(e));
  if(!pool.length) pool = LIB.filter(e => e.m === m && okEq(e));
  if(p.goal !== 'hipertrofia' && t === 'c' && idx === 0){ const k = LIB.find(e => e.m === m && e.k && okEq(e) && !used.has(e.n)); if(k) return k; }
  const fresh = pool.filter(e => !used.has(e.n));
  return (fresh.length ? fresh : pool)[idx % (fresh.length || pool.length)];
}
function generate(profile){
  const I = individual(profile), p = I.p;
  const split = SPLITS.find(s => s.id === p.split && s.days === +p.days) || splitsFor(p.days)[0] || SPLITS[3];
  /* cuántos huecos tiene cada músculo en la semana */
  const slots = {}; split.d.forEach(d => d.slots.forEach(([m]) => slots[m] = (slots[m] || 0) + 1));
  /* el trabajo indirecto (0.5 por serie de compuesto) cuenta: se descuenta del directo de forma aproximada */
  const indirect = {triceps: .3, biceps: .25, deltoides: .15, gluteos: .3, aductores: .4, 'espalda-media': .3};
  const used = new Set(), seen = {};
  const cap = Math.max(12, Math.floor(+p.minutes / 3.2));
  const days = split.d.map(d => {
    let ex = d.slots.map(([m, t]) => {
      const i = seen[m] = (seen[m] || 0); seen[m]++;
      const e = pick(m, t, p, used, i); used.add(e.n);
      const direct = I.vol[m].start * (1 - (indirect[m] || 0));
      let sets = Math.max(2, Math.min(5, Math.round(direct / slots[m])));
      const main = p.goal !== 'hipertrofia' && e.k;
      const reps = main ? (p.goal === 'fuerza' ? '3–5' : '4–6') : SMALL.includes(m) && e.t !== 'c' ? REPS[p.goal].small : REPS[p.goal][e.t];
      const R = e.t === 'c' ? I.rir : I.rirIso;
      const rir = main ? 'RIR 2–3' : `RIR ${R[0]}–${R[1]}`;
      const rest = main ? '3–5 min' : e.t === 'c' ? '2–3 min' : '1.5–2 min';
      const tip = e.t === 's' ? 'Baja controlado hasta el estiramiento; parciales estirados al final de la última serie.' : e.t === 'i' ? 'Última serie al fallo; drop set o myo-reps si quieres ahorrar tiempo.' : main ? 'Top set pesado y luego series de apoyo con −10 % de carga.' : 'Rango completo y controlado.';
      return {n: e.n, m, h: e.h, t: e.t, sets, reps, rir, rest, tip};
    });
    let total = ex.reduce((a, e) => a + e.sets, 0);
    /* si no cabe en el tiempo, se quita una serie al ejercicio con más series (los compuestos al final), repartiendo el recorte */
    for(let g = 0; total > cap && g < 80; g++){
      const cand = ex.filter(e => e.sets > 2), iso = cand.filter(e => e.t !== 'c'), list = iso.length ? iso : cand;
      if(!list.length) break; const e = list.reduce((a, b) => b.sets >= a.sets ? b : a); e.sets--; total--; }
    while(total > cap && ex.length > 4){ const r = ex.pop(); total -= r.sets; }
    return {name: d.name, ex};
  });
  /* volumen planeado (fraccional) y tope por sesión */
  const planned = {};
  days.forEach(d => { const perDay = {};
    d.ex.forEach(e => { perDay[e.m] = (perDay[e.m] || 0) + e.sets; e.h.forEach(h => perDay[h] = (perDay[h] || 0) + e.sets * .5); });
    for(const [m, v] of Object.entries(perDay)) planned[m] = (planned[m] || 0) + Math.min(v, I.sessionCap);
  });
  /* mesociclo: semanas 1–6 subiendo hacia el máximo, semana 7 de descarga */
  const meso = [1, 1, 1.1, 1.1, 1.2, 1.25, .5].map((x, i) => ({week: i + 1, factor: x, note: i === 6 ? 'Descarga: mitad de series, misma carga, RIR 3–4' : i < 2 ? 'Aprende las cargas; RIR del plan' : 'Suma 1 serie a los músculos que progresan y recuperan'}));
  return {split, days, planned, ind: I, meso, profile: p};
}
/* adivina el músculo de un ejercicio por su nombre (para contar volumen de cualquier rutina) */
const KEYS = [
  [/lateral|militar|ovh press|overhead press|hombro|deltoid|p[aá]jaro|rear delt|face ?pull|y ?rise|y-raise|\bsp\b/i, 'deltoides'],
  [/keenan|jal[oó]n|pulldown|dominad|pull ?up|pullover|\blats?\b|dorsal/i, 'dorsales'],
  [/remo|row|kelso|encogim|shrug|trapecio|sagi/i, 'espalda-media'],
  [/press (de )?banca|bench|pecho|chest|apertura|fly|pec ?deck|peck|fondos|dips|lagartij|push ?up/i, 'pecho'],
  [/curl femoral|leg curl|isquio|hamstring|nordic|rdl|rumano|peso muerto/i, 'isquios'],
  [/curl de mu[ñn]eca|wrist|mu[ñn]eca|antebrazo|supination|pronaci|supinaci|reverse curl|curl invertido/i, 'antebrazo'],
  [/curl|b[ií]ceps|bicep/i, 'biceps'],
  [/tr[ií]ceps|tricep|extensi[oó]n.*(cabeza|tri)|pushdown|jm|katana|tnf extension|rompecr|skull/i, 'triceps'],
  [/hip ?thrust|gl[uú]teo|glute|abduc|hipext|patada/i, 'gluteos'],
  [/aduc|aductor|copenhagen/i, 'aductores'],
  [/sentadilla|squat|prensa|leg press|extensi[oó]n de (rodilla|cu[aá]driceps)|cu[aá]driceps|hack|p[eé]ndulo|panto|zancada|lunge|b[uú]lgara/i, 'cuadriceps'],
  [/talon|pantorrill|gemelo|calf|s[oó]leo/i, 'pantorrillas'],
  [/abdom|crunch|plancha|plank|obl|tronco|ab wheel|elevaci[oó]n de piernas|rotaci[oó]n/i, 'abdomen'],
];
function guessMuscle(name){ const lib = LIB.find(e => e.n.toLowerCase() === String(name).toLowerCase()); if(lib) return lib.m; for(const [re, m] of KEYS) if(re.test(name)) return m; return null; }
function helpersOf(name){ const lib = LIB.find(e => e.n.toLowerCase() === String(name).toLowerCase()); return lib ? lib.h : []; }
function toHiks(plan, label){
  const L = ['#ASTRA-HIKS 1', "# Rutina generada con el motor SBL de AstraTree. Ajusta el peso de cada serie en la app.", ''];
  plan.days.forEach((d, i) => {
    if(i) L.push('---', '');
    L.push(`rutina: SBL ${i + 1} · ${d.name}`, `nota: ${label || plan.split.name}`, '');
    d.ex.forEach(e => { L.push(`## ${e.n}`, `> ${e.reps} reps · ${e.rir} · ${e.rest}`); const r = parseInt(e.reps, 10) || 8; for(let s = 1; s <= e.sets; s++) L.push(`${s}. ${r} x indf`); L.push(''); });
  });
  return L.join('\n');
}
root.SBLEngine = {MUSCLES, LIB, SPLITS, LEVELS, DEFAULT_PROFILE, individual, generate, splitsFor, guessMuscle, helpersOf, toHiks, version: '1.0'};
})(typeof window !== 'undefined' ? window : globalThis);
