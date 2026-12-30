/* Patrones de movimiento (AstraTree): a qué patrón pertenece cada ejercicio y su curva de resistencia.
   La ejecución se enseña con videos de TikTok (tiktok.js); aquí no hay dibujos.
   Lo usan AstraTree y Astra Hik's. Sin dependencias. */
'use strict';
(function(root){
const PATTERNS = ['hipRot', 'spineExt', 'curl', 'curlIncline', 'curlPreacher', 'curlCable', 'curlSpider', 'supination', 'triOver', 'triPush', 'triLying', 'triKick', 'press', 'pressIncline', 'pressMachine', 'pressOver', 'pushup', 'dips', 'fly', 'flyCable', 'flyLow', 'reverseFly', 'lateral', 'lateralCable', 'yRaise', 'frontRaise', 'pulldown', 'pullup', 'keenanFront', 'keenanSag', 'pullover', 'pulloverCable', 'row', 'rowChest', 'rowBent', 'shrug', 'kelso', 'facePull', 'extRot', 'intRot', 'scaption', 'punch', 'squat', 'squatMachine', 'legPress', 'lunge', 'stepUp', 'legExt', 'legCurlSeat', 'legCurlLie', 'nordic', 'revNordic', 'rdl', 'goodMorning', 'hyperext', 'pullThrough', 'hipThrust', 'glKick', 'abduction', 'adduction', 'cossack', 'calf', 'calfSeated', 'crunch', 'crunchMachine', 'legRaise', 'revCrunch', 'abWheel', 'twist', 'sideBend', 'plank', 'neckFlex', 'neckExt', 'neckSide', 'wristCurl', 'wristExt', 'hammer', 'tibial', 'scapDep', 'extRotAbd', 'intRotAbd', 'farmer'];
/* asigna un patrón por nombre (y por músculo si no hay coincidencia) */
const RULES = [
  [/curl acostado en polea|curl en polea alta/i, 'curlCable'], [/^extensi[oó]n pjr/i, 'triOver'], [/step-down/i, 'stepUp'], [/glute-ham/i, 'nordic'], [/press de serrato/i, 'punch'], [/declinado/i, 'crunchMachine'], [/^press sentado en polea/i, 'pressMachine'], [/^sentadilla (somersault|hatfield)/i, 'squatMachine'],
  [/keenan.*frontal/i, 'keenanFront'], [/keenan/i, 'keenanSag'], [/lat prayer|pullover en polea/i, 'pulloverCable'],
  [/pullover/i, 'pullover'], [/dominad/i, 'pullup'], [/jal[oó]n|pulldown/i, 'pulldown'],
  [/remo con barra|pendlay|yates|remo meadows/i, 'rowBent'], [/remo (con pecho|helms|t con)|remo con mancuerna|kroc/i, 'rowChest'], [/remo/i, 'row'],
  [/kelso/i, 'kelso'], [/encogim|shrug/i, 'shrug'], [/depresi[oó]n escapular|fondos escapulares/i, 'shrug'], [/y-raise boca abajo/i, 'kelso'],
  [/face pull/i, 'facePull'], [/serratus punch/i, 'punch'], [/lagartija plus|lagartija|push/i, 'pushup'], [/deslizamiento en pared/i, 'yRaise'],
  [/rotaci[oó]n externa/i, 'extRot'], [/rotaci[oó]n interna/i, 'intRot'], [/scaption|lu raise/i, 'scaption'],
  [/elevaci[oó]n lateral.*(cable|polea|cuff)|egipcia/i, 'lateralCable'], [/elevaci[oó]n lateral|lateral/i, 'lateral'], [/y-raise|y raise/i, 'yRaise'],
  [/elevaci[oó]n frontal/i, 'frontRaise'], [/p[aá]jaros|reverse pec deck|powell/i, 'reverseFly'],
  [/press militar|press z|press de hombro|press sagital/i, 'pressOver'], [/press.*(inclinado|larsen)|inclinado.*mancuernas/i, 'pressIncline'],
  [/press en m[aá]quina|press inclinado en m/i, 'pressMachine'], [/press de banca|press cerrado/i, 'press'], [/jm press|press tate/i, 'triLying'],
  [/fondos/i, 'dips'], [/aperturas.*(cable|polea) bajas|bajas a altas/i, 'flyLow'], [/cruce de cable de alto|aperturas con cable/i, 'flyCable'],
  [/aperturas|pec deck|cruce de cable/i, 'fly'],
  [/curl inclinado|curl reclinado|bayesian/i, 'curlIncline'], [/predicador|concentraci/i, 'curlPreacher'], [/ara[ñn]a|spider/i, 'curlSpider'],
  [/martillo|zottman|invertido|waiter/i, 'hammer'], [/supinaci[oó]n|pronaci[oó]n/i, 'supination'], [/curl de mu[ñn]eca|curl de dedos|desviaci[oó]n/i, 'wristCurl'],
  [/extensi[oó]n de mu[ñn]eca|extensi[oó]n de dedos/i, 'wristExt'], [/curl (en polea|de arrastre)/i, 'curlCable'],
  [/reverse nordic/i, 'revNordic'], [/nordic/i, 'nordic'],
  [/curl femoral (sentado|con desl)/i, 'legCurlSeat'], [/curl femoral/i, 'legCurlLie'], [/curl/i, 'curl'],
  [/sobre la cabeza|katana|tumbado en polea|rompecr/i, 'triOver'], [/kickback/i, 'triKick'], [/pushdown|quinton|tr[ií]ceps.*(cuff|polea)|pullover de tr/i, 'triPush'],
  [/extensi[oó]n de rodilla/i, 'legExt'], [/prensa/i, 'legPress'], [/hack|p[eé]ndulo|belt squat|sissy en m[aá]quina/i, 'squatMachine'],
  [/b[uú]lgara|zancada/i, 'lunge'], [/step-up/i, 'stepUp'], [/sentadilla cosaca/i, 'cossack'], [/sentadilla|spanish|sissy/i, 'squat'],
  [/reverse nordic/i, 'revNordic'], [/nordic/i, 'nordic'], [/peso muerto|rdl|rumano|piernas r[ií]gidas/i, 'rdl'], [/buenos d[ií]as/i, 'goodMorning'],
  [/hiperextensi[oó]n/i, 'hyperext'], [/pull-through/i, 'pullThrough'], [/hip thrust|puente/i, 'hipThrust'], [/patada/i, 'glKick'],
  [/abducci[oó]n/i, 'abduction'], [/aducci[oó]n|copenhagen/i, 'adduction'],
  [/talones sentado|s[oó]leo/i, 'calfSeated'], [/talones|burro|tibial|calf/i, 'calf'],
  [/crunch en polea|crunch con estir/i, 'crunch'], [/crunch en m[aá]quina/i, 'crunchMachine'], [/crunch inverso/i, 'revCrunch'], [/elevaci[oó]n de piernas|dragon/i, 'legRaise'],
  [/ab wheel/i, 'abWheel'], [/rotaci[oó]n con cable|giro|pallof/i, 'twist'], [/flexi[oó]n lateral con/i, 'sideBend'], [/plank|plancha/i, 'plank'],
  [/flexi[oó]n de cuello/i, 'neckFlex'], [/extensi[oó]n de cuello/i, 'neckExt'], [/cuello/i, 'neckSide'], [/farmer/i, 'farmer'],
];
const BY_MUSCLE = {pecho: 'press', dorsales: 'pulldown', 'espalda-media': 'row', deltoides: 'lateral', biceps: 'curl', triceps: 'triPush', antebrazo: 'wristCurl', cuadriceps: 'squat', isquios: 'legCurlSeat', gluteos: 'hipThrust', aductores: 'adduction', pantorrillas: 'calf', abdomen: 'crunch', manguito: 'extRot', serrato: 'punch', cuello: 'neckSide', cadera: 'hipRot', erectores: 'spineExt'};
/* asignación explícita (revisada a mano); gana sobre RULES */
const MAP = {
  /* sin foto desde la revisión (la foto mostraba otra variante): */ 'Kelso shrug': 'kelso', 'Sentadilla búlgara': 'lunge', 'Jalón unilateral con cuff': 'pulldown', 'Remo unilateral en polea (codo a la cadera)': 'row', 'Pec deck a una mano': 'fly', 'Reverse pec deck a una mano': 'reverseFly', 'Curl predicador en polea a una mano': 'curlPreacher', 'Curl femoral sentado a una pierna': 'legCurlSeat', 'Elevación de talones a una pierna con mancuerna': 'calf',
  'Curl jetpack en polea (brazos fijos atrás)': 'curlCable',
  'Extensión de tríceps Boi en máquina': 'triPush',
  'Extensión de cadera Honored One en máquina': 'hyperext',
  'Curl femoral sentado con cadera rotada': 'legCurlSeat',
  'Sentadilla sussy en máquina de extensión': 'legExt',
  'Flexión de cadera para recto femoral en máquina': 'legExt',
  'Aducción con cadera extendida en máquina': 'adduction',
  'Extensión de cadera profunda en máquina asistida (aductor mayor)': 'adduction',
  'Elevación de talones en máquina asistida': 'calf',
  'TKE inverso para gemelo en máquina': 'calf',
  'Flexión de dedos del pie con correa': 'calf',
  'Crunch cat vomit en máquina de extensión': 'crunchMachine',
  'Kelso en máquina de predicador': 'kelso',
  'Depresión escapular en máquina': 'scapDep',
  'Protracción acostado en máquina (serrato)': 'punch',
  'Rotación interna de cadera sentado en máquina': 'hipRot',
  'Rotación interna de cadera de pie en máquina': 'hipRot',
  'Extensión de columna en máquina': 'spineExt',
  'Bayesian curl (polea detrás)': 'curlCable', 'Curl reclinado con mancuerna': 'curlIncline', 'Curl inclinado en polea': 'curlIncline',
  'Katana extension': 'triOver', 'Extensión de tríceps cruzada en polea': 'triPush', 'Extensión de tríceps en polea con cuff': 'triPush', 'Kickback en polea': 'triKick',
  'Press Larsen / banca con pausa': 'press', 'Press inclinado bajo (15°) con mancuernas': 'pressIncline', 'Press sagital en máquina (pecho alto)': 'pressMachine', 'Press Z': 'pressOver',
  'Lagartijas con déficit': 'pushup', 'Lagartija plus': 'pushup', 'Pushdown con cuff (Quinton press)': 'triPush',
  'Elevación lateral en máquina': 'lateral', 'Prensa unilateral': 'legPress', 'Elevación lateral con cuff (polea detrás)': 'lateralCable', 'Elevación lateral egipcia': 'lateralCable',
  'Y-raise en polea': 'yRaise', 'Elevación frontal en banco predicador': 'frontRaise', 'Keenan flap frontal (cuff)': 'keenanFront', 'Keenan flap (cuff, a un brazo)': 'keenanSag', 'Keenan flap sagital (cuff)': 'keenanSag',
  'Pullover sagital en máquina': 'pullover', 'Pullover de tríceps (mitad superior)': 'pullover', 'Lat prayer (pullover de rodillas en polea)': 'pulloverCable',
  'Remo en máquina codos abiertos': 'row', 'Remo Kroc': 'rowBent', 'Remo Helms (pecho apoyado con mancuernas)': 'rowChest', 'Remo Pendlay': 'rowBent', 'Remo Yates': 'rowBent',
  'Depresión escapular (fondos de escápula)': 'scapDep', 'Fondos escapulares sentado (rotación descendente)': 'scapDep',
  'Rotación externa con el brazo abducido': 'extRotAbd', 'Rotación interna con el brazo abducido (pecho)': 'intRotAbd', 'Lu raise': 'scaption', 'Serratus punch en polea': 'punch',
  'Sentadilla con talones elevados (ciclista)': 'squat', 'Spanish squat': 'squatMachine', 'Sentadilla péndulo': 'squatMachine', 'Sentadilla sissy en máquina': 'squatMachine', 'Belt squat': 'squatMachine',
  'Extensión de rodilla reclinado': 'legExt', 'Reverse nordic': 'revNordic', 'Hip thrust en máquina': 'hipThrust', 'Hip thrust a una pierna': 'hipThrust',
  'Abducción en polea de pie': 'abduction', 'Sentadilla cosaca': 'cossack', 'Elevación de tibial': 'tibial', 'Curl de dedos en polea': 'wristCurl',
  'Press inclinado en Smith': 'pressIncline', 'Jalón ilíaco a una mano': 'pulldown', 'Press de hombro en Smith': 'pressOver', 'Sentadilla en Smith': 'squat', 'Zancada inversa en Smith': 'lunge', 'Puente de glúteo KAS': 'hipThrust', 'Patada a 45° para glúteo medio': 'glKick',
  'Remo seal con barra': 'rowChest', 'Remo alto en polea a una mano': 'row', 'Pájaro a una mano en polea': 'reverseFly', 'Extensión sobre la cabeza a una mano en polea': 'triOver', 'Peso muerto piernas rígidas en polea': 'rdl', 'Hiperextensión a 45° a una pierna': 'hyperext', 'Abducción en máquina con torso al frente': 'abduction', 'Flexión lateral en polea': 'sideBend', 'Elevación de talones en hack': 'calf', 'Curl de muñeca en polea': 'wristCurl',
  'Curl waiter': 'hammer', 'Curl martillo en mitad superior': 'hammer',
};
function patternOf(name, muscle){ if(MAP[name]) return MAP[name]; for(const [re, k] of RULES) if(re.test(name)) return k; return BY_MUSCLE[muscle] || 'curl'; }
/* curva de resistencia: dónde es más pesado el ejercicio */
function curveSVG(curve){
  const f = {abajo: x => 1 - .75 * x, medio: x => .35 + .65 * Math.sin(Math.PI * x), arriba: x => .25 + .75 * x, constante: () => .7}[curve] || (() => .6);
  const pts = Array.from({length: 21}, (_, i) => { const x = i / 20; return [8 + x * 104, 34 - f(x) * 26]; });
  return `<svg viewBox="0 0 120 44" class="curve" role="img" aria-label="Curva de resistencia: ${curve}"><path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="var(--fig-hl, #ff7a45)" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="8" y1="36" x2="112" y2="36" stroke="var(--line, #8886)"/><text x="8" y="43" font-size="6.5" fill="currentColor" opacity=".7">estirado</text><text x="112" y="43" font-size="6.5" text-anchor="end" fill="currentColor" opacity=".7">acortado</text></svg>`;
}
root.SBLFigures = {patternOf, curveSVG, PATTERNS};
})(typeof window !== 'undefined' ? window : globalThis);
