/* Coach: responde preguntas con la base de AstraTree, sin internet y sin inventar.
   No es un modelo de lenguaje: busca, ordena y cita. Si no encuentra respaldo, lo dice.
   Funciones puras (pruebas en tests/ask.test.mjs): ask(q) · pack(q, datos) · knowledge() */
'use strict';
(root => {
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const STOP = new Set('a al algo ante con como cual cuales cuando cuanto cuanta cuantos cuantas de del donde el ella en entre era es esa ese eso esta este esto estoy fue ha hacer hago hay la las le lo los me mi mis mas muy no nos o para pero por porque puedo que quiero se ser si sin sobre su sus te tengo tiene tu un una uno unos y ya debo deberia sirve mejor bueno necesito ayuda dia dias soy vale pena entrenar entreno entrenando rutina cosa algun alguna haciendo desde hace dos tres todo todos todas pesas tomo quiere novia novio sirven usar'.split(' '));
/* cómo habla la gente → cómo está escrito en la base */
const SYN = {hombre: 'varon', hombres: 'varon', caliento: 'calentamiento', truena: 'dolor', lastime: 'dolor', pompis: 'gluteo', nalga: 'gluteo', trasero: 'gluteo', gluteos: 'gluteo', pompa: 'gluteo', bicep: 'biceps', brazo: 'biceps triceps brazos', lonja: 'grasa', panza: 'abdomen grasa', six: 'abdomen', pack: 'abdomen', abs: 'abdomen', chamorro: 'pantorrilla', gemelo: 'pantorrilla', gemelos: 'pantorrilla', femoral: 'isquios', femorales: 'isquios', cuadricep: 'cuadriceps', lat: 'dorsal', lats: 'dorsal', ala: 'dorsal', bajar: 'deficit bajar', adelgazar: 'deficit grasa', definir: 'deficit definicion', cortar: 'deficit', secar: 'deficit', quemar: 'grasa deficit', subir: 'subir', volumen: 'volumen series', bulk: 'superavit', engordar: 'superavit', cardio: 'cardio interferencia', correr: 'cardio correr', dormir: 'sueno', dormi: 'sueno', desvelo: 'sueno', desvelado: 'sueno', cansado: 'fatiga descarga', cansancio: 'fatiga descarga', agujeta: 'agujetas', doms: 'agujetas', adolorido: 'agujetas', estancado: 'estancado', estanque: 'estancado', estancada: 'estancado', estancamiento: 'estancado', meseta: 'estancado meseta', plateau: 'estancado', proteina: 'proteina', batido: 'proteina', whey: 'proteina', cafe: 'cafeina', preentreno: 'cafeina', monohidrato: 'creatina', calvicie: 'creatina pelo', pelo: 'pelo cabello', cabello: 'pelo cabello', rinon: 'rinon renal', rinones: 'rinon renal', rep: 'repeticiones reps', repeticion: 'reps', repeticiones: 'reps', pesado: 'carga pesada', ligero: 'carga ligera', falla: 'fallo', failure: 'fallo', musculacion: 'hipertrofia', masa: 'hipertrofia musculo', crecer: 'crece crecer hipertrofia', maxima: '1rm', maximo: '1rm', rm: '1rm', pr: '1rm', descansar: 'descanso', pausa: 'pausa', vacaciones: 'viajas pausa', viaje: 'viajas', hotel: 'viajas gimnasio', casa: 'gimnasio equipo', embarazada: 'embarazo', viejo: 'adultomayor', anciano: 'adultomayor', abuelo: 'adultomayor', abuela: 'adultomayor', adulto: 'adultomayor', ozempic: 'glp', semaglutida: 'glp', wegovy: 'glp', mounjaro: 'glp', diabetes: 'diabetes', presion: 'hipertension presion', columna: 'espalda lumbar', lumbalgia: 'lumbar', ciatica: 'hormigueo nervio', manguito: 'hombro', periodo: 'menstrual ciclo', regla: 'menstrual ciclo', alcohol: 'alcohol', cerveza: 'alcohol', principiante: 'novato meses', novato: 'novato meses', empezar: 'novato meses', empezando: 'novato meses', minutos: 'minutos', tiempo: 'tiempo minutos', cinturon: 'cinturon', estirar: 'estirar estiramiento', calentar: 'calentamiento calentar', vegano: 'vegetal', vegetariano: 'vegetal', suplemento: 'suplemento', suplementos: 'suplemento', congestion: 'bombeo', pump: 'bombeo', dropset: 'drop'};
/* palabras con las que se pregunta y que la ficha no usa: cuentan como título */
const KEY = {'x-tiempo': 'resultados ver tardo tarda notar cambios meses', 'x-cinturon': 'peso muerto sentadilla', frecuencia: 'cuantos dias semana todos diario', calentamiento: 'caliento calentar', 'r-espalda': 'lumbar baja', 'r-hombro': 'hombros press militar', carbohidratos: 'keto cetogenica dieta low carb', 'r-pausa': 'vuelvo volver regreso mes meses semanas', 'x-glp1': 'medicamentos pierdo musculo peso', 'x-mujeres': 'mujer mujeres diferente distinto', tempo: 'rapido lento velocidad bajar subir barra tempo', carga: 'cuantas repeticiones crecer rango reps', 'x-var': 'cambio cambiar ejercicios cada', cafeina: 'cuanta tomo cafeina', 'r-hambre': 'hambre ansiedad', edad: 'adultomayor', 'r-estanc': 'estancado avanzo progreso atorado mejoro sube peso', 'r-novato': 'novato principiante empezar nuevo gym', volumen: 'cuantas series semana musculo volumen semanal', 'x-foam': 'foam roller rodillo', 'r-obj': 'definir volumen recomposicion grasa musculo vez', 'r-durmal': 'sueno desvelo noche', 'r-estall': 'fatiga cansado cansancio descarga agotado pesado', 'x-descarga': 'deload descarga', 'r-prot': 'proteina gramos', 'r-maquina': 'maquinas mancuernas barra libre', 'r-enfermo': 'gripa enfermo resfriado fiebre', 'r-sinequipo': 'casa hogar mancuernas gimnasio lagartijas peso corporal', 'r-20min': 'poco tiempo corta rapido', 'r-1rm': 'fuerza maxima 1rm subo subir', 'r-nosube': 'peso subir engordar flaco', 'x-plateaupeso': 'peso bajo bajar deficit bascula estancado semanas', 'r-cafe': 'cafeina preentreno', 'x-mayores': 'adultomayor mayores edad', 'r-asimetria': 'asimetria lado derecho izquierdo chico grande', 'x-crearin': 'creatina rinon', 'x-creapelo': 'creatina pelo calvicie', 'x-codo': 'codo codos', 'r-abdomen': 'abdomen marcar panza'};
const stem = w => w.length > 4 ? w.replace(/(aciones|acion|amiento|amientos|mente)$/, '').replace(/(es|s)$/, '').replace(/(ando|iendo|ar|er|ir|o|a|e)$/, '') : w.replace(/s$/, '');
const words = (s, syn) => { const out = []; for(const w of norm(s).split(/[^a-z0-9ñ]+/)){ if(!w || STOP.has(w)) continue; for(const x of /^hombres?$/.test(w) ? ['varon'] : syn && SYN[w] ? SYN[w].split(' ') : [w]) out.push(stem(x)); } return out; };

let IDX = null;
function docs(){
  const S = root.SBL, E = root.SBLEngine, G = root.SBLGuides, X = root.SBLExInfo, out = [], add = (kind, sec, id, ev, title, body, use, src, extra = '', boost = 1) => out.push({kind, sec, id, ev, title, body, use, src: src || [], extra, boost, pain: extra === PAIN});
  for(const r of S.RULES || []) add('Protocolo', 'tecnico', r.id, r.ev, r.when, r.then, 'Por qué: ' + r.why, r.src, r.g === 'dolor' ? PAIN : '', 1.35);
  for(const c of S.EXPERT || []) add('Ficha técnica', 'tecnico', c.id, c.ev, c.title, c.text, c.use, c.src, c.g === 'dolor' ? PAIN : S.EXPERT_GROUPS[c.g], 1.1);
  for(const f of S.FORMULAS || []) add('Fórmula', 'tecnico', f.id, 'F', f.name, f.f, `${f.ex} ${f.limit}`, [], 'formula calcular');
  for(const [sec, l] of [['tronco', S.TRUNK], ['nutricion', S.FUEL], ['fuerza', S.STRENGTH], ['recuperacion', S.RECOVERY]]) for(const i of l) add('Tema', sec, i.id, i.ev, i.title, i.rec, (i.apply || []).slice(0, 2).join(' '), i.src, `${i.key || ''} ${i.why}`, 1.15);
  for(const i of [...S.ROOTS.map(x => ['raiz', x]), ...S.FISIO.map(x => ['fisiologia', x])]) add('Principio', i[0], i[1].id, i[1].ev, i[1].title, i[1].sum, i[1].pts[i[1].pts.length - 1], i[1].src);
  for(const m of S.MUSCLES) add('Músculo', 'musculos', m.id, m.ev, `${m.name}: cómo entrenarlo`, `${m.fn} ${m.sets} series por semana. ${m.keys.join(' ')}`, 'Ejercicios: ' + m.ex.slice(0, 4).map(e => e[0]).join(', ') + '.', m.src);
  for(const [q, v, d, src] of S.MYTHS) add('Mito', 'mitos', '', null, q, `${v[0].toUpperCase() + v.slice(1)}. ${d}`, '', src);
  S.PAIN.forEach(([t, d], i) => add('Molestia', 'aprende', 'dolor', 'D', t, d, 'Si es fuerte, empeora o no se va, consulta a un profesional.', [], PAIN));
  S.ERRORS.forEach(([t, d, ev]) => add('Error común', 'aprende', 'errores', ev, t, d, '', []));
  for(const [t, , ev, d, src] of S.GLOSSARY) add('Término', 'glosario', 't-' + slug(t), ev, t, d, '', src, '', .8);
  if(E) for(const e of E.LIB){ const c = E.cue(e.n), g = G && G.guideAny(e.n); add('Ejercicio', 'biblioteca', 'ex-' + slug(e.n), null, e.n, `${E.MUSCLES[e.m]}. ${c ? c.cue : ''}`, g && g.err ? 'Errores: ' + [].concat(g.err).join('; ') : '', [], X ? X.aliases(e.n).join(' ') : '', .5); }
  /* biblioteca de estudios: lo que dice cada tema, con los estudios que cita */
  for(const t of (root.SBLBiblio || {topics: []}).topics) add('Estudios', 'estudios', 'tp-' + t.id, t.ev, t.name, t.says.replace(/ ?\[\d+\]/g, ''), t.act, t.refs, t.g === 'lesiones' ? PAIN : '', .95);
  return out;
}
const PAIN = 'dolor duele molesta lesion';
const slug = t => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function index(){
  if(IDX) return IDX; const D = docs(), df = new Map();
  for(const d of D){ const k = words(KEY[d.id]); d.tt = new Set([...words(d.title), ...k]); d.tf = new Map(); const t = [...words(d.title), ...words(d.title), ...words(d.title), ...k, ...k, ...words(d.body), ...words(d.use), ...words(d.extra)]; d.len = t.length; for(const w of t) d.tf.set(w, (d.tf.get(w) || 0) + 1); for(const w of d.tf.keys()) df.set(w, (df.get(w) || 0) + 1); }
  return IDX = {D, df, avg: D.reduce((a, d) => a + d.len, 0) / D.length};
}
/* BM25 con más peso al título y a la cobertura de la pregunta */
function rank(q){
  const {D, df, avg} = index(), stuck = /estan[cq]|atorad|meseta|no (avanz|progres|mejor)/.test(norm(q)), part = (/(codo|muneca|hombro|rodilla|espalda|cuello|tobillo|cadera|ingle)/.exec(norm(q)) || [])[1], hurt = /duel|dolor|molest|lesion|lastim|tiembla|truena|cruje/.test(norm(q)), def = /^\W*(que (es|son|significa)|define)\b/.test(norm(q)), raw = norm(q).replace(/\b([6-9]\d) anos/, 'adultomayor').replace(/todos los dias|cuantos dias/, 'frecuencia').split(/[^a-z0-9ñ]+/).filter(w => w && !STOP.has(w) && !/^\d+$/.test(w)).map(w => words(w, true)).filter(l => l.length); if(!raw.length) return [];
  const idf = w => Math.log(1 + (D.length - (df.get(w) || 0) + .5) / ((df.get(w) || 0) + .5));
  const known = l => l.some(w => df.has(w)), wt = raw.map(l => known(l) ? Math.min(3.5, ...l.map(idf)) : 1.8), all = wt.reduce((a, b) => a + b, 0);
  return D.map(d => { let s = 0, hit = 0; for(const [i, l] of raw.entries()){ let best = 0; for(const w of l){ const f = d.tf.get(w); if(f) best = Math.max(best, idf(w) * f * 2.2 / (f + 1.2 * (.4 + .6 * d.len / avg)) + (d.tt.has(w) ? idf(w) * .8 : 0)); } if(best) hit += wt[i]; s += best; } return {d, cover: stuck && d.id === 'r-estanc' ? 1 : hit / all, s: s * d.boost * (stuck && d.id === 'r-estanc' ? 5 : 1) * (def && d.kind === 'Término' ? 2.2 : 1) * (hurt ? (!d.pain ? .6 : part && !norm(d.title).includes(part) ? (d.id === 'r-dolor' ? 1.5 : .4) : 2) : 1) * (.4 + .6 * hit / all)}; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
}
/* señales que nunca se tratan como duda de gimnasio */
const RED = [[/dolor (de|en el|en|del) pecho|dolor toracico|duele (el|mi|mucho el) pecho|opresion|desmay|me desvanec|no puedo respirar|falta de aire/, 'r-pecho'], [/orina.*(oscur|cafe|negra|coca|cola)|rabdo/, 'r-orina'], [/hormigue|esfinter|adormec|se me duerme/, 'r-hormigueo']];
const r1 = n => Math.round(n * 10) / 10;
/* Solo se descartan negaciones directas. Una duda o señal mezclada queda fuera del cálculo. */
const LIMITS = [
  [/renal|nefropat|dialisis|rinon(?:es)? (?:enferm|danad)|(?:problemas? (?:de|del|en los)|un solo|solo un|un unico|me falta un) rinon/, 'renal'],
  [/embaraz|gestacion|lactancia|amamant/, 'embarazo'], [/diabet|insulina/, 'dm2'], [/hipertens|presion alta/, 'hta'],
  [/ozempic|semaglutida|glp.?1/, 'glp1'], [/\b(?:menor(?:es)? de edad|soy menor|adolescente|nin[oa]s?)\b|\b(?:[1-9]|1[0-7])\s*anos\b/, 'menor'],
  [/enfermedad|insuficiencia|cardiopat|hepatit|cirrosis|cancer|anorexia|bulimia|medicacion|medicamentos?|tratamiento|anticoagul|medicad[oa]|trastorno aliment/, 'salud']
];
function scope(q){
  const t = norm(q).replace(/\s+/g, ' '), doubt = /\b(?:quiza|tal vez|no se si|posible|duda|sospech|creo que|y si|no estoy segur)/.test(t);
  const stated = doubt ? t : t.replace(/\b(?:sin|no (?:tengo|padezco|sufro de|estoy)) (?:una? )?(?:(?:insuficiencia|enfermedad|problemas?) renal(?:es)?|diabetes|hipertension|embaraz(?:o|ada)|dolor (?:de|en el) pecho|tratamiento|medicacion)\b/g, '').replace(/\bno me duele el pecho\b/g, '');
  const health = stated.replace(/\b(?:hace|llevo|entreno desde) \d+ anos\b|\b\d+ anos (?:de )?(?:entren|experiencia|en el gim|en el gym|haciendo|levantando)\w*/g, '');
  const red = RED.find(([re]) => re.test(stated)), limit = LIMITS.find(([re]) => re.test(health));
  return {alert: red && red[1], limit: limit && limit[1]};
}
function parseLift(q){
  const t = norm(q).replace(/,/g, '.'), lifts = [...t.matchAll(/(?:^|[^\w.+-])(\d+(?:\.\d+)?)\s*(kg|kilos?|lbs?|libras?)?\s*(?:x|×|por)\s*(\d+(?:\.\d+)?)\b/g)];
  if(!lifts.length) return null;
  const [, weight, unit, reps] = lifts[0], tail = t.replace(lifts[0][0], ' ');
  const effort = [...tail.matchAll(/\b(?:rir|reserva)\s*[:=]?\s*(-?\d+(?:\.\d+)?)\b|(?:^|[^\w.-])(\d+(?:\.\d+)?)\s*(?:rir|(?:reps? |repeticiones )?en reserva)\b/g)];
  const rir = effort.length ? +(effort[0][1] || effort[0][2]) : /\bal fallo\b/.test(t) && !/\bno\b/.test(t) ? 0 : null;
  if(lifts.length !== 1 || effort.length > 1 || !(+weight > 0 && +weight <= 1500) || !Number.isInteger(+reps) || +reps < 1 || +reps > 20 ||
    (rir !== null && (!Number.isInteger(rir) || rir < 0 || rir > 10)) || /\d\s*(?:-|a|o)\s*\d|no se|quizas?/.test(t) || (rir === null && /rir|reserva/.test(t))) return {unclear: true};
  return {weight: +weight, unit: /^l/.test(unit) ? 'lb' : 'kg', reps: +reps, rir};
}
function calc(q){
  const {alert, limit} = scope(q); if(alert || limit) return '';
  const t = norm(q).replace(/,/g, '.'), lift = parseLift(q);
  if(lift){
    if(lift.unclear) return 'Indica una sola serie con carga, unidad, repeticiones y RIR.';
    const {weight, unit, reps, rir} = lift, rm = weight * (1 + (reps + (rir ?? 0)) / 30);
    return `${weight} ${unit} × ${reps} reps. ${rir === null ? 'RIR desconocido. Solo si fue al fallo' : `RIR ${rir}`}. 1RM estimado con Epley: ${r1(rm)} ${unit}.`;
  }
  const k = /(?:^|[^\w.+-])(\d+(?:\.\d+)?)\s*(kg|kilos?|lbs?|libras?)\b/.exec(t);
  if(k && /protein/.test(t)){
    if(/masa (?:magra|libre de grasa)|competicion|competencia/.test(t)) return 'La calculadora usa peso corporal. Para competir, Helms (2014) usa masa libre de grasa.';
    const kg = /^l/.test(k[2]) ? +k[1] * .45359237 : +k[1], key = /deficit|definicion|definir|perder grasa/.test(t) ? 'definir' : 'ganar', p = root.SBL.protein(kg, key);
    if(p) return `${p.daily.join('–')} g de proteína al día con ${k[1]} ${k[2]}. Margen orientativo de ${root.SBL.proteinText(key)}.`;
  }
  return '';
}
function ask(q){
  const {alert, limit} = scope(q);
  if(alert || limit){
    const main = alert && index().D.find(d => d.id === alert) || {id: limit || alert, title: 'Consulta individual', body: alert ? 'Detén la actividad y solicita atención médica.' : 'Las pautas generales para adultos sanos pueden no corresponder a tu situación. La edad, la salud y el tratamiento pueden cambiar las necesidades. Consulta a un profesional de salud para acordar tu pauta individual.', src: []};
    return {q, urgent: !!alert, limited: true, calc: '', main, more: [], sure: true};
  }
  const top = rank(q).filter(x => x.cover >= .45 && x.s >= 4);
  return {q, urgent: false, calc: calc(q), main: top[0] && top[0].d || null, more: top.slice(1, 6).map(x => x.d), sure: !!top[0] && top[0].s >= 8 && top[0].cover >= .6};
}
/* El índice se arma después de cargar las extensiones de SOURCES y Biblio. */
function catalog(sources, studies){
  const byId = new Map(), records = new Set();
  const add = (key, s) => {
    const pmid = String(s.id || s.pmid || (/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/.exec(s.url) || [])[1] || '').trim();
    const doi = (s.doi || (/10\.\d{4,9}\/[^?#]+/.exec(s.url) || [''])[0]).trim().toLowerCase().replace(/^https?:\/\/doi.org\//, '').replace(/\/$/, '');
    const ids = [String(key), pmid, doi].filter(Boolean);
    const found = [...new Set(ids.map(i => byId.get(i)).filter(Boolean))];
    const entry = found[0] || {...s};
    if(found.length > 1) for(const other of found.slice(1)){
      records.delete(other);
      for(const [id, value] of byId) if(value === other) byId.set(id, entry);
    }
    if(pmid) entry.pmid = pmid;
    if(doi) entry.doi = doi;
    entry.kind = entry.kind || s.kind || ({M:'revisiones', R:'revisiones', S:'revisiones', G:'guías', E:'artículos'})[s.type] ||
      (s.url.includes('?term=') ? 'búsquedas' : /youtube|tiktok/.test(s.url) ? 'videos' :
      /review|meta.analysis|meta.regression|revisión|metaanálisis/i.test(s.t) ? 'revisiones' : 'artículos');
    records.add(entry);
    ids.forEach(i => byId.set(i, entry));
  };
  studies.forEach(s => add(s.id, s));
  Object.entries(sources).forEach(([key, s]) => add(key, s));
  const counts = {};
  for(const s of records) counts[s.kind] = (counts[s.kind] || 0) + 1;
  return {counts, size: records.size, resolve: key => byId.get(String(key).trim().toLowerCase())};
}
let registry;
const references = () => registry || (registry = catalog(root.SBL.SOURCES, root.SBLBiblio?.studies || []));
const resolve = id => references().resolve(id);
const missing = id => 'Referencia sin resolver [' + id + ']';
const cite = ids => ids.map(id => {
  const s = resolve(id);
  if(!s) return missing(id);
  return s.a + ' (' + s.y + '). ' + s.t + '. ' + s.j + '. ' + (s.pmid ? 'PMID ' + s.pmid + '. ' : '') + (s.doi ? 'DOI ' + s.doi + '. ' : '') + s.url;
});
const line = d => `[${d.kind}${d.ev ? ` · evidencia ${d.ev}` : ''}] ${d.title}\n${d.body}${d.use ? `\nQué hacer: ${d.use}` : ''}${d.src.length ? `\nFuentes: ${cite(d.src).join(' | ')}` : ''}`;
/* pregunta + solo lo relevante: cabe en cualquier IA y la obliga a citar */
function pack(q, me){ const a = ask(q); if(a.limited) return [a.main.title, a.main.body, a.main.use].filter(Boolean).join("\n"); const L = [a.main, ...a.more, ...rank(q).map(x => x.d)].filter(Boolean), u = [...new Set(L)].slice(0, 12); return `${prompt()}\n\n## Mis datos\n${me || 'Sin datos: pregúntame lo que falte.'}\n\n## Extractos de la base para esta pregunta\n${u.map(line).join('\n\n')}\n\n## Mi pregunta\n${q}`; }
function prompt(){
  const S = root.SBL;
  return `Eres coach de hipertrofia y fuerza basado en evidencia. Tu fuente principal es la base AstraTree (${S.UPDATED}).

## Cómo decides
1. Seguridad primero. Dolor de pecho, desmayo, orina oscura, pérdida de fuerza o sensibilidad: detén el consejo de entrenamiento y manda a atención médica.
2. Diagnostica antes de recetar. Si faltan, pide: objetivo, años entrenando, días y minutos, equipo, dolor, sueño, proteína, cambio de peso y las últimas 4 sesiones con peso, reps y RIR. Máximo 5 preguntas por turno.
3. Orden de causas ante un estancamiento: asistencia, sueño y calorías, RIR real, descanso, volumen semanal, selección. Cambia una variable a la vez.
4. Cuenta series fraccionales: 1 directa, 0.5 indirecta. Parte del volumen que la persona ya hace y sube 1–2 series por músculo y bloque, solo si progresa y recupera.
5. Carga: 1RM = peso × (1 + (reps + RIR) / 30). Doble progresión. RIR 1–3 en compuestos y 0–1 en aislamientos.

## Cómo respondes
- Primero la acción con números (ejercicio, series, reps, RIR, descanso, carga, gramos). Después el mecanismo en 1–3 frases. Al final, evidencia y límites.
- Marca cada afirmación: A fuerte, B moderada, C inicial, D criterio de entrenador, F fundamento (anatomía o aritmética).
- Cita solo fuentes que estén en la base, con su enlace. Nunca inventes autores, cifras ni PMID. Si no está, di «no está en la base» y razona aparte.
- Distingue estudio agudo de estudio de semanas, EMG de hipertrofia, y «sin diferencia significativa» de «igual».
- Propón cómo medir el resultado y cuándo revisar (4–8 semanas).
- No diagnostiques lesiones ni des dosis de fármacos. Responde en el idioma de la persona.`;
}
/* Datos opcionales, solo para la copia visible. El perfil antiguo no indica qué se confirmó. */
function personal(p, selected = [], marks = {}){
  const E = root.SBLEngine, out = [];
  if(selected.includes('plan')){
    const g = E.generate(p);
    out.push('Configuración del plan (puede incluir supuestos). Objetivo ' + p.goal + '. Nivel ' + root.SBLStart.active(p).short + '. Selección de ejercicios: ' + E.LENSES[g.lens].name.toLowerCase() + '. ' + g.days.length + ' sesiones de ' + p.minutes + ' min. Equipo ' + p.equip + '. Fase ' + p.phase + '.');
  }
  if(selected.includes('age') && +p.age > 0) out.push('Edad declarada para esta consulta, ' + p.age + ' años.');
  if(selected.includes('sleep') && +p.sleep > 0) out.push('Sueño declarado para esta consulta, ' + p.sleep + ' h.');
  if(selected.includes('pain') && p.pain) out.push('Hay molestias marcadas en el plan.');
  if(selected.includes('marks')) for(const [n, x] of Object.entries(marks).filter(([, x]) => x.e1 > 0).sort((a, b) => b[1].n - a[1].n).slice(0, 12))
    out.push('Marca importada de Astra. ' + n + ', ' + x.kg + ' kg × ' + x.reps + ' (1RM estimado ' + Math.round(x.e1) + ' kg).');
  return out.join('\n') || 'Sin datos personales confirmados.';
}
const coverage = 'Base educativa con ejercicios, reglas, fuentes, temas de Biblio, guías de biomecánica, guías abiertas, etapas, máquinas y criterios de selección. Sin perfiles, marcas, videos, quiz ni configuración personal.';

function knowledge(){
  const S = root.SBL, E = root.SBLEngine, G = root.SBLGuides, X = root.SBLExInfo, C = root.SBLCoach;
  const base = {nombre: 'AstraTree', actualizado: S.UPDATED, instrucciones: prompt(), niveles: S.LEVELS, protocolos: S.RULES, fichas_tecnicas: S.EXPERT, formulas: S.FORMULAS, principios: S.ROOTS, variables: S.TRUNK, proteina: S.PROTEIN, nutricion: S.FUEL, fuerza: S.STRENGTH, recuperacion: S.RECOVERY, fisiologia: S.FISIO, musculos: S.MUSCLES, funciones: S.FUNCTIONS, tablas: S.TABLES, mitos: S.MYTHS, glosario: S.GLOSSARY, errores: S.ERRORS, dolor: S.PAIN,
    ejercicios: E ? E.LIB.map(e => { const c = E.cue(e.n), g = G && G.guideAny(e.n); return {nombre: e.n, tambien: X ? X.aliases(e.n) : [], musculo: E.MUSCLES[e.m], ayudan: E.helpersOf(e.n).map(h => E.MUSCLES[h] || h), tipo: {s: 'estirado', c: 'compuesto', i: 'aislado'}[e.t], equipo: e.eq, clave: c ? c.cue : '', preferencia_del_motor: E.score(e).score, guia: g || undefined}; }) : [],
    rutinas: E ? {criterio: E.preference, divisiones: E.SPLITS.map(s => ({id: s.id, nombre: s.name, dias: s.days})), metodos: Object.values(E.SCHOOLS).map(s => s.name)} : {}, consejos_del_coach: C ? C.EVID : {}, fuentes: S.SOURCES};
  if(root.SBLBiblio){
    base.estudios = root.SBLBiblio.studies;
    base.temas = root.SBLBiblio.topics;
    base.tipos_de_estudio = root.SBLBiblio.TYPES;
  }
  if(root.SBLNicho){
    base.guias_de_biomecanica = root.SBLNicho.ART;
    base.guias_abiertas = root.SBLNicho.OPEN;
    base.alcance = 'La máxima especificidad es una opción de variedad sin superioridad demostrada. Las guías abiertas son educativas y no alimentan al motor.';
  }
  if(root.SBLEtapas) base.etapas = root.SBLEtapas.STAGES;
  if(root.SBLMaquinas) base.maquinas = root.SBLMaquinas.TYPES;
  if(root.SBLMiradas) base.criterios_de_seleccion = root.SBLMiradas.TOPICS.map(({v, ...t}) => t);
  if(S.CHARTS) base.graficas = S.CHARTS;
  const modulos = {};
  for(const [key, value] of Object.entries(base)) if(value && typeof value === 'object')
    modulos[key] = {version: 1, cantidad: Object.keys(value).length};
  base.manifiesto = {version: 2, fecha: S.UPDATED, modulos, recursos: references().counts};
  return base;
}
root.SBLAsk = {docs: () => index().D, ask, scope, parseLift, rank, calc, pack, prompt, knowledge, personal, coverage, cite, catalog, references, resolve, missing, count: () => index().D.length, version: '1.0'};
})(typeof window !== 'undefined' ? window : globalThis);
