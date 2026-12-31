/* Máquinas: tipos, catálogo (maquinas.json, se carga al abrir la sección) y reconocimiento por foto en el dispositivo.
   Catálogo: fichas de producto publicadas por fabricantes y tiendas (nombre, marca y enlace). Son fichas, no modelos únicos.
   Foto: MobileCLIP-S0 + clasificador lineal entrenado con 4850 fotos de catálogo de 46 tipos. Con marcas que no vio: 58 % a la primera, 76 % entre tres, 82 % entre cinco. */
(function(root){ 'use strict';
const T = (name, m, ex, look, cls) => ({name, m, ex, look, cls});
/* cls: grupo del clasificador cuando varios tipos se ven casi iguales en foto */
const TYPES = {
  'press-pecho': T('Press de pecho', ['pecho', 'triceps'], ['Press en máquina (pecho)'], 'Asiento vertical y agarres a la altura del pecho que se empujan al frente.'),
  'press-inclinado': T('Press inclinado', ['pecho', 'deltoides'], ['Press inclinado en máquina'], 'Como el press de pecho, pero empujas hacia arriba y al frente.', 'press-pecho'),
  'press-declinado': T('Press declinado', ['pecho', 'triceps'], [], 'Los agarres salen a la altura del abdomen y empujas hacia abajo.', 'press-pecho'),
  'press-multi': T('Press de varios ángulos', ['pecho', 'deltoides'], ['Press en máquina (pecho)', 'Press inclinado en máquina', 'Press militar en máquina'], 'Un press con asiento o brazo que cambia de ángulo.', 'press-pecho'),
  'pec-deck': T('Pec deck o mariposa', ['pecho'], ['Aperturas en máquina (pec deck)', 'Pec deck a una mano'], 'Dos brazos verticales que se cierran frente al pecho.'),
  'pec-rear': T('Pec deck con deltoide posterior', ['pecho', 'deltoides'], ['Aperturas en máquina (pec deck)', 'Pec deck a una mano', 'Pájaros en máquina (reverse pec deck)', 'Reverse pec deck a una mano'], 'Pec deck cuyos brazos giran hacia atrás; también se usa sentado al revés.', 'pec-deck'),
  'posterior-hombro': T('Deltoide posterior', ['deltoides'], ['Pájaros en máquina (reverse pec deck)', 'Reverse pec deck a una mano'], 'Pecho apoyado y brazos que se abren hacia atrás.', 'pec-deck'),
  'press-hombro': T('Press de hombro', ['deltoides', 'triceps'], ['Press militar en máquina'], 'Respaldo casi vertical y agarres junto a los hombros que suben.'),
  'elevacion-lateral': T('Elevación lateral', ['deltoides'], ['Elevación lateral en máquina'], 'Cojines en la parte externa de los brazos que se abren a los lados.'),
  'jalon': T('Jalón al pecho', ['dorsales', 'biceps'], ['Jalón al pecho', 'Jalón agarre cerrado'], 'Barra colgada arriba y rodillos que sujetan los muslos.'),
  'jalon-remo-combo': T('Jalón y remo', ['dorsales', 'espalda-media'], ['Jalón al pecho', 'Jalón agarre cerrado', 'Remo sentado en polea'], 'Una polea alta para jalar y una baja para remar.', 'jalon'),
  'remo-bajo': T('Remo sentado', ['dorsales', 'espalda-media'], ['Remo sentado en polea', 'Remo en máquina codos abiertos'], 'Jalas hacia el abdomen, con apoyo de pecho o de pies.'),
  'remo-alto': T('Remo alto', ['dorsales', 'espalda-media'], ['Jalón diagonal en máquina de remo alto convergente'], 'Agarres por encima de la cabeza que se jalan en diagonal.', 'remo-bajo'),
  'remo-t': T('Remo T', ['espalda-media', 'dorsales'], ['Remo T con pecho apoyado (agarre abierto)'], 'Palanca con discos entre las piernas, a veces con apoyo de pecho.'),
  'remo-pecho': T('Remo con pecho apoyado', ['espalda-media', 'dorsales'], ['Remo con pecho apoyado', 'Remo seal con barra'], 'Banco inclinado o alto donde remas boca abajo.', 'remo-t'),
  'pullover': T('Pullover', ['dorsales'], ['Pullover sagital en máquina'], 'Los brazos bajan en arco frente a ti empujando con los codos.'),
  'dominada-asistida': T('Dominadas y fondos asistidos', ['dorsales', 'pecho', 'triceps'], ['Dominada escapular asistida en máquina', 'Elevación de talones en máquina asistida', 'Extensión de cadera profunda en máquina asistida (aductor mayor)'], 'Plataforma para rodillas o pies que te ayuda a subir.'),
  'encogimiento': T('Encogimientos', ['espalda-media'], [], 'Agarres a los lados que solo suben con los hombros.'),
  'biceps': T('Curl de bíceps', ['biceps'], ['Curl predicador en máquina'], 'Apoyo para los brazos y agarres que suben hacia la cara.', 'predicador'),
  'predicador': T('Banco predicador', ['biceps'], ['Curl predicador', 'Curl predicador agarre neutro (braquial)', 'Curl predicador invertido con barra Z'], 'Cojín inclinado para apoyar los brazos y una barra.'),
  'triceps': T('Extensión de tríceps', ['triceps'], ['Extensión de tríceps Boi en máquina', 'JM press en máquina'], 'Apoyo para los codos y agarres que bajan al estirar los brazos.'),
  'fondos-maquina': T('Fondos sentado', ['triceps', 'pecho'], ['Fondos sentados en máquina con torso vertical'], 'Sentado, empujas dos agarres hacia abajo junto a la cadera.'),
  'muneca': T('Rodillo o máquina de muñeca', ['antebrazo'], ['Rodillo de muñeca en soporte con giro de flexión', 'Rodillo de muñeca en soporte con giro de extensión'], 'Un cilindro con cuerda o disco que se enrolla con las manos.'),
  'extension-pierna': T('Extensión de rodilla', ['cuadriceps'], ['Extensión de rodilla reclinado', 'Extensión de rodilla a una pierna'], 'Rodillo sobre los tobillos que sube al estirar las piernas.'),
  'ext-curl-combo': T('Extensión y curl de pierna', ['cuadriceps', 'isquios'], ['Extensión de rodilla reclinado', 'Extensión de rodilla a una pierna', 'Curl femoral sentado'], 'Una sola máquina con rodillo que se empuja arriba o abajo.', 'extension-pierna'),
  'curl-femoral': T('Curl femoral', ['isquios'], ['Curl femoral acostado'], 'La ficha no dice si es sentado, acostado o de pie.', 'curl-femoral-acostado'),
  'curl-femoral-acostado': T('Curl femoral acostado', ['isquios'], ['Curl femoral acostado'], 'Boca abajo, con el rodillo en los tobillos.'),
  'curl-femoral-sentado': T('Curl femoral sentado', ['isquios'], ['Curl femoral sentado', 'Curl femoral sentado a una pierna', 'Curl femoral sentado con cadera rotada'], 'Sentado, un cojín sujeta los muslos y bajas los talones.'),
  'curl-femoral-pie': T('Curl femoral de pie', ['isquios'], ['Curl femoral de pie'], 'De pie o arrodillado, una pierna a la vez.'),
  'isquio-ghd': T('GHD o nórdico', ['isquios', 'gluteos'], ['Nordic curl'], 'Banco con anclaje de pies y un apoyo redondo en los muslos.', 'lumbar'),
  'prensa': T('Prensa de pierna', ['cuadriceps', 'gluteos'], ['Prensa de pierna', 'Prensa unilateral', 'Elevación de talones en prensa'], 'Plataforma grande que empujas con los pies.'),
  'prensa-vertical': T('Prensa vertical', ['cuadriceps', 'gluteos'], ['Prensa de pierna'], 'Acostado en el suelo, empujas la plataforma hacia el techo.', 'prensa'),
  'prensa-hack': T('Prensa y hack', ['cuadriceps', 'gluteos'], ['Prensa de pierna', 'Sentadilla hack o péndulo', 'Prensa unilateral'], 'Prensa a 45° que se voltea para hacer hack.', 'prensa'),
  'prensa-ext-combo': T('Prensa y pantorrilla', ['cuadriceps', 'pantorrillas'], ['Prensa de pierna', 'Elevación de talones en prensa'], 'Prensa sentada con tope para las puntas de los pies.', 'prensa'),
  'hack': T('Sentadilla hack', ['cuadriceps'], ['Sentadilla hack o péndulo', 'Elevación de talones en hack'], 'Respaldo inclinado sobre rieles y cojines en los hombros.'),
  'v-squat': T('V-squat o sentadilla en palanca', ['cuadriceps', 'gluteos'], ['Sentadilla hack o péndulo'], 'Cojines en los hombros y un brazo que gira en arco.', 'hack'),
  'pendulo': T('Péndulo', ['cuadriceps'], ['Sentadilla péndulo', 'Sentadilla hack o péndulo'], 'Como la hack, pero cuelga de un eje alto y se mece.', 'hack'),
  'belt-squat': T('Belt squat', ['cuadriceps', 'gluteos'], ['Belt squat'], 'Plataforma con un cinturón que jala la carga desde la cadera.'),
  'sissy': T('Sissy squat', ['cuadriceps'], ['Sentadilla sissy en máquina'], 'Soporte bajo que fija los pies y las pantorrillas.'),
  'hip-thrust': T('Hip thrust', ['gluteos'], ['Hip thrust en máquina'], 'Respaldo bajo y un cojín o cinturón sobre la cadera.'),
  'patada-gluteo': T('Patada de glúteo', ['gluteos'], [], 'Empujas una plataforma hacia atrás con un pie.'),
  'abductor': T('Abductores', ['gluteos'], ['Abducción de cadera en máquina', 'Abducción en máquina con torso al frente'], 'Sentado, abres las piernas contra cojines por fuera.', 'abductor-aductor'),
  'aductor': T('Aductores', ['aductores'], ['Aducción en máquina'], 'Sentado, cierras las piernas contra cojines por dentro.', 'abductor-aductor'),
  'abd-add': T('Abductor y aductor', ['gluteos', 'aductores'], ['Abducción de cadera en máquina', 'Abducción en máquina con torso al frente', 'Aducción en máquina'], 'La misma silla con cojines que se giran para abrir o cerrar.', 'abductor-aductor'),
  'abductor-pie': T('Abductor de pie', ['gluteos'], [], 'De pie, empujas hacia afuera con el costado de la pierna.'),
  'multi-hip': T('Multi-cadera', ['gluteos', 'aductores', 'cadera'], ['Aducción con cadera extendida en máquina', 'Flexión de cadera para recto femoral en máquina'], 'Rodillo en un disco giratorio que se ajusta a cualquier dirección.'),
  'hiper-inversa': T('Hiperextensión inversa', ['gluteos', 'isquios'], ['Hiperextensión inversa'], 'Boca abajo en una mesa alta con las piernas colgando.'),
  'pantorrilla': T('Pantorrilla', ['pantorrillas'], ['Elevación de talones de pie'], 'La ficha no dice si es sentado o de pie.', 'pantorrilla-pie'),
  'pantorrilla-pie': T('Pantorrilla de pie', ['pantorrillas'], ['Elevación de talones de pie', 'Encogimiento en máquina de pantorrilla de pie'], 'Cojines en los hombros y un escalón para las puntas.'),
  'pantorrilla-sentado': T('Pantorrilla sentado', ['pantorrillas'], ['Elevación de talones sentado'], 'Sentado, con un cojín sobre las rodillas.'),
  'tibial': T('Tibial', ['pantorrillas'], ['Elevación de tibial'], 'Levantas la punta del pie contra un rodillo o barra.'),
  'abdomen': T('Abdomen', ['abdomen'], ['Crunch en máquina'], 'Respaldo que se dobla contigo, con agarres junto a la cabeza.'),
  'rotacion-torso': T('Giro de torso', ['abdomen'], ['Giro en máquina (oblicuos)'], 'Asiento que gira mientras el pecho queda fijo, o al revés.'),
  'lumbar': T('Banco romano o lumbar', ['erectores', 'gluteos', 'isquios'], ['Hiperextensión 45° (glúteo)', 'Extensión segmentaria de columna en banco a 45 grados', 'Flexión lateral de tronco en banco romano a 45 grados', 'Extensión de columna en máquina'], 'Apoyo en la cadera y anclaje para los pies, en diagonal u horizontal.'),
  'cuello': T('Cuello', ['cuello'], ['Extensión de cuello en máquina de cuatro direcciones', 'Flexión de cuello en máquina de cuatro direcciones', 'Inclinación lateral de cuello en máquina de cuatro direcciones'], 'Cojín a la altura de la cabeza que se empuja en cuatro direcciones.'),
  'polea-ajustable': T('Polea ajustable', ['dorsales', 'pecho', 'deltoides', 'biceps', 'triceps'], ['Pullover en polea', 'Elevación lateral con cable', 'Pushdown con cuerda', 'Bayesian curl (polea detrás)', 'Face pull'], 'Una o dos columnas con carro que sube y baja.'),
  'cruce-poleas': T('Cruce de poleas', ['pecho', 'deltoides'], ['Pájaros en polea cruzados', 'Elevación lateral con cable', 'Pullover en polea', 'Face pull', 'Pushdown con cuerda', 'Bayesian curl (polea detrás)'], 'Dos torres separadas unidas por arriba.', 'polea-ajustable'),
  'smith': T('Smith', ['cuadriceps', 'pecho', 'deltoides'], ['Sentadilla en Smith', 'Press inclinado en Smith', 'Press de hombro en Smith', 'Zancada inversa en Smith', 'Remo invertido en Smith hacia la cintura'], 'Barra fija en dos rieles con ganchos.'),
  'multiestacion': T('Multiestación', ['pecho', 'dorsales', 'cuadriceps'], [], 'Varias estaciones unidas en un solo marco.'),
  'rack': T('Rack o jaula', ['cuadriceps', 'pecho', 'dorsales'], ['Sentadilla con barra', 'Press de banca'], 'Marco de postes con agujeros y soportes para barra.'),
  'banco': T('Banco', ['pecho', 'deltoides'], ['Press inclinado con mancuernas'], 'Banco plano, ajustable u olímpico.'),
  'torre-dominadas': T('Torre de dominadas y fondos', ['dorsales', 'triceps', 'abdomen'], ['Dominadas', 'Fondos en paralelas', 'Elevación de piernas colgado'], 'Barra alta, paralelas y respaldo para subir rodillas.'),
  'cinta': T('Caminadora', [], [], 'Banda para caminar o correr.'),
  'bici': T('Bicicleta', [], [], 'Vertical, reclinada, de ciclo o de aire.'),
  'eliptica': T('Elíptica', [], [], 'Dos pedales que se deslizan y brazos móviles.'),
  'escaladora': T('Escaladora', [], [], 'Escalones que giran o pedales que suben y bajan.'),
  'remo-cardio': T('Remo de cardio', [], [], 'Asiento que corre sobre un riel y una cadena o cuerda.'),
};
/* fotos de dominio público (Free Exercise DB). Las que no están aquí salen de la foto del primer ejercicio que se hace en esa máquina */
const PHOTO = {'press-declinado': 'Leverage_Decline_Chest_Press', 'remo-alto': 'Leverage_High_Row', triceps: 'Machine_Triceps_Extension', 'fondos-maquina': 'Dip_Machine', 'curl-femoral-pie': 'Standing_Leg_Curl', 'hiper-inversa': 'Reverse_Hyperextension', smith: 'Smith_Machine_Squat', biceps: 'Machine_Bicep_Curl', cinta: 'Jogging_Treadmill', bici: 'Bicycling_Stationary', eliptica: 'Elliptical_Trainer', escaladora: 'Stairmaster', 'remo-cardio': 'Rowing_Stationary'};
/* la foto muestra una máquina de la misma familia, no exactamente esta: se avisa al verla */
const NEAR = new Set(['pendulo', 'v-squat', 'prensa-vertical', 'prensa-hack', 'prensa-ext-combo', 'jalon-remo-combo', 'ext-curl-combo', 'abd-add', 'pec-rear', 'press-multi']);
function photo(t){ const v = TYPES[t]; if(!v) return null; let id = PHOTO[t];
  if(!id && root.SBLPhotos) for(const n of v.ex){ id = root.SBLPhotos.photoOf(n); if(id) break; }
  return id ? {id, near: NEAR.has(t)} : null; }
/* nombre en inglés para buscar más fotos: así las publican los fabricantes */
const EN = {'press-pecho': 'chest press', 'press-inclinado': 'incline chest press', 'press-declinado': 'decline chest press', 'press-multi': 'multi press', 'pec-deck': 'pec deck', 'pec-rear': 'pec fly rear delt', 'posterior-hombro': 'rear delt', 'press-hombro': 'shoulder press', 'elevacion-lateral': 'lateral raise', jalon: 'lat pulldown', 'jalon-remo-combo': 'lat pulldown low row', 'remo-bajo': 'seated row', 'remo-alto': 'high row', 'remo-t': 't-bar row', 'remo-pecho': 'chest supported row', pullover: 'pullover', 'dominada-asistida': 'assisted pull up dip', encogimiento: 'shrug', biceps: 'biceps curl', predicador: 'preacher curl bench', triceps: 'triceps extension', 'fondos-maquina': 'seated dip', muneca: 'wrist roller', 'extension-pierna': 'leg extension', 'ext-curl-combo': 'leg extension leg curl combo', 'curl-femoral': 'leg curl', 'curl-femoral-acostado': 'lying leg curl', 'curl-femoral-sentado': 'seated leg curl', 'curl-femoral-pie': 'standing leg curl', 'isquio-ghd': 'glute ham developer', prensa: 'leg press', 'prensa-vertical': 'vertical leg press', 'prensa-hack': 'leg press hack squat combo', 'prensa-ext-combo': 'leg press calf raise', hack: 'hack squat', 'v-squat': 'v squat', pendulo: 'pendulum squat', 'belt-squat': 'belt squat', sissy: 'sissy squat', 'hip-thrust': 'hip thrust', 'patada-gluteo': 'glute kickback', abductor: 'hip abductor', aductor: 'hip adductor', 'abd-add': 'inner outer thigh', 'abductor-pie': 'standing abductor', 'multi-hip': 'multi hip', 'hiper-inversa': 'reverse hyperextension', pantorrilla: 'calf raise', 'pantorrilla-pie': 'standing calf raise', 'pantorrilla-sentado': 'seated calf raise', tibial: 'tibialis raise', abdomen: 'abdominal crunch', 'rotacion-torso': 'torso rotation', lumbar: '45 degree back extension', cuello: '4 way neck', 'polea-ajustable': 'functional trainer cable', 'cruce-poleas': 'cable crossover', smith: 'smith', multiestacion: 'multi station home gym', rack: 'power rack', banco: 'adjustable bench', 'torre-dominadas': 'pull up dip tower', cinta: 'treadmill', bici: 'exercise bike', eliptica: 'elliptical', escaladora: 'stair climber', 'remo-cardio': 'rowing machine'};
const images = t => 'https://www.google.com/search?udm=2&q=' + encodeURIComponent((EN[t] || TYPES[t].name) + ' gym machine');
/* grupos para recorrer el inventario por partes */
const AREAS = [
  ['pecho', 'Pecho', ['press-pecho', 'press-inclinado', 'press-declinado', 'press-multi', 'pec-deck', 'pec-rear']],
  ['espalda', 'Espalda', ['jalon', 'jalon-remo-combo', 'remo-bajo', 'remo-alto', 'remo-t', 'remo-pecho', 'pullover', 'dominada-asistida', 'encogimiento']],
  ['hombro', 'Hombro', ['press-hombro', 'elevacion-lateral', 'posterior-hombro']],
  ['brazo', 'Brazo', ['biceps', 'predicador', 'triceps', 'fondos-maquina', 'muneca']],
  ['cuadriceps', 'Cuádriceps', ['prensa', 'hack', 'extension-pierna', 'pendulo', 'v-squat', 'belt-squat', 'prensa-vertical', 'prensa-hack', 'prensa-ext-combo', 'ext-curl-combo', 'sissy']],
  ['isquios', 'Isquiosurales y glúteo', ['curl-femoral-sentado', 'curl-femoral-acostado', 'curl-femoral-pie', 'hip-thrust', 'abductor', 'aductor', 'abd-add', 'patada-gluteo', 'abductor-pie', 'multi-hip', 'isquio-ghd', 'hiper-inversa']],
  ['pantorrilla', 'Pantorrilla', ['pantorrilla-pie', 'pantorrilla-sentado', 'tibial']],
  ['tronco', 'Abdomen, lumbar y cuello', ['abdomen', 'rotacion-torso', 'lumbar', 'cuello']],
  ['base', 'Poleas, Smith y bancos', ['polea-ajustable', 'cruce-poleas', 'smith', 'rack', 'banco', 'torre-dominadas']],
  ['cardio', 'Cardio', ['cinta', 'bici', 'eliptica', 'escaladora', 'remo-cardio']],
];
/* máquinas que tu plan usa y de las que aún no se sabe si las tienes. Cada ejercicio pide un grupo de máquinas equivalentes:
   basta una. Se pregunta por la primera que no hayas descartado. Devuelve [{t, ex}] en orden de uso */
/* tipos que solo existen porque una ficha no dice cuál es: nunca se preguntan ni sostienen un ejercicio por sí solos */
const VAGUE = new Set(['curl-femoral', 'pantorrilla', 'multiestacion']);
const clear = grp => { const l = grp.filter(t => !VAGUE.has(t)); return (l.length ? l : grp).slice().sort((a, b) => NEAR.has(a) - NEAR.has(b)); };
function pending(days, g){ const out = new Map(), yes = new Set(g.yes || []), no = new Set(g.no || []);
  for(const d of days) for(const e of d.ex){ const L = root.SBLEngine.libOf(e.n); if(!L) continue;
    for(const grp of requirements(L).groups){ if(grp.some(t => yes.has(t))) continue; const t = clear(grp).find(x => !no.has(x)); if(!t) continue; if(!out.has(t)) out.set(t, new Set()); out.get(t).add(e.n); } }
  return [...out].map(([t, ex]) => ({t, ex: [...ex]})); }
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/* palabras en español que la gente usa y no salen en las fichas en inglés */
const WORDS = {'press-pecho': 'chest press pectoral', 'pec-deck': 'mariposa peck contractora aperturas fly butterfly', 'jalon': 'lat pulldown polea al pecho dorsal', 'remo-bajo': 'seated low row remo', 'extension-pierna': 'leg extension sillon cuadriceps extensiones', 'curl-femoral-acostado': 'leg curl femoral', 'curl-femoral-sentado': 'leg curl femoral', 'prensa': 'leg press', 'hack': 'squat hack', 'abductor': 'outer thigh gluteo medio', 'aductor': 'inner thigh', 'patada-gluteo': 'glute kickback', 'hip-thrust': 'glute bridge puente', 'pantorrilla-pie': 'calf raise', 'pantorrilla-sentado': 'calf raise soleo costurera', 'abdomen': 'ab crunch', 'lumbar': 'back extension roman chair hiperextension', 'cuello': 'neck', 'cinta': 'treadmill corredora', 'bici': 'bike spinning', 'eliptica': 'elliptical', 'escaladora': 'stairmaster stepper', 'polea-ajustable': 'cable functional trainer', 'predicador': 'preacher scott', 'triceps': 'tricep extension', 'biceps': 'arm curl', 'elevacion-lateral': 'lateral raise', 'press-hombro': 'shoulder press militar', 'dominada-asistida': 'assisted chin dip gravitron', 'rack': 'power rack jaula sentadilla', 'banco': 'bench', 'smith': 'multipower'};
/* busca por marca, nombre, tipo o músculo; todas las palabras deben aparecer */
function search(db, q, type, limit = 40){
  const w = norm(q).split(/[^a-z0-9]+/).filter(Boolean); if(!w.length && !type) return {total: 0, rows: []};
  const tIdx = db.t.map(t => norm(`${t.replace(/-/g, ' ')} ${(TYPES[t] || {}).name} ${WORDS[t] || ''}`)), rows = []; let total = 0;
  for(const r of db.r){ const t = db.t[r[0]]; if(type && t !== type) continue;
    if(w.length){ const own = norm(db.b[r[1]] + ' ' + r[2] + ' ' + db.s[r[3]]), all = own + ' ' + tIdx[r[0]]; if(!w.every(x => all.includes(x))) continue; }
    total++; if(rows.length < limit) rows.push({type: t, brand: db.b[r[1]], name: r[2], site: db.s[r[3]].replace(/^https?:\/\/(www\.)?/, ''), url: db.s[r[3]] + r[4]}); }
  return {total, rows};
}
/* ejercicios que dejan de estar disponibles: solo los que ninguna otra máquina marcada como «no la tengo» deja vivos */
/* Cada grupo de máquinas admite alternativas. Los grupos distintos se necesitan a la vez. */
const stations = [
  [/press sagital en máquina/i, ['press-inclinado', 'press-multi']],
  [/press de serrato/i, ['press-pecho', 'press-multi']],
  [/pullover de tríceps/i, ['pullover', 'polea-ajustable', 'cruce-poleas']],
  [/en máquina de extensión|TKE inverso|protracción acostado/i, ['extension-pierna', 'ext-curl-combo']],
  [/honored one|depresión escapular en máquina/i, ['curl-femoral', 'curl-femoral-acostado']],
  [/kelso en máquina/i, ['biceps']], [/rotación interna de cadera sentado/i, ['aductor', 'abd-add']],
  [/rotación interna de cadera de pie/i, ['multi-hip']], [/burro/i, ['pantorrilla']],
  [/glute-ham|banco romano horizontal|horizontal en banco romano/i, ['isquio-ghd']],
  [/hiperextensión a 45/i, ['lumbar']], [/hatfield/i, ['rack']]
];
function requirements(e){
  const base = root.SBLEngine.requirements(e), groups = [];
  let types = Object.keys(TYPES).filter(t => TYPES[t].ex.includes(e.n));
  if(base.gear === 'c'){
    if(!/^Jalón (al pecho|agarre cerrado)$/.test(e.n)){
      types = /cruzados|Y-raise|aperturas con cable/i.test(e.n) ? ['cruce-poleas'] : ['polea-ajustable', 'cruce-poleas'];
      if(/^Jalón/.test(e.n)) types = types.concat('jalon', 'jalon-remo-combo');
      if(e.n === 'Remo sentado en polea') types.push('jalon-remo-combo');
    }
  } else if(base.gear === 's') types = ['smith'];
  else if(base.gear === 'q') types = ['torre-dominadas'];
  else if(!types.length) types = (stations.find(([re]) => re.test(e.n)) || [])[1] || [];
  if(types.length) groups.push(types);
  if(base.extra.includes('banco') && !types.includes('banco') && (!types.length && base.gear !== 'g' || ['c','s','b'].includes(base.gear))) groups.push(['banco']);
  return {...base, groups};
}
let inventory;
function gone(no){
  if(!no.length) return [];
  if(!inventory) inventory = root.SBLEngine.LIB.map(e => [e.n, requirements(e).groups]);
  const absent = new Set(no);
  return inventory.filter(([, groups]) => groups.some(g => clear(g).every(t => absent.has(t)))).map(([n]) => n);
}
/* foto → tipos probables. Por debajo de SEEN no se parece a ninguna máquina conocida y se dice */
const SEEN = .45, SURE = .6;
function classify(model, vec){
  const z = model.w.map((r, i) => model.b[i] + r.reduce((a, w, j) => a + w * vec[j], 0)), mx = Math.max(...z), e = z.map(x => Math.exp(x - mx)), s = e.reduce((a, b) => a + b, 0);
  const near = Math.max(...model.c.map(r => r.reduce((a, w, j) => a + w * vec[j], 0)));
  const top = e.map((x, i) => ({cls: model.t[i], p: x / s})).sort((a, b) => b.p - a.p).slice(0, 5);
  return {known: near >= SEEN, sure: near >= SEEN && top[0].p >= SURE, near, top};
}
const typesOf = cls => Object.keys(TYPES).filter(t => (TYPES[t].cls || t) === cls);
let DB = null, NET = null, MODEL = null;
const json = f => fetch(f).then(r => { if(!r.ok) throw new Error(r.status); return r.json(); });
const load = () => DB || (DB = json('maquinas.json?v=1').catch(e => { DB = null; throw e; }));
const LIBS = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'].map(h => h + '@huggingface/transformers@4.4.0/dist/transformers.min.js');
/* el navegador recuerda un import fallido por dirección: el segundo servidor y el ?r= permiten reintentar sin recargar */
let tries = 0; const lib = () => { const q = tries++ ? '?r=' + tries : ''; return import(LIBS[0] + q).catch(() => import(LIBS[1] + q)); };
async function recognize(blob, say = () => {}){
  /* fp16 (23 MB): las versiones q8 y uint8 pesan la mitad, pero sus vectores no se parecen a los del entrenamiento (coseno 0.08) */
  if(!NET){ const go = async () => { const M = 'Xenova/mobileclip_s0', X = await lib();
    const cb = p => { if(p.status === 'progress' && /onnx/.test(p.file || '')) say(`Descargando el reconocedor: ${Math.round(p.progress)} %`); };
    const [proc, net] = await Promise.all([X.AutoProcessor.from_pretrained(M), X.CLIPVisionModelWithProjection.from_pretrained(M, {dtype: 'fp16', progress_callback: cb})]); return {X, proc, net}; }; NET = go().catch(go).catch(e => { NET = null; throw e; }); }
  if(!MODEL) MODEL = json('maquinas-modelo.json?v=1').catch(e => { MODEL = null; throw e; });
  const [{X, proc, net}, model] = await Promise.all([NET, MODEL]); say('Comparando la foto…');
  const out = await net(await proc(await X.RawImage.fromBlob(blob))), v = Array.from(out.image_embeds.data), n = Math.hypot(...v);
  return classify(model, v.map(x => x / n));
}
root.SBLMaquinas = {photo, images, AREAS, VAGUE, clear, pending, TYPES, requirements, search, gone, classify, typesOf, load, recognize, SEEN, SURE};
})(typeof window !== 'undefined' ? window : globalThis);
