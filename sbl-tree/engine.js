/* Motor de rutinas (AstraTree): calcula el volumen, el RIR y la rutina de cada persona.
   Lo usan AstraTree (sitio) y Astra Hik's (app). Sin dependencias; todo en el dispositivo.
   Reglas (ver sbl-tree/data.js para la evidencia):
   - Volumen semanal en series fraccionales: el músculo principal cuenta 1 y los que ayudan 0.5.
   - Punto de partida según experiencia, ajustado por sueño, estrés, edad, fase de dieta y recuperación.
   - Referencia de concentración por sesión, sin recortar series en el recuento.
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
  /* ejercicios de máquina muy usados en rutinas actuales */
  ['Press inclinado en máquina', 'pecho', ['triceps', 'deltoides'], 'c', 'gym'],
  ['Jalón agarre cerrado', 'dorsales', ['biceps'], 'c', 'gym'],
  ['Pullover sagital en máquina', 'dorsales', [], 's', 'gym'],
  ['Remo T con pecho apoyado (agarre abierto)', 'espalda-media', ['dorsales', 'deltoides'], 'c', 'gym'],
  ['JM press en máquina', 'triceps', ['pecho'], 'c', 'gym'],
  ['Curl predicador en máquina', 'biceps', [], 'i', 'gym'],
  ['Curl reclinado con mancuerna', 'biceps', [], 's', 'ambos'],
  ['Extensión de tríceps cruzada en polea', 'triceps', [], 's', 'gym'],
  ['Elevación lateral tumbado de lado', 'deltoides', [], 's', 'ambos'],
  ['Sentadilla péndulo', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'gym'],
  ['Hip thrust en máquina', 'gluteos', ['isquios'], 'c', 'gym'],
  ['Remo sentado en polea', 'dorsales', ['espalda-media', 'biceps'], 'c', 'gym'],
  ['Press Larsen / banca con pausa', 'pecho', ['triceps', 'deltoides'], 'c', 'ambos'],
  ['Face pull', 'deltoides', ['espalda-media'], 'i', 'gym'],
  ['Elevación de tibial', 'pantorrillas', [], 'i', 'ambos'],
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
  {id: 'fb1', days: 1, name: 'Full body ×1', why: 'Una sesión completa. Sirve para mantener o cuando la semana no da para más; con dos días creces más.', d: [D('Full body', [['cuadriceps','c'],['pecho','c'],['dorsales','c'],['isquios','s'],['espalda-media','c'],['gluteos','s'],['aductores','s'],['deltoides','s'],['triceps','s'],['biceps','s'],['pantorrillas','s']])]},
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
  {id: 'ul7', days: 7, name: 'Torso / Pierna ×3 + Brazos', why: 'Los siete días con sesiones cortas. Solo si duermes y comes bien: un descanso completo a la semana suele rendir más.', d: [D('Torso A', UP_A), D('Pierna A', LO_A), D('Torso B', UP_B), D('Pierna B', LO_B), D('Brazos y hombros', [['deltoides','s'],['biceps','s'],['triceps','s'],['deltoides','i'],['antebrazo','i']]), D('Pierna C', LEGS), D('Torso C', UP_A.slice(0, 3).concat([['espalda-media','c'],['deltoides','s']]))]},
];

/* ---- perfil individual → volumen y RIR ---- */
const LEVELS = [
  {id: 0, name: 'Principiante (< 6 meses)', base: 8, rir: [2, 3], rirIso: [1, 2]},
  {id: 1, name: 'Novato (6 meses – 2 años)', base: 12, rir: [1, 3], rirIso: [0, 2]},
  {id: 2, name: 'Intermedio (2 – 5 años)', base: 15, rir: [1, 2], rirIso: [0, 1]},
  {id: 3, name: 'Avanzado (5+ años)', base: 18, rir: [1, 2], rirIso: [0, 1]},
];
const DEFAULT_PROFILE = {level: 1, days: 4, split: '', goal: 'hipertrofia', minutes: 75, prio: '', equip: 'gym', prefer: 'maquinas', age: 25, sleep: 7, stress: 2, phase: 'mantener', sore: 'no', school: 'sbl', gear: '', pain: '', ss: '',
  /* filtros técnicos (fase 5): volumen (mev/mav/mrv), rango de reps, cercanía al fallo, técnica de intensidad, semanas del mesociclo, calentamiento, segunda prioridad */
  vol: 'mav', rep: 'sbl', rirm: 'std', tech: '', meso: 6, warm: '1', prio2: '',
  /* mirada: universal (lo que funciona para casi todos), tecnico (cada función de cada músculo) o nicho (cada acción articular y región) */
  lens: 'universal',
  /* filtros a la medida: vacío = automático. Lo que la persona elige aquí manda sobre la escuela */
  rare: '', curve: '', uni: '', iso: '', lift: '', dif: '', mount: '', exn: '', fill: '', spe: '', rest: '', tmp: '', ord: '', seed: 0, mysplit: '', cs: null, repx: null, mus: null, fn: [], fav: []};
const PICK = [
  ['rare', 'estilo', 'Selección de ejercicios', [['', 'Según la especificidad'], ['probados', 'Comunes'], ['mezcla', 'Comunes y especializados'], ['raros', 'Especializados']], 'Especializado no significa mejor: suele aislar más y pide aprender el montaje.'],
  ['curve', 'estilo', 'Perfil de resistencia', [['', 'Automático'], ['abajo', 'Máxima en estiramiento'], ['medio', 'Máxima a medio recorrido'], ['arriba', 'Máxima en acortamiento'], ['varia', 'Combinado']], 'Punto del recorrido donde la carga exige más al músculo.'],
  ['uni', 'estilo', 'Lateralidad', [['', 'Automática'], ['uni', 'Unilateral'], ['bi', 'Bilateral']], 'Unilateral: un brazo o una pierna a la vez. Toma más tiempo.'],
  ['iso', 'estilo', 'Multiarticulares y monoarticulares', [['comp', 'Predominio multiarticular'], ['', 'Proporción equilibrada'], ['iso', 'Predominio monoarticular'], ['solo', 'Solo monoarticulares']], 'Multiarticular mueve varias articulaciones (prensa, remo). Monoarticular mueve una (curl, extensión).'],
  ['lift', 'estilo', 'Levantamiento principal', [['', 'Automático'], ['barra', 'Con barra'], ['maq', 'Con mi equipo preferido'], ['no', 'Ninguno']], 'El ejercicio más pesado del día. Automático usa barra si tu objetivo es fuerza.'],
  ['dif', 'estilo', 'Dificultad técnica', [['', 'Cualquiera'], ['1', 'Solo fáciles'], ['2', 'Hasta intermedios']], ''],
  ['mount', 'estilo', 'Tiempo de preparación', [['', 'Sin restricción'], ['1', 'Preparación rápida']], 'Preparación rápida evita montajes largos: útil si el gimnasio está lleno.'],
  ['exn', 'agenda', 'Ejercicios por sesión', [['', 'Automático'], ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16].map(n => [String(n), String(n)])], ''],
  ['fill', 'agenda', 'Uso del tiempo', [['', 'El necesario para tu volumen'], ['1', 'Toda la sesión disponible']], ''],
  ['spe', 'volumen', 'Series por ejercicio', [['', 'Automático'], ...[1, 2, 3, 4, 5].map(n => [String(n), String(n)])], 'Con 1 o 2 caben más ejercicios distintos.'],
  ['rest', 'volumen', 'Descanso entre series', [['', 'Automático'], ['corto', '60 a 90 s'], ['largo', '2 a 5 min']], ''],
  ['tmp', 'volumen', 'Tempo de ejecución', [['', 'Automático'], ['lento', 'Excéntrica lenta (4 s)'], ['pausa', 'Pausa en estiramiento (2 s)'], ['natural', 'Continuo']], 'Velocidad de cada fase de la repetición.'],
  ['ord', 'volumen', 'Orden de los ejercicios', [['', 'Prioridad y multiarticulares primero'], ['pre', 'Monoarticulares primero (preagotamiento)'], ['musc', 'Agrupados por músculo']], 'Lo que va al inicio de la sesión rinde más.'],
];
/* enfoque por músculo: cuánto cambia su volumen semanal */
const FOCUS_LV = {no: 0, mant: .4, menos: .7, '': 1, mas: 1.3, max: 1.6};
/* el perfil puede venir de un enlace: solo pasan valores conocidos */
function tidy(p){
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, arr = x => Array.isArray(x) ? x : [], num = (v, a, b) => { const n = Math.round(+v); return v !== '' && v != null && n >= a && n <= b ? n : ''; };
  for(const [k, , , list] of PICK){ p[k] = String(p[k] ?? ''); if(!list.some(x => x[0] === p[k])) p[k] = ''; }
  p.seed = num(p.seed, 0, 1e6) || 0; p.minutes = Math.max(15, Math.min(240, +p.minutes || 75));
  const mus = {}; for(const [m, u] of Object.entries(obj(p.mus))) if(MUSCLES[m] && u && typeof u === 'object'){ const o = {lv: u.lv in FOCUS_LV ? u.lv : '', n: num(u.n, 1, 40), f: num(u.f, 1, 7)}; if(o.lv || o.n || o.f) mus[m] = o; } p.mus = mus;
  p.fn = [...new Set(arr(p.fn))].filter(id => ACTIONS.some(a => a.id === id)); p.fav = [...new Set(arr(p.fav).map(n => (libOf(n) || {}).n).filter(Boolean))].slice(0, 40);
  p.cs = arr(p.cs).slice(0, 7).map((d, i) => ({name: plain(d && d.name, 40) || `Día ${i + 1}`, m: [...new Set(arr(d && d.m))].filter(m => MUSCLES[m])})).filter(d => d.m.length);
  const r = obj(p.repx); p.repx = {c: cleanReps(r.c), s: cleanReps(r.s), i: cleanReps(r.i)};
  return p;
}
function factors(p){
  const f = [];
  const sl = +p.sleep;
  if(sl && sl < 6) f.push(['Duermes menos de 6 h', .85]); else if(sl && sl < 7) f.push(['Duermes 6–7 h', .93]);
  if(+p.stress >= 3) f.push(['Estrés alto', .85]); else if(+p.stress === 2) f.push(['Estrés medio', .97]);
  if(p.phase === 'deficit') f.push(['Estás en déficit', .9]); else if(p.phase === 'superavit') f.push(['Estás en superávit', 1.05]);
  const a = +p.age; if(a >= 65) f.push(['65 años o más', .75]); else if(a >= 50) f.push(['50 años o más', .9]);
  if(p.sore === 'si') f.push(['Llegas adolorido a la siguiente sesión', .85]);
  if(p.goal === 'fuerza') f.push(['Objetivo fuerza (menos volumen, más carga)', .8]);
  if(p.vol === 'mev') f.push(['Volumen elegido: mínimo efectivo (MEV)', .75]); else if(p.vol === 'mrv') f.push(['Volumen elegido: alto, cerca del máximo recuperable (MRV)', 1.2]);
  return f;
}
function individual(p){
  p = tidy(Object.assign({}, DEFAULT_PROFILE, p || {}));
  const L = LEVELS[+p.level] || LEVELS[1];
  const f = factors(p), mult = f.reduce((a, [, x]) => a * x, 1);
  const vol = {};
  for(const m of Object.keys(MUSCLES)){
    const size = SIZE[m] || 1, pr = m === p.prio ? 1.35 : m === p.prio2 ? 1.2 : 1;
    const u = p.mus[m] || {}, lv = FOCUS_LV[u.lv || ''];
    if(u.lv === 'no' && !u.n){ vol[m] = {start: 1, max: 1, min: 0, maint: 0, off: true}; continue; }
    const start = u.n || Math.max(lv < 1 ? 2 : 4, Math.round(L.base * mult * size * pr * (lv || 1)));
    vol[m] = u.n ? {start, max: Math.max(start + 1, Math.round(start * 1.5)), min: Math.max(1, Math.round(start * .85)), maint: Math.max(1, Math.round(start / 3)), n: u.n}
      : {start, max: Math.round(start * 1.5), min: Math.max(lv < 1 ? 1 : 3, Math.round(start * .6)), maint: Math.max(lv < 1 ? 1 : 2, Math.round(start / 3))};
  }
  /* cercanía al fallo elegida: conservador suma 1 RIR; «al fallo» lleva los aislados a 0–1 y los compuestos a 1 */
  const adjR = r => p.rirm === 'cons' ? [Math.min(4, r[0] + 1), Math.min(4, r[1] + 1)] : r;
  const fix = /^[0-4]$/.test(p.rirm) ? [+p.rirm, +p.rirm] : null;
  const rir = fix || (p.rirm === 'fallo' ? [1, 1] : adjR(L.rir)), rirIso = fix || (p.rirm === 'fallo' ? [0, 1] : adjR(L.rirIso));
  return {p, level: L, factors: f, mult, vol, rir, rirIso, sessionCap: 11};
}

/* ---- generador ---- */
const REPS = {
  hipertrofia: {c: '6–10', s: '8–12', i: '10–15', small: '12–20'},
  mixto: {c: '5–8', s: '8–12', i: '10–15', small: '12–20'},
  fuerza: {c: '4–6', s: '6–10', i: '8–12', small: '10–15'},
};
const REPS_PREF = {
  bajo: {c: '5–8', s: '6–10', i: '8–12', small: '10–15'},
  medio: {c: '8–12', s: '8–12', i: '10–15', small: '12–15'},
  alto: {c: '10–15', s: '12–15', i: '15–20', small: '15–25'},
};
/* tempo: excéntrica – pausa abajo (estirado) – concéntrica – pausa arriba, en segundos */
const TEMPO = {s: '3-1-1-0', c: '2-0-1-0', i: '2-0-1-1'};
const TECH = {
  parciales: 'Última serie: al fallo y 4–6 parciales en la parte estirada (Pedrosa 2022, Wolf 2023).',
  myo: 'Última serie: myo-reps. Activación de 12–20 reps y 3–4 mini series de 3–5 reps con 5 respiraciones de pausa.',
  drop: 'Última serie: drop set. Al fallo, baja ~25 % la carga y sigue al fallo una vez.',
};
const SMALL = ['deltoides', 'pantorrillas', 'abdomen', 'antebrazo'];
const UPPER = ['pecho', 'dorsales', 'espalda-media', 'deltoides', 'biceps', 'triceps', 'antebrazo'], LOWER = ['cuadriceps', 'isquios', 'gluteos', 'aductores', 'pantorrillas'];
function splitsFor(days){ return SPLITS.filter(s => s.days === +days); }
/* ---- tu gimnasio y tus molestias (plan maestro, fase 1) ----
   GEAR: equipo que pide cada ejercicio (letra), deducido del nombre. Sin perfil de equipo = gimnasio completo.
   PAIN: zonas con molestia → se evitan los ejercicios que más la cargan y se usan variantes más amables. */
const GEAR = [
  ['p', 'Prensa de pierna', /prensa/i], ['h', 'Hack, péndulo o belt squat', /hack|p[eé]ndulo|belt squat/i], ['s', 'Máquina Smith', /smith/i],
  ['e', 'Extensión de rodilla', /extensi[oó]n de rodilla|sissy en m[aá]quina/i], ['f', 'Curl femoral (máquina)', /curl femoral (sentado|acostado)/i],
  ['d', 'Pec deck / reverse pec deck', /pec deck|p[aá]jaros en m[aá]quina|aperturas en m[aá]quina/i], ['a', 'Aductores / abductores (máquina)', /(aducci|abducci)[^]*m[aá]quina/i],
  ['c', 'Poleas y cables', /polea|cable|jal[oó]n|cruce|face pull|pushdown|cuff|bayesian|keenan flap|lat prayer|pallof|kickback|quinton|y-raise en|powell/i],
  ['m', 'Otras máquinas (press, remo, curl, crunch…)', /m[aá]quina/i],
  ['q', 'Barra de dominadas y paralelas', /dominadas|fondos|colgado/i],
  ['b', 'Barra, discos y rack', /barra|press de banca|peso muerto|remo pendlay|remo yates|buenos d[ií]as|press cerrado|rompecr[aá]neos|jm press$|press tate|larsen|^hip thrust$|press z|meadows/i],
  ['k', 'Mancuernas', /mancuerna|goblet|zancada|b[uú]lgara|kroc|helms|farmer|step-up|lu raise|egipcia|scaption|zottman|curl martillo|concentraci[oó]n|curl inclinado con|spider|ara[ñn]a|waiter|predicador agarre|y-raise boca/i],
  ['g', 'Banco 45° o GHD', /hiperextensi[oó]n|45°|nordic|glute-ham/i],
];
/* La categoría del motor y los accesorios se comparten con el inventario y los selectores. */
const gearOf = e => {
  if(/jalón diagonal en máquina/i.test(e.n)) return 'm';
  if(/polea|cable|katana|patada a 45°|cuff/i.test(e.n)) return 'c';
  if(/mancuerna|powell|press tate|elevación lateral (tumbado|de rango|en banco)|extensión PJR|kelso shrug|desviación (radial|cubital)|frontal (boca|en banco)|rotación (externa|interna) con el brazo/i.test(e.n)) return 'k';
  if(/barra fija$|dominada(?!.*máquina)/i.test(e.n)) return 'q';
  if(/curl femoral de pie/i.test(e.n)) return 'f';
  if(/banco romano|banco a 45 grados/i.test(e.n)) return 'g';
  if(/landmine|hatfield|con disco|con discos|curl de disco|curl de arrastre|curl invertido|curl de muñeca|extensión de muñeca|curl predicador$|puente de glúteo KAS|encogimiento por encima/i.test(e.n)) return 'b';
  if(/reverse nordic/i.test(e.n)) return '';
  for(const [k, , re] of GEAR) if(re.test(e.n)) return k;
  return /remo T |burro|pullover de tríceps|rodillo de muñeca|talones (de pie|sentado)/i.test(e.n) ? 'm' : '';
};
const ACCESSORIES = [
  [/banco|pecho apoyado|press de banca|press (inclinado|declinado|larsen|cerrado)|inclinado con mancuerna|powell|kelso shrug|remo seal|dragon flag|hip thrust(?! en máquina)/i, 'banco'],
  [/banda|spanish squat/i, 'banda'], [/cuff|patada a 45°|tobillera|de rodilla acostado.*polea/i, 'tobillera o brazalete'],
  [/arnés/i, 'arnés'], [/correa/i, 'correa'], [/cuerda/i, 'cuerda'], [/ab wheel/i, 'rueda abdominal'],
  [/balón/i, 'balón'], [/desliz/i, 'deslizadores'], [/martillo$/i, 'martillo o mancuerna'], [/pinza de resorte/i, 'pinza de resorte'],
  [/pesa de tobillo/i, 'pesa de tobillo'], [/landmine/i, 'anclaje de barra'], [/bloques|step-|pie delantero elevado|talones elevados/i, 'plataforma']
];
function requirements(e){
  const gear = gearOf(e), group = GEAR.find(x => x[0] === gear), extra = ACCESSORIES.filter(([re]) => re.test(e.n)).map(x => x[1]);
  const label = [group && group[1], ...extra].filter(Boolean).join(', ') || 'Peso corporal';
  return {gear, extra, label};
}
const PAIN = {
  h: {name: 'Hombro', re: /fondos|press militar con barra|tras nuca|press de banca|dragon|elevaci[oó]n frontal|lagartijas con d[eé]ficit|pullover con mancuerna|press z/i},
  c: {name: 'Codo', re: /rompecr[aá]neos|jm press|press tate|tumbado en polea|press cerrado|katana|extensi[oó]n sobre la cabeza con mancuerna/i},
  r: {name: 'Rodilla', re: /sissy|reverse nordic|cosaca|zancada|b[uú]lgara|step-up|step-down|somersault|talones elevados|d[eé]ficit/i},
  l: {name: 'Espalda baja', re: /peso muerto|buenos d[ií]as|remo con barra|pendlay|yates|sentadilla con barra|cosaca|remo kroc|meadows|hiperextensi[oó]n/i},
  m: {name: 'Muñeca', re: /mu[nñ]eca|curl con barra|predicador$|press de banca|lagartija|waiter|invertido|zottman|martillo$|desviaci[oó]n/i},
  a: {name: 'Cadera', re: /b[uú]lgara|cosaca|zancada|hack|prensa|sentadilla|sumo|elevaci[oó]n de piernas|copenhagen/i},
  t: {name: 'Tobillo', re: /talones elevados|sissy|step-|d[eé]ficit|a una pierna con mancuerna|somersault/i},
  n: {name: 'Cuello', re: /encogimiento|tras nuca|cuello|press z/i},
};
/* ---- gustos: qué tan bien cae un ejercicio en los filtros elegidos ---- */
const ONE_SIDE = /una (mano|pierna)|un brazo|unilateral|b[uú]lgara|zancada|concentraci[oó]n|step-|kickback|patada|arrodillado|cruzad[oa]|cuff|desviaci[oó]n|de lado|tumbado de lado|copenhagen|cosaca|dividida/i;
const CABLE = /patada a 45°|polea|cable|cuff|jal[oó]n|cruce|face pull|pushdown|bayesian|keenan|lat prayer|pallof|pull-through|katana|quinton/i;
const BODY = /dominada|fondos|lagartija|nordic|sissy squat$|copenhagen|ab wheel|dragon|colgado|remo invertido|deslizad|peso corporal|en pared|glute-ham|inverso|isom[eé]tric|contra (la|las) (mano|manos|pared)/i;
const KIND = {maquinas: e => isMachine(e), libre: e => !isMachine(e) && !BODY.test(e.n), poleas: e => CABLE.test(e.n), corporal: e => BODY.test(e.n) && !/m[aá]quina|polea/i.test(e.n)};
const kindOf = p => p.equip === 'casa' && p.prefer !== 'corporal' ? null : KIND[p.prefer] || null;
const FIT = {
  rare: (e, v) => v === 'probados' ? !e.x : v === 'raros' ? !!e.x : null,
  curve: (e, v) => v === 'varia' ? null : (c => c === v || (v === 'abajo' && c === 'constante'))((cue(e.n) || {}).curve),
  uni: (e, v) => ONE_SIDE.test(e.n) === (v === 'uni'), iso: (e, v) => (e.t === 'c') === (v === 'comp'),
  dif: (e, v) => diffOf(e) <= +v, mount: e => BIO[5][1](e) > 0,
};
const FIT_W = {rare: 38, curve: 24, uni: 26, iso: 14, dif: 60, mount: 40};
const rareOf = p => p.rare || (lensOf(p) === 'nicho' && p.equip !== 'casa' ? 'raros' : '');
const hash01 = s => { let h = 2166136261; for(const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
function taste(e, p, used){ let v = 0;
  for(const k of Object.keys(FIT)){ const want = k === 'rare' ? rareOf(p) : p[k]; if(want && FIT[k](e, want)) v += k === 'rare' && !p.rare ? 20 : FIT_W[k]; } /* por la mirada pesa menos que si lo pides */
  if(p.rare === 'mezcla') v += e.x ? 14 : 0;
  if(p.curve === 'varia' && used){ const c = n => (cue(n) || {}).curve; if(![...used].some(n => (libOf(n) || {}).m === e.m && c(n) === c(e.n))) v += 24; }
  return v + (p.seed ? hash01(e.n + p.seed) * 30 : 0); }
/* levantamiento principal: con barra, en el implemento preferido o ninguno */
const liftOf = p => p.lift || (p.goal === 'fuerza' ? 'barra' : p.goal === 'mixto' ? (p.prefer === 'libre' ? 'barra' : 'maq') : 'no');
const LIB_ALL = LIB; /* pick usa una vista filtrada (sin los no disponibles) con el mismo nombre */
function pick(m, t, p, used, idx, today){
  const okEq = allowedFor(p); let LIB = LIB_ALL.filter(e => e.m === m && okEq(e)); if(!LIB.length) return null;
  const wild = ['raros', 'mezcla'].includes(p.rare); { const L = LIB.filter(e => (!e.z || p.rare === 'raros') && (p.iso !== 'solo' || e.t !== 'c') && (!p.dif || diffOf(e) <= +p.dif)); LIB = L.some(e => e.m === m) ? L : LIB; }
  const lvl = +p.level;
  const typed = LIB.filter(e => e.t === t); let pool = typed.length ? typed : LIB;
  if(liftOf(p) === 'barra' && t === 'c' && idx === 0){ const k = LIB.find(e => e.m === m && e.k && okEq(e) && !used.has(e.n)); if(k) return k; }
  if(lvl <= 1 && !wild){ const basic = pool.filter(e => !e.x); if(basic.length) pool = basic; }
  /* gimnasio: máquinas y poleas primero. Con prefer 'libre' se respeta el peso libre.
     Intermedios y avanzados: los ejercicios especializados suben un poco; el principiante evita los de técnica alta;
     los ejercicios sin imagen fiable bajan para que la rutina se pueda aprender viendo cada ejercicio. */
  const rank = list => list.map(e => ({e, s: score(e).score + taste(e, p, used) + (lvl >= 2 && e.x ? 6 : 0) + (lvl === 0 && diffOf(e) === 3 ? -15 : 0) - (actionsOf(e.n).every(a => a.tier === 3) ? 25 : 0)})).sort((a, b) => b.s - a.s).map(x => x.e);
  const K = kindOf(p);
  if(K){
    let mach = pool.filter(K);
    if(!mach.length){ const all = LIB.filter(e => e.m === m && K(e) && okEq(e)), basic = lvl <= 1 && !wild ? all.filter(e => !e.x) : all; mach = basic.length ? basic : lvl === 0 ? [] : all; }
    if(mach.length) pool = rank(mach); else pool = rank(pool);
  } else pool = rank(pool);
  let fresh = pool.filter(e => !used.has(e.n));
  /* sin repetir en la semana: otra máquina o polea del mismo músculo (de cualquier tipo) y solo después peso libre; el principiante evita las especializadas hasta el final */
  const free = e => e.m === m && okEq(e) && !used.has(e.n);
  const M = e => !K || K(e), steps = lvl >= 2 || wild ? [M, () => true] : lvl === 1 ? [e => M(e) && !e.x, M, () => true] : [e => M(e) && !e.x, e => !e.x, M, () => true];
  for(const ok of steps){ if(fresh.length) break; fresh = rank(LIB.filter(e => free(e) && ok(e))); }
  /* con gustos o variación, el primero es el que mejor cae; sin ellos se rota por el orden de siempre */
  const list = fresh.length ? fresh : pool; let e = list[p.seed || Object.keys(FIT).some(k => p[k]) ? 0 : idx % list.length];
  /* dos ejercicios iguales en el mismo día (mismo patrón, función y curva) repiten el estímulo: se busca otro del mismo músculo que no baje mucho de puntaje */
  if(today && today.some(x => redundant(x, e))){ const needM = LIB.some(x => free(x) && M(x)), ok1 = x => free(x) && (!needM || M(x)) && !today.some(y => redundant(y, x)) && score(x).score >= score(e).score - 20;
    for(const ok of steps){ const alt = rank(LIB.filter(x => ok1(x) && ok(x))).sort((a, b) => (b.t === t) - (a.t === t)); if(alt[0]) return alt[0]; } }
  return e;
}
/* mismo músculo, patrón, función (compuesto, estirado, aislado) y zona pesada del recorrido */
function redundant(a, b){ const A = libOf(a.n), B = libOf(b.n); return !!(A && B && A.m === B.m && A.t === B.t && patternOf(A.n) === patternOf(B.n) && (cue(A.n) || {}).curve === (cue(B.n) || {}).curve); }
/* ---- ejercicios que no hay en tu gimnasio ----
   La persona los marca como «no disponible» (por nombre, apodo o nombre en inglés). generate, template y adapt los evitan,
   y replacement() elige el mejor sustituto: mismo músculo, mismo tipo (compuesto / estirado / aislado), equipo parecido,
   ayudantes en común y preferencia del motor. Si no queda nada del mismo músculo, devuelve null. */
const nk = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const avoidKey = n => { const L = libOf(n); return nk(L ? L.n : n); };
function avoidSet(p){ return new Set((p && Array.isArray(p.avoid) ? p.avoid : []).map(avoidKey).filter(Boolean)); }
/* patrón de movimiento: el sustituto ideal repite el patrón (un jalón por otro jalón, una bisagra por otra bisagra) */
const PATTERNS = [
  ['rot-cadera', 'Rotación de cadera', /rotaci[oó]n (interna|externa) de (la )?cadera/i],
  ['jalon', 'Jalón / tracción vertical', /jal[oó]n|dominada|pulldown|pullover|lat prayer|pull-?up|chin-?up/i],
  ['remo', 'Remo / tracción horizontal', /remo|row|face pull|p[aá]jaros|reverse pec|kelso|encogimiento|shrug/i],
  ['apertura', 'Aperturas', /apertura|pec deck|cruce|crossover|fly/i],
  ['press-v', 'Press vertical', /press militar|press de hombro|overhead|arnold|press z|landmine|press tras/i],
  ['press-h', 'Press horizontal', /press|fondos|lagartija|flexiones|chest/i],
  ['elevacion', 'Elevaciones de hombro', /elevaci[oó]n (lateral|frontal)|y-raise|lu raise|scaption|lateral raise/i],
  ['ext-rod', 'Extensión de rodilla', /extensi[oó]n de rodilla|sissy|reverse nordic|leg extension|cu[aá]driceps/i],
  ['flex-rod', 'Flexión de rodilla', /curl femoral|nordic|leg curl|isquio/i],
  ['sentadilla', 'Sentadilla / prensa', /sentadilla|prensa|hack|p[eé]ndulo|belt squat|zancada|b[uú]lgara|step-up|squat|leg press/i],
  ['bisagra', 'Bisagra de cadera', /peso muerto|rumano|buenos d[ií]as|hip thrust|hiperextensi|puente|rdl|deadlift|pull through/i],
  ['aduccion', 'Aducción / abducción', /aducci|abducci|aductor|abductor/i],
  ['talon', 'Pantorrilla', /tal[oó]n|talones|pantorrilla|calf|panto/i],
  ['ext-codo', 'Extensión de codo', /tr[ií]ceps|pushdown|rompecr|jm press|press franc|kickback|katana|tate/i],
  ['curl', 'Flexión de codo', /curl|bicep/i],
  ['tronco', 'Tronco', /crunch|abdominal|pallof|rotaci[oó]n|oblicu|plancha|elevaci[oó]n de piernas|tronco|obl /i],
];
const patternOf = n => { for(const [k, , re] of PATTERNS) if(re.test(n)) return k; return ''; };
/* Las preferencias sí se pueden relajar. El veto, las molestias y el equipo se comprueban siempre. */
function allowedFor(p = {}){
  const av = avoidSet(p), pain = [...String(p.pain || '')].map(k => PAIN[k]).filter(Boolean), gear = String(p.gear || '');
  return e => {
    if(!e || av.has(nk(e.n)) || pain.some(z => z.re.test(e.n))) return false;
    const k = gear && gearOf(e);
    /* en casa el equipo solo filtra si se detalló (lleva una x); los perfiles anteriores siguen igual */
    if(p.equip === 'casa') return e.eq !== 'gym' && (!gear.includes('x') || !k || gear.includes(k));
    return !k || gear.includes(k);
  };
}
function conflicts(days, p){
  const ok = allowedFor(p);
  return [...new Set(days.flatMap(d => d.ex.filter(x => !ok(libOf(x.n))).map(x => x.n)))];
}
function replacement(name, opts = {}){
  const L = libOf(name), m = L ? L.m : (opts.m || guessMuscle(name)); if(!m) return null;
  const ok = allowedFor(opts), used = new Set((opts.used || []).map(avoidKey)), self = avoidKey(name), t = L ? L.t : opts.t || null;
  const mach = L ? isMachine(L) : /m[aá]quina|polea|cable/i.test(name);
  const niche = (L && L.z) || opts.lens === 'nicho', pool = LIB_ALL.filter(e => e.m === m && (niche || !e.z) && nk(e.n) !== self && ok(e) && !used.has(nk(e.n)));
  if(!pool.length) return null;
  const pat = patternOf(L ? L.n : name) || patternOf(name);
  /* si falta el ejercicio casi siempre falta su máquina: se evita la misma máquina específica y las variantes del mismo ejercicio (p. ej. «… a una pierna») */
  const base = L ? L.n : String(name), g0 = L ? gearOf(L) : '';
  const same = e => (g0 && 'phsefda'.includes(g0) && gearOf(e) === g0) || nk(e.n).includes(nk(base));
  const rank = e => (pat && patternOf(e.n) === pat ? 120 : 0) + (t && e.t === t ? 100 : 0) + (isMachine(e) === mach ? 12 : 0)
    + (L && L.h ? (e.h || []).filter(x => L.h.includes(x)).length * 4 : 0) + score(e).score / 10 - (same(e) ? 150 : 0);
  return pool.map(e => [e, rank(e)]).sort((a, b) => b[1] - a[1] || a[0].n.localeCompare(b[0].n, 'es'))[0][0];
}
/* aplica la lista de no disponibles a una lista de ejercicios {n|name}: devuelve [{i, from, to}] (to = null si no hubo sustituto) */
function replaceUnavailable(list, opts = {}){
  const ok = allowedFor(opts), av = avoidSet(opts), out = [], key = x => x.n != null ? x.n : x.name;
  const valid = n => libOf(n) ? ok(libOf(n)) : !av.has(avoidKey(n));
  const used = list.map(key).filter(valid);
  list.forEach((x, i) => { const n = key(x); if(valid(n)) return;
    const to = replacement(n, Object.assign({}, opts, {used, m: x.m, t: x.t})); if(to) used.push(to.n); out.push({i, from: n, to}); });
  return out;
}
const diffOf = e => { const X = (typeof window !== 'undefined' ? window : globalThis).SBLExInfo; return X && X.diff ? X.diff(e.n, e.m).lv : 2; };
/* escuelas: inspiradas en lo que enseñan públicamente los creadores de hipertrofia (no son sus programas oficiales) */
const SCHOOLS = {
  sbl: {name: 'Volumen individualizado', tag: 'Recomendado', why: 'Las series de cada músculo se calculan con tu nivel, recuperación y prioridades.'},
  minimal: {name: 'Volumen bajo, 1 serie por ejercicio', tag: '', sets: 1, why: 'Una serie al fallo por ejercicio, cuerpo completo. Lo más eficiente por minuto. El volumen semanal queda bajo: ideal con poco tiempo o para mantener; para el máximo la evidencia pide más series.',
    split: {2: 'fb2', 3: 'fb3', 4: 'fb4', 5: 'fb4', 6: 'fb4'}},
  fbeod: {name: 'Cuerpo completo cada 48 horas', tag: '', sets: 1, prio2: true, reps: '4–8', rir: 'RIR 0–1', why: 'Dos sesiones (A y B) que alternas cada 48 h: un ejercicio por categoría, 1 serie de 4–8 reps a 0–1 RIR. Tu músculo prioritario lleva 2 series.', fixed: 'fbeod'},
  antpost: {name: 'Cadena anterior y posterior', tag: '', why: 'Anterior: pecho, hombro, cuádriceps, bíceps y abdomen. Posterior: espalda, isquios, glúteo, tríceps y pantorrilla. Frecuencia 2–3 por músculo.', fixed: 'antpost'},
  maximal: {name: 'Volumen alto, 2 ejercicios por músculo', tag: '', vol: 1.25, double: true, why: 'Dos ejercicios con funciones distintas para brazos, hombro y tu músculo prioritario, y más volumen semanal. Para quien se recupera bien; da más techo.'},
  heavy: {name: 'Cargas altas, serie principal y de apoyo', tag: '', heavy: true, why: 'Un multiarticular pesado (serie principal y series de apoyo con menos carga) y un monoarticular por músculo.',
    split: {2: 'fb2', 3: 'ulf', 4: 'ul4', 5: 'ul5arm', 6: 'ul6'}},
  natcomp: {name: 'Volumen moderado-alto con serrato y abdomen', tag: '', vol: 1.1, serrato: true, why: 'Más series que el método individualizado, con trabajo directo de serrato y abdomen. Pide buena recuperación.'},
};
const ANT = [['cuadriceps','c'],['pecho','c'],['deltoides','c'],['cuadriceps','s'],['deltoides','s'],['biceps','s'],['abdomen','s']];
const POST = [['isquios','s'],['dorsales','c'],['gluteos','c'],['espalda-media','c'],['triceps','s'],['pantorrillas','s']];
const ANT_B = [['pecho','c'],['cuadriceps','c'],['pecho','s'],['deltoides','i'],['biceps','i'],['aductores','s'],['abdomen','i']];
const POST_B = [['dorsales','c'],['gluteos','c'],['isquios','s'],['dorsales','s'],['deltoides','i'],['triceps','c'],['pantorrillas','s']];
function schoolSplit(sc, days){
  if(sc.fixed === 'fbeod') return {id: 'fbeod', days: 2, name: 'Cuerpo completo A/B cada 48 h', why: 'Alterna A y B cada 48 h: unas 3–4 sesiones por semana.', d: [D('Full body A', FB_A), D('Full body B', FB_B)]};
  if(sc.fixed === 'antpost'){
    const seq = {2: [['Anterior', ANT], ['Posterior', POST]], 3: [['Anterior A', ANT], ['Posterior A', POST], ['Anterior B', ANT_B]], 4: [['Anterior A', ANT], ['Posterior A', POST], ['Anterior B', ANT_B], ['Posterior B', POST_B]],
      5: [['Anterior A', ANT], ['Posterior A', POST], ['Anterior B', ANT_B], ['Posterior B', POST_B], ['Anterior C', ANT]], 6: [['Anterior A', ANT], ['Posterior A', POST], ['Anterior B', ANT_B], ['Posterior B', POST_B], ['Anterior C', ANT], ['Posterior C', POST]]}[days];
    if(!seq) return null; return {id: 'antpost-s', days, name: 'Anterior / Posterior', why: SCHOOLS.antpost.why, d: seq.map(([n, s]) => D(n, s))};
  }
  if(sc.split) return SPLITS.find(s => s.id === sc.split[days]) || null;
  return null;
}
/* recuento semanal: series fraccionales con tope por sesión, cobertura por músculo y resumen */
function mesoOf(p){
  const ML = Math.max(3, Math.min(8, +p.meso || 6)), MF = [1, 1, 1.1, 1.1, 1.2, 1.25, 1.3, 1.3].slice(0, ML).concat([.5]);
  return MF.map((x, i) => ({week: i + 1, factor: x, note: i === ML ? 'Descarga: mitad de series, misma carga, RIR 3–4' : i < 2 ? 'Aprende las cargas; RIR del plan' : 'Suma 1 serie a los músculos que progresan y recuperan'}));
}
function tally(days, I, sc, indirectOK){
  const planned = {}, peak = {}, CORE = Object.keys(MUSCLES).filter(m => !EXTRA_MUSCLES.includes(m));
  days.forEach(d => { const perDay = {};
    d.ex.forEach(e => { perDay[e.m] = (perDay[e.m] || 0) + e.sets; e.h.forEach(h => perDay[h] = (perDay[h] || 0) + e.sets * .5); });
    for(const [m, v] of Object.entries(perDay)){ planned[m] = (planned[m] || 0) + v; peak[m] = Math.max(peak[m] || 0, v); }
  });
  /* FBEOD: las 2 sesiones se repiten ~1.75 veces por semana (cada 48 h) */
  if(sc.fixed === 'fbeod') for(const m in planned) planned[m] *= 1.75;
  const per = sc.fixed === 'fbeod' ? 1.75 : 1;
  /* cobertura semanal por músculo: series directas, frecuencia y estado frente a tu rango */
  const coverage = {}, all0 = days.flatMap(d => d.ex);
  for(const m of CORE.concat(EXTRA_MUSCLES.filter(m => planned[m]))){ const v = I.vol[m], pl = planned[m] || 0, freq = days.filter(d => d.ex.some(e => e.m === m)).length * (sc.fixed === 'fbeod' ? 1.75 : 1);
    const direct = all0.some(e => e.m === m);
    const own = all0.reduce((a, e) => a + (e.m === m ? e.sets : 0), 0) * per;
    coverage[m] = {sets: pl, own, indirect: ((planned[m] || 0) - own) * 2, peak: peak[m] || 0, freq: Math.round(freq * 10) / 10, min: v.min, max: v.max, direct, status: v.off ? 'fuera' : v.n && Math.abs(own - v.n) < 1 ? 'en rango' : !direct ? (pl >= Math.max(2, v.maint) || indirectOK.includes(m) ? 'indirecto' : 'falta') : pl < v.min * .85 ? 'bajo' : pl > v.max * 1.1 ? 'alto' : 'en rango'}; }
  const all = days.flatMap(d => d.ex);
  const summary = {sets: all.reduce((a, e) => a + e.sets, 0), minutes: Math.round(days.reduce((a, d) => a + d.min, 0) / days.length), complete: CORE.every(m => I.vol[m].off || all.some(e => e.m === m) || indirectOK.includes(m) || (planned[m] || 0) >= Math.max(2, I.vol[m].maint)),
    inRange: CORE.filter(m => coverage[m].status === 'en rango').length, muscles: CORE.filter(m => !I.vol[m].off).length, score: Math.round(all.reduce((a, e) => a + (e.score || 0), 0) / Math.max(1, all.length)),
    machines: Math.round(all.filter(e => isMachine({n: e.n})).length / Math.max(1, all.length) * 100), stretch: all.filter(e => e.t === 's').length};
  return {planned, coverage, summary};
}
const ORDER = {c: 1, s: 2, i: 3};
const TMP = {lento: '4-1-1-0', pausa: '3-2-1-0', natural: '2-0-1-0'};
const rirText = r => `RIR ${r[0] === r[1] ? r[0] : r[0] + '–' + r[1]}`;
/* reps, RIR, descanso y notas de un ejercicio: lo que eligió la persona, luego la escuela, luego lo automático */
function dressOf(e, sets, main, {p, I, sc, RT}){
  const m = e.m, neck = m === 'cuello', hold = /isom[eé]tric/i.test(e.n), small = (SMALL.includes(m) || EXTRA_MUSCLES.includes(m)) && e.t !== 'c', auto = small ? RT.small : RT[e.t];
  const reps = hold ? '20–30' : p.rep === 'propio' && p.repx[e.t] || (REPS_PREF[p.rep] && !(main && p.goal === 'fuerza') ? auto : neck ? '15–20' : sc.reps || (main ? (p.goal === 'fuerza' ? '3–5' : sc.heavy ? '5–8' : '4–6') : auto));
  const rir = neck ? rirText(NECK_RIR) : p.rirm !== 'std' ? rirText(e.t === 'c' ? I.rir : I.rirIso) : sc.rir || (sc.sets ? 'RIR 0–1' : main ? 'RIR 1–2' : rirText(e.t === 'c' ? I.rir : I.rirIso));
  const rest = p.rest === 'corto' ? (e.t === 'c' ? '90 s' : '60–90 s') : p.rest === 'largo' ? (e.t === 'c' ? '3–5 min' : '2–3 min') : main ? '3–4 min' : e.t === 'c' ? '2–3 min' : '1.5–2 min';
  const tip = neck ? (hold ? 'Mantén la presión en segundos sin llegar al fallo.' : 'Usa un movimiento controlado y deja repeticiones en reserva.') : hold ? 'Son segundos de presión sostenida, no repeticiones.' : sc.sets ? 'Llega con 1–2 series de aproximación y cuida que cada serie efectiva sea dura.' : main ? 'Top set pesado y luego 1–2 series de apoyo con −10 % de carga.' : e.t === 's' ? 'Baja controlado hasta el estiramiento; parciales estirados al final de la última serie.' : e.t === 'i' ? 'Controla la última serie y respeta las repeticiones en reserva.' : 'Rango completo y controlado.';
  const [lo, hi] = String(reps).split('–'), prog = hold ? '' : hi ? `Doble progresión: cuando llegues a ${hi} reps en todas las series con el RIR indicado, sube la carga ~2.5–5 % y vuelve a ${lo}.` : '';
  return Object.assign({n: e.n, m, h: e.h, t: e.t, sets, reps, rir, rest, tip, prog}, p.rest ? {rs: p.rest === 'corto' ? (e.t === 'c' ? 90 : 75) : e.t === 'c' ? 240 : 150} : {});
}
function principal(e, t, first, p, sc){
  const lift = liftOf(p);
  return (lift === 'barra' && e.k) || (p.goal !== 'hipertrofia' && lift === 'maq' && t === 'c' && e.t === 'c' && first) || (sc.heavy && e.t === 'c' && !SMALL.includes(e.m));
}
function prescription(e, profile, sets = 1, first = true){
  const I = individual(profile), p = I.p, sc = SCHOOLS[p.school] || SCHOOLS.sbl;
  if(!allowedFor(p)(e)) return null;
  return dressOf(e, sets, principal(e, e.t, first, p, sc), {p, I, sc, RT: REPS_PREF[p.rep] || REPS[p.goal] || REPS.hipertrofia});
}
const zoneMs = m => LOWER.includes(m) || m === 'cadera' ? LOWER.concat('cadera') : m === 'abdomen' || m === 'erectores' ? null : UPPER.concat('manguito', 'serrato', 'cuello');
/* qué tan natural es sumar un músculo a un día: ya está, o es de su zona */
const homeScore = (d, m) => { const z = zoneMs(m); return (d.ex.some(e => e.m === m) ? 100 : 0) + (z ? d.ex.filter(e => z.includes(e.m)).length * 5 : 5); };
/* split armado por la persona: cada músculo recibe los huecos que pide su volumen */
function ownSplit(cs, I, p){ const freq = {}, seen = {}; cs.forEach(d => d.m.forEach(m => freq[m] = (freq[m] || 0) + 1));
  return {id: 'mio', days: cs.length, name: 'Mi split', why: 'Lo armaste tú, día por día.', d: cs.map(d => D(d.name, d.m.flatMap(m => { const n = Math.max(1, Math.min(4, Math.round((I.vol[m].start * (I.vol[m].n ? 1 : .8)) / freq[m] / (+p.spe || 3)))); return Array.from({length: n}, () => { const i = seen[m] = seen[m] || 0; seen[m]++; return [m, ['c', 's', 'i'][i % 3]]; }); })))}; }
/* aplica a los huecos lo elegido por músculo (fuera, días por semana, accesorios) y la mezcla de compuestos y aislados */
function shapeSlots(defs, p, I, per){
  for(const d of defs) d.slots = d.slots.filter(([m]) => !I.vol[m].off).map(([m, t]) => [m, (p.iso === 'iso' || p.iso === 'solo') && t === 'c' ? 's' : p.iso === 'comp' && t !== 'c' ? 'c' : t]);
  for(const [m, u] of Object.entries(p.mus)){ if(I.vol[m].off) continue;
    const has = () => defs.map((d, i) => d.slots.some(x => x[0] === m) ? i : -1).filter(i => i >= 0), want = Math.min(defs.length, u.f ? Math.max(1, Math.round(u.f / per)) : has().length || (EXTRA_MUSCLES.includes(m) || u.n ? 2 : 0)), z = zoneMs(m), N = defs.length;
    while(has().length > want){ const h = has(); defs[h[h.length - 1]].slots = defs[h[h.length - 1]].slots.filter(x => x[0] !== m); }
    while(has().length < want){ const h = has(), gap = i => Math.min(N, ...h.map(j => Math.min(Math.abs(i - j), N - Math.abs(i - j)))), v = i => gap(i) * 10 + (z ? defs[i].slots.filter(x => z.includes(x[0])).length * 4 : 0) - defs[i].slots.length;
      const i = defs.map((_, k) => k).filter(k => !h.includes(k)).sort((a, b) => v(b) - v(a))[0]; defs[i].slots.push([m, p.iso === 'comp' ? 'c' : h.length % 2 ? 'i' : 's']); } }
}
const rawWeek = days => { const w = {}; days.forEach(d => d.ex.forEach(e => { w[e.m] = (w[e.m] || 0) + e.sets; e.h.forEach(h => w[h] = (w[h] || 0) + e.sets * .5); })); return w; };
/* llena el tiempo (o el número de ejercicios pedido) con el músculo que va más atrás de su objetivo: primero ejercicios nuevos, luego series */
function fillDays({p, I, sc, days, lens, per, used, own, split, choose, mark, dress, target, perExMax}){
  const CORE = Object.keys(MUSCLES).filter(m => !EXTRA_MUSCLES.includes(m)), limit = p.fill || p.vol === 'mrv' ? 1.5 : 1, top = +p.exn || EX_MAX, soft = +p.exn || (lens === 'nicho' ? 12 : 9), one = +p.spe || sc.sets || 2, maxSets = +p.spe || (sc.sets ? 2 : perExMax), dead = new Set();
  const full = /^fb/.test(split.id) && !own;
  for(let g = 0; g < 400; g++){ const w = rawWeek(days), opts = [];
    days.forEach((d, di) => { const short = p.exn && d.ex.length < top, left = +p.minutes - dayMinutes(d.ex); if(left < 2 && !short) return;
      for(const m of new Set(d.ex.map(e => e.m).concat(full ? CORE : []))){ if(dead.has(di + m) || I.vol[m].off || I.vol[m].n) continue; const r = (w[m] || 0) * per / target(m), day = d.ex.reduce((a, e) => a + (e.m === m ? e.sets : 0), 0);
        if((r < limit && day < 8) || short) opts.push({d, di, m, r: r + day * .02, short, left}); } });
    if(!opts.length) break; const {d, di, m, short, left} = opts.sort((a, b) => a.r - b.r)[0], mine = d.ex.filter(e => e.m === m), more = mine.filter(e => e.sets < maxSets).sort((a, b) => a.sets - b.sets)[0];
    const add = () => { if(d.ex.length >= top) return false; const e = choose(m, ['s', 'i', 'c'][mine.length % 3], mine.length + 1, d.ex); if(!e || e.m !== m || used.has(e.n)) return false;
      const x = dress(e, one), cost = dayMinutes([x]) - 5; if(!short && cost > left + 2) return false; mark(e); d.ex.push(x); return true; };
    if((d.ex.length < soft || !more) && add()) continue; if(more && left >= 2){ more.sets++; continue; } if(!add()) dead.add(di + m); }
}
/* quita ejercicios de un día: primero los que repiten músculo en la semana, nunca los fijos mientras haya otro */
function dropOne(d, days){ const cnt = m => days.reduce((a, x) => a + x.ex.filter(e => e.m === m).length, 0);
  const mus = days.mus || {}, cost = e => (e.fixed ? 1000 : 0) + (mus[e.m] ? 500 : 0) + (cnt(e.m) > 1 ? 0 : 100) + (EXTRA_MUSCLES.includes(e.m) ? 0 : (SIZE[e.m] || 1) * 40) - ORDER[e.t] * 3, k = d.ex.map((e, i) => i).sort((a, b) => cost(d.ex[a]) - cost(d.ex[b]) || b - a)[0]; d.ex.splice(k, 1); }
function fitCount({p, days, perExMax, I, per, target}){ for(const d of days) while(d.ex.length > +p.exn) dropOne(d, days);
  /* con menos ejercicios, las series que faltan se suman a los que quedaron, si caben */
  for(let g = 0; g < 200 && !p.spe; g++){ const w = rawWeek(days), x = days.flatMap(d => dayMinutes(d.ex) + 3 <= +p.minutes ? d.ex.filter(e => e.sets < perExMax && !I.vol[e.m].n && (w[e.m] || 0) * per < target(e.m)) : []).sort((a, b) => w[a.m] / target(a.m) - w[b.m] / target(b.m))[0]; if(!x) break; x.sets++; } }
/* sesiones muy cortas o series fijas: si ni con el mínimo de series cabe, sale un ejercicio */
function fitTime({p, days, lens, sc}){ if(!p.spe && +p.minutes > 40) return; const lo = +p.spe || (sc.sets || lens === 'nicho' ? 1 : 2);
  for(const d of days) while(d.ex.length > (+p.exn || 2) && dayMinutes(d.ex.map(e => Object.assign({}, e, {sets: Math.min(e.sets, lo)}))) > +p.minutes + 5) dropOne(d, days); }
/* series directas exactas en los músculos donde la persona escribió un número */
function exactSets({p, I, days, per, used, choose, mark, dress}){
  for(const m of Object.keys(p.mus)){ const n = I.vol[m].n; if(!n) continue; const want = Math.max(1, Math.round(n / per)), all = () => days.flatMap(d => d.ex.filter(e => e.m === m)), sum = () => all().reduce((a, e) => a + e.sets, 0), soft = +p.spe || 4;
    for(let g = 0; sum() < want && g < 80; g++){ const x = all().sort((a, b) => a.sets - b.sets)[0]; if(x && x.sets < soft){ x.sets++; continue; }
      const spots = days.filter(d => d.ex.length < (+p.exn || EX_MAX) && (!p.mus[m].f || !x || d.ex.some(e => e.m === m))).sort((a, b) => homeScore(b, m) - homeScore(a, m) || a.ex.filter(e => e.m === m).length - b.ex.filter(e => e.m === m).length), d = spots[0], e = d && choose(m, 'i', all().length, d.ex);
      if(e && e.m === m && !used.has(e.n)){ mark(e); d.ex.push(dress(e, 1)); } else if(x && x.sets < SETS_MAX) x.sets++; else break; }
    while(sum() > want){ const x = all().sort((a, b) => b.sets - a.sets)[0]; if(x.sets > 1) x.sets--; else { const d = days.find(y => y.ex.includes(x)); d.ex.splice(d.ex.indexOf(x), 1); } } } }
function sortDay(d, p){ const first = {}; d.ex.forEach((e, i) => { if(!(e.m in first)) first[e.m] = i; });
  const key = e => p.ord === 'pre' ? (e.t === 'c' ? 100 : 0) + (e.m === p.prio ? 0 : 10) : first[e.m] * 10 + (ORDER[e.t] || 2); d.ex = d.ex.map((e, i) => [e, key(e) + i / 100]).sort((a, b) => a[1] - b[1]).map(x => x[0]); }
/* ¿se cumplió cada filtro? Solo lista los que la persona cambió, con la cuenta real */
function filterCheck(plan){ const p = plan.profile, all = plan.days.flatMap(d => d.ex), L = all.map(e => libOf(e.n)).filter(Boolean), out = [], N = plan.days.length;
  const add = (name, ok, why) => out.push({name, ok: !!ok, why}), label = (k, v) => (PICK.find(x => x[0] === k)[3].find(x => x[0] === v) || [, v])[1], share = (name, f, need = .6) => { const n = L.filter(f).length; add(name, n >= L.length * need, `${n} de ${L.length} ejercicios.`); };
  for(const k of ['rare', 'curve', 'uni', 'iso', 'dif', 'mount']) if(p[k] && FIT[k](L[0] || LIB[0], p[k]) !== null) share(`${PICK.find(x => x[0] === k)[2]}: ${label(k, p[k]).toLowerCase()}`, e => FIT[k](e, p[k]), k === 'uni' && p.uni === 'uni' ? .4 : k === 'dif' || k === 'mount' ? .8 : p.iso === 'solo' && k === 'iso' ? .95 : p.iso === 'comp' && k === 'iso' ? .45 : .55);
  if(p.prefer !== 'maquinas' && KIND[p.prefer] && kindOf(p)) share(`Preferir ${({libre: 'peso libre', poleas: 'poleas', corporal: 'peso corporal'})[p.prefer]}`, KIND[p.prefer], p.prefer === 'corporal' ? .4 : .55);
  if(p.exn){ const n = plan.days.filter(d => d.ex.length === +p.exn).length; add(`${p.exn} ejercicios por sesión`, n === N, `${n} de ${N} días.`); }
  if(p.spe){ const n = all.filter(e => e.sets === +p.spe).length; add(`${p.spe} series por ejercicio`, n >= all.length * .9, `${n} de ${all.length} ejercicios.`); }
  if(p.fill){ const lo = Math.min(...plan.days.map(d => d.min)); add(`Llenar ${p.minutes} min`, lo >= +p.minutes * .85, `El día más corto dura ~${lo} min.`); }
  for(const [m, u] of Object.entries(p.mus)){ const c = plan.coverage[m] || {own: 0, freq: 0}; if(u.lv === 'no' && !u.n) add(`Sin ${MUSCLES[m].toLowerCase()}`, !c.own, c.own ? 'Quedó un ejercicio.' : 'Solo recibe trabajo indirecto.');
    if(u.n) add(`${MUSCLES[m]}: ${u.n} series`, Math.abs(c.own - u.n) < 1, `Lleva ${c.own} directas por semana.`); if(u.f && u.lv !== 'no') add(`${MUSCLES[m]}: ${u.f} ${u.f === 1 ? 'día' : 'días'}`, Math.round(c.freq) === u.f, `Se entrena ${c.freq} ${c.freq === 1 ? 'vez' : 'veces'} por semana.`); }
  if(p.fav.length){ const miss = p.fav.filter(n => !all.some(e => e.n === n)); add('Tus ejercicios fijos', !miss.length, miss.length ? `No entró: ${miss.join(', ')}.` : 'Están todos.'); }
  if(p.fn.length){ const miss = p.fn.filter(id => !all.some(e => actionsOf(e.n).some(a => a.id === id))).map(id => ACTIONS.find(a => a.id === id).name.toLowerCase()); add('Funciones que pediste', !miss.length, miss.length ? `Falta: ${miss.join(', ')}.` : 'Están todas.'); }
  return out; }
function generate(profile){
  const I = individual(profile), p = I.p, lvl = +p.level; let sc = SCHOOLS[p.school] || SCHOOLS.sbl;
  /* tu split manda: uno armado por ti, uno elegido de la lista o el de la escuela */
  const own = p.mysplit === 'own' && p.cs.length ? p.cs : null, mine = own ? null : SPLITS.find(s => s.id === p.mysplit && s.days === +p.days);
  if(own || mine) sc = Object.assign({}, sc, {fixed: '', split: null}); if(own) p.days = own.length;
  const split = (own && ownSplit(own, I, p)) || mine || schoolSplit(sc, +p.days) || SPLITS.find(s => s.id === p.split && s.days === +p.days) || splitsFor(p.days)[0] || SPLITS[3];
  /* huecos por día: la maximalista duplica brazos, hombro y prioridad con un segundo ejercicio de otra función; natural de competencia suma serrato */
  const ALT = {c: 's', s: 'i', i: 's'};
  /* con el músculo ya en 2 días o más, el extra solo va a un día de su misma zona y sin días vecinos que lo repitan */
  const hasPrio = d => !!d && d.slots.some(x => x[0] === p.prio), zoneOf = m => LOWER.includes(m) ? 'l' : UPPER.includes(m) ? 'u' : '';
  const prioFits = di => split.d.filter(hasPrio).length < 2 || (split.d[di].slots.some(x => zoneOf(x[0]) === zoneOf(p.prio)) && !hasPrio(split.d[di - 1]) && !hasPrio(split.d[di + 1]));
  const dayDefs = split.d.map((d, di) => {
    let slots = d.slots.slice(); if(own) return {name: d.name, slots};
    if(sc.double){ const extra = []; for(const [m, t] of slots) if(['biceps', 'triceps', 'deltoides', p.prio].includes(m) && slots.filter(x => x[0] === m).length === 1 && !extra.some(x => x[0] === m)) extra.push([m, ALT[t]]); slots = slots.concat(extra); }
    if(sc.serrato && di === 0 && !slots.some(x => x[0] === 'serrato')) slots.push(['serrato', 'i']);
    if(p.prio && !sc.sets && !slots.some(x => x[0] === p.prio) && di % 2 === 1 && prioFits(di)) slots.push([p.prio, 's']); /* prioridad: un hueco extra en días alternos */
    return {name: d.name, slots};
  });
  const per = sc.fixed === 'fbeod' ? 1.75 : 1; shapeSlots(dayDefs, p, I, per);
  const slots = {}; dayDefs.forEach(d => d.slots.forEach(([m]) => slots[m] = (slots[m] || 0) + 1));
  const indirect = {triceps: .3, biceps: .25, deltoides: .15, gluteos: .3, aductores: .4, 'espalda-media': .3};
  const lens = lensOf(p), done = new Set(), used = new Set(), seen = {}, mult = sc.vol || 1;
  const cap = Math.min(lvl === 0 && !p.exn && !p.spe && !p.fill ? 16 : 99, Math.max(6, Math.floor(+p.minutes / 3.2)));
  const perExMax = +p.spe || (lvl === 0 ? 3 : sc.heavy ? 4 : 5), keep = +p.spe || 1;
  /* las escuelas de una serie crecen con más ejercicios (y luego una segunda serie) cuando pides nicho, volumen alto o llenar el tiempo */
  const grow = !!(p.fill || p.exn || (sc.sets && lvl > 0 && (lens !== 'universal' || p.vol === 'mrv')));
  const RT = REPS_PREF[p.rep] || REPS[p.goal] || REPS.hipertrofia, ok = allowedFor(p), missing = new Set(), favs = p.fav.map(libOf).filter(e => ok(e) && !I.vol[e.m].off);
  const dress = (e, sets, main) => dressOf(e, sets, main, {p, I, sc, RT});
  const choose = (m, t, i, today) => { const f = favs.filter(e => e.m === m && !used.has(e.n)).sort((a, b) => (b.t === t) - (a.t === t))[0];
    const choice = f || (lens !== 'universal' && pickFn(m, t, p, used, i, done, lens)) || pick(m, t, p, used, i, today);
    if(!choice) missing.add(m); return choice; };
  const mark = e => { used.add(e.n); actionsOf(e.n).forEach(a => done.add(a.id)); };
  const target = m => (I.vol[m] ? I.vol[m].start : 6) * mult;
  const days = dayDefs.map(d => { const today = [];
    let ex = d.slots.map(([m, t]) => {
      const i = seen[m] = (seen[m] || 0); seen[m]++;
      const e = choose(m, t, i, today); if(!e || today.includes(e)) return null; /* ya no quedan ejercicios distintos de ese músculo */ mark(e); today.push(e);
      const direct = target(m) * (1 - (indirect[m] || 0));
      const sets = +p.spe || (sc.sets ? sc.sets + (sc.prio2 && m === p.prio ? 1 : 0) : Math.max(2, Math.min(EXTRA_MUSCLES.includes(m) && !p.mus[m] ? 2 : perExMax, Math.round(direct / slots[m]))));
      const main = principal(e, t, i === 0, p, sc);
      return Object.assign(dress(e, sets, main), favs.includes(e) ? {fixed: true} : {});
    }).filter(Boolean);
    /* orden: prioridad primero, luego compuestos, estirados y aislados (lo que va primero rinde más) */
    ex = ex.map((e, i) => ({e, k: (e.m === p.prio ? 0 : ORDER[e.t] || 2) * 100 + i})).sort((a, b) => a.k - b.k).map(x => x.e);
    /* tope por músculo en una sesión: ~8 series directas (más rinde poco; se reparte en otro día) */
    const perM = {}; ex.forEach(e => { perM[e.m] = (perM[e.m] || 0) + e.sets; });
    for(const [m, v] of Object.entries(perM)) if(v > 8){ let over = v - 8; for(const e of ex.filter(x => x.m === m).reverse()) while(over > 0 && e.sets > keep && !p.mus[m]){ e.sets--; over--; } }
    return {name: d.name, ex};
  });
  /* recorte por tiempo: quita series del músculo más pasado de su objetivo semanal (no siempre a los aislados) */
  const weekOf = () => { const w = {}; days.forEach(d => d.ex.forEach(e => { w[e.m] = (w[e.m] || 0) + e.sets; e.h.forEach(h => w[h] = (w[h] || 0) + e.sets * .5); })); return w; };
  /* al recortar, el músculo prioritario cede al final */
  const spare = list => { const o = list.filter(e => e.m !== p.prio); return p.prio && o.length ? o : list; };
  for(const d of days){
    let total = d.ex.reduce((a, e) => a + e.sets, 0);
    for(let g = 0; total > cap && g < 80; g++){
      const w = weekOf(), cand = spare(d.ex.filter(e => e.sets > (+p.spe || (sc.sets ? 1 : 2)) && !I.vol[e.m].n)); if(!cand.length) break;
      const e = cand.reduce((a, b) => (w[b.m] / target(b.m)) > (w[a.m] / target(a.m)) ? b : a); e.sets--; total--;
    }
    /* si aún sobra tiempo, se quita el último ejercicio cuyo músculo ya se entrena en otro lado: la rutina nunca pierde un músculo */
    while(total > cap && !p.exn && d.ex.length > 4){ const cnt = m => days.reduce((a, dd) => a + dd.ex.filter(x => x.m === m).length, 0);
      const k = d.ex.map((e, i) => i).reverse().find(i => !d.ex[i].fixed && cnt(d.ex[i].m) > 1); if(k === undefined) break; total -= d.ex[k].sets; d.ex.splice(k, 1); }
  }
  /* balance semanal: quita series a los músculos por encima de su máximo y suma a los que quedan bajo su mínimo (si cabe en el tiempo) */
  const lim = m => I.vol[m] ? {lo: I.vol[m].min * mult, hi: I.vol[m].max * mult} : null, floor = +p.spe || (sc.sets ? 1 : 2);
  for(let pass = 0; pass < 60; pass++){
    const w = weekOf(); let changed = false;
    for(const m of Object.keys(w)){ const L = lim(m); if(!L || I.vol[m].n || I.vol[m].off) continue;
      if(w[m] > L.hi + .25 && !(m === p.prio && days.reduce((a, d) => a + d.ex.reduce((x, e) => x + (e.m === m ? e.sets : 0), 0), 0) <= L.lo)){ const own = days.flatMap(d => d.ex.filter(e => e.m === m)).filter(e => e.sets > keep).sort((x, y) => (ORDER[y.t] - ORDER[x.t]) || (y.sets - x.sets)); if(own[0]){ own[0].sets--; changed = true; } }
      else if(!sc.sets && w[m] < L.lo - .25){ for(const d of days){ const tot = d.ex.reduce((x, e) => x + e.sets, 0); const e = d.ex.filter(x => x.m === m && x.sets < perExMax).sort((x, y) => x.sets - y.sets)[0]; if(e && tot < cap){ e.sets++; changed = true; break; } } }
    }
    if(!changed) break;
  }
  /* rutina completa: los 13 músculos principales se entrenan cada semana. Si alguno quedó fuera, se agrega en el día que mejor le queda */
  const added = [], indirectOK = [], CORE = Object.keys(MUSCLES).filter(m => !EXTRA_MUSCLES.includes(m));
  const wk0 = weekOf(), covered = m => days.some(d => d.ex.some(e => e.m === m)) || (wk0[m] || 0) >= Math.max(2, I.vol[m].maint);
  for(const m of CORE){
    /* cuenta como cubierto si tiene ejercicio propio o suficiente trabajo indirecto (p. ej. antebrazo con los jalones, aductores con sentadilla profunda: Kubo 2019) */
    if(covered(m) || own || I.vol[m].off) continue;
    /* principiante: antebrazo y aductores se cubren con el trabajo indirecto (agarre en jalones y remos; sentadilla profunda: Kubo 2019) para no pasar su tope de 16 series */
    if(lvl === 0 && ((m === 'antebrazo' && days.some(d => d.ex.some(e => ['dorsales', 'espalda-media'].includes(e.m)))) || (m === 'aductores' && days.some(d => d.ex.some(e => ['cuadriceps', 'gluteos'].includes(e.m) && e.t === 'c'))))){ indirectOK.push(m); continue; }
    const zone = UPPER.includes(m) ? UPPER : LOWER.includes(m) ? LOWER : null;
    const fit = d => (zone ? d.ex.filter(e => zone.includes(e.m)).length : 1) * 10 - d.ex.reduce((a, e) => a + e.sets, 0) / 4;
    const d = days.slice().sort((a, b) => fit(b) - fit(a))[0]; if(!d) continue;
    const e = choose(m, m === 'abdomen' || m === 'pantorrillas' ? 's' : 'i', 0); if(!e) continue; mark(e);
    const sets = +p.spe || sc.sets || (lvl <= 1 ? 2 : Math.max(2, Math.min(3, Math.round(I.vol[m] ? I.vol[m].min * mult : 4))));
    d.ex.push(Object.assign(dress(e, sets), {rest: p.rest ? dress(e, 1).rest : '1.5–2 min', tip: 'Agregado para que la rutina cubra todos los músculos.', prog: '', added: true}));
    /* el día no pasa su tope: se le quita una serie al ejercicio con más series */
    const top = lvl === 0 ? 16 : cap + 3;
    for(let g = 0; g < 20 && d.ex.reduce((x, y) => x + y.sets, 0) > top; g++){ const big = d.ex.filter(x => !x.added && x.sets > floor).sort((x, y) => y.sets - x.sets)[0]; if(!big) break; big.sets--; }
    added.push(MUSCLES[m]);
  }
  /* tus ejercicios fijos y las funciones que pediste entran siempre */
  const inDay = (e, extra) => { const d = days.slice().sort((a, b) => homeScore(b, e.m) - homeScore(a, e.m) || a.ex.length - b.ex.length)[0]; mark(e); d.ex.push(Object.assign(dress(e, +p.spe || sc.sets || 2), {fixed: true}, extra)); };
  favs.filter(e => !used.has(e.n)).forEach(e => inDay(e, {tip: 'Lo pediste como fijo.'}));
  const noFn = []; for(const id of p.fn){ if(done.has(id)){ const a = ACTIONS.find(x => x.id === id), x = days.flatMap(d => d.ex).find(y => a.ex.includes(y.n)); if(x) x.fixed = true; continue; }
    const a = ACTIONS.find(x => x.id === id), top = l => a.ex.map(libOf).filter(e => e && !used.has(e.n) && usable(p, l)(e)).sort((x, y) => (y.m === a.m) - (x.m === a.m) || fnValue(y, p, done, lens) - fnValue(x, p, done, lens))[0], e = top(lens) || top('nicho');
    if(e) inDay(e, {tip: `Cubre ${a.name.toLowerCase()}, la función que pediste.`}); else noFn.push(a.name.toLowerCase()); }
  if(lens !== 'universal' && (!sc.sets || grow)) spread(days, p, lens, {used, done, I, dress, min: +p.spe || sc.sets});
  const X = {p, I, sc, days, lens, per, lvl, used, own, split, choose, mark, dress, target, perExMax};
  days.mus = p.mus; if(grow) fillDays(X); if(p.exn) fitCount(X); fitTime(X); exactSets(X);
  delete days.mus; if(p.ord) days.forEach(d => sortDay(d, p));
  /* cambios de ejercicio elegidos por la persona: "día-índice" → nombre */
  const rejected = [];
  if(p.swaps) for(const [k, n] of Object.entries(p.swaps)){
    const [di, ei] = k.split('-').map(Number), day = days[di], old = day && day.ex[ei], L = libOf(n);
    if(!old || !ok(L) || L.m !== old.m){ rejected.push(n); continue; }
    const first = !day.ex.slice(0, ei).some(x => x.m === L.m);
    day.ex[ei] = Object.assign(dress(L, old.sets, principal(L, L.t, first, p, sc)), {changedFrom: old.n});
  }
  /* Las superseries pueden mover el ejercicio después de resolver el cambio. */
  days.forEach((d, di) => d.ex.forEach((e, ei) => e.swapKey = di + '-' + ei));
  /* detalle técnico de cada ejercicio: tempo, clave de técnica, técnica de intensidad y calentamiento del primer compuesto del día */
  days.forEach(d => { let warmed = false;
    d.ex.forEach(e => { const L = libOf(e.n); e.tempo = TMP[p.tmp] || TEMPO[e.t] || '2-0-1-0'; e.cue = (cue(e.n) || {}).cue || ''; e.score = L ? score(L).score : 0;
      e.tech = e.m !== 'cuello' && p.tech && TECH[p.tech] && lvl >= 1 && !sc.sets && e.t !== 'c' && isMachine(L || {n: e.n}) ? TECH[p.tech] : '';
      if(p.warm !== '' && !warmed && e.t === 'c'){ e.warm = sc.sets ? '2 series de aproximación: 60 % × 5 y 80 % × 2' : '3 series de aproximación: 50 % × 8, 70 % × 5 y 85 % × 2 (no cuentan como volumen)'; warmed = true; } });
    d.warm = p.warm === '' ? '' : `5 min de bici, elíptica o remo suave y 2 series ligeras del primer ejercicio${d.ex.some(e => UPPER.includes(e.m)) ? '; para el torso, rotaciones externas con banda' : ''}.`; });
  if(p.ss === '1') days.forEach(d => pairSupersets(d.ex));
  days.forEach(d => { d.min = dayMinutes(d.ex); });
  /* tope real por tiempo (análisis maestro #12): si el día estimado pasa tus minutos + 5, se quitan series al músculo más pasado de su objetivo;
     nunca se baja de 2 series (1 en escuelas de una serie) ni se quita un ejercicio, así la rutina sigue completa */
  const wk = weekOf(), flo = +p.spe || (sc.sets || lens === 'nicho' ? 1 : 2);
  for(const d of days){ for(let g = 0; d.min > +p.minutes + 5 && g < 60; g++){
    const wNow = weekOf(), dir = m => days.some(dd => dd.ex.some(x => x.m === m)), keeps = e => e.h.every(h => dir(h) || !I.vol[h] || (wNow[h] || 0) - .5 >= Math.max(2, I.vol[h].maint));
    const cand = spare(d.ex.filter(e => e.sets > flo && !I.vol[e.m].n && keeps(e))); if(!cand.length) break;
    const e = cand.reduce((a, b) => ((wk[b.m] || 0) / target(b.m)) > ((wk[a.m] || 0) / target(a.m)) ? b : a);
    e.sets--; wk[e.m] = (wk[e.m] || 0) - 1; d.min = dayMinutes(d.ex); } }
  const paired = []; if(!p.ss && (!sc.sets || grow)) for(const d of days) if(d.min > +p.minutes + 5){ pairSupersets(d.ex); d.min = dayMinutes(d.ex); if(d.ex.some(e => e.ss)) paired.push(d.name); }
  /* ajustes del siguiente bloque (rutina viva): ±series por músculo según tu historial en Astra */
  if(p.adj && typeof p.adj === 'object') for(const [m, n] of Object.entries(p.adj)){ const own = days.flatMap(d => d.ex.filter(e => e.m === m)); if(!own.length) continue;
    for(let k = 0; k < Math.abs(+n || 0) && k < 3; k++){ if(n > 0){ const e = own.slice().sort((x, y) => x.sets - y.sets)[0]; if(e.sets < perExMax + 1) e.sets++; } else { const e = own.slice().sort((x, y) => y.sets - x.sets)[0]; if(e.sets > 1) e.sets--; } } }
  if(p.adj) days.forEach(d => { d.min = dayMinutes(d.ex); });
  const {planned, coverage, summary} = tally(days, I, sc, indirectOK);
  const meso = mesoOf(p);
  const warn = [];
  if(missing.size) warn.push(`Sin alternativa compatible para ${[...missing].map(m => MUSCLES[m]).join(', ')}. Revisa equipo, molestias y ejercicios vetados.`);
  if(rejected.length) warn.push(`Cambio incompatible con la posición, el equipo, las molestias o los vetos. Se omitió ${rejected.join(', ')}.`);
  const one = sc.sets && days.every(d => d.ex.every(e => e.sets === 1 || e.m === p.prio));
  if(one && !grow) warn.push('Con 1 serie por ejercicio el volumen semanal queda por debajo de lo que maximiza el crecimiento (Pelland 2025). Si te sobra tiempo, sube a 2 series en tus músculos prioritarios.');
  const longDays = days.filter(d => d.min > +p.minutes + 10); if(longDays.length) warn.push(`${longDays.map(d => d.name).join(', ')}: ~${Math.max(...longDays.map(d => d.min))} min, más que tus ${p.minutes}. ${p.ss === '1' ? 'Sube los minutos o baja un día de series.' : 'Activa las superseries para ahorrar tiempo o sube los minutos.'}`);
  if(paired.length) warn.push(`Para caber en tus ${p.minutes} min, ${paired.join(', ')} usa${paired.length > 1 ? 'n' : ''} superseries de músculos opuestos: ahorran cerca de un tercio del tiempo con resultados parecidos.`);
  if(p.pain) warn.push(`Molestias marcadas (${[...String(p.pain)].map(z => PAIN[z] && PAIN[z].name).filter(Boolean).join(', ')}): se evitan los ejercicios que más cargan esa zona. Entrena en rangos sin dolor; si la molestia sigue o empeora, consulta a un profesional.`);
  if(lvl === 0 && sc.vol > 1) warn.push('Para principiante, el volumen alto es más del necesario: con menos ya creces casi al máximo.');
  if(noFn.length) warn.push(`Sin ejercicio posible con tu equipo y molestias para: ${noFn.join(', ')}.`);
  if(lvl === 0 && p.rare === 'raros') warn.push('Pediste ejercicios especializados siendo principiante. Se respeta, pero cada montaje nuevo cuesta semanas de aprendizaje: con los conocidos progresas más fácil.');
  if(own && !summary.complete) warn.push(`Tu split deja sin trabajo suficiente: ${Object.entries(coverage).filter(([, c]) => c.status === 'falta').map(([m]) => MUSCLES[m]).join(', ') || 'algún músculo'}.`);
  if(added.length) warn.push(`Para que la rutina esté completa se agregó ${added.join(', ')}: tu split no lo incluía.`);
  if(+p.level === 0 && p.lens && p.lens !== 'universal') warn.push('La selección por función o por región espera: en tus primeros 6 meses creces igual con pocos movimientos bien hechos. El plan usa el criterio general; cambia cuando subas de nivel.');
  if(lens === 'nicho') warn.push('Especificidad máxima: cubre más regiones con ejercicios más precisos. Es lógica biomecánica (evidencia C–D); ningún ensayo muestra que la rutina completa gane más músculo que la convencional con las mismas series.');
  if(indirectOK.length) warn.push(`${indirectOK.map(m => MUSCLES[m]).join(' y ')}: por ahora se entrena${indirectOK.length > 1 ? 'n' : ''} de forma indirecta (jalones, remos y sentadilla profunda). Agrégalo${indirectOK.length > 1 ? 's' : ''} directo cuando subas de nivel.`);
  const plan = {split, days, planned, ind: I, meso, profile: p, school: sc, warn, coverage, summary, lens, functions: functionMap(days, p)};
  plan.filters = filterCheck(plan); return plan;
}
/* ---- calendario: en qué día de la semana va cada sesión ----
   Prueba todas las formas de acomodar las sesiones y elige la que menos repite músculo en días seguidos (domingo → lunes incluido). */
const WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
function clashOf(a, b){ const load = d => { const o = {}; d.ex.forEach(e => o[e.m] = (o[e.m] || 0) + e.sets); return o; }, A = load(a), B = load(b); return Object.keys(A).filter(m => B[m] && Math.min(A[m], B[m]) >= 2 && (m !== 'deltoides' || a.ex.some(x => x.m === m && b.ex.some(y => y.m === m && patternOf(x.n) === patternOf(y.n))))); }
const CALS = new Map(); /* el reparto solo depende de la matriz de choques: al editar no se repite la búsqueda */
function calendar(plan){
  const n = plan.days.length, pack = slots => { const clashes = []; slots.forEach((s, i) => { const t = slots[(i + 1) % 7]; if(s != null && t != null){ const ms = clashOf(plan.days[s], plan.days[t]); if(ms.length) clashes.push({from: WEEK[i], to: WEEK[(i + 1) % 7], muscles: ms}); } }); return {week: WEEK.map((day, i) => ({day, session: slots[i]})), clashes}; };
  if(plan.school && plan.school.fixed === 'fbeod') return Object.assign(pack([0, null, 1, null, 0, null, null]), {alternate: true});
  const C = plan.days.map((a, i) => plan.days.map((b, j) => i === j ? 0 : clashOf(a, b).length)), key = JSON.stringify(C); let best = null, cost = Infinity; if(CALS.has(key)) return pack(CALS.get(key));
  const rec = (day, slots, left) => {
    if(day === 7){ if(left.length) return; let c = (slots[6] != null ? .07 : 0) + (slots[5] != null ? .05 : 0), last = -1, first = -1, order = -1;
      for(let i = 0; i < 7; i++){ const s = slots[i], t = slots[(i + 1) % 7]; if(s == null) continue; if(t != null) c += C[s][t] + .02; if(last >= 0) c += (i - last) * (i - last) * .01; else first = i; last = i; if(s < order) c += .01; order = s; }
      c += (7 - last + first) * (7 - last + first) * .01 + first * .003; if(c < cost - 1e-9){ cost = c; best = slots.slice(); } return; }
    if(left.length < 7 - day) rec(day + 1, slots.concat(null), left);
    left.forEach((s, k) => rec(day + 1, slots.concat(s), left.filter((_, j) => j !== k))); };
  rec(0, [], plan.days.map((_, i) => i)); if(CALS.size > 200) CALS.clear(); CALS.set(key, best); return pack(best);
}
/* ---- plan semana por semana: series y RIR de cada ejercicio, con descarga al final ----
   Las series extra van primero a los ejercicios con menos series y nunca pasan el máximo semanal del músculo. */
function weeks(plan){
  const last = plan.meso.length - 1, one = !!plan.school.sets, all = plan.days.flatMap((d, di) => d.ex.map((e, ei) => ({key: di + '-' + ei, e}))), max = m => (plan.ind.vol[m] || {max: 8}).max;
  return plan.meso.map((w, i) => { const deload = i === last, ex = {};
    for(const {key, e} of all){ const r = (String(e.rir).match(/\d+/g) || [1, 2]).map(Number), hi = Math.max(...r), lo = Math.min(...r), k = last > 1 ? i / (last - 1) : 1;
      ex[key] = {n: e.n, sets: deload ? Math.max(1, Math.ceil(e.sets / 2)) : e.sets, rir: deload ? '3–4' : String(Math.round(hi - (hi - lo) * k)), reps: e.reps}; }
    if(!deload && !one && w.factor > 1) for(const m of new Set(all.map(x => x.e.m))){ const own = all.filter(x => x.e.m === m), base = own.reduce((a, x) => a + x.e.sets, 0); let add = Math.min(Math.round(base * w.factor) - base, Math.floor(max(m) - (plan.planned[m] || base)));
      while(add-- > 0){ const x = own.slice().sort((a, b) => ex[a.key].sets - ex[b.key].sets)[0]; if(ex[x.key].sets >= 5) break; ex[x.key].sets++; } }
    return {week: w.week, deload, ex, sets: Object.values(ex).reduce((a, x) => a + x.sets, 0)}; });
}
/* ---- nota de la rutina: seis revisiones con su razón y cómo subirla. Es una lista de control propia, no una medida validada ---- */
function quality(plan){
  const S0 = plan.summary, P0 = plan.profile, cal = calendar(plan), cov = Object.entries(plan.coverage).filter(([m]) => !EXTRA_MUSCLES.includes(m)), out = [];
  const add = (id, name, max, share, why, fix) => out.push({id, name, max, raw: max * Math.max(0, Math.min(1, share)), pts: Math.round(max * Math.max(0, Math.min(1, share))), ok: share >= .9, why, fix: share >= .9 ? '' : fix});
  const low = cov.filter(([, c]) => c.status === 'bajo' || c.status === 'falta').map(([m]) => MUSCLES[m]), high = cov.filter(([, c]) => c.status === 'alto').map(([m]) => MUSCLES[m]), good = cov.filter(([, c]) => c.status === 'en rango' || c.status === 'indirecto' || c.status === 'fuera').length;
  /* una rutina a medias no gana puntos por lo que aún no tiene: las demás revisiones cuentan completas desde que cubres 40 % de tu mínimo semanal (criterio propio) */
  const fill = Math.min(1, cov.reduce((a, [, c]) => a + (c.status === 'bajo' || c.status === 'falta' ? Math.min(1, c.sets / (c.min || 1)) : 1), 0) / cov.length / .4), addF = (id, name, max, share, why, fix) => add(id, name, max, Math.max(0, Math.min(1, share)) * fill, why, share >= .9 ? 'Suma completo cuando agregues más músculos y series.' : fix);
  add('volumen', 'Volumen por músculo', 30, good / cov.length, `${good} de ${cov.length} músculos dentro de tu rango semanal.`, `${low.length ? 'Bajo: ' + low.join(', ') + '. Sube minutos o días. ' : ''}${high.length ? 'Alto: ' + high.join(', ') + '. Baja el volumen.' : ''}`);
  const dir = cov.filter(([, c]) => c.direct), twice = dir.filter(([, c]) => c.freq >= 2 || c.sets <= 6).length;
  addF('frecuencia', 'Reparto en la semana', 10, twice / Math.max(1, dir.length), `${twice} de ${dir.length} músculos se entrenan 2 o más veces, o llevan tan pocas series que una basta.`, 'Elige un split que repita los músculos grandes dos veces.');
  addF('descanso', 'Descanso entre sesiones', 15, 1 - cal.clashes.reduce((a, c) => a + c.muscles.length, 0) / 6, cal.clashes.length ? `${cal.clashes.length} ${cal.clashes.length === 1 ? 'par de días seguidos repite' : 'pares de días seguidos repiten'} músculo.` : 'Ningún músculo se repite en días seguidos.', 'Prueba un día menos o un split torso y pierna.');
  let dup = 0; const pairs = []; plan.days.forEach(d => d.ex.forEach((e, i) => d.ex.slice(0, i).forEach(x => { if(redundant(x, e)){ dup++; pairs.push(`${x.n} y ${e.n}`); } })));
  addF('variedad', 'Ejercicios sin repetir función', 15, 1 - dup / 4, dup ? `Se parecen mucho: ${pairs.slice(0, 2).join('; ')}.` : 'Cada ejercicio del día aporta algo distinto.', 'Cambia uno de los dos con «Cambiar por».');
  addF('ejercicios', 'Preferencia del motor', 15, S0.score / 65, `Preferencia media del motor, ${S0.score} de 100.`, 'Elige según comodidad y disponibilidad. La nota no predice crecimiento.');
  if(plan.functions && plan.functions.lens !== 'universal' && plan.functions.total){ const f = plan.functions, i = out.findIndex(x => x.id === 'variedad'), miss = f.list.filter(a => !a.done).map(a => a.name.toLowerCase()); out.splice(i, 1);
    addF('funciones', 'Funciones cubiertas', 15, f.done / f.total / .8, `${f.done} de ${f.total} funciones de tu nivel de especificidad tienen un ejercicio.${dup ? ' Se parecen mucho: ' + pairs.slice(0, 1).join('') + '.' : ''}`, `Faltan: ${miss.slice(0, 4).join(', ')}. Suma días o minutos.`); out.splice(i, 0, out.pop()); }
  const late = plan.days.filter(d => d.min > +P0.minutes + 5);
  addF('tiempo', 'Cabe en tu tiempo', 15, 1 - late.length / plan.days.length, late.length ? `${late.map(d => d.name).join(', ')}: pasa de tus ${P0.minutes} min.` : `Todas las sesiones caben en tus ${P0.minutes} min.`, 'Activa las superseries o sube los minutos.');
  return {score: out.reduce((a, x) => a + x.pts, 0), raw: out.reduce((a, x) => a + x.raw, 0), checks: out};
}
/* ---- rutina viva (plan maestro, fase 3): lee el historial de Astra y propone el siguiente bloque ----
   sessions: [{date: 'AAAA-MM-DD', finished, exercises: [{name, sets: [{w, u, reps, t}]}]}] (formato de Astra).
   Devuelve por músculo: series hechas por semana frente al plan y su estado; ejercicios estancados con su reemplazo; si toca descarga. */
const LB = 0.45359237;
const numOf = v => parseFloat(String(v ?? '').replace(',', '.'));
/* fuerza estimada de una serie, sumando las reps en reserva si las anotaste. Las placas y el peso corporal tienen su propia escala:
   solo se comparan con series de la misma clase (scaleOf) */
const scaleOf = st => st.u === 'pl' ? 'pl' : st.u === 'indf' || !(numOf(st.w) > 0) ? 'indf' : 'kg';
function e1rmOf(st){ const r = numOf(st.reps); if(!(r > 0)) return NaN; const k = scaleOf(st), rir = numOf(st.rir), w = k === 'indf' ? 1 : numOf(st.w) * (st.u === 'lb' ? LB : 1); return w * (1 + Math.min(r + (rir > 0 ? rir : 0), k === 'indf' ? 60 : 15) / 30); }
function adapt(profile, sessions, today){
  const plan = generate(profile), day0 = today ? new Date(today) : new Date(), DAY = 864e5;
  const ds = s => new Date(String(s.date) + 'T12:00:00');
  const recent = (sessions || []).filter(s => s && s.finished !== false && s.date && (day0 - ds(s)) / DAY <= 28 && (day0 - ds(s)) >= -DAY).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const out = {sessions: recent.length, weeks: 0, muscles: [], swaps: [], adj: {}, deload: false, notes: []};
  if(!recent.length){ out.notes.push('Todavía no hay sesiones terminadas en Astra en las últimas 4 semanas: entrena 2–3 semanas con el plan y vuelve.'); return out; }
  const span = Math.max(1, Math.min(4, Math.ceil(((day0 - ds(recent[0])) / DAY + 1) / 7))); out.weeks = span;
  /* series hechas por músculo (fraccionales) y mejor e1RM por ejercicio en cada sesión */
  const done = {}, hist = {}, musOf = {};
  for(const s of recent) for(const ex of s.exercises || []){
    /* tus ejercicios con nombre propio también cuentan: por su músculo asignado o el que se deduce del nombre */
    const L = libOf(ex.name), mus = L ? L.m : (MUSCLES[ex.m] ? ex.m : guessMuscle(ex.name)); if(!mus) continue;
    const valid = (ex.sets || []).filter(st => st && st.t !== 'c' && numOf(st.reps) > 0); if(!valid.length) continue;
    done[mus] = (done[mus] || 0) + valid.length; if(L) L.h.forEach(h => done[h] = (done[h] || 0) + valid.length * .5);
    const key = L ? L.n : nk(ex.name); musOf[key] = mus;
    if(s.dl) continue; /* la semana de descarga no cuenta como bajón */
    const k = scaleOf(valid[valid.length - 1]), best = Math.max(...valid.filter(st => scaleOf(st) === k).map(e1rmOf).filter(x => !isNaN(x))); if(isFinite(best)) (hist[key] = hist[key] || []).push({k, best});
  }
  /* estado de cada ejercicio: sube, estancado (3+ sesiones sin mejorar) o baja */
  const exState = {};
  for(const [n, all] of Object.entries(hist)){ const v = all.filter(x => x.k === all[all.length - 1].k).map(x => x.best); if(v.length < 3){ exState[n] = 'pocos datos'; continue; }
    const last3 = v.slice(-3), best = Math.max(...v.slice(0, -2));
    exState[n] = last3[2] > last3[0] * 1.01 && last3[2] >= best ? 'sube' : last3[2] < last3[0] * .95 ? 'baja' : 'estancado'; }
  /* series planeadas por músculo */
  const planned = plan.planned, used = new Set(plan.days.flatMap(d => d.ex.map(e => e.n)));
  for(const m of Object.keys(planned)){ const v = plan.ind.vol[m]; if(!v) continue;
    const perWeek = (done[m] || 0) / span, pl = planned[m];
    const exs = Object.keys(exState).filter(n => musOf[n] === m), st = exs.map(n => exState[n]);
    const status = !exs.length ? 'sin datos' : st.includes('sube') ? 'progresa' : st.every(x => x === 'pocos datos') ? 'pocos datos' : st.includes('baja') ? 'baja' : 'estancado';
    let adj = 0, why = '';
    if(perWeek < pl * .6 && pl >= 3){ adj = -1; why = `Haces ~${Math.round(perWeek)} de ${Math.round(pl)} series por semana: el plan no cabe en tu semana real; baja 1 serie o revisa los minutos.`; }
    else if(status === 'progresa' && perWeek >= pl * .8 && pl + 1 <= v.max * (plan.school.vol || 1)){ adj = 1; why = 'Progresas y completas el plan: suma 1 serie semanal (sobrecarga de volumen).'; }
    else if(status === 'baja'){ adj = -1; why = 'Tu fuerza bajó en las últimas sesiones: quita 1 serie para recuperar.'; }
    else if(status === 'estancado') why = 'Estancado: cambia el ejercicio por el siguiente de su cadena antes de subir volumen.';
    if(adj) out.adj[m] = adj;
    out.muscles.push({m, planned: Math.round(pl * 2) / 2, done: Math.round(perWeek * 2) / 2, status, adj, why});
  }
  /* ejercicios estancados → el siguiente de su cadena que no esté en el plan */
  for(const [n, s] of Object.entries(exState)) if(s === 'estancado' && used.has(n)){
    const L = libOf(n), ch = chain(L.m).flatMap(f => [f.n, ...f.variants.map(v => v.n)]), i = ch.indexOf(n);
    const cand = ch.slice(i + 1).concat(ch.slice(0, Math.max(0, i))).filter(x => !used.has(x) && allowedFor(profile)(libOf(x))), to = cand.find(x => libOf(x).t === L.t) || cand[0];
    if(to) out.swaps.push({from: n, to, why: '3 sesiones o más sin mejorar su 1RM estimado.'});
  }
  const stalled = Object.values(exState).filter(x => x === 'estancado' || x === 'baja').length, tracked = Object.values(exState).filter(x => x !== 'pocos datos').length;
  if(tracked >= 4 && stalled / tracked >= .5){ out.deload = true; for(const k of Object.keys(out.adj)) if(out.adj[k] > 0){ delete out.adj[k]; } out.muscles.forEach(x => { if(x.adj > 0){ x.adj = 0; x.why = 'Progresa, pero primero toca descarga; después sube 1 serie.'; } }); out.notes.push('La mitad o más de tus ejercicios se estancó o bajó: haz 1 semana de descarga (mitad de series, misma carga, RIR 3–4) antes del siguiente bloque.'); }
  return out;
}
/* ---- superseries antagonistas y tiempo estimado por día (plan maestro, fase 3) ---- */
const ANTAG = {pecho: ['dorsales', 'espalda-media'], dorsales: ['pecho', 'deltoides'], 'espalda-media': ['pecho', 'deltoides'], biceps: ['triceps'], triceps: ['biceps'], deltoides: ['dorsales', 'espalda-media'], cuadriceps: ['isquios'], isquios: ['cuadriceps'], pantorrillas: ['abdomen'], abdomen: ['pantorrillas']};
const REST_S = {c: 150, s: 120, i: 90};
function pairSupersets(ex){ let g = 0; const free = ex.map(() => true);
  for(let i = 0; i < ex.length; i++){ if(!free[i]) continue;
    const j = ex.findIndex((e, k) => k > i && free[k] && (ANTAG[ex[i].m] || []).includes(e.m)); if(j < 0) continue;
    const tag = String.fromCharCode(65 + g++); ex[i].ss = tag + '1'; ex[j].ss = tag + '2'; free[i] = free[j] = false;
    ex.splice(i + 1, 0, ex.splice(j, 1)[0]); free.splice(i + 1, 0, free.splice(j, 1)[0]); } }
const restS = e => e.rs || REST_S[e.t] || 90;
function dayMinutes(ex){ let sec = 300; /* 5 min de calentamiento general */
  for(let i = 0; i < ex.length; i++){ const e = ex[i], n = ex[i + 1];
    if(e.ss && n && n.ss && e.ss[0] === n.ss[0]){ const sets = Math.max(e.sets, n.sets); sec += sets * (40 + 40 + Math.max(restS(e), restS(n)) * .6) + 60; i++; continue; }
    sec += e.sets * (40 + restS(e)) + 60; }
  return Math.round(sec / 60); }
/* adivina el músculo de un ejercicio por su nombre (para contar volumen de cualquier rutina) */
const KEYS = [
  [/cuello|neck|esternocleido/i, 'cuello'],
  [/serrat|protracci|push-?up plus|lagartija plus|punch/i, 'serrato'],
  [/rotaci[oó]n (interna|externa) de (la )?cadera|hip (internal|external) rot/i, 'cadera'],
  [/extensi[oó]n de columna|erector|spinal ext/i, 'erectores'],
  [/rotaci[oó]n (externa|interna)|external rot|internal rot|scaption|manguito|rotator/i, 'manguito'],
  [/lateral|militar|ovh press|overhead press|hombro|deltoid|p[aá]jaro|rear delt|face ?pull|y ?rise|y-raise|\bsp\b/i, 'deltoides'],
  [/keenan|jal[oó]n|pulldown|dominad|pull ?up|pullover|\blats?\b|dorsal/i, 'dorsales'],
  [/remo|row|kelso|encogim|shrug|trapecio|sagi/i, 'espalda-media'],
  [/press (de )?banca|bench|pecho|chest|apertura|fly|pec ?deck|peck|fondos|dips|lagartij|push ?up/i, 'pecho'],
  [/curl femoral|leg curl|isquio|hamstring|nordic|rdl|rumano|peso muerto/i, 'isquios'],
  [/curl de mu[ñn]eca|wrist|mu[ñn]eca|antebrazo|supination|pronaci|supinaci|reverse curl|curl invertido/i, 'antebrazo'],
  [/pec ?d[eé]c/i, 'pecho'],
  [/curl|b[ií]ceps|bicep|toosa/i, 'biceps'],
  [/quinton|tr[ií]ceps|tricep|extensi[oó]n.*(cabeza|tri)|pushdown|jm|katana|tnf extension|rompecr|skull/i, 'triceps'],
  [/hip ?thrust|gl[uú]teo|glute|abduc|hipext|patada/i, 'gluteos'],
  [/aduc|aductor|copenhagen/i, 'aductores'],
  [/sentadilla|squat|prensa|leg press|extensi[oó]n de (rodilla|cu[aá]driceps)|cu[aá]driceps|hack|p[eé]ndulo|panto|zancada|lunge|b[uú]lgara/i, 'cuadriceps'],
  [/talon|pantorrill|gemelo|calf|s[oó]leo/i, 'pantorrillas'],
  [/abdom|crunch|plancha|plank|obl|tronco|ab wheel|elevaci[oó]n de piernas|rotaci[oó]n/i, 'abdomen'],
];
function guessMuscle(name){ const lib = libOf(name); if(lib) return lib.m; for(const [re, m] of KEYS) if(re.test(name)) return m; return null; }
function helpersOf(name){ const lib = libOf(name); return lib ? lib.h : []; }
function volumeText(plan){ return Object.entries(plan.coverage).filter(([, c]) => c.sets).map(([m, c]) => `${MUSCLES[m]}: ${c.own} directas, ${c.indirect} indirectas, ${c.sets} fraccionales`).join('\n'); }
function toHiks(plan, label){
  const L = ['#ASTRA-HIKS 1', "# Rutina generada con el motor de rutinas de AstraTree. Ajusta el peso de cada serie en la app.", ''];
  plan.days.forEach((d, i) => {
    if(i) L.push('---', '');
    L.push(`rutina: Plan ${i + 1} · ${d.name}`, `nota: ${label || plan.split.name}`, '');
    d.ex.forEach(e => { L.push(`## ${e.n}`, `> ${e.reps} reps · ${e.rir} · ${e.rest}`); const r = parseInt(e.reps, 10) || 8; for(let s = 1; s <= e.sets; s++) L.push(`${s}. ${r} x indf`); L.push(''); });
  });
  return L.join('\n');
}
/* técnica: la clave de cada ejercicio (cue) y dónde es más pesado (curva) */
const CUES = {
  'Press de banca': ['Escápulas juntas y abajo, pies firmes; baja al pecho medio y empuja hacia atrás.', 'medio'],
  'Press en máquina (pecho)': ['Asiento a la altura de los agarres con el pecho medio; baja hasta sentir estiramiento.', 'medio'],
  'Press inclinado con mancuernas': ['Banco a 15–30°; baja profundo con codos a ~45°.', 'abajo'],
  'Press inclinado en máquina': ['Agarres a la altura de la parte alta del pecho; no despegues la espalda.', 'medio'],
  'Aperturas en máquina (pec deck)': ['Sube el asiento para que las manos queden a la altura del pecho; abre hasta un estiramiento profundo sin dolor.', 'abajo'],
  'Aperturas con cable bajas a altas': ['Poleas abajo, brazos casi rectos; junta las manos a la altura de la barbilla.', 'constante'],
  'Fondos en paralelas': ['Torso inclinado al frente; baja hasta estiramiento de pecho sin dolor de hombro.', 'abajo'],
  'Jalón al pecho': ['Lleva los codos a las costillas, pecho arriba; arriba deja que los dorsales se estiren.', 'abajo'],
  'Jalón agarre cerrado': ['Agarre neutro cerrado; codos pegados hacia la cadera, estiramiento completo arriba.', 'abajo'],
  'Dominadas': ['Desde brazos extendidos; lleva el pecho a la barra sin balanceo.', 'abajo'],
  'Pullover en polea': ['Cadera atrás, brazos casi rectos; baja la barra hasta los muslos desde un estiramiento alto.', 'arriba'],
  'Pullover sagital en máquina': ['Codos al frente de la cara arriba (estiramiento) y bájalos hacia las costillas.', 'arriba'],
  'Keenan flap (cuff, a un brazo)': ['Cuff arriba del codo; lleva el codo hacia la cadera o el costado con el codo flexionado, sin jalar con la mano.', 'arriba'],
  'Remo con pecho apoyado': ['Pecho pegado al respaldo; jala con los codos y estira los brazos completo al bajar.', 'medio'],
  'Remo T con pecho apoyado (agarre abierto)': ['Agarre abierto y codos a ~60–90° del torso para espalda alta; termina con un Kelso (juntar escápulas).', 'medio'],
  'Kelso shrug': ['Pecho apoyado, brazos rectos; junta las escápulas sin doblar los codos y sostén 1 s.', 'arriba'],
  'Elevación lateral con cable': ['Polea baja detrás del cuerpo; sube el brazo hacia afuera, codo un poco doblado, hasta la altura del hombro.', 'abajo'],
  'Elevación lateral en máquina': ['Hombro alineado con el eje de la máquina; empuja con el codo hacia afuera.', 'arriba'],
  'Elevación lateral con mancuerna': ['Ligeramente inclinado al frente; sube "hacia afuera", no "hacia arriba".', 'arriba'],
  'Press militar en máquina': ['Baja hasta que los agarres queden a la altura de la barbilla; no arquees la espalda.', 'medio'],
  'Pájaros en máquina (reverse pec deck)': ['Agarre neutro, brazos casi rectos; abre hacia atrás sin juntar escápulas al final.', 'arriba'],
  'Curl inclinado con mancuernas': ['Banco a 45–60°, brazos colgando detrás del torso; no adelantes los codos.', 'abajo'],
  'Curl reclinado con mancuerna': ['Sentado reclinado, brazo detrás del cuerpo; sube sin mover el codo hacia adelante.', 'abajo'],
  'Bayesian curl (polea detrás)': ['De espaldas a la polea, brazo atrás; curl sin que el codo avance.', 'abajo'],
  'Curl predicador': ['Axila pegada al cojín; baja casi hasta extender sin rebotar.', 'abajo'],
  'Curl predicador en máquina': ['Ajusta el asiento para que el codo quede en el eje; baja controlado hasta casi extender.', 'abajo'],
  'Curl martillo': ['Agarre neutro; codos quietos.', 'medio'],
  'Extensión de tríceps sobre la cabeza (cable)': ['De espaldas a la polea, codos arriba junto a la cabeza; baja hasta un estiramiento profundo.', 'abajo'],
  'Katana extension': ['Polea alta, cable cruzando por encima del hombro contrario; extiende el codo desde atrás de la cabeza.', 'abajo'],
  'Extensión de tríceps cruzada en polea': ['Cable a través del cuerpo, codo alto; extiende sin mover el hombro.', 'abajo'],
  'JM press': ['Barra baja hacia la barbilla con codos al frente; empuja con el tríceps.', 'abajo'],
  'JM press en máquina': ['Codos al frente y bajo control; baja hasta que el antebrazo toque el bíceps.', 'abajo'],
  'Pushdown con cuerda': ['Codos pegados; abre la cuerda al final.', 'arriba'],
  'Sentadilla con barra': ['Bracing, rodillas siguiendo la punta del pie; baja al menos a paralelo.', 'abajo'],
  'Sentadilla hack o péndulo': ['Pies bajos y juntos para cuádriceps; baja profundo con la espalda pegada.', 'abajo'],
  'Sentadilla péndulo': ['Pies a media plataforma; baja lo más profundo posible manteniendo la cadera pegada.', 'abajo'],
  'Prensa de pierna': ['Pies a la mitad o abajo; baja sin despegar la cadera del respaldo.', 'abajo'],
  'Extensión de rodilla reclinado': ['Respaldo reclinado (~40° de cadera) para estirar el recto femoral; baja hasta 90°+ de rodilla.', 'arriba'],
  'Sentadilla búlgara': ['Pie trasero en banco; torso un poco al frente, baja profundo.', 'abajo'],
  'Curl femoral sentado': ['Cadera flexionada y muslos sujetos; inclínate un poco al frente para estirar más.', 'medio'],
  'Curl femoral acostado': ['Cadera pegada al banco (o un poco flexionada); baja completo y controlado.', 'arriba'],
  'Peso muerto rumano': ['Cadera atrás con rodillas casi fijas; baja hasta sentir el estiramiento de isquios, espalda neutra.', 'abajo'],
  'Hiperextensión 45° (glúteo)': ['Cadera en el borde del cojín, espalda redondeada si buscas glúteo; extiende con la cadera.', 'medio'],
  'Hip thrust': ['Barbilla abajo, costillas abajo; extiende la cadera completa y sostén 1 s.', 'arriba'],
  'Abducción de cadera en máquina': ['Inclínate al frente para más glúteo mayor superior; abre controlado.', 'arriba'],
  'Aducción en máquina': ['Empieza lo más abierto que tolere; cierra controlado.', 'abajo'],
  'Elevación de talones de pie': ['Pausa 1–2 s abajo (talón bajo), sin rebote; sube completo.', 'abajo'],
  'Elevación de talones en prensa': ['Solo el antepié en la plataforma; estira abajo y pausa.', 'abajo'],
  'Elevación de talones sentado': ['Rodilla a 90° (sóleo); pausa abajo.', 'abajo'],
  'Crunch en polea': ['Redondea la columna llevando las costillas a la cadera; no jales con los brazos.', 'medio'],
};
/* ejercicios especializados: [nombre, músculo, ayudantes, tipo, equipo, técnica, curva] */
const SBLX = [
  ['Keenan flap frontal (cuff)', 'dorsales', [], 's', 'gym', 'Cuff arriba del codo, polea alta al lado; con el codo flexionado baja el brazo hacia las costillas en el plano frontal. Arriba deja que el dorsal se estire; no jales con la mano.', 'arriba'],
  ['Keenan flap sagital (cuff)', 'dorsales', [], 's', 'gym', 'Cuff arriba del codo, de frente a la polea alta; lleva el codo del frente hacia la cadera (como un pullover con el codo doblado). Torso fijo.', 'arriba'],
  ['Lat prayer (pullover de rodillas en polea)', 'dorsales', [], 's', 'gym', 'De rodillas frente a la polea alta, brazos casi rectos; lleva la barra o cuerda hacia los muslos con la cadera atrás y estira completo arriba.', 'arriba'],
  ['Jalón unilateral con cuff', 'dorsales', [], 's', 'gym', 'Cuff en el antebrazo o arriba del codo; jala el codo hacia la cadera sin bíceps. Gran estiramiento arriba con el torso un poco inclinado.', 'abajo'],
  ['Remo unilateral en polea (codo a la cadera)', 'dorsales', ['biceps'], 's', 'gym', 'Polea a media altura, jala el codo pegado hacia la cadera en arco; al regresar deja que el hombro avance para estirar el dorsal.', 'medio'],
  ['Remo Meadows', 'dorsales', ['espalda-media', 'biceps'], 'c', 'ambos', 'Barra anclada en esquina, de lado; agarre en el extremo, jala el codo hacia atrás y arriba. Estira completo abajo.', 'medio'],
  ['Remo Kroc', 'dorsales', ['espalda-media', 'biceps'], 'c', 'ambos', 'Mancuerna pesada a una mano, apoyo en banco; muchas reps con algo de impulso controlado y rango completo.', 'medio'],
  ['Remo Helms (pecho apoyado con mancuernas)', 'espalda-media', ['dorsales', 'deltoides'], 'c', 'ambos', 'De pie con el pecho apoyado en un banco inclinado; rema sin despegar el pecho. Codos abiertos para espalda alta.', 'medio'],
  ['Remo Pendlay', 'espalda-media', ['dorsales', 'biceps'], 'c', 'ambos', 'Torso paralelo al suelo; cada rep empieza con la barra en el piso, jala explosivo al abdomen bajo.', 'medio'],
  ['Remo Yates', 'espalda-media', ['dorsales', 'biceps'], 'c', 'ambos', 'Torso a ~45°, agarre supino; jala la barra a la cadera. Permite más carga que el Pendlay.', 'medio'],
  ['Y-raise boca abajo (trapecio inferior)', 'espalda-media', ['deltoides'], 'i', 'ambos', 'Boca abajo en banco inclinado, brazos en "Y" con pulgares arriba; sube con las escápulas abajo y atrás.', 'arriba'],
  ['Encogimiento en polea a una mano', 'espalda-media', [], 'i', 'gym', 'Polea baja al lado, inclínate un poco al lado contrario; sube el hombro hacia la oreja y atrás. Gran rango.', 'arriba'],
  ['Aperturas con cable en banco inclinado', 'pecho', [], 's', 'gym', 'Banco a 30° entre dos poleas bajas; abre hasta un estiramiento profundo y cierra arriba del pecho.', 'constante'],
  ['Cruce de cable a una mano', 'pecho', [], 's', 'gym', 'Un brazo a la vez, de lado a la polea; lleva la mano cruzando la línea media para acortar al máximo y estira al regresar.', 'constante'],
  ['Pec deck a una mano', 'pecho', [], 's', 'gym', 'Un brazo a la vez para más rango: abre hasta que el pecho se estire y cierra más allá de la línea media.', 'abajo'],
  ['Press inclinado bajo (15°) con mancuernas', 'pecho', ['triceps', 'deltoides'], 'c', 'ambos', 'Banco a 15°: sesga la porción clavicular sin cargar tanto el hombro como a 45°. Baja profundo.', 'abajo'],
  ['Elevación lateral con cuff (polea detrás)', 'deltoides', [], 's', 'gym', 'Cuff en la muñeca, polea baja detrás del cuerpo; abre hacia afuera hasta la altura del hombro. Tensión desde abajo.', 'abajo'],
  ['Y-raise en polea', 'deltoides', ['espalda-media'], 's', 'gym', 'Poleas bajas cruzadas, sube las manos en diagonal hacia una "Y" por encima de la cabeza; deltoide lateral y trapecio inferior.', 'abajo'],
  ['Elevación lateral egipcia', 'deltoides', [], 's', 'ambos', 'Agárrate de un poste e inclínate hacia afuera; la mancuerna o cable queda más pesado abajo, donde el deltoide está estirado.', 'abajo'],
  ['Lu raise', 'deltoides', ['espalda-media'], 'i', 'ambos', 'Mancuernas ligeras, sube en el plano escapular hasta arriba de la cabeza con pulgares arriba; deltoide y trapecio.', 'arriba'],
  ['Pájaros en polea cruzados', 'deltoides', ['espalda-media'], 'i', 'gym', 'Poleas a la altura del hombro, cables cruzados; abre los brazos hacia atrás con los codos casi rectos.', 'medio'],
  ['Reverse pec deck a una mano', 'deltoides', [], 'i', 'gym', 'De lado en la máquina para más rango; lleva el brazo hacia atrás sin juntar la escápula al final.', 'arriba'],
  ['Press Z', 'deltoides', ['triceps'], 'c', 'ambos', 'Sentado en el suelo con piernas estiradas; press sobre la cabeza sin apoyo de espalda: exige al tronco y al deltoide.', 'medio'],
  ['Powell raise', 'deltoides', [], 'i', 'ambos', 'Tumbado de lado en banco inclinado, eleva la mancuerna hacia atrás y arriba con el brazo casi recto: deltoide posterior.', 'medio'],
  ['Curl araña (spider curl)', 'biceps', [], 'i', 'ambos', 'Pecho en banco inclinado, brazos colgando al frente; sube y aprieta arriba. Pesado en la parte acortada.', 'arriba'],
  ['Curl waiter', 'biceps', [], 'i', 'ambos', 'Sostén una mancuerna por la cabeza con las palmas, como bandeja; codos quietos al frente.', 'medio'],
  ['Curl de arrastre (drag curl)', 'biceps', [], 'i', 'ambos', 'La barra sube rozando el torso mientras los codos van hacia atrás.', 'medio'],
  ['Curl predicador en polea a una mano', 'biceps', [], 's', 'gym', 'Banco predicador frente a la polea baja; baja casi hasta extender: la polea mantiene tensión donde el bíceps está estirado.', 'abajo'],
  ['Curl Zottman', 'biceps', ['antebrazo'], 'i', 'ambos', 'Sube con palmas arriba, gira arriba y baja lento con palmas abajo (braquiorradial).', 'medio'],
  ['Curl inclinado en polea', 'biceps', [], 's', 'gym', 'Banco inclinado de espaldas a una polea baja; brazo detrás del torso, curl sin adelantar el codo.', 'abajo'],
  ['Curl de concentración', 'biceps', [], 'i', 'ambos', 'Codo apoyado en la cara interna del muslo; sube sin balanceo y baja completo.', 'medio'],
  ['Extensión de tríceps tumbado en polea', 'triceps', [], 's', 'gym', 'Tumbado con la cabeza hacia la polea baja, codos apuntando atrás de la cabeza; extiende sin mover el hombro.', 'abajo'],
  ['Rompecráneos inclinado con barra Z', 'triceps', [], 's', 'ambos', 'Banco inclinado, baja la barra detrás de la cabeza con codos fijos: más estiramiento de la cabeza larga.', 'abajo'],
  ['Press Tate', 'triceps', [], 'i', 'ambos', 'Mancuernas con codos abiertos, baja al pecho girando las muñecas hacia adentro y extiende.', 'medio'],
  ['Kickback en polea', 'triceps', [], 'i', 'gym', 'Torso inclinado, brazo pegado al cuerpo; extiende el codo completo hacia atrás. Mejor en polea que con mancuerna.', 'arriba'],
  ['Reverse nordic', 'cuadriceps', [], 's', 'casa', 'De rodillas, cadera extendida, inclínate hacia atrás controlando con los cuádriceps y regresa. Progresión con ayuda de banda.', 'abajo'],
  ['Sentadilla sissy en máquina', 'cuadriceps', [], 's', 'gym', 'Pies fijos y espinillas apoyadas; rodillas al frente y torso atrás para estirar el cuádriceps entero.', 'abajo'],
  ['Sentadilla con talones elevados (ciclista)', 'cuadriceps', ['gluteos'], 'c', 'ambos', 'Talones en una cuña, pies juntos, torso recto; baja profundo con las rodillas muy al frente.', 'abajo'],
  ['Belt squat', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'gym', 'Carga colgada del cinturón: sentadilla profunda sin cargar la espalda.', 'abajo'],
  ['Prensa unilateral', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'gym', 'Una pierna a la vez, pie a media plataforma; baja profundo sin que la cadera se despegue.', 'abajo'],
  ['Spanish squat', 'cuadriceps', [], 'c', 'casa', 'Banda gruesa detrás de las rodillas anclada al frente; siéntate atrás con las espinillas verticales. Amable con el tendón rotuliano.', 'abajo'],
  ['Extensión de rodilla a una pierna', 'cuadriceps', [], 's', 'gym', 'Respaldo reclinado, una pierna; baja hasta 90°+ y termina con parciales en la mitad flexionada.', 'arriba'],
  ['Zancada inversa en déficit', 'gluteos', ['cuadriceps', 'aductores'], 'c', 'ambos', 'Pie delantero sobre un escalón bajo, paso atrás profundo; torso un poco al frente para más glúteo.', 'abajo'],
  ['Peso muerto rumano a una pierna', 'isquios', ['gluteos'], 's', 'ambos', 'Cadera atrás sobre una pierna, la otra se extiende atrás; espalda neutra y estiramiento de isquios abajo.', 'abajo'],
  ['Peso muerto piernas rígidas', 'isquios', ['gluteos', 'espalda-media'], 's', 'ambos', 'Rodillas casi rectas, baja la barra cerca de las piernas hasta el máximo estiramiento que permita la espalda neutra.', 'abajo'],
  ['Buenos días con barra', 'isquios', ['gluteos'], 's', 'ambos', 'Barra en la espalda, rodillas ligeramente dobladas; cadera atrás hasta el estiramiento y regresa.', 'abajo'],
  ['Curl femoral sentado a una pierna', 'isquios', [], 's', 'gym', 'Una pierna, torso inclinado al frente para estirar más los isquios; baja completo.', 'medio'],
  ['Curl femoral con deslizadores', 'isquios', ['gluteos'], 'i', 'casa', 'Puente de glúteo con los talones en deslizadores o toalla; lleva los talones hacia ti sin bajar la cadera.', 'medio'],
  ['Pull-through en polea', 'gluteos', ['isquios'], 's', 'gym', 'De espaldas a la polea baja, cuerda entre las piernas; bisagra de cadera y extiende apretando glúteos.', 'abajo'],
  ['Patada de glúteo en polea', 'gluteos', [], 'i', 'gym', 'Cuff en el tobillo, torso inclinado; lleva la pierna atrás desde la cadera sin arquear la espalda.', 'arriba'],
  ['Abducción en polea de pie', 'gluteos', [], 'i', 'gym', 'Cuff en el tobillo, de lado a la polea; separa la pierna con el torso un poco al frente.', 'arriba'],
  ['Hip thrust a una pierna', 'gluteos', ['isquios'], 'c', 'ambos', 'Espalda en banco, una pierna; extiende la cadera completa sin rotar la pelvis.', 'arriba'],
  ['Step-up alto', 'gluteos', ['cuadriceps'], 'c', 'ambos', 'Cajón a la altura de la rodilla; empuja con el talón de arriba, sin impulso de la pierna de abajo.', 'abajo'],
  ['Aducción en polea de pie', 'aductores', [], 's', 'gym', 'Cuff en el tobillo, de lado a la polea; cruza la pierna por delante desde un estiramiento amplio.', 'abajo'],
  ['Sentadilla cosaca', 'aductores', ['cuadriceps', 'gluteos'], 's', 'casa', 'Pies muy abiertos, baja hacia un lado con la otra pierna recta: estiramiento de aductores.', 'abajo'],
  ['Elevación de talones a una pierna con mancuerna', 'pantorrillas', [], 's', 'ambos', 'Antepié en un escalón, pausa 2 s abajo; una pierna a la vez para más carga.', 'abajo'],
  ['Burro (donkey calf raise)', 'pantorrillas', [], 's', 'gym', 'Cadera flexionada (máquina o compañero): el gemelo queda más estirado; pausa abajo.', 'abajo'],
  ['Elevación de talones en Smith', 'pantorrillas', [], 's', 'gym', 'Barra en la espalda, antepié en un disco o escalón; rango completo con pausa abajo.', 'abajo'],
  ['Crunch con estiramiento en balón', 'abdomen', [], 's', 'ambos', 'Espalda sobre un balón, empieza en extensión (estiramiento) y flexiona la columna.', 'abajo'],
  ['Crunch inverso en banco inclinado', 'abdomen', [], 'i', 'ambos', 'Cabeza arriba en banco declinado; sube la pelvis hacia el pecho redondeando la espalda baja.', 'arriba'],
  ['Pallof press', 'abdomen', [], 'i', 'gym', 'De lado a la polea, empuja el agarre al frente y resiste la rotación: antirotación del tronco.', 'constante'],
  ['Dragon flag', 'abdomen', [], 'c', 'casa', 'Tumbado agarrado del banco, eleva el cuerpo recto y bájalo controlado sin arquear.', 'medio'],
  ['Curl de muñeca detrás de la espalda', 'antebrazo', [], 'i', 'ambos', 'Barra detrás de los glúteos, deja que ruede a los dedos y flexiona la muñeca.', 'medio'],
  ['Farmer walk', 'antebrazo', ['espalda-media'], 'c', 'ambos', 'Mancuernas pesadas, camina erguido 20–40 m sin soltar.', 'constante'],
  ['Pronación y supinación con martillo', 'antebrazo', [], 'i', 'casa', 'Sujeta un martillo o barra con peso en un extremo y gira el antebrazo lento a cada lado.', 'medio'],
];
/* se agregan a la biblioteca (sin repetir nombres) con su técnica y curva, marcados como dedicados (x) */
for(const [n, m, h, t, eq, c, cv] of SBLX){ if(!LIB.some(e => e.n === n)) LIB.push({n, m, h, t, eq, k: false, x: true}); if(!CUES[n]) CUES[n] = [c, cv]; }
LIB.forEach(e => { if(/Keenan|Kelso|JM press|Katana|Bayesian|Pullover sagital|Curl reclinado/.test(e.n)) e.x = true; });

Object.assign(CUES, {"Aperturas con mancuernas": ["Banco plano, codos un poco doblados; baja hasta estirar el pecho sin pasar de la línea del hombro. Arriba la tensión casi desaparece.", "abajo"], "Lagartijas con déficit": ["Manos sobre discos o asas para bajar el pecho más abajo que las manos; cuerpo recto.", "abajo"], "Jalón a una mano arrodillado": ["De rodillas junto a la polea, estira arriba con el torso un poco inclinado al lado contrario y lleva el codo a la cadera.", "abajo"], "Pullover con mancuerna": ["Espalda alta cruzada en el banco, cadera baja; baja la mancuerna detrás de la cabeza con codos un poco doblados.", "abajo"], "Remo con mancuerna a una mano": ["Mano y rodilla en el banco; jala el codo hacia la cadera y estira completo abajo.", "medio"], "Remo en máquina codos abiertos": ["Pecho al respaldo, codos a la altura del pecho; junta las escápulas al final.", "medio"], "Remo con barra": ["Torso a ~45°, espalda neutra; jala la barra al abdomen bajo sin rebotar.", "medio"], "Encogimientos con mancuerna": ["Sube los hombros hacia las orejas, pausa 1 s y baja completo; sin girar los hombros.", "arriba"], "Press militar con barra": ["De pie, glúteos apretados; la barra pasa cerca de la cara y termina sobre la mitad del pie.", "medio"], "Pájaros con mancuerna": ["Torso casi paralelo al suelo, brazos casi rectos; abre hacia los lados sin juntar escápulas.", "medio"], "Extensión sobre la cabeza con mancuerna": ["Mancuerna a dos manos detrás de la cabeza, codos apuntando arriba; baja hasta un estiramiento profundo.", "abajo"], "Press cerrado": ["Agarre a la anchura de los hombros, codos pegados; baja al pecho bajo.", "medio"], "Curl de muñeca": ["Antebrazos apoyados, deja que la barra ruede hasta los dedos y flexiona la muñeca completo.", "medio"], "Extensión de muñeca": ["Palmas abajo, antebrazos apoyados; sube el dorso de la mano con peso ligero y rango completo.", "medio"], "Curl invertido": ["Agarre prono con barra EZ; codos quietos, sube sin balanceo (braquiorradial y braquial).", "medio"], "Sentadilla goblet profunda": ["Mancuerna al pecho, codos entre las rodillas; baja lo más profundo posible con el torso erguido.", "abajo"], "Sissy squat": ["Talones elevados, rodillas al frente y torso atrás; baja hasta donde controles y sube con cuádriceps.", "abajo"], "Nordic curl": ["Tobillos sujetos, cuerpo recto de rodillas a cabeza; baja lo más lento posible y ayúdate con las manos al final.", "abajo"], "Peso muerto convencional": ["Barra sobre la mitad del pie, espalda neutra y bracing; empuja el suelo y extiende cadera y rodilla a la vez.", "abajo"], "Zancadas caminando": ["Pasos largos, rodilla de atrás casi al piso; torso un poco al frente para más glúteo.", "abajo"], "Copenhagen plank": ["Plancha lateral con la pierna de arriba sobre el banco; sostén con la cadera alineada. Empieza con la rodilla apoyada.", "constante"], "Elevación de piernas colgado": ["Colgado sin balanceo, sube las piernas redondeando la pelvis hacia el pecho.", "arriba"], "Ab wheel": ["Desde rodillas, rueda al frente con las costillas abajo y la espalda sin arquear; regresa con el abdomen.", "abajo"], "Rotación con cable": ["De lado a la polea, brazos al frente; gira el tronco desde las costillas, no desde los brazos.", "medio"], "Elevación lateral tumbado de lado": ["Tumbado de lado en banco inclinado, sube la mancuerna desde abajo del cuerpo: tensión con el deltoide estirado.", "abajo"], "Hip thrust en máquina": ["Cinturón sobre la cadera, barbilla abajo; extiende la cadera completa y sostén 1 s.", "arriba"], "Remo sentado en polea": ["Pecho alto, jala el agarre al abdomen y deja que los hombros avancen al regresar para estirar.", "medio"], "Press Larsen / banca con pausa": ["Pausa de 1–2 s en el pecho (o pies en el aire en el Larsen) para quitar el rebote y el impulso de piernas.", "medio"], "Face pull": ["Cuerda a la altura de la cara, jala separando las manos hacia las orejas con rotación externa.", "arriba"], "Elevación de tibial": ["Espalda contra la pared, talones al frente; sube las puntas de los pies lo más posible.", "arriba"]});
/* músculos accesorios del enfoque maximalista: el generador no los programa por defecto; el evaluador sí los cuenta */
Object.assign(MUSCLES, {manguito: 'Manguito rotador', serrato: 'Serrato anterior', cuello: 'Cuello', cadera: 'Rotadores de cadera', erectores: 'Erectores de la columna'});
Object.assign(SIZE, {manguito: .35, serrato: .35, cuello: .35, cadera: .35, erectores: .35});
const EXTRA_MUSCLES = ['manguito', 'serrato', 'cuello', 'cadera', 'erectores'];
/* ejercicios por función (enfoque maximalista): [nombre, músculo, ayudantes, tipo, equipo, técnica, curva] */
const FUNCX = [
  ['Press sagital en máquina (pecho alto)', 'pecho', ['deltoides', 'triceps'], 'c', 'gym', 'Empuje en el plano sagital (flexión de hombro con los codos cerca del cuerpo, agarres hacia arriba): sesga la porción clavicular. Asiento bajo para que las manos suban en diagonal.', 'medio'],
  ['Pullover con mancuerna para pecho (esternal)', 'pecho', ['dorsales'], 's', 'ambos', 'Extensión de hombro desde arriba de la cabeza con codos algo doblados: la porción esternal (media/baja) trabaja junto con el dorsal. Baja hasta un estiramiento cómodo.', 'abajo'],
  ['Rotación interna con el brazo abducido (pecho)', 'pecho', ['manguito'], 'i', 'ambos', 'Tumbado o con polea, brazo a 90° del torso y codo a 90°; gira el antebrazo hacia adelante y abajo. El pectoral mayor es rotador interno; cargas ligeras y control.', 'medio'],
  ['Cruce de cable de alto a bajo (aducción de hombro)', 'pecho', [], 's', 'gym', 'Poleas altas, brazos casi rectos; baja las manos hacia la cadera en el plano frontal: es aducción de hombro, que sesga la porción esternal y abdominal (media/baja).', 'constante'],
  ['Elevación frontal en banco predicador', 'deltoides', [], 'i', 'ambos', 'Pecho apoyado en el cojín del predicador, mancuernas colgando; eleva al frente hasta la altura del hombro. Aísla el deltoide anterior sin balanceo.', 'medio'],
  ['Scaption (elevación en plano escapular)', 'manguito', ['deltoides'], 'i', 'ambos', 'Brazos ~30° al frente del plano lateral, pulgares arriba ("lata llena"); sube hasta la altura del hombro. Supraespinoso con poco pinzamiento.', 'arriba'],
  ['Rotación externa en polea (brazo pegado)', 'manguito', ['deltoides'], 'i', 'gym', 'Codo pegado al costado (toalla entre brazo y torso), codo a 90°; gira el antebrazo hacia afuera. Infraespinoso y redondo menor.', 'medio'],
  ['Rotación externa con el brazo abducido', 'manguito', ['deltoides'], 'i', 'ambos', 'Brazo a 90° del torso, codo a 90°; gira el antebrazo hacia arriba y atrás sin mover el codo. Infraespinoso y redondo menor en posición de lanzamiento.', 'medio'],
  ['Rotación interna en polea (brazo pegado)', 'manguito', ['pecho'], 'i', 'gym', 'Codo pegado al costado; gira el antebrazo hacia el abdomen. Subescapular.', 'medio'],
  ['Serratus punch en polea', 'serrato', [], 'i', 'gym', 'De espaldas a la polea, brazo al frente; empuja solo con el hombro hacia adelante (protracción) sin doblar el codo. Mejor aislamiento del serrato frente al pectoral menor.', 'arriba'],
  ['Lagartija plus', 'serrato', ['pecho'], 'c', 'casa', 'Arriba de la lagartija, empuja el suelo para separar las escápulas (protracción) y sostén 1 s.', 'arriba'],
  ['Deslizamiento en pared protraído', 'serrato', ['espalda-media'], 'i', 'casa', 'Antebrazos en la pared con un rodillo, empuja la pared (protracción) mientras subes los brazos: serrato y trapecio inferior.', 'arriba'],
  ['Pushdown con cuff (Quinton press)', 'triceps', [], 'i', 'gym', 'Brazalete en el antebrazo cerca de la muñeca, a una mano junto al cuerpo; extiende el codo sin agarre. Con el hombro neutro sesga las cabezas lateral y medial.', 'arriba'],
  ['Pullover de tríceps (mitad superior)', 'triceps', ['dorsales'], 's', 'gym', 'Máquina o polea de pullover: trabaja solo la mitad de arriba (brazos sobre la cabeza). La cabeza larga extiende el hombro y aquí trabaja estirada.', 'arriba'],
  ['Extensión de tríceps en polea con cuff', 'triceps', [], 'i', 'gym', 'Cuff en el antebrazo, a una mano; extiende el codo completo sin depender del agarre. Sirve para las tres cabezas.', 'arriba'],
  ['Curl predicador agarre neutro (braquial)', 'biceps', ['antebrazo'], 'i', 'ambos', 'Predicador con mancuerna en agarre neutro: el bíceps rinde menos con la muñeca neutra y el braquial toma más carga. Baja casi hasta extender.', 'abajo'],
  ['Supinación en polea', 'biceps', [], 'i', 'gym', 'Codo a 90° y pegado; gira la mano de palma abajo a palma arriba contra la polea. El bíceps es el principal supinador.', 'medio'],
  ['Curl de dedos en polea', 'antebrazo', [], 'i', 'gym', 'Barra o agarre de polea baja; deja que ruede a las puntas de los dedos y ciérralos completo. Flexores de los dedos.', 'medio'],
  ['Extensión de dedos con banda', 'antebrazo', [], 'i', 'casa', 'Banda alrededor de los dedos; ábrelos contra la resistencia. Extensores, buen equilibrio para el agarre.', 'arriba'],
  ['Desviación cubital', 'antebrazo', [], 'i', 'ambos', 'Martillo o mancuerna cargada de un solo lado detrás de ti; mueve la muñeca hacia el meñique.', 'medio'],
  ['Desviación radial', 'antebrazo', [], 'i', 'ambos', 'Martillo o mancuerna cargada al frente; mueve la muñeca hacia el pulgar.', 'medio'],
  ['Pronación con mancuerna', 'antebrazo', [], 'i', 'ambos', 'Mancuerna cargada de un lado, antebrazo apoyado; gira la palma hacia abajo. Pronador redondo.', 'medio'],
  ['Curl martillo en mitad superior', 'antebrazo', ['biceps'], 'i', 'ambos', 'Agarre neutro, rango medio-alto. El braquiorradial trabaja más en agarre neutro o prono; la evidencia sobre el rango exacto es mixta.', 'medio'],
  ['Crunch inverso con inclinación pélvica', 'abdomen', [], 'i', 'ambos', 'De rodillas o tumbado, lleva la pelvis hacia las costillas (retroversión) redondeando la zona lumbar.', 'arriba'],
  ['Crunch en máquina', 'abdomen', [], 's', 'gym', 'Flexiona la columna desde las costillas, no desde la cadera; rango completo con estiramiento arriba.', 'medio'],
  ['Giro en máquina (oblicuos)', 'abdomen', [], 'i', 'gym', 'Sentado con la cadera fija, gira el torso desde las costillas contra la resistencia, controlado en ambos sentidos.', 'medio'],
  ['Flexión lateral con mancuerna', 'abdomen', [], 'i', 'ambos', 'De pie, mancuerna en una mano; inclínate hacia el lado de la mancuerna y sube con el lado contrario. Oblicuos y cuadrado lumbar.', 'medio'],
  ['Encogimiento con barra', 'espalda-media', [], 'i', 'ambos', 'Barra al frente, brazos rectos; sube los hombros hacia las orejas y pausa. Un encogimiento con los brazos algo abiertos (~30°) suma rotación superior.', 'arriba'],
  ['Depresión escapular (fondos de escápula)', 'espalda-media', ['dorsales'], 'i', 'ambos', 'En paralelas o colgado, brazos rectos; baja los hombros alejándolos de las orejas y sube. Trapecio inferior.', 'medio'],
  ['Fondos escapulares sentado (rotación descendente)', 'espalda-media', [], 'i', 'casa', 'Sentado con manos al lado de la cadera, empuja hacia abajo para levantar el cuerpo con los brazos rectos: rotación descendente (romboides, elevador de la escápula, pectoral menor).', 'medio'],
  ['Flexión de cuello con disco', 'cuello', [], 'i', 'ambos', 'Tumbado boca arriba con la cabeza fuera del banco y un disco ligero en la frente (con toalla); lleva la barbilla al pecho.', 'medio'],
  ['Extensión de cuello con arnés', 'cuello', ['espalda-media'], 'i', 'ambos', 'Arnés en la cabeza, torso inclinado; extiende el cuello hacia atrás sin arquear la espalda. Es el movimiento con más evidencia de hipertrofia de cuello.', 'medio'],
  ['Flexión lateral de cuello', 'cuello', [], 'i', 'ambos', 'Tumbado de lado con disco ligero en la sien, o con banda; lleva la oreja al hombro.', 'medio'],
  ['Press-around en polea con cuff', 'pecho', ['deltoides'], 's', 'gym', 'Brazalete arriba del codo y polea al lado, algo atrás; lleva el codo hacia adelante y cruza la línea media del cuerpo. Sin agarre, el pecho no depende del tríceps.', 'constante'],
  ['Press inclinado en Smith', 'pecho', ['triceps', 'deltoides'], 'c', 'gym', 'Banco a ~30°, barra guiada hacia la parte alta del pecho; pausa corta abajo. La guía permite acercarte al fallo con menos equilibrio.', 'abajo'],
  ['Jalón ilíaco a una mano', 'dorsales', ['biceps'], 's', 'gym', 'Polea alta al frente, torso algo inclinado hacia ella; baja el codo pegado al cuerpo hacia la cadera. Arriba deja que el hombro suba para estirar el dorsal.', 'arriba'],
  ['Encogimiento por encima de la cabeza', 'espalda-media', ['deltoides'], 'i', 'ambos', 'Barra o mancuernas arriba con los brazos rectos; sube los hombros hacia las orejas sin doblar los codos. Trapecio superior en rotación hacia arriba, con carga ligera.', 'arriba'],
  ['Elevación lateral de rango completo', 'deltoides', ['espalda-media'], 'i', 'ambos', 'Mancuernas ligeras; sube por el lado hasta arriba de la cabeza y baja con control. Alarga el recorrido más allá de los 90° habituales.', 'medio'],
  ['Press de hombro en Smith', 'deltoides', ['triceps'], 'c', 'gym', 'Sentado con respaldo casi vertical; baja la barra guiada hasta la barbilla con los codos algo adelante y sube sin despegar la espalda.', 'abajo'],
  ['JM press en Smith', 'triceps', ['pecho'], 'c', 'gym', 'Agarre cerrado; baja la barra guiada hacia la barbilla doblando los codos, que avanzan un poco. Mitad press cerrado, mitad extensión.', 'abajo'],
  ['Sentadilla en Smith', 'cuadriceps', ['gluteos'], 'c', 'gym', 'Pies un poco adelante de la barra y torso alto; baja tan profundo como puedas sin despegar los talones. La guía reduce el equilibrio.', 'abajo'],
  ['Elevación de rodilla en polea', 'cuadriceps', ['abdomen'], 'i', 'gym', 'Tobillera en polea baja; sube la rodilla por encima de la cadera sin inclinar el torso. Flexores de cadera, incluido el recto femoral, que la sentadilla trabaja poco.', 'medio'],
  ['Zancada inversa en Smith', 'gluteos', ['cuadriceps', 'aductores'], 's', 'gym', 'Pie adelante, paso atrás largo y torso algo inclinado; baja hasta estirar el glúteo de la pierna de adelante.', 'abajo'],
  ['Puente de glúteo KAS', 'gluteos', ['isquios'], 'i', 'ambos', 'Como un hip thrust de recorrido corto: baja solo unos centímetros y vuelve a apretar arriba. Tensión continua en el glúteo contraído.', 'arriba'],
  ['Patada a 45° para glúteo medio', 'gluteos', [], 'i', 'gym', 'Tobillera en polea baja; lleva la pierna atrás y afuera en diagonal, con la pelvis fija. Glúteo medio y fibras altas del mayor.', 'arriba'],
  ['Crunch sentado en polea', 'abdomen', [], 's', 'gym', 'Sentado de espaldas a la polea alta con la cuerda junto a la cabeza; redondea la columna hacia abajo y regresa hasta estirar el abdomen.', 'medio'],
  ['Curl femoral de pie', 'isquios', [], 'i', 'gym', 'Una pierna a la vez, cadera quieta y muslo vertical; dobla la rodilla hasta el final y baja en 2–3 s.', 'arriba'],
  ['Rotación isométrica de cuello', 'cuello', [], 'i', 'casa', 'Con una toalla o la mano, resiste el intento de girar la cabeza 10–20 s por lado. Seguro y sin equipo.', 'constante'],
  ['Press sentado en polea', 'pecho', ['triceps', 'deltoides'], 'c', 'gym', 'Banco con respaldo entre dos poleas a la altura del pecho; empuja y acerca las manos al frente. El cable mantiene tensión arriba, donde el press de banca la pierde.', 'constante'],
  ['Jalón cruzado en polea', 'dorsales', ['biceps'], 's', 'gym', 'Polea alta del lado contrario, un brazo; lleva el codo hacia la cadera cruzando el cuerpo. Arriba el dorsal queda muy estirado.', 'abajo'],
  ['Remo seal con barra', 'espalda-media', ['dorsales', 'biceps'], 'c', 'gym', 'Acostado boca abajo en un banco alto; jala la barra hacia el banco sin despegar el pecho. Quita la espalda baja y el impulso.', 'arriba'],
  ['Remo alto en polea a una mano', 'espalda-media', ['deltoides', 'biceps'], 's', 'gym', 'Polea por encima de la cabeza y torso apoyado; jala con el codo abierto y deja que la escápula se deslice al frente al regresar.', 'medio'],
  ['Elevación lateral en banco inclinado', 'deltoides', [], 'i', 'ambos', 'Recostado de lado en un banco inclinado; sube la mancuerna en línea con el cuerpo. La parte más pesada queda abajo, con el hombro estirado.', 'abajo'],
  ['Pájaro a una mano en polea', 'deltoides', ['espalda-media'], 'i', 'gym', 'Polea a la altura del hombro, brazo cruzado al frente; abre hacia atrás con el codo casi recto. Con brazalete el agarre no limita.', 'constante'],
  ['Curl acostado en polea', 'biceps', ['antebrazo'], 'i', 'gym', 'Boca arriba frente a una polea baja, codos junto al cuerpo; dobla hasta la frente sin mover los hombros. El suelo quita el impulso.', 'medio'],
  ['Curl en polea alta', 'biceps', [], 'i', 'gym', 'Brazo a la altura del hombro y polea alta; dobla el codo llevando la mano hacia la cabeza. Trabaja el bíceps acortado.', 'arriba'],
  ['Extensión PJR', 'triceps', ['dorsales'], 's', 'ambos', 'Acostado, mezcla de pullover y extensión: lleva los codos atrás de la cabeza y estira al volver. La cabeza larga queda muy estirada.', 'abajo'],
  ['Extensión sobre la cabeza a una mano en polea', 'triceps', [], 's', 'gym', 'De espaldas a la polea, codo junto a la oreja; estira sin mover el brazo. Tríceps en posición estirada, un lado a la vez.', 'abajo'],
  ['Sentadilla somersault en Smith', 'cuadriceps', ['gluteos'], 'c', 'gym', 'Barra al frente en los brazos y torso inclinado hacia delante con las rodillas muy avanzadas; baja profundo. Mucha rodilla, poca cadera.', 'abajo'],
  ['Sentadilla Hatfield', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'gym', 'Barra de seguridad en la espalda y manos en un apoyo; el torso queda vertical y las manos ayudan en el punto difícil.', 'abajo'],
  ['Step-down Poliquin', 'cuadriceps', ['gluteos'], 'i', 'ambos', 'De pie en un escalón con el talón elevado; baja el otro pie al frente con control y vuelve. Rodilla sobre los dedos, poco peso.', 'medio'],
  ['Peso muerto piernas rígidas en polea', 'isquios', ['gluteos'], 's', 'gym', 'Polea baja al frente y pies elevados; lleva la cadera atrás con las rodillas casi rectas. El cable jala hacia delante y mantiene tensión arriba.', 'abajo'],
  ['Glute-ham raise', 'isquios', ['gluteos', 'pantorrillas'], 'c', 'gym', 'En el banco GHD, baja con la cadera estirada y sube doblando las rodillas. Trabaja el isquio como flexor de rodilla con tu peso.', 'abajo'],
  ['Hiperextensión inversa', 'gluteos', ['isquios'], 'i', 'ambos', 'Torso apoyado y piernas colgando; sube las piernas hasta la línea del cuerpo sin arquear la espalda baja.', 'arriba'],
  ['Hiperextensión a 45° a una pierna', 'isquios', ['gluteos'], 's', 'gym', 'En el banco a 45°, una sola pierna sujeta; baja con la espalda recta y sube empujando con la cadera. Duplica la carga sin discos.', 'abajo'],
  ['Abducción en máquina con torso al frente', 'gluteos', [], 'i', 'gym', 'En la máquina de abducción, inclina el torso al frente y sujétate; abre las piernas. Con la cadera flexionada trabajan más fibras altas del glúteo mayor.', 'medio'],
  ['Flexión lateral en polea', 'abdomen', [], 'i', 'gym', 'De lado a la polea; dobla la columna hacia el lado contrario y regresa hasta estirar. Oblicuos con tensión en todo el recorrido.', 'constante'],
  ['Crunch en banco declinado', 'abdomen', [], 'i', 'gym', 'Pies sujetos en banco declinado; redondea la espalda y acerca las costillas a la pelvis. Baja con control y suma peso cuando pases de 15.', 'medio'],
  ['Elevación de talones en hack', 'pantorrillas', [], 's', 'gym', 'De frente o de espaldas en la hack, puntas en el borde de la plataforma y rodillas rectas; baja el talón hasta el máximo estiramiento.', 'abajo'],
  ['Curl de muñeca en polea', 'antebrazo', [], 'i', 'gym', 'Polea baja y antebrazos apoyados o brazos colgando; dobla solo las muñecas y deja que la barra baje a los dedos.', 'medio'],
  ['Press de serrato en máquina', 'serrato', ['pecho'], 'i', 'gym', 'En la máquina de press, codos rectos; empuja solo con las escápulas hacia delante y deja que regresen. Recorrido corto.', 'medio'],
];
for(const [n, m, h, t, eq, c, cv] of FUNCX){ if(!LIB.some(e => e.n === n)) LIB.push({n, m, h, t, eq, k: false, x: true}); if(!CUES[n]) CUES[n] = [c, cv]; }
/* ---- ejercicios de nicho (z): montajes que enseña @lemrant_da_lifta, descritos con nuestras palabras viendo sus videos ----
   Buena lógica biomecánica (estables, de una articulación, sin límite de agarre), pero sin estudios propios: nivel D.
   Solo entran a la rutina con la mirada «nicho». */
const NICHX = [
  ['Curl jetpack en polea (brazos fijos atrás)', 'biceps', [], 's', 'gym', 'De espaldas a la máquina, brazaletes arriba del codo sujetos atrás y brazos detrás del torso; empuja los brazos hacia delante contra ellos sin que se muevan y flexiona el codo.', 'abajo'],
  ['Extensión de tríceps Boi en máquina', 'triceps', [], 'i', 'gym', 'De rodillas frente a la máquina de curl femoral, espalda apoyada y antebrazos sobre el rodillo; estira los codos empujando el rodillo hacia abajo sin mover el hombro.', 'medio'],
  ['Extensión de cadera Honored One en máquina', 'isquios', ['gluteos'], 's', 'gym', 'Reclinado, piernas casi rectas y talones sobre el cojín; empuja hacia abajo desde la cadera sin doblar las rodillas. Deja que el peso suba las piernas hasta estirar los isquios.', 'abajo'],
  ['Curl femoral sentado con cadera rotada', 'isquios', [], 's', 'gym', 'Curl femoral con la cadera flexionada y toda la pierna girada un poco hacia dentro o hacia fuera desde la cadera, no desde el pie; mantén ese giro toda la serie.', 'abajo'],
  ['Sentadilla sussy en máquina de extensión', 'cuadriceps', [], 's', 'gym', 'En cuclillas, con el rodillo en el pliegue de la cadera y el torso doblado sobre él; estira las rodillas con el torso abajo. Dominio de rodilla con poco glúteo.', 'abajo'],
  ['Flexión de cadera para recto femoral en máquina', 'cuadriceps', [], 's', 'gym', 'Torso apoyado al frente, rodilla muy doblada y sujeta con una correa, rodillo sobre el muslo; lleva el muslo hacia delante y regresa hasta que quede atrás.', 'abajo'],
  ['Aducción con cadera extendida en máquina', 'aductores', [], 's', 'gym', 'Sentado de lado en la máquina de curl femoral, cadera casi recta y rodillo por dentro de la pierna; junta la pierna hacia el centro y abre hasta estirar.', 'abajo'],
  ['Extensión de cadera profunda en máquina asistida (aductor mayor)', 'aductores', ['gluteos'], 's', 'gym', 'Un pie en el piso y la otra pierna cruzada sobre el cojín de la máquina asistida, con la cadera muy flexionada; empuja el cojín hacia abajo con el muslo.', 'abajo'],
  ['Elevación de talones en máquina asistida', 'pantorrillas', [], 's', 'gym', 'De pie sobre el cojín de la máquina asistida, antepié apoyado y rodillas rectas; empuja el cojín hacia abajo con la punta y deja subir hasta estirar.', 'abajo'],
  ['TKE inverso para gemelo en máquina', 'pantorrillas', ['isquios'], 'i', 'gym', 'Torso apoyado, rodillo detrás de la pierna y rodilla casi recta; dobla la rodilla en un recorrido corto contra el rodillo con el tobillo quieto.', 'medio'],
  ['Flexión de dedos del pie con correa', 'pantorrillas', [], 'i', 'gym', 'Rodilla apoyada y una correa en la base de los dedos; dóblalos contra la correa y regresa hasta estirarlos, sin mover el tobillo.', 'medio'],
  ['Crunch cat vomit en máquina de extensión', 'abdomen', [], 'i', 'gym', 'De rodillas, antebrazos en el asiento y rodillo detrás de la pelvis; redondea la espalda baja como un gato y empuja el rodillo hacia atrás.', 'medio'],
  ['Kelso en máquina de predicador', 'espalda-media', [], 'i', 'gym', 'De pie detrás de la máquina de predicador, pecho contra el cojín y brazos rectos en el agarre; junta las escápulas sin doblar los codos.', 'medio'],
  ['Depresión escapular en máquina', 'espalda-media', [], 'i', 'gym', 'De rodillas, manos sobre el rodillo de la máquina de curl femoral y codos rectos; baja los hombros empujando el rodillo y deja que suban.', 'medio'],
  ['Protracción acostado en máquina (serrato)', 'serrato', [], 'i', 'gym', 'Acostado bajo el rodillo, con los brazos verticales contra él; empújalo hacia arriba separando las escápulas y deja que se junten.', 'medio'],
  ['Rotación interna de cadera sentado en máquina', 'cadera', [], 'i', 'gym', 'Sentado de lado en la máquina de aductores, cadera y rodilla a 90° y el cojín por fuera del tobillo; lleva el pie hacia fuera sin mover el muslo.', 'medio'],
  ['Rotación interna de cadera de pie en máquina', 'cadera', [], 'i', 'gym', 'De pie, una rodilla apoyada en el asiento con la cadera recta y el cojín por fuera del tobillo; lleva el pie hacia fuera sin girar la pelvis.', 'medio'],
  ['Extensión de columna en máquina', 'erectores', [], 'i', 'gym', 'De rodillas, pelvis apoyada y rodillo en la espalda alta; empieza con la espalda redondeada y extiéndela vértebra por vértebra, sin mover la cadera.', 'medio'],
];
/* segunda tanda de nicho (diciembre 2026): cuello completo, agarre, manguito y variantes por posición. Nivel D salvo que su acción diga otra cosa */
const NICHY = [
  ['Extensión de cuello en máquina de cuatro direcciones', 'cuello', [], 'i', 'gym', 'Apoya la parte posterior de la cabeza en el cojín. Empuja hacia atrás hasta alinear la cabeza con el torso.', 'medio'],
  ['Flexión de cuello en máquina de cuatro direcciones', 'cuello', [], 'i', 'gym', 'Coloca la frente contra el cojín y acerca ligeramente la barbilla al pecho sin despegar el torso.', 'medio'],
  ['Inclinación lateral de cuello en máquina de cuatro direcciones', 'cuello', [], 'i', 'gym', 'Apoya el costado de la cabeza arriba de la oreja. Inclina la cabeza contra el cojín sin girar la cara.', 'medio'],
  ['Flexión de cuello sentado con arnés en polea posterior', 'cuello', [], 'i', 'gym', 'Siéntate de espaldas a una polea a la altura de la cabeza. Conecta el arnés por detrás y flexiona suavemente el cuello.', 'medio'],
  ['Inclinación lateral de cuello sentado con arnés en polea', 'cuello', [], 'i', 'gym', 'Siéntate de lado a la polea y conecta la argolla del arnés más cercana al cable. Inclina la cabeza hacia el lado contrario.', 'medio'],
  ['Flexión craneocervical con retracción de barbilla y banda ligera', 'cuello', [], 'i', 'ambos', 'Boca arriba, coloca una banda suave sobre la frente y sostenla hacia la cabecera. Haz un gesto pequeño de asentir sin levantar la cabeza.', 'arriba'],
  ['Flexión isométrica de cuello contra las manos', 'cuello', [], 'i', 'ambos', 'Apoya las palmas en la frente e intenta flexionar el cuello sin permitir movimiento. Mantén una presión moderada y respira.', 'constante'],
  ['Extensión isométrica de cuello contra la pared', 'cuello', [], 'i', 'ambos', 'Coloca una toalla entre la parte posterior de la cabeza y la pared. Presiona hacia atrás sin levantar la barbilla.', 'constante'],
  ['Inclinación lateral isométrica de cuello contra la mano', 'cuello', [], 'i', 'ambos', 'Apoya la palma arriba de la oreja e intenta inclinar la cabeza hacia esa mano sin dejar que se mueva.', 'constante'],
  ['Extensión de cuello boca abajo en banco con disco', 'cuello', [], 'i', 'ambos', 'Acuéstate boca abajo con la cabeza fuera del banco. Sujeta un disco muy ligero sobre la parte posterior del cráneo y sube hasta quedar alineado.', 'arriba'],
  ['Extensión de cuello sentado con banda anclada al frente', 'cuello', [], 'i', 'ambos', 'Pasa una banda ancha por detrás de la cabeza y ánclala al frente. Endereza el cuello contra la tensión sin mirar hacia arriba.', 'arriba'],
  ['Flexión de cuello sentado con banda anclada atrás', 'cuello', [], 'i', 'ambos', 'Coloca una banda ancha sobre la frente con el anclaje detrás de ti. Flexiona el cuello en un arco corto contra la tensión creciente.', 'arriba'],
  ['Rodillo de muñeca en soporte con giro de flexión', 'antebrazo', [], 'i', 'gym', 'Fija el rodillo al soporte y enreda la cuerda llevando las palmas hacia los antebrazos. Alterna las manos sin mover los codos.', 'constante'],
  ['Rodillo de muñeca en soporte con giro de extensión', 'antebrazo', [], 'i', 'gym', 'Orienta la cuerda para levantar el peso al subir el dorso de cada mano. El soporte mantiene fijo el eje del rodillo.', 'constante'],
  ['Agarre de pinza isométrico con discos lisos', 'antebrazo', [], 'i', 'ambos', 'Junta dos discos con las caras lisas hacia afuera. Apriétalos entre el pulgar y los dedos con la muñeca recta.', 'constante'],
  ['Cierre de mano con pinza de resorte y antebrazo apoyado', 'antebrazo', [], 'i', 'ambos', 'Apoya el antebrazo con el pulgar hacia arriba y cierra una pinza de resorte. Mantén la muñeca casi recta.', 'arriba'],
  ['Pronación en polea con correa sobre el pulgar', 'antebrazo', [], 'i', 'gym', 'Apoya el codo a 90 grados y pasa una correa ancha por la base del pulgar. Gira la palma hacia abajo contra el cable.', 'medio'],
  ['Rotación externa acostado de lado con mancuerna', 'manguito', ['deltoides'], 'i', 'ambos', 'Acuéstate de lado con una toalla entre el codo superior y las costillas. Gira el antebrazo hacia arriba con una mancuerna ligera.', 'abajo'],
  ['Press declinado con mancuernas y agarre semineutro', 'pecho', ['triceps', 'deltoides'], 'c', 'gym', 'Declina el banco unos 15° y asegura los pies. Baja las mancuernas hacia la parte baja del pecho con los codos ligeramente abiertos.', 'abajo'],
  ['Press de compresión con mancuernas juntas', 'pecho', ['triceps', 'deltoides'], 'c', 'ambos', 'Junta dos mancuernas hexagonales sobre el esternón. Apriétalas entre sí durante todo el press para mantener la aducción horizontal isométrica.', 'constante'],
  ['Aperturas de rodillas con discos deslizantes', 'pecho', ['deltoides', 'abdomen'], 's', 'ambos', 'Apoya las rodillas en un tapete y cada mano sobre un deslizador. Abre los brazos en arco sin perder la posición del tronco.', 'abajo'],
  ['Press de landmine a dos manos con compresión', 'pecho', ['deltoides', 'triceps'], 'c', 'gym', 'De rodillas frente a una barra anclada, sujeta el extremo con ambas manos juntas. Empuja hacia delante y arriba apretando hacia el centro.', 'abajo'],
  ['Remo invertido en Smith hacia la cintura', 'dorsales', ['biceps', 'espalda-media'], 'c', 'gym', 'Asegura la barra del Smith y colócate debajo con agarre al ancho de hombros. Jala hacia la cintura con los codos pegados.', 'arriba'],
  ['Jalón diagonal en máquina de remo alto convergente', 'dorsales', ['biceps', 'espalda-media'], 'c', 'gym', 'Usa una máquina de palancas con agarres altos y pecho apoyado. Jala en diagonal desde arriba hacia los costados de la cintura.', 'medio'],
  ['Dominada escapular asistida en máquina', 'espalda-media', ['dorsales'], 'i', 'gym', 'Usa la plataforma de dominadas asistidas y mantén los codos rectos. Eleva el cuerpo unos centímetros bajando las escápulas.', 'constante'],
  ['Encogimiento en máquina de pantorrilla de pie', 'espalda-media', [], 'i', 'gym', 'Coloca los cojines sobre los trapecios y mantén los pies completamente apoyados en una plataforma amplia. Eleva únicamente los hombros.', 'constante'],
  ['Retracción escapular en W con pecho apoyado', 'espalda-media', ['deltoides'], 'i', 'ambos', 'Apoya el pecho en un banco inclinado y dobla los codos a 90°. Eleva los brazos formando una W mientras juntas los omóplatos.', 'arriba'],
  ['Separación de banda al pecho con brazos rectos', 'espalda-media', ['deltoides'], 'i', 'ambos', 'Sostén una banda al frente a la altura del esternón. Separa las manos y termina acercando los omóplatos sin elevar los hombros.', 'arriba'],
  ['Elevación frontal boca arriba en banco plano', 'deltoides', ['pecho'], 's', 'ambos', 'Acuéstate boca arriba con las mancuernas junto a la cadera y los brazos paralelos al piso. Eleva hacia el techo sin doblar los codos.', 'abajo'],
  ['Remo vertical con cuerda en polea baja', 'deltoides', ['espalda-media', 'biceps'], 'c', 'gym', 'Usa una cuerda larga en polea baja y separa sus extremos al subir. Lleva los codos hacia afuera hasta una altura cómoda.', 'medio'],
  ['Remo para deltoide posterior con mancuernas y codos a 90°', 'deltoides', ['espalda-media', 'biceps'], 'c', 'ambos', 'Apoya el pecho en un banco casi horizontal. Jala con los codos abiertos a la altura de los hombros y los antebrazos colgando.', 'arriba'],
  ['Elevación lateral sentada con minibanda en los antebrazos', 'deltoides', ['espalda-media'], 'i', 'ambos', 'Coloca una minibanda alrededor de los antebrazos cerca de los codos. Con los codos doblados, abre los brazos contra la banda.', 'arriba'],
  ['Curl de peso corporal en barra fija del Smith', 'biceps', ['antebrazo', 'abdomen'], 'i', 'gym', 'Colócate debajo de una barra fija con agarre supino. Mantén los brazos al frente y acerca la frente a la barra doblando los codos.', 'medio'],
  ['Curl de disco con agarre de pinza', 'biceps', ['antebrazo'], 'i', 'ambos', 'Sujeta un disco ligero por el borde con cada mano en posición neutra. Flexiona los codos manteniendo firme la pinza de los dedos.', 'medio'],
  ['Curl predicador invertido con barra Z', 'biceps', ['antebrazo'], 's', 'gym', 'Apoya los brazos en el predicador y toma la barra Z con las palmas hacia abajo. Mantén las muñecas firmes al extender los codos.', 'abajo'],
  ['Extensión de tríceps con peso corporal en barra fija', 'triceps', ['abdomen'], 's', 'gym', 'Apoya las manos sobre una barra asegurada y aleja los pies. Lleva la cabeza por debajo de la barra doblando los codos.', 'abajo'],
  ['Patada de tríceps con mancuerna y pecho apoyado', 'triceps', [], 'i', 'ambos', 'Apoya el pecho en un banco bajo y coloca los brazos paralelos al piso. Estira los codos sin dejar caer los brazos.', 'arriba'],
  ['Fondos sentados en máquina con torso vertical', 'triceps', ['pecho', 'deltoides'], 'c', 'gym', 'Usa la máquina de fondos sentado con agarres estrechos y espalda apoyada. Empuja hacia abajo manteniendo los codos cerca del torso.', 'medio'],
  ['Extensión de rodilla acostado boca arriba en polea', 'cuadriceps', [], 's', 'gym', 'Acuéstate con las rodillas al borde del banco y la polea baja detrás de los talones. Mantén la cadera extendida.', 'abajo'],
  ['Extensión terminal de rodilla de pie con banda', 'cuadriceps', [], 'i', 'ambos', 'Ancla una banda frente a ti a la altura de la rodilla. Estira la pierna contra la banda sin despegar el talón.', 'arriba'],
  ['Sentadilla dividida con pie delantero elevado y apoyo', 'cuadriceps', ['gluteos', 'aductores'], 'c', 'ambos', 'Eleva el pie delantero sobre un escalón bajo y usa una separación corta. Deja avanzar la rodilla con el torso erguido.', 'abajo'],
  ['Curl femoral boca abajo en polea con carga inicial', 'isquios', ['pantorrillas'], 's', 'gym', 'Acuéstate boca abajo en un banco alto y coloca la polea baja debajo de los tobillos. Conserva los muslos apoyados.', 'abajo'],
  ['Extensión de cadera horizontal en banco romano para isquios', 'isquios', ['gluteos', 'erectores'], 'c', 'gym', 'Usa un banco romano horizontal con el apoyo debajo del pliegue de la cadera. Mantén las rodillas casi rectas y la columna estable.', 'arriba'],
  ['Abducción de cadera acostado de lado con pesa de tobillo', 'gluteos', ['cadera'], 'i', 'ambos', 'Acuéstate de lado con la pierna superior alineada con el torso. Levántala sin girar la pelvis ni adelantar el muslo.', 'abajo'],
  ['Abducción en cuatro puntos con banda sobre las rodillas', 'gluteos', [], 'i', 'ambos', 'Coloca una minibanda arriba de las rodillas y apóyate en cuatro puntos. Abre un muslo sin perder la flexión de cadera.', 'arriba'],
  ['Extensión de cadera en banco romano horizontal con rodillas dobladas', 'gluteos', ['isquios', 'erectores'], 'c', 'gym', 'Usa un banco horizontal ajustable que permita fijar las piernas con las rodillas dobladas. Extiende la cadera hasta alinear el torso.', 'arriba'],
  ['Peso muerto sumo desde bloques con mancuerna', 'aductores', ['gluteos', 'cuadriceps', 'erectores'], 'c', 'gym', 'Párate sobre dos plataformas bajas y firmes con una mancuerna entre las piernas. Abre las rodillas y baja la cadera con control.', 'abajo'],
  ['Rotación interna de cadera de lado con rodillas juntas', 'cadera', ['gluteos'], 'i', 'ambos', 'Acuéstate de lado con las caderas flexionadas y las rodillas juntas. Levanta el pie superior sin separar las rodillas.', 'abajo'],
  ['Extensión segmentaria de columna en banco a 45 grados', 'erectores', ['gluteos', 'isquios'], 's', 'gym', 'Ajusta el cojín para sostener la pelvis. Redondea ligeramente la espalda y vuelve a una posición neutra sin hacer una bisagra amplia de cadera.', 'abajo'],
  ['Flexión lateral de tronco en banco romano a 45 grados', 'abdomen', ['erectores'], 's', 'gym', 'Colócate de lado en un banco romano que permita fijar ambos pies. Acerca las costillas superiores a la cadera sin girar el torso.', 'abajo'],
];
for(const [n, m, h, t, eq, c, cv] of NICHX.concat(NICHY)){ LIB.push({n, m, h, t, eq, k: false, x: true, z: true}); CUES[n] = [c, cv]; }
/* ---- miradas: tres formas serias de elegir ejercicios ---- */
const LENSES = {
  universal: {name: 'General', short: 'Patrones de movimiento principales', max: 1, min: 2, why: 'Pocos ejercicios probados, volumen suficiente y esfuerzo. Es el criterio con mejor respaldo.'},
  tecnico: {name: 'Por función muscular', short: 'Cada función de cada músculo', max: 2, min: 2, why: 'Mismo volumen, repartido para que cada músculo trabaje todas sus acciones principales.'},
  nicho: {name: 'Por región y acción articular', short: 'Cada acción articular y cada región', max: 3, min: 1, why: 'Muchos ejercicios muy precisos, de 1 a 3 series, elegidos por su biomecánica. Pide experiencia, equipo y paciencia.'},
};
/* ---- especificidad: una sola escala, de lo convencional a lo más específico ----
   Cada nivel es una combinación de criterio (lens), selección (rare) y dificultad (dif), así que no agrega campos al perfil. */
const SPEC = [
  {name: 'Fundamentos técnicos', short: 'Fundamentos', desc: 'Ejercicios estables y de técnica sencilla. Para aprender los movimientos y registrar tus primeras cargas.', ev: 'Respaldo alto', set: {lens: 'universal', rare: 'probados', dif: '1'}},
  {name: 'Entrenamiento convencional estructurado', short: 'Convencional', desc: 'Los ejercicios que hay en cualquier gimnasio. Con volumen planeado y sobrecarga progresiva es suficiente para progresar.', ev: 'Respaldo alto', set: {lens: 'universal', rare: 'probados', dif: ''}},
  {name: 'Convencional con variantes especializadas', short: 'Variantes', desc: 'La misma estructura, con variantes menos comunes: poleas, trabajo unilateral y apoyos que dan estabilidad.', ev: 'Respaldo alto en volumen y esfuerzo; moderado en la elección de variantes', set: {lens: 'universal', rare: 'mezcla', dif: ''}},
  {name: 'Específico por función muscular', short: 'Por función', desc: 'Reparte las series para que cada músculo trabaje todas sus funciones principales, no solo la más conocida.', ev: 'Respaldo moderado', set: {lens: 'tecnico', rare: '', dif: ''}},
  {name: 'Específico por función, con variantes especializadas', short: 'Función avanzada', desc: 'Cubre cada función con montajes más precisos. Pide dominar la técnica y un gimnasio con poleas y máquinas.', ev: 'Respaldo moderado a limitado', set: {lens: 'tecnico', rare: 'mezcla', dif: ''}},
  {name: 'Específico por región y acción articular', short: 'Máxima especificidad', desc: 'El nivel más detallado: un ejercicio para cada acción articular y cada región del músculo, con pocas series de cada uno.', ev: 'Se apoya en biomecánica. Ningún ensayo muestra que gane más músculo que lo convencional con las mismas series', set: {lens: 'nicho', rare: '', dif: ''}},
];
/* nivel (0 a 5) que corresponde a un perfil, también a los guardados antes de esta escala */
const specOf = p => { p = Object.assign({}, DEFAULT_PROFILE, p || {}); const l = lensOf(p), plus = p.rare === 'mezcla' || p.rare === 'raros';
  return l === 'nicho' ? 5 : l === 'tecnico' ? (plus ? 4 : 3) : plus ? 2 : String(p.dif) === '1' ? 0 : p.rare === 'probados' || +p.level < 2 ? 1 : 2; };
/* en los primeros 6 meses la escala llega a la mitad */
const specMax = p => +(p || {}).level === 0 ? 2 : SPEC.length - 1;
/* el principiante siempre usa el criterio general: necesita repetir pocos movimientos */
const lensOf = p => +(p || {}).level === 0 || !LENSES[(p || {}).lens] ? 'universal' : p.lens;
/* ---- mapa de acciones: [id, músculo, acción, qué sesga, nivel (1 esencial · 2 técnica · 3 nicho), evidencia del sesgo, ejercicios] ----
   Un ejercicio puede cubrir acciones de otro músculo. «ev» califica el sesgo regional, no el ejercicio. */
const ACTIONS = [
  ['pec-ah', 'pecho', 'Aducción horizontal', 'Todo el pecho, sobre todo la parte media', 1, 'B', ['Aperturas en máquina (pec deck)', 'Press de banca', 'Press en máquina (pecho)', 'Aperturas con mancuernas', 'Pec deck a una mano', 'Cruce de cable a una mano', 'Press-around en polea con cuff', 'Press sentado en polea', 'Press Larsen / banca con pausa', 'Lagartijas con déficit', 'Press de compresión con mancuernas juntas', 'Aperturas de rodillas con discos deslizantes']],
  ['pec-flex', 'pecho', 'Flexión de hombro', 'Porción clavicular (pecho alto)', 1, 'C', ['Press inclinado en máquina', 'Press inclinado con mancuernas', 'Press inclinado bajo (15°) con mancuernas', 'Press sagital en máquina (pecho alto)', 'Press inclinado en Smith', 'Aperturas con cable bajas a altas', 'Aperturas con cable en banco inclinado', 'Press de landmine a dos manos con compresión']],
  ['pec-ad', 'pecho', 'Aducción y extensión desde arriba', 'Porción esternal y baja', 2, 'D', ['Cruce de cable de alto a bajo (aducción de hombro)', 'Fondos en paralelas', 'Pullover con mancuerna para pecho (esternal)', 'Press declinado con mancuernas y agarre semineutro']],
  ['pec-ri', 'pecho', 'Rotación interna con el brazo abierto', 'Función secundaria del pecho', 3, 'D', ['Rotación interna con el brazo abducido (pecho)']],
  ['dor-ad', 'dorsales', 'Aducción de hombro (plano frontal)', 'Dorsal, con el codo por el costado', 1, 'C', ['Jalón al pecho', 'Dominadas', 'Keenan flap frontal (cuff)', 'Jalón a una mano arrodillado', 'Jalón unilateral con cuff', 'Jalón cruzado en polea']],
  ['dor-ext', 'dorsales', 'Extensión de hombro (plano sagital)', 'Dorsal, con el codo por el frente', 1, 'C', ['Jalón agarre cerrado', 'Pullover sagital en máquina', 'Pullover en polea', 'Pullover con mancuerna', 'Keenan flap (cuff, a un brazo)', 'Keenan flap sagital (cuff)', 'Lat prayer (pullover de rodillas en polea)', 'Remo con pecho apoyado', 'Remo sentado en polea', 'Remo con mancuerna a una mano', 'Remo Kroc', 'Remo Meadows', 'Remo invertido en Smith hacia la cintura', 'Jalón diagonal en máquina de remo alto convergente']],
  ['dor-ili', 'dorsales', 'Codo hacia la cadera', 'Fibras bajas (ilíacas)', 3, 'D', ['Jalón ilíaco a una mano', 'Remo unilateral en polea (codo a la cadera)']],
  ['esc-ret', 'espalda-media', 'Retracción escapular', 'Trapecio medio y romboides', 1, 'C', ['Kelso shrug', 'Kelso en máquina de predicador', 'Remo en máquina codos abiertos', 'Remo T con pecho apoyado (agarre abierto)', 'Remo con barra', 'Remo Helms (pecho apoyado con mancuernas)', 'Remo Pendlay', 'Remo Yates', 'Remo seal con barra', 'Remo alto en polea a una mano', 'Retracción escapular en W con pecho apoyado', 'Separación de banda al pecho con brazos rectos']],
  ['esc-ele', 'espalda-media', 'Elevación escapular', 'Trapecio superior', 2, 'C', ['Encogimientos con mancuerna', 'Encogimiento en polea a una mano', 'Encogimiento con barra', 'Encogimiento por encima de la cabeza', 'Encogimiento en máquina de pantorrilla de pie']],
  ['esc-dep', 'espalda-media', 'Depresión escapular', 'Trapecio inferior y pectoral menor', 3, 'C', ['Depresión escapular en máquina', 'Depresión escapular (fondos de escápula)', 'Fondos escapulares sentado (rotación descendente)', 'Dominada escapular asistida en máquina']],
  ['esc-rot', 'espalda-media', 'Rotación hacia arriba', 'Trapecio inferior', 2, 'C', ['Y-raise boca abajo (trapecio inferior)', 'Y-raise en polea', 'Lu raise', 'Deslizamiento en pared protraído']],
  ['del-abd', 'deltoides', 'Abducción', 'Deltoide lateral', 1, 'B', ['Elevación lateral con cable', 'Elevación lateral con mancuerna', 'Elevación lateral en máquina', 'Elevación lateral tumbado de lado', 'Elevación lateral con cuff (polea detrás)', 'Y-raise en polea', 'Elevación lateral egipcia', 'Lu raise', 'Elevación lateral de rango completo', 'Elevación lateral en banco inclinado', 'Remo vertical con cuerda en polea baja', 'Elevación lateral sentada con minibanda en los antebrazos']],
  ['del-post', 'deltoides', 'Abducción horizontal', 'Deltoide posterior', 1, 'C', ['Pájaros en máquina (reverse pec deck)', 'Pájaros con mancuerna', 'Face pull', 'Pájaros en polea cruzados', 'Reverse pec deck a una mano', 'Powell raise', 'Pájaro a una mano en polea', 'Remo para deltoide posterior con mancuernas y codos a 90°']],
  ['del-ant', 'deltoides', 'Flexión', 'Deltoide anterior (los presses ya lo cubren)', 1, 'C', ['Press militar en máquina', 'Press militar con barra', 'Press de hombro en Smith', 'Press Z', 'Elevación frontal en banco predicador', 'Press inclinado en máquina', 'Press inclinado con mancuernas', 'Press de banca', 'Press en máquina (pecho)', 'Press sagital en máquina (pecho alto)', 'Press inclinado en Smith', 'Elevación frontal boca arriba en banco plano']],
  ['bic-atras', 'biceps', 'Flexión de codo con el brazo atrás', 'Bíceps en largo, sobre todo la cabeza larga', 1, 'C', ['Curl inclinado con mancuernas', 'Bayesian curl (polea detrás)', 'Curl reclinado con mancuerna', 'Curl inclinado en polea', 'Curl de arrastre (drag curl)', 'Curl jetpack en polea (brazos fijos atrás)']],
  ['bic-pred', 'biceps', 'Flexión de codo con el brazo al frente', 'Braquial y bíceps, parte baja del brazo', 2, 'C', ['Curl predicador', 'Curl predicador en máquina', 'Curl predicador en polea a una mano', 'Curl araña (spider curl)', 'Curl waiter', 'Curl de concentración', 'Curl acostado en polea', 'Curl en polea alta', 'Curl de peso corporal en barra fija del Smith']],
  ['bic-neu', 'biceps', 'Flexión de codo neutra o prona', 'Braquial y braquiorradial', 2, 'C', ['Curl martillo', 'Curl predicador agarre neutro (braquial)', 'Curl Zottman', 'Curl invertido', 'Curl martillo en mitad superior', 'Curl de disco con agarre de pinza', 'Curl predicador invertido con barra Z']],
  ['bic-sup', 'biceps', 'Supinación', 'Bíceps como supinador', 3, 'D', ['Supinación en polea', 'Pronación y supinación con martillo']],
  ['tri-arriba', 'triceps', 'Extensión de codo con el brazo arriba', 'Cabeza larga en estiramiento', 1, 'B', ['Extensión de tríceps sobre la cabeza (cable)', 'Extensión sobre la cabeza con mancuerna', 'Katana extension', 'Extensión de tríceps tumbado en polea', 'Rompecráneos inclinado con barra Z', 'Extensión PJR', 'Extensión sobre la cabeza a una mano en polea', 'Extensión de tríceps con peso corporal en barra fija']],
  ['tri-abajo', 'triceps', 'Extensión de codo con el brazo abajo', 'Cabezas lateral y medial', 2, 'C', ['Pushdown con cuerda', 'Pushdown con cuff (Quinton press)', 'Extensión de tríceps cruzada en polea', 'Extensión de tríceps en polea con cuff', 'Extensión de tríceps Boi en máquina', 'JM press', 'JM press en máquina', 'JM press en Smith', 'Press cerrado', 'Press Tate', 'Patada de tríceps con mancuerna y pecho apoyado', 'Fondos sentados en máquina con torso vertical']],
  ['tri-hombro', 'triceps', 'Extensión de hombro', 'Cabeza larga en corto', 3, 'D', ['Pullover de tríceps (mitad superior)', 'Kickback en polea']],
  ['ant-flex', 'antebrazo', 'Flexión de muñeca y dedos', 'Flexores del antebrazo', 1, 'D', ['Curl de muñeca', 'Curl de muñeca en polea', 'Curl de muñeca detrás de la espalda', 'Curl de dedos en polea', 'Farmer walk', 'Rodillo de muñeca en soporte con giro de flexión', 'Agarre de pinza isométrico con discos lisos', 'Cierre de mano con pinza de resorte y antebrazo apoyado']],
  ['ant-ext', 'antebrazo', 'Extensión de muñeca y dedos', 'Extensores del antebrazo', 2, 'D', ['Extensión de muñeca', 'Extensión de dedos con banda', 'Curl invertido', 'Rodillo de muñeca en soporte con giro de extensión']],
  ['ant-rot', 'antebrazo', 'Pronación y desviación de muñeca', 'Pronadores, cubitales y radiales', 3, 'D', ['Pronación y supinación con martillo', 'Pronación con mancuerna', 'Desviación cubital', 'Desviación radial', 'Pronación en polea con correa sobre el pulgar']],
  ['cua-comp', 'cuadriceps', 'Extensión de rodilla y cadera a la vez', 'Vastos y glúteo', 1, 'B', ['Sentadilla con barra', 'Sentadilla hack o péndulo', 'Prensa de pierna', 'Sentadilla búlgara', 'Sentadilla goblet profunda', 'Sentadilla péndulo', 'Sentadilla con talones elevados (ciclista)', 'Belt squat', 'Prensa unilateral', 'Spanish squat', 'Sentadilla en Smith', 'Sentadilla somersault en Smith', 'Sentadilla Hatfield', 'Step-down Poliquin', 'Sentadilla dividida con pie delantero elevado y apoyo']],
  ['cua-ext', 'cuadriceps', 'Extensión de rodilla con la cadera quieta', 'Los cuatro, incluido el recto femoral', 1, 'B', ['Extensión de rodilla reclinado', 'Extensión de rodilla a una pierna', 'Sissy squat', 'Sentadilla sissy en máquina', 'Reverse nordic', 'Sentadilla sussy en máquina de extensión', 'Extensión de rodilla acostado boca arriba en polea', 'Extensión terminal de rodilla de pie con banda']],
  ['cua-rf', 'cuadriceps', 'Flexión de cadera', 'Recto femoral proximal y psoas', 3, 'C', ['Flexión de cadera para recto femoral en máquina', 'Elevación de rodilla en polea']],
  ['isq-rod', 'isquios', 'Flexión de rodilla', 'Los cuatro; con la cadera flexionada crecen más', 1, 'B', ['Curl femoral sentado', 'Curl femoral acostado', 'Curl femoral sentado a una pierna', 'Curl femoral sentado con cadera rotada', 'Curl femoral con deslizadores', 'Curl femoral de pie', 'Nordic curl', 'Glute-ham raise', 'Curl femoral boca abajo en polea con carga inicial']],
  ['isq-cad', 'isquios', 'Extensión de cadera con la rodilla casi recta', 'Isquios proximales', 1, 'C', ['Peso muerto rumano', 'Peso muerto convencional', 'Peso muerto rumano a una pierna', 'Peso muerto piernas rígidas', 'Peso muerto piernas rígidas en polea', 'Buenos días con barra', 'Hiperextensión a 45° a una pierna', 'Extensión de cadera Honored One en máquina', 'Extensión de cadera horizontal en banco romano para isquios']],
  ['isq-rota', 'isquios', 'Flexión de rodilla con la cadera rotada', 'Posible sesgo medial o lateral', 3, 'D', ['Curl femoral sentado con cadera rotada']],
  ['glu-ext', 'gluteos', 'Extensión de cadera', 'Glúteo mayor', 1, 'B', ['Hip thrust', 'Hip thrust en máquina', 'Hip thrust a una pierna', 'Puente de glúteo KAS', 'Zancadas caminando', 'Zancada inversa en déficit', 'Zancada inversa en Smith', 'Step-up alto', 'Hiperextensión 45° (glúteo)', 'Hiperextensión inversa', 'Pull-through en polea', 'Patada de glúteo en polea', 'Sentadilla búlgara', 'Peso muerto rumano', 'Extensión de cadera en banco romano horizontal con rodillas dobladas']],
  ['glu-abd', 'gluteos', 'Abducción con la cadera recta', 'Glúteo medio y menor', 2, 'C', ['Abducción en polea de pie', 'Patada a 45° para glúteo medio', 'Abducción de cadera acostado de lado con pesa de tobillo']],
  ['glu-abdf', 'gluteos', 'Abducción con la cadera flexionada', 'Glúteo mayor alto y rotadores externos', 2, 'D', ['Abducción de cadera en máquina', 'Abducción en máquina con torso al frente', 'Abducción en cuatro puntos con banda sobre las rodillas']],
  ['adu-flex', 'aductores', 'Aducción con la cadera flexionada', 'Aductores, posición de la máquina', 1, 'C', ['Aducción en máquina', 'Sentadilla cosaca']],
  ['adu-neu', 'aductores', 'Aducción con la cadera recta', 'Aductor largo y grácil', 3, 'D', ['Aducción en polea de pie', 'Copenhagen plank', 'Aducción con cadera extendida en máquina']],
  ['adu-may', 'aductores', 'Extensión de cadera muy flexionada', 'Aductor mayor', 3, 'C', ['Extensión de cadera profunda en máquina asistida (aductor mayor)', 'Sentadilla con barra', 'Sentadilla búlgara', 'Zancada inversa en déficit', 'Peso muerto sumo desde bloques con mancuerna']],
  ['pan-recta', 'pantorrillas', 'Flexión plantar con la rodilla recta', 'Gemelos y sóleo', 1, 'B', ['Elevación de talones de pie', 'Elevación de talones en prensa', 'Elevación de talones a una pierna con mancuerna', 'Burro (donkey calf raise)', 'Elevación de talones en Smith', 'Elevación de talones en hack', 'Elevación de talones en máquina asistida']],
  ['pan-dob', 'pantorrillas', 'Flexión plantar con la rodilla doblada', 'Sóleo', 2, 'B', ['Elevación de talones sentado']],
  ['pan-tib', 'pantorrillas', 'Dorsiflexión', 'Tibial anterior', 2, 'D', ['Elevación de tibial']],
  ['pan-gem', 'pantorrillas', 'Flexión de rodilla casi recta', 'Gemelo proximal', 3, 'D', ['TKE inverso para gemelo en máquina']],
  ['pan-ded', 'pantorrillas', 'Flexión de los dedos del pie', 'Flexores largos y planta del pie', 3, 'D', ['Flexión de dedos del pie con correa']],
  ['abd-flex', 'abdomen', 'Flexión de columna', 'Recto abdominal', 1, 'C', ['Crunch en polea', 'Crunch en máquina', 'Crunch con estiramiento en balón', 'Crunch sentado en polea', 'Crunch en banco declinado', 'Ab wheel']],
  ['abd-pel', 'abdomen', 'Retroversión de la pelvis', 'Recto abdominal desde abajo', 2, 'C', ['Elevación de piernas colgado', 'Crunch inverso en banco inclinado', 'Crunch inverso con inclinación pélvica', 'Dragon flag', 'Crunch cat vomit en máquina de extensión']],
  ['abd-rot', 'abdomen', 'Rotación o antirrotación', 'Oblicuos', 2, 'D', ['Rotación con cable', 'Giro en máquina (oblicuos)', 'Pallof press']],
  ['abd-lat', 'abdomen', 'Flexión lateral', 'Oblicuos y cuadrado lumbar', 3, 'D', ['Flexión lateral con mancuerna', 'Flexión lateral en polea', 'Flexión lateral de tronco en banco romano a 45 grados']],
  ['ere-ext', 'erectores', 'Extensión de columna', 'Erectores; las bisagras los cargan sin moverlos', 3, 'D', ['Extensión de columna en máquina', 'Extensión segmentaria de columna en banco a 45 grados']],
  ['man-ext', 'manguito', 'Rotación externa de hombro', 'Infraespinoso y redondo menor', 3, 'D', ['Rotación externa en polea (brazo pegado)', 'Rotación externa con el brazo abducido', 'Rotación externa acostado de lado con mancuerna']],
  ['man-int', 'manguito', 'Rotación interna de hombro', 'Subescapular', 3, 'D', ['Rotación interna en polea (brazo pegado)']],
  ['man-sup', 'manguito', 'Elevación en el plano de la escápula', 'Supraespinoso', 3, 'D', ['Scaption (elevación en plano escapular)']],
  ['ser-pro', 'serrato', 'Protracción escapular', 'Serrato anterior', 3, 'C', ['Serratus punch en polea', 'Lagartija plus', 'Deslizamiento en pared protraído', 'Press de serrato en máquina', 'Protracción acostado en máquina (serrato)']],
  ['cad-ri', 'cadera', 'Rotación interna con la cadera flexionada', 'Glúteo medio anterior y menor', 3, 'D', ['Rotación interna de cadera sentado en máquina', 'Rotación interna de cadera de lado con rodillas juntas']],
  ['cad-rin', 'cadera', 'Rotación interna con la cadera recta', 'Tensor de la fascia lata y glúteo menor', 3, 'D', ['Rotación interna de cadera de pie en máquina']],
  ['cue-ext', 'cuello', 'Extensión de cuello', 'Extensores', 3, 'B', ['Extensión de cuello con arnés', 'Extensión de cuello en máquina de cuatro direcciones', 'Extensión isométrica de cuello contra la pared', 'Extensión de cuello boca abajo en banco con disco', 'Extensión de cuello sentado con banda anclada al frente']],
  ['cue-flex', 'cuello', 'Flexión de cuello', 'Esternocleidomastoideo', 3, 'C', ['Flexión de cuello con disco', 'Flexión de cuello en máquina de cuatro direcciones', 'Flexión de cuello sentado con arnés en polea posterior', 'Flexión craneocervical con retracción de barbilla y banda ligera', 'Flexión isométrica de cuello contra las manos', 'Flexión de cuello sentado con banda anclada atrás']],
  ['cue-lat', 'cuello', 'Flexión lateral y rotación de cuello', 'Escalenos y rotadores', 3, 'D', ['Flexión lateral de cuello', 'Rotación isométrica de cuello', 'Inclinación lateral de cuello en máquina de cuatro direcciones', 'Inclinación lateral de cuello sentado con arnés en polea', 'Inclinación lateral isométrica de cuello contra la mano']],
].map(([id, m, name, region, tier, ev, ex]) => ({id, m, name, region, tier, ev, ex}));
const ACT_OF = {}; for(const a of ACTIONS) for(const n of a.ex) (ACT_OF[n] = ACT_OF[n] || []).push(a);
const actionsOf = n => { const L = libOf(n); return (L && ACT_OF[L.n]) || []; };
/* ---- rúbrica biomecánica: 6 criterios de 0 a 2 (criterio de entrenador, nivel D). No mide crecimiento: mide qué tan limpio llega el esfuerzo al músculo ---- */
const BIO = [
  ['Estabilidad', e => /m[aá]quina|pec deck|predicador|pecho apoyado|smith|prensa|hack|p[eé]ndulo|reclinado|tumbado|acostado|curl femoral|extensi[oó]n de rodilla/i.test(e.n) ? 2 : isMachine(e) || /banco|inclinado|seal|helms|sentado/i.test(e.n) ? 1 : 0, ['El equilibrio te limita antes que el músculo.', 'Tienes algo de apoyo.', 'Cuerpo sujeto: todo el esfuerzo va al músculo.']],
  ['Una sola articulación', e => e.t === 'c' ? 0 : e.h.length ? 1 : 2, ['Varios músculos se reparten el trabajo.', 'Una articulación, con ayuda de otro músculo.', 'Una articulación y un músculo.']],
  ['Perfil de resistencia', e => ({abajo: 2, constante: 2, medio: 1, arriba: 0}[(cue(e.n) || {}).curve] ?? 1), ['Pesa más con el músculo acortado.', 'Pesa más a media altura.', 'Hay tensión con el músculo largo.']],
  ['El músculo falla primero', e => /peso muerto|rumano|buenos d[ií]as|remo con barra|pendlay|yates|kroc|sentadilla con barra|farmer|colgado|pull-through/i.test(e.n) ? 0 : isMachine(e) && !/dominada/i.test(e.n) || /cuff|predicador|apoyado|reclinado/i.test(e.n) ? 2 : 1, ['El agarre o la espalda baja pueden rendirse antes.', 'Casi siempre falla el músculo objetivo.', 'Nada más limita la serie.']],
  ['Progresión fina', e => isMachine(e) ? 2 : /lagartija|nordic|sissy squat|copenhagen|ab wheel|dragon|deslizad|pared|banda|isom|dominadas|fondos/i.test(e.n) ? 0 : 1, ['Difícil subir de a poco.', 'Subes en saltos medianos.', 'Subes con saltos chicos.']],
  ['Montaje rápido', e => /jetpack|correa|asistida|recto femoral|sussy|boi |hip thrust con|belt|arn[eé]s/i.test(e.n) ? 0 : /cuff|una (mano|pierna)|barra|hip thrust$|rodillas|bayesian|katana|rotada|cadera extendida/i.test(e.n) ? 1 : 2, ['Preparar toma varios minutos.', 'Preparar toma un poco.', 'Te sientas y empiezas.']],
];
function biomech(x){ const e = libOf(x && x.n || x); if(!e) return null; const parts = BIO.map(([name, f, txt]) => { const v = f(e); return {name, v, why: txt[v]}; }); return {n: e.n, score: Math.round(parts.reduce((a, q) => a + q.v, 0) / 12 * 100), parts, actions: actionsOf(e.n)}; }
/* ejercicios que la persona puede usar (equipo, molestias, no disponibles, nivel y mirada) */
function usable(p, lens){ const ok = allowedFor(p);
  return e => ok(e) && (lens === 'nicho' || p.rare === 'raros' || !e.z) && (+p.level >= 2 || lens === 'nicho' || ['raros', 'mezcla'].includes(p.rare) || !e.x) && (p.iso !== 'solo' || e.t !== 'c') && (!p.dif || diffOf(e) <= +p.dif); }
const W_TIER = {1: 90, 2: 60, 3: 0};
/* cuánto aporta un ejercicio en un hueco principal: la función esencial que falta, luego la técnica, luego repetir una esencial.
   Las de nicho y los sesgos sin respaldo (D) no ocupan huecos principales: entran con pocas series en spread() */
function fnValue(e, p, done, lens){ const news = actionsOf(e.n).filter(a => !done.has(a.id)).map(a => (W_TIER[a.tier] - (a.tier === 2 && a.ev === 'D' ? 25 : 0)) * (a.m === e.m ? 1 : .15)).sort((a, b) => b - a);
  const again = actionsOf(e.n).some(a => a.tier === 1 && a.m === e.m) ? 45 : 0;
  return Math.max(news[0] || 0, again) + news.slice(1).reduce((a, x) => a + x * .15, 0) + biomech(e).score * (lens === 'nicho' ? .45 : .25) + score(e).score * (lens === 'nicho' ? .2 : .4) + (K => K && K(e) ? 30 : 0)(kindOf(p)) + taste(e, p); }
function pickFn(m, t, p, used, idx, done, lens){
  const main = t === 'c' && idx === 0 && liftOf(p); if(main === 'barra') return null; /* el levantamiento principal manda */
  const ok = usable(p, lens); let pool = LIB.filter(e => e.m === m && ok(e) && !used.has(e.n)); if(!pool.length) return null;
  if(main === 'maq' && pool.some(e => e.t === 'c')) pool = pool.filter(e => e.t === 'c');
  return pool.map(e => [e, fnValue(e, p, done, lens) + (p.curve === 'varia' ? taste(e, p, used) - taste(e, p) : 0) + (e.t === t ? 14 : 0)]).sort((a, b) => b[1] - a[1] || a[0].n.localeCompare(b[0].n, 'es'))[0][0];
}
/* reparte el mismo volumen entre más funciones: divide las series de un ejercicio con otro que cubra lo que falta; si sobra tiempo, agrega los músculos accesorios */
function spread(days, p, lens, {used, done, I, dress, min}){
  const L = LENSES[lens], lo = min || L.min, ok = usable(p, lens), top = +p.minutes + 3, touched = new Set(), room = d => d.ex.length < (+p.exn || EX_MAX);
  const make = e => { const a = actionsOf(e.n).find(x => !done.has(x.id)); used.add(e.n); actionsOf(e.n).forEach(x => done.add(x.id));
    return Object.assign(dress(e, lo), {tip: a ? `Cubre ${a.name.toLowerCase()}: ${a.region.toLowerCase()}.` : 'Suma variedad con las mismas series.', prog: ''}); };
  for(const a of ACTIONS.filter(x => x.tier <= L.max && !I.vol[x.m].off && !I.vol[x.m].n).sort((x, y) => x.tier - y.tier)){ if(done.has(a.id)) continue;
    const cand = a.ex.map(libOf).filter(e => e && e.m === a.m && !used.has(e.n) && ok(e)).sort((x, y) => fnValue(y, p, done, lens) - fnValue(x, p, done, lens))[0]; if(!cand) continue;
    const spot = days.flatMap((d, di) => d.ex.filter(e => e.m === a.m && e.sets >= lo * 2 && !e.fixed && !p.spe).map(e => ({d, di, e}))).filter(x => room(x.d) && dayMinutes(x.d.ex) + 1 <= top).sort((x, y) => y.e.sets - x.e.sets)[0];
    if(spot){ spot.e.sets -= lo; spot.d.ex.push(make(cand)); touched.add(spot.di); continue; }
    /* sin series que repartir: solo se agrega si cabe en el tiempo y no pasa el máximo del músculo */
    const now = days.reduce((s, d) => s + d.ex.reduce((q, e) => q + (e.m === a.m ? e.sets : e.h.includes(a.m) ? e.sets * .5 : 0), 0), 0); if(now + lo > I.vol[a.m].max) continue;
    const zone = LOWER.includes(a.m) || a.m === 'cadera' ? LOWER : UPPER, fits = days.map((d, di) => ({d, di, z: d.ex.filter(e => zone.includes(e.m)).length, min: dayMinutes(d.ex)})).filter(x => x.z && room(x.d) && (!p.cs.length || p.mysplit !== 'own' || x.d.ex.some(e => e.m === a.m)) && x.min + 4 * lo <= top).sort((x, y) => (y.d.ex.some(e => e.m === a.m) - x.d.ex.some(e => e.m === a.m)) || y.z - x.z || x.min - y.min)[0];
    if(fits){ fits.d.ex.push(make(cand)); touched.add(fits.di); }
  }
  for(const di of touched) days[di].ex = days[di].ex.map((e, i) => ({e, k: (e.m === p.prio ? 0 : EXTRA_MUSCLES.includes(e.m) ? 9 : ORDER[e.t] || 2) * 100 + i})).sort((x, y) => x.k - y.k).map(x => x.e);
}
/* qué funciones cubre una semana y qué ejercicio cubriría cada hueco */
function functionMap(days, profile){ const p = tidy(Object.assign({}, DEFAULT_PROFILE, profile || {})), lens = lensOf(p), ok = usable(p, lens), by = {};
  for(const d of days || []) for(const e of d.ex || []) for(const a of actionsOf(e.n || e.name)) (by[a.id] = by[a.id] || new Set()).add(libOf(e.n || e.name).n);
  const list = ACTIONS.filter(a => (a.tier <= LENSES[lens].max || p.fn.includes(a.id)) && (p.mus[a.m] || {}).lv !== 'no').map(a => { const can = a.ex.map(libOf).filter(e => e && ok(e)).sort((x, y) => biomech(y).score - biomech(x).score)[0]; return {id: a.id, m: a.m, name: a.name, region: a.region, tier: a.tier, ev: a.ev, done: !!by[a.id], by: [...(by[a.id] || [])], can: can ? can.n : ''}; }).filter(a => a.done || a.can);
  return {lens, list, done: list.filter(a => a.done).length, total: list.length}; }
function cue(name){ return CUES[name] ? {cue: CUES[name][0], curve: CUES[name][1]} : null; }
function libOf(name){ const k = String(name).toLowerCase().trim(); return LIB.find(e => e.n.toLowerCase() === k) || aliasOf(name) || null; }
function aliasOf(name){ const X = (typeof window !== 'undefined' ? window : globalThis).SBLExInfo; const a = X && X.fromAlias(name); return a ? LIB.find(e => e.n === a) || null : null; } /* apodos y nombres en inglés (Kelsos, Peckfly, Lat Pulldown) vía exinfo.js */
function alternatives(name, profile){ const ok = allowedFor(typeof profile === 'string' ? {equip: profile} : profile), m = (libOf(name) || {}).m || guessMuscle(name); if(!m) return []; return LIB.filter(e => e.m === m && e.n.toLowerCase() !== String(name).toLowerCase() && ok(e)); }
/* plantillas fijas: rutinas tipo full body de un ejercicio por músculo */
const TEMPLATES = [
  {id: 'semimax', name: 'Cuerpo completo, un ejercicio por músculo', why: 'Versión con evidencia corregida: un ejercicio por músculo, casi todo en máquinas, con elevación lateral y un compuesto de pierna. Ordénalo por prioridad. 2–3 veces por semana con 1–3 series duras por ejercicio.', sets: 2, min: 60, freq: 3,
    ex: ['Aperturas en máquina (pec deck)', 'Press inclinado en máquina', 'Jalón al pecho', 'Jalón agarre cerrado', 'Kelso shrug', 'Press militar en máquina', 'Elevación lateral en máquina', 'Pushdown con cuerda', 'JM press en máquina', 'Curl predicador en máquina', 'Sentadilla hack o péndulo', 'Extensión de rodilla reclinado', 'Curl femoral sentado', 'Hiperextensión 45° (glúteo)', 'Elevación de talones de pie']},
  {id: 'minimal', name: 'Cuerpo completo corto (~30 min)', why: 'Versión con evidencia corregida: 9 ejercicios con tensión en estiramiento y una búlgara para cuádriceps y glúteos. 2 series en los músculos grandes y 1 en el resto, al fallo o casi, 3 veces por semana.', sets: 1, big: ['pecho', 'dorsales', 'cuadriceps', 'isquios'], min: 35, freq: 3,
    ex: ['Aperturas en máquina (pec deck)', 'Remo T con pecho apoyado (agarre abierto)', 'Elevación de talones de pie', 'Elevación lateral en máquina', 'Curl reclinado con mancuerna', 'Sentadilla búlgara', 'Pullover sagital en máquina', 'Curl femoral sentado', 'Extensión de tríceps sobre la cabeza (cable)']},
  {id: 'cinco', name: 'Solo 5 ejercicios (~25 min)', why: 'Lo mínimo para todo el cuerpo: dos empujes, un remo, una rodilla y una cadera. Brazos y pantorrilla trabajan poco: es para semanas ocupadas o para mantener.', sets: 2, min: 25, freq: 3,
    ex: ['Press inclinado en máquina', 'Remo T con pecho apoyado (agarre abierto)', 'Sentadilla hack o péndulo', 'Peso muerto rumano', 'Elevación lateral en máquina']},
  {id: 'casa', name: 'Casa con mancuernas (~35 min)', why: 'Siete ejercicios con mancuernas y una silla o banco. Cubre todo el cuerpo sin máquinas.', sets: 2, min: 35, freq: 3,
    ex: ['Lagartijas con déficit', 'Remo con mancuerna a una mano', 'Sentadilla búlgara', 'Peso muerto rumano', 'Elevación lateral con mancuerna', 'Curl inclinado con mancuernas', 'Extensión sobre la cabeza con mancuerna']},
  {id: 'unicos', name: 'Cuerpo completo con ejercicios especializados (~55 min)', why: 'Los ejercicios que popularizó la comunidad de hipertrofia aplicada: brazaletes, poleas y posiciones estiradas. Son lógicos por biomecánica, pero no hay ensayos que muestren que superan a los clásicos.', sets: 2, min: 55, freq: 2,
    ex: ['Press-around en polea con cuff', 'Keenan flap (cuff, a un brazo)', 'Kelso shrug', 'Elevación lateral con cuff (polea detrás)', 'Bayesian curl (polea detrás)', 'Katana extension', 'Extensión de rodilla reclinado', 'Curl femoral sentado', 'Puente de glúteo KAS', 'Elevación de talones en prensa']},
  {id: 'brazos', name: 'Brazos y hombro (~30 min)', why: 'Un día extra corto para lo que más rezaga: dos de bíceps, dos de tríceps y dos de hombro con funciones distintas.', sets: 3, min: 30, freq: 1,
    ex: ['Elevación lateral con cable', 'Curl inclinado con mancuernas', 'Extensión de tríceps sobre la cabeza (cable)', 'Pájaros en máquina (reverse pec deck)', 'Curl martillo', 'Pushdown con cuerda']},
];
function template(id, profile){
  const T = TEMPLATES.find(t => t.id === id); if(!T) return null;
  const I = individual(profile), missing = [], names = T.ex.slice();
  replaceUnavailable(names.map(n => ({n})), profile || {}).forEach(r => { if(!r.to) missing.push(r.from); names[r.i] = r.to && r.to.n; });
  const ex = names.filter(Boolean).map(n => { const e = libOf(n) || {n, m: guessMuscle(n), h: [], t: 'i'};
    return {n: e.n, m: e.m, h: e.h, t: e.t, sets: (T.big || []).includes(e.m) ? T.sets + 1 : T.sets, reps: e.t === 'c' ? '6–10' : SMALL.includes(e.m) ? '10–20' : '8–15', rir: e.t === 'c' ? `RIR ${I.rir[0]}–${I.rir[1]}` : `RIR ${I.rirIso[0]}–${I.rirIso[1]}`, rest: e.t === 'c' ? '2–3 min' : '1.5–2 min', tip: (cue(e.n) || {}).cue || ''}; });
  return {template: T, ex, ind: I, missing};
}
/* evalúa cualquier lista de ejercicios: volumen fraccional por músculo y huecos */
function analyze(list, perWeek){
  perWeek = Math.max(1, +perWeek || 1);
  const session = {}, info = [];
  let stretch = 0, unknown = [];
  for(const it of list){
    const name = String(it.name || it.n || '').trim(); if(!name) continue;
    const sets = Math.max(0, +it.sets || 0) || 1;
    const lib = libOf(name), m = lib ? lib.m : guessMuscle(name);
    if(!m){ unknown.push(name); continue; }
    const t = lib ? lib.t : '';
    if(t === 's') stretch++;
    session[m] = (session[m] || 0) + sets;
    for(const h of (lib ? lib.h : [])) session[h] = (session[h] || 0) + sets * .5;
    info.push({name, m, t, sets, cue: (cue(lib ? lib.n : name) || {}).cue || ''});
  }
  const week = {}; for(const [m, v] of Object.entries(session)) week[m] = v * perWeek;
  const warn = [];
  const has = m => (week[m] || 0) > 0;
  for(const m of ['pecho', 'dorsales', 'cuadriceps', 'isquios', 'deltoides', 'biceps', 'triceps', 'pantorrillas']) if(!has(m)) warn.push(`Falta ${MUSCLES[m].toLowerCase()}.`);
  if(has('deltoides') && !info.some(i => i.m === 'deltoides' && /lateral/i.test(i.name))) warn.push('No hay elevación lateral: el deltoide lateral (anchura) casi no recibe trabajo de los presses.');
  if(has('cuadriceps') && !info.some(i => i.m === 'cuadriceps' && i.t === 'c')) warn.push('Cuádriceps solo con extensión: agrega una sentadilla o prensa para vastos y glúteos.');
  if(!info.some(i => i.m === 'gluteos') && !info.some(i => /sentadilla|prensa|zancada|b[uú]lgara|peso muerto|hip/i.test(i.name))) warn.push('Glúteos sin trabajo directo ni indirecto.');
  for(const [m, v] of Object.entries(session)) if(v > 11) warn.push(`${MUSCLES[m]}: ${v} series fraccionales en una sesión. Considera repartirlas si baja la calidad.`);
  for(const [m, v] of Object.entries(week)) if(v > 0 && v < 4 && ['pecho', 'dorsales', 'cuadriceps', 'isquios', 'deltoides'].includes(m)) warn.push(`${MUSCLES[m]}: ${Math.round(v * 2) / 2} series/semana; el mínimo útil es ~4.`);
  const totalSets = info.reduce((a, i) => a + i.sets, 0);
  return {session, week, info, unknown, stretch, totalSets, minutes: Math.round(totalSets * 2.6), warn};
}
/* calentamiento y discos */
function warmup(weight){ const w = +weight; if(!(w > 0)) return []; return [[.4, 8], [.6, 5], [.8, 3], [.9, 1]].filter(([f]) => w * f >= 10 || f >= .8).map(([f, r]) => ({w: Math.round(w * f / 2.5) * 2.5, r})); }
function plates(total, bar, unit){
  const P = unit === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25];
  let side = (+total - (+bar || (unit === 'lb' ? 45 : 20))) / 2; if(!(side > 0)) return [];
  const out = []; for(const p of P){ while(side >= p - 1e-9){ out.push(p); side -= p; } } return out;
}
function estimateMinutes(ex){ return Math.round(ex.reduce((a, e) => a + (+e.sets || 0) * (e.t === 'c' ? 3 : 2.2), 0) + 5); }
/* ---- orden de mejor a peor por músculo (cadena) ----
   puntaje = tipo (estirado 30 · compuesto 24 · aislado 16) + curva (abajo 20 · constante 15 · medio 12 · arriba 6)
           + estabilidad (máquina/polea 18 · mancuerna 12 · barra 10 · peso corporal 8) + evidencia directa (−10 a +25), normalizado a 100 */
const EVID = {
  'Extensión sobre la cabeza a una mano en polea': [20, 'Maeo 2023 (posición sobre la cabeza)'], 'Elevación de talones en hack': [18, 'Rodilla recta (Kinoshita 2023)'],
  'Extensión de tríceps sobre la cabeza (cable)': [25, 'Maeo 2023: sobre la cabeza ≫ pushdown'], 'Extensión sobre la cabeza con mancuerna': [20, 'Maeo 2023 (posición sobre la cabeza)'], 'Katana extension': [15, 'Misma posición que Maeo 2023'],
  'Curl femoral sentado': [25, 'Maeo 2021: sentado > acostado'], 'Curl femoral sentado a una pierna': [20, 'Maeo 2021 (posición sentada)'], 'Curl femoral acostado': [-5, 'Maeo 2021: menos que sentado'],
  'Elevación de talones de pie': [25, 'Kinoshita 2023: gemelo 9–12 % de pie vs 1–2 % sentado'], 'Elevación de talones a una pierna con mancuerna': [20, 'Rodilla recta (Kinoshita 2023)'], 'Elevación de talones en prensa': [18, 'Rodilla recta'], 'Elevación de talones en Smith': [18, 'Rodilla recta'], 'Burro (donkey calf raise)': [18, 'Rodilla recta, cadera flexionada'], 'Elevación de talones sentado': [-10, 'Kinoshita 2023: casi no hizo crecer el gemelo (útil para sóleo)'],
  'Extensión de rodilla reclinado': [22, 'Estudio 2024: más recto femoral reclinado; extensión > sentadilla para RF'], 'Extensión de rodilla a una pierna': [16, 'Misma lógica'],
  'Sentadilla con barra': [12, 'Más vasto lateral, glúteo y aductores con profundidad (Kubo 2019)'], 'Sentadilla hack o péndulo': [12, 'Rodilla profunda, estable'], 'Sentadilla péndulo': [12, 'Rodilla profunda, estable'], 'Prensa de pierna': [8, '—'],
  'Curl inclinado con mancuernas': [15, 'IJSM 2025: más crecimiento proximal'], 'Curl predicador': [15, 'IJSM 2025 y JHK 2023: más crecimiento distal'], 'Curl predicador en máquina': [14, 'Predicador: distal'], 'Bayesian curl (polea detrás)': [12, 'Posición del curl inclinado con polea'],
  'Hip thrust': [12, 'Plotkin 2023: glúteo ≈ sentadilla'], 'Hip thrust en máquina': [12, 'Misma mecánica que el hip thrust (Plotkin 2023), más estable'], 'Sentadilla búlgara': [10, '—'], 'Peso muerto rumano': [12, 'Bisagra cargada en estiramiento'],
  'Elevación lateral con cable': [12, 'Larsen 2025: cable ≈ mancuerna'], 'Elevación lateral con mancuerna': [12, 'Larsen 2025: cable ≈ mancuerna'], 'Elevación lateral en máquina': [10, '—'],
  'Jalón al pecho': [12, 'Jalón ≈ dominadas en hipertrofia'], 'Dominadas': [12, 'Jalón ≈ dominadas en hipertrofia'],
  'Press de banca': [10, 'Base progresable'], 'Lagartijas con déficit': [8, 'Kikuchi 2017: lagartija ≈ banca con carga igualada'], 'Press inclinado con mancuernas': [10, 'Porción clavicular (EMG)'],
  'Aducción en máquina': [8, 'Kubo 2019: aductores crecen también con sentadilla profunda'],
};
/* El motor prioriza máquinas y poleas: estabilidad, tensión constante, curva ajustable y fallo seguro (preferencia práctica, nivel D;
   en hipertrofia la evidencia muestra resultados parecidos a peso libre: Haugen 2023) */
const preference = 'La preferencia del motor combina tipo, curva y estabilidad estimada con ajustes editoriales por estudios. Orienta la selección según tus gustos. Los puntos no predicen crecimiento ni demuestran superioridad.';
const STABLE = /m[aá]quina|polea|cable|cuff|prensa|hack|p[eé]ndulo|smith|pec deck|belt squat|jal[oó]n|burro|katana|bayesian|lat prayer|keenan|face pull|quinton|kickback en polea|pushdown|crunch en polea|pallof|rotaci[oó]n (externa|interna) en polea|serratus punch|aducci[oó]n en|abducci[oó]n (de cadera en|en polea)|curl femoral sentado|curl femoral acostado|extensi[oó]n de rodilla|sissy squat en|hip thrust en m|pull-through|patada de gl[uú]teo|giro en m|remo (t con pecho|sentado|unilateral en polea)|encogimiento en polea/i;
const isMachine = e => STABLE.test(e.n);
function score(e){
  const c = cue(e.n) || {}, ev = EVID[e.n] || [0, ''];
  const tipo = {s: 30, c: 24, i: 16}[e.t] || 16, curva = {abajo: 20, constante: 15, medio: 12, arriba: 6}[c.curve] ?? 10;
  const est = isMachine(e) ? 28 : /mancuerna|kroc|helms|egipcia/i.test(e.n) ? 8 : /barra|press militar|sentadilla con|peso muerto|rumano|pendlay|yates|meadows/i.test(e.n) ? 6 : 6;
  const raw = tipo + curva + est + ev[0] - (e.z ? 14 : 0); /* nicho: sin estudios propios, no puede encabezar el ranking general */
  return {n: e.n, m: e.m, t: e.t, machine: isMachine(e), score: Math.max(5, Math.min(100, Math.round(raw / 103 * 100))), parts: {tipo, curva, est, ev: ev[0]}, why: ev[1], curve: c.curve};
}
const famKey = n => n.toLowerCase().replace(/\(.*?\)/g, '').replace(/\b(con|en|de|del|la|el|a|y|una|un)\b/g, ' ').replace(/[^a-záéíóúñ ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).join(' ');
function chain(m){
  const list = LIB.filter(e => e.m === m).map(score).sort((a, b) => b.score - a.score || a.n.localeCompare(b.n, 'es'));
  const fams = [];
  for(const it of list){ const k = famKey(it.n), f = fams.find(x => x.k === k && x.score - it.score <= 12); if(f) f.variants.push(it); else fams.push({k, ...it, variants: []}); }
  return fams;
}
/* ---- diseñador: rutinas hechas a mano ----
   Una rutina propia es [{name, ex: [{n, sets, reps, ss}]}]; ss = 1 la une en superserie con el ejercicio siguiente.
   custom() la convierte en un plan igual al del generador, así nota, calendario, semanas y .hiks funcionan sin cambios. */
const DAYS_MAX = 7, EX_MAX = 16, SETS_MAX = 10;
const plain = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const cleanReps = r => (/^\d{1,3}(–\d{1,3})?$/.exec(String(r ?? '').replace(/\s*(-|a)\s*/g, '–').trim()) || [''])[0];
/* entra de enlaces, archivos y texto pegado: solo pasan nombres que el motor reconoce y números dentro de rango */
function cleanDays(days){
  return (Array.isArray(days) ? days : []).slice(0, DAYS_MAX).map((d, i) => ({name: plain(d && d.name, 40) || `Día ${i + 1}`, ex: (d && Array.isArray(d.ex) ? d.ex : []).map(x => {
    const n0 = plain(x && x.n, 80), L = n0 && libOf(n0), n = L ? L.n : n0; if(!n || !guessMuscle(n)) return null;
    const o = {n, sets: Math.max(1, Math.min(SETS_MAX, Math.round(+x.sets) || 2))}, r = cleanReps(x.reps); if(r) o.reps = r; if(x.ss) o.ss = 1; return o; }).filter(Boolean).slice(0, EX_MAX)}));
}
const NECK_RIR = [2, 3]; /* el cuello no se lleva al fallo */
function custom(profile, days, name){
  const I = individual(profile), p = I.p, sc = SCHOOLS.sbl, RT = REPS_PREF[p.rep] || REPS[p.goal] || REPS.hipertrofia;
  const D = cleanDays(days), blocked = conflicts(D, p);
  const out = D.map(d => { let g = 0; if(blocked.length) d.ex = d.ex.filter(x => !blocked.includes(x.n));
    const ex = d.ex.map(x => { const L = libOf(x.n), m = L ? L.m : guessMuscle(x.n), t = L ? L.t : 'i', R = m === 'cuello' ? NECK_RIR : t === 'c' ? I.rir : I.rirIso, c = cue(x.n) || {}, iso = /isom[eé]tric/i.test(x.n);
      const reps = x.reps || (iso ? '20–30' : m === 'cuello' ? '15–20' : SMALL.includes(m) && t !== 'c' ? RT.small : RT[t]), [lo, hi] = reps.split('–');
      return {n: x.n, m, h: L ? L.h : [], t, sets: x.sets, reps, rir: `RIR ${R[0]}–${R[1]}`, rest: t === 'c' ? '2–3 min' : '1.5–2 min', tempo: TEMPO[t], cue: c.cue || '', score: L ? score(L).score : 40, tip: iso ? 'Son segundos de presión sostenida, no repeticiones.' : '', tech: '',
        prog: iso ? (hi ? `Cuando sostengas ${hi} segundos en todas las series, aumenta un poco la presión y vuelve a ${lo}.` : '') : hi ? `Doble progresión: cuando llegues a ${hi} reps en todas las series con el RIR indicado, sube la carga ~2.5–5 % y vuelve a ${lo}.` : ''}; });
    d.ex.forEach((x, i) => { if(x.ss && ex[i + 1] && !ex[i].ss){ const tag = String.fromCharCode(65 + g++); ex[i].ss = tag + '1'; ex[i + 1].ss = tag + '2'; } });
    return {name: d.name, ex, warm: '', min: ex.length ? dayMinutes(ex) : 0}; });
  const full = out.filter(d => d.ex.length), T = tally(out, I, sc, []);
  if(full.length) T.summary.minutes = Math.round(full.reduce((a, d) => a + d.min, 0) / full.length);
  return Object.assign({split: {id: 'propia', days: out.length, name: plain(name, 60) || 'Mi rutina', why: ''}, days: out, ind: I, meso: mesoOf(p), profile: Object.assign({}, p, {days: out.length}), school: sc, blocked, warn: blocked.length ? ['Ejercicios incompatibles con tus restricciones: ' + blocked.join(', ')] : [], own: true}, T);
}
/* ---- rutina enfocada: solo los músculos que elijas ----
   Toma el volumen semanal de cada músculo como prioridad, lo reparte en los días y cubre todas sus funciones
   (también las de nicho: si solo entrenas cuello, sus tres funciones son lo principal). Devuelve los mismos días que custom(). */
const FOCUS_CAP = 8; /* series por músculo en una sesión */
const FOCUS_W = {1: 90, 2: 65, 3: 45};
function focus(profile, muscles, opts = {}){
  const ms = [...new Set((Array.isArray(muscles) ? muscles : [muscles]).filter(m => MUSCLES[m]))].slice(0, 4);
  if(!ms.length) return {error: 'Elige al menos un músculo.'};
  const p = tidy(Object.assign({}, DEFAULT_PROFILE, profile || {}, {mus: null, minutes: 75})), nDays = Math.max(1, Math.min(6, Math.round(+opts.days) || 3)), mins = Math.max(10, Math.min(120, Math.round(+opts.minutes) || 30)), lens = lensOf(p), novato = +p.level <= 1;
  const days = Array.from({length: nDays}, () => []), missing = [], notes = [], sets = Object.fromEntries(ms.map(m => [m, 0])), info = [];
  ms.forEach((m, mi) => {
    const vol = individual(Object.assign({}, p, {prio: m, prio2: ''})).vol[m];
    let pool = LIB.filter(e => e.m === m && usable(p, lens)(e)), acts = ACTIONS.filter(a => a.m === m);
    /* los músculos chicos casi solo tienen ejercicios de nicho: si la mirada los esconde, aquí se muestran */
    if(new Set(pool.flatMap(e => actionsOf(e.n).filter(a => a.m === m).map(a => a.id))).size < Math.min(2, acts.length)) pool = LIB.filter(e => e.m === m && usable(p, 'nicho')(e));
    if(!pool.length){ missing.push(m); return; }
    /* a más días, más frecuencia; entre dos sesiones pesadas del mismo músculo queda al menos un día si se puede */
    const freq = Math.min(nDays, SMALL.includes(m) || EXTRA_MUSCLES.includes(m) ? 4 : 3), on = Array.from({length: freq}, (_, i) => Math.floor(i * nDays / freq));
    /* al entrenar solo esto hay lugar para más series por sesión que en una rutina completa */
    const want = Math.min(freq * FOCUS_CAP, Math.max(vol.start, freq * [2, 3, 4, 4][+p.level || 0])), done = new Map(), used = new Map();
    const value = e => { const A = actionsOf(e.n).filter(a => a.m === m), best = Math.max(0, ...A.map(a => (FOCUS_W[a.tier] + (a.ev === 'B' ? 12 : 0)) / (1 + 1.4 * (done.get(a.id) || 0))));
      return best + biomech(e).score * (lens === 'nicho' ? .45 : .25) + score(e).score * .3 + (used.has(e.n) ? (novato ? 25 : -40) : 0) - (/isom[eé]tric/i.test(e.n) && p.equip !== 'casa' ? 35 : 0); };
    on.forEach((di, k) => { let left = Math.floor(want / freq) + (k < want % freq ? 1 : 0); const today = [];
      while(left > 0 && today.length < 4){
        /* en la misma sesión, primero una función que hoy no se haya trabajado */
        const rep = x => today.some(y => actionsOf(y.n).some(z => z.m === m && actionsOf(x.n).includes(z))) ? 60 : 0;
        const e = pool.filter(x => !today.some(y => y === x || redundant(x, y))).map(x => [x, value(x) - rep(x)]).sort((a, b) => b[1] - a[1] || a[0].n.localeCompare(b[0].n, 'es'))[0];
        if(!e) break; const n = left <= 2 ? left : left === 3 ? (novato ? 3 : 2) : lens === 'nicho' || left === 4 ? 2 : 3; left -= n; today.push(e[0]);
        used.set(e[0].n, 1); actionsOf(e[0].n).filter(a => a.m === m).forEach(a => done.set(a.id, (done.get(a.id) || 0) + n));
        days[di].push({n: e[0].n, sets: n, _m: mi, _k: ORDER[e[0].t]}); } });
    info.push({m, want, done});
  });
  if(!info.length) return {error: 'Con tu equipo y tus molestias no quedó ningún ejercicio para eso.', missing};
  /* primero el músculo principal, y dentro de cada uno lo más pesado */
  let cut = 0; const min = d => dayMinutes(d.map(x => ({n: x.n, sets: x.sets, t: libOf(x.n).t})));
  for(const d of days){ d.sort((a, b) => a._m - b._m || a._k - b._k);
    while(d.length > 1 && min(d) > mins || d.length === 1 && d[0].sets > 1 && min(d) > mins){ /* se recorta del músculo que más series tiene ese día, para que ninguno desaparezca antes de tiempo */ const tot = i => d.reduce((s, y) => s + (y._m === i ? y.sets : 0), 0), x = d.reduce((a, b) => { const A = tot(a._m), B = tot(b._m); return B > A || B === A && (b._m > a._m || b._m === a._m && b.sets >= a.sets) ? b : a; }); cut++; if(x.sets > 1) x.sets--; else d.splice(d.indexOf(x), 1); } }
  const out = days.filter(d => d.length).map((d, i) => ({name: `${ms.length > 2 ? 'Enfoque' : ms.map(m => MUSCLES[m]).join(' y ')} ${String.fromCharCode(65 + i)}`, ex: d.map(({n, sets: s}) => ({n, sets: s}))}));
  out.forEach(d => d.ex.forEach(x => { const m = libOf(x.n).m; sets[m] = (sets[m] || 0) + x.sets; }));
  const hit = new Set(out.flatMap(d => d.ex.flatMap(x => actionsOf(x.n).map(a => a.id))));
  const covers = ACTIONS.filter(a => ms.includes(a.m)).map(a => ({id: a.id, m: a.m, name: a.name, ev: a.ev, ok: hit.has(a.id)}));
  if(out.length < nDays) notes.push(`Salieron ${out.length} ${out.length === 1 ? 'día' : 'días'} en lugar de ${nDays}: más sesiones de lo mismo no dejan recuperar. Suma otro músculo para usar los demás días.`);
  if(cut) notes.push(`Se quitaron ${cut} ${cut === 1 ? 'serie' : 'series'} para caber en ${mins} minutos.`);
  for(const {m} of info){ const v = individual(Object.assign({}, p, {prio: m, prio2: ''})).vol[m]; if(!sets[m]) notes.unshift(`${MUSCLES[m]} no cupo en ${mins} minutos. Agrega un día o más minutos.`); else if(sets[m] < v.min) notes.push(`${MUSCLES[m]} quedó en ${sets[m]} series por semana, por debajo de las ${v.min} que conviene como mínimo. Agrega un día o más minutos.`); }
  if(ms.includes('cuello')) notes.push('Cuello: sube y baja en 2–3 s, sin tirones y sin llegar al fallo. Las primeras dos semanas usa la mitad de la carga que crees poder.', 'Para si hay mareo, hormigueo en los brazos o dolor que baja por el hombro, y consulta antes si tienes una lesión de cuello.');
  if(missing.length) notes.push(`Sin opciones con tu equipo para: ${missing.map(m => MUSCLES[m]).join(', ')}.`);
  return {name: ms.length > 2 ? 'Rutina enfocada' : `Rutina de ${ms.map(m => MUSCLES[m].toLowerCase()).join(' y ')}`, days: out, sets, covers, notes, minutes: Math.max(...out.map(d => min(d.ex))), missing};
}
/* de un plan del generador a una rutina editable */
const toDays = plan => plan.days.map(d => ({name: d.name, ex: d.ex.map((e, i) => { const nx = d.ex[i + 1], o = {n: e.n, sets: e.sets, reps: e.reps}; if(e.ss && nx && nx.ss && e.ss[0] === nx.ss[0]) o.ss = 1; return o; })}));
/* todas las ediciones pasan por aquí: devuelve una copia, nunca cambia la original (así «Deshacer» es guardar la anterior) */
function edit(days, op, profile){
  const D = cleanDays(days), d = D[op.d], e = d && d.ex[op.e], mv = (a, i, j) => { if(a[i] !== undefined && j >= 0 && j < a.length) a.splice(j, 0, a.splice(i, 1)[0]); };
  if(profile && ['add', 'swap'].includes(op.type) && !allowedFor(profile)(libOf(op.n))) return D;
  switch(op.type){
    case 'sets': if(e) e.sets = Math.max(1, Math.min(SETS_MAX, e.sets + op.by)); break;
    case 'reps': if(e){ const r = cleanReps(op.reps); if(r) e.reps = r; else delete e.reps; } break;
    case 'add': if(d && d.ex.length < EX_MAX) d.ex.splice(op.at ?? d.ex.length, 0, {n: op.n, sets: op.sets || 3}); break;
    case 'swap': if(e){ e.n = op.n; delete e.reps; } break;
    case 'del': if(e){ if(op.e && !e.ss) delete d.ex[op.e - 1].ss; d.ex.splice(op.e, 1); } break;
    case 'move': if(e){ if(op.toDay != null && op.toDay !== op.d){ const T = D[op.toDay]; if(T && T.ex.length < EX_MAX){ d.ex.splice(op.e, 1); delete e.ss; T.ex.push(e); } } else mv(d.ex, op.e, op.to); } break;
    case 'ss': if(e){ if(e.ss) delete e.ss; else if(d.ex[op.e + 1]) e.ss = 1; } break;
    case 'sort': if(d){ const k = x => { const L = libOf(x.n); return L ? ORDER[L.t] : 3; }; d.ex.forEach(x => delete x.ss); d.ex = d.ex.map((x, i) => ({x, i})).sort((a, b) => k(a.x) - k(b.x) || a.i - b.i).map(o => o.x); } break;
    case 'pair': if(d){ const ex = d.ex.map(x => ({x, m: guessMuscle(x.n)})); pairSupersets(ex); d.ex = ex.map((o, i) => { delete o.x.ss; if(o.ss && o.ss[1] === '1' && ex[i + 1]) o.x.ss = 1; return o.x; }); } break;
    case 'half': D.forEach(q => q.ex.forEach(x => x.sets = Math.ceil(x.sets / 2))); break;
    case 'name': if(d) d.name = plain(op.name, 40) || d.name; break;
    case 'addDay': if(D.length < DAYS_MAX) D.push({name: plain(op.name, 40) || `Día ${D.length + 1}`, ex: []}); break;
    case 'dupDay': if(d && D.length < DAYS_MAX) D.splice(op.d + 1, 0, {name: plain(d.name + ' (copia)', 40), ex: d.ex.map(x => Object.assign({}, x))}); break;
    case 'delDay': if(d && D.length > 1) D.splice(op.d, 1); break;
    case 'moveDay': mv(D, op.d, op.to); break;
  }
  return cleanDays(D);
}
/* ejercicios que mejor le quedan a un día para un músculo: respeta equipo, molestias y no disponibles, y evita repetir función */
function ideas(profile, days, di, m, limit = 8){
  const p = tidy(Object.assign({}, DEFAULT_PROFILE, profile || {})), ok = allowedFor(p), D = cleanDays(days), today = ((D[di] || {}).ex || []).map(x => libOf(x.n)).filter(Boolean), week = new Set(D.flatMap(d => d.ex.map(x => x.n)));
  return LIB.filter(e => e.m === m && ok(e) && !today.some(x => x.n === e.n))
    .map(e => { const s = score(e), dup = today.find(x => redundant(x, e)); return {n: e.n, t: e.t, score: s.score, dup: dup ? dup.n : '', k: s.score - (dup ? 40 : 0) - (week.has(e.n) ? 12 : 0) - (+p.level <= 1 && e.x ? 10 : 0)}; })
    .sort((a, b) => b.k - a.k || a.n.localeCompare(b.n, 'es')).slice(0, limit);
}
/* sugerencias: prueba cada cambio posible, vuelve a calificar la rutina y solo propone los que suben la nota */
function suggest(profile, days, limit = 5){
  if(conflicts(days, profile).length) return [];
  const D = cleanDays(days), rate = x => { const pl = custom(profile, x); return pl.summary.sets ? quality(pl).raw : 0; }, plan = custom(profile, D), base = rate(D), out = [];
  const tryOp = (key, op, text, why) => { const gain = rate(edit(D, op)) - base; if(gain > .4) out.push({key, op, text, why, gain}); };
  const own = m => plan.days.flatMap((d, di) => d.ex.map((e, ei) => ({e, d: di, i: ei})).filter(x => x.e.m === m)), day = i => D[i].name;
  for(const [m, c] of Object.entries(plan.coverage)){ const M = MUSCLES[m];
    if(c.status === 'bajo' || c.status === 'falta'){
      const low = own(m).filter(x => x.e.sets < 5).sort((a, b) => a.e.sets - b.e.sets)[0];
      if(low) tryOp(m, {type: 'sets', d: low.d, e: low.i, by: 1}, `Suma 1 serie a ${low.e.n}`, `${M}: ${c.sets} series por semana; tu mínimo es ${c.min}.`);
      plan.days.forEach((d, di) => { if(d.ex.some(e => e.m === m)) return; const x = ideas(profile, D, di, m, 1)[0]; if(x) tryOp(m, {type: 'add', d: di, n: x.n, sets: 3}, `Agrega ${x.n} en ${day(di)}`, `${M}: ${c.sets} series por semana; tu mínimo es ${c.min}.`); });
    }
    if(c.status === 'alto'){ const big = own(m).sort((a, b) => b.e.sets - a.e.sets)[0]; if(big) tryOp(m, big.e.sets > 2 ? {type: 'sets', d: big.d, e: big.i, by: -1} : {type: 'del', d: big.d, e: big.i}, big.e.sets > 2 ? `Quita 1 serie a ${big.e.n}` : `Quita ${big.e.n} de ${day(big.d)}`, `${M}: ${c.sets} series por semana; tu máximo es ${c.max}.`); }
  }
  plan.days.forEach((d, di) => {
    d.ex.forEach((e, ei) => { const twin = d.ex.slice(0, ei).find(x => redundant(x, e)), x = (twin || e.score < 50) && ideas(profile, D, di, e.m, 1)[0]; if(x) tryOp(di + '-' + ei, {type: 'swap', d: di, e: ei, n: x.n}, `Cambia ${e.n} por ${x.n}`, twin ? `En ${day(di)} se parece mucho a ${twin.n}.` : `Preferencia del motor de ${e.score} a ${x.score}. La diferencia es editorial.`); });
    if(d.min > +plan.profile.minutes + 5) tryOp('t' + di, {type: 'pair', d: di}, `Une en superseries los ejercicios opuestos de ${day(di)}`, `Dura ~${d.min} min y tienes ${plan.profile.minutes}.`);
  });
  const best = {}; out.forEach(s => { if(!best[s.key] || s.gain > best[s.key].gain) best[s.key] = s; });
  return Object.values(best).sort((a, b) => b.gain - a.gain).slice(0, limit).map(s => Object.assign(s, {gain: Math.max(1, Math.round(s.gain))}));
}
/* aplica la mejor sugerencia una y otra vez hasta que ninguna suba la nota */
function autofix(profile, days, max = 25){
  let D = cleanDays(days); const log = [];
  for(let i = 0; i < max; i++){ const s = suggest(profile, D, 1)[0]; if(!s) break; D = edit(D, s.op); log.push(s.text); }
  return {days: D, log};
}
/* equilibrio entre zonas opuestas. Guía práctica de entrenadores (nivel D), no un límite medido en ensayos */
function balance(plan){
  const sum = (...ms) => Math.round(ms.reduce((a, m) => a + (plan.planned[m] || 0), 0) * 2) / 2, all = plan.days.flatMap(d => d.ex), tot = all.reduce((a, e) => a + e.sets, 0) || 1, str = all.filter(e => e.t === 's' || (cue(e.n) || {}).curve === 'abajo').reduce((a, e) => a + e.sets, 0);
  const pair = (id, a, an, b, bn, tip) => { const r = a / (a + b || 1); return {id, a, an, b, bn, share: r, ok: a + b > 0 && r >= .35 && r <= .65, tip: r > .65 ? `Sube ${bn.toLowerCase()} o baja ${an.toLowerCase()}. ${tip}` : r < .35 ? `Sube ${an.toLowerCase()} o baja ${bn.toLowerCase()}. ${tip}` : ''}; };
  return {pairs: [pair('torso', sum('pecho', 'triceps'), 'Empuje', sum('dorsales', 'espalda-media', 'biceps') * 2 / 3, 'Jalón', 'Mantiene parejos el frente y la espalda.'),
    pair('pierna', sum('cuadriceps'), 'Rodilla', sum('isquios', 'gluteos') / 1.5, 'Cadera', 'Reparte el trabajo entre el frente y la parte de atrás de la pierna.')], stretch: Math.round(str / tot * 100)};
}
/* versión corta de un día para cuando falta tiempo: baja a 2 series, une opuestos y quita lo que menos aporta */
function express(profile, day, minutes){
  let D = toDays(custom(profile, [day])); const plan = () => custom(profile, D).days[0], M = Math.max(10, +minutes || 30), cut = [];
  if(plan().min > M) D[0].ex.forEach(x => x.sets = Math.min(x.sets, 2));
  if(plan().min > M) D = edit(D, {type: 'pair', d: 0});
  for(let g = 0; g < EX_MAX && plan().min > M && D[0].ex.length > 2; g++){ const ex = plan().ex, seen = m => ex.filter(e => e.m === m).length, k = ex.map((e, i) => ({i, v: e.score + (seen(e.m) > 1 ? -40 : 0) + (e.t === 'c' ? 25 : 0)})).sort((a, b) => a.v - b.v)[0].i; cut.push(ex[k].n); D = edit(D, {type: 'del', d: 0, e: k}); }
  return {day: D[0], min: plan().min, cut};
}
/* rutina en un enlace: JSON en base64 apto para URL; decode() valida todo lo que entra */
const encode = r => btoa(unescape(encodeURIComponent(JSON.stringify([plain(r.name, 60), cleanDays(r.days).map(d => [d.name, d.ex.map(x => [x.n, x.sets, x.reps || '', x.ss ? 1 : 0])])])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function decode(code){
  try{ const [name, days] = JSON.parse(decodeURIComponent(escape(atob(String(code).slice(0, 2e4).replace(/-/g, '+').replace(/_/g, '/'))))), D = cleanDays(days.map(([n, ex]) => ({name: n, ex: ex.map(([a, sets, reps, ss]) => ({n: a, sets, reps, ss}))})));
    return D.some(d => d.ex.length) ? {name: plain(name, 60) || 'Rutina compartida', days: D} : null; }catch(e){ return null; }
}
/* texto pegado con uno o varios días: «Torso» o «Día 1:» abre un día; «Jalón al pecho 3x8-12» es un ejercicio */
const HEAD = /^(d[ií]a|day|torso|piernas?|empuje|push|pull|legs?|upper|lower|full ?body|anterior|posterior|brazos|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b/i;
function fromText(text){
  const days = [], unknown = [];
  for(const raw of String(text || '').slice(0, 2e4).split(/\n+/)){
    const l = raw.replace(/^\s*(?:\d+[.)]\s+|[•*–-]\s*)/, '').trim(); if(!l) continue;
    const m = /^(.+?)[\s:–-]*\b(\d{1,2})\s*(?:x|×|series?(?:\s*(?:de|x|×))?|sets?(?:\s*(?:of|x|×))?)\s*(\d{1,3}(?:\s*(?:-|–|a)\s*\d{1,3})?)?/i.exec(l) || (!HEAD.test(l) && /^(.+?)[\s:–-]+(\d{1,2})$/.exec(l));
    if(!m && (HEAD.test(l) || /:$/.test(l))){ days.push({name: l.replace(/:$/, ''), ex: []}); continue; }
    const n = (m ? m[1] : l).replace(/[\s:–-]+$/, ''); if(!guessMuscle(n)){ unknown.push(n); continue; }
    if(!days.length) days.push({name: 'Día 1', ex: []});
    days[days.length - 1].ex.push({n, sets: m ? +m[2] : 2, reps: m ? m[3] : ''});
  }
  return {days: cleanDays(days.filter(d => d.ex.length)), unknown};
}
root.SBLEngine = {allowedFor, requirements, conflicts, prescription, preference, tidy, PICK, KIND, taste, custom, focus, toDays, edit, ideas, suggest, autofix, balance, express, encode, decode, fromText, cleanDays, TEMPO, TECH, REPS_PREF, MUSCLES, LIB, SPLITS, LEVELS, DEFAULT_PROFILE, individual, generate, splitsFor, SCHOOLS, GEAR, gearOf, PAIN, adapt, dayMinutes, guessMuscle, helpersOf, toHiks, volumeText, EXTRA_MUSCLES, score, chain, EVID, isMachine, cue, libOf, alternatives, TEMPLATES, template, analyze, warmup, plates, estimateMinutes, replacement, replaceUnavailable, redundant, calendar, weeks, quality, WEEK, avoidKey, PATTERNS, patternOf, LENSES, ACTIONS, actionsOf, biomech, functionMap, lensOf, SPEC, specOf, specMax, version: '6.0'};
})(typeof window !== 'undefined' ? window : globalThis);
