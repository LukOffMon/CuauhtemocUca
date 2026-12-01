/* Figuras SBL (AstraTree): ilustraciones animadas de cada ejercicio, dibujadas en SVG.
   Una figura articulada (cinemática directa) pasa de la posición inicial a la final; el músculo objetivo se resalta,
   el equipo (polea, mancuerna, barra, máquina, banda) se dibuja y una flecha indica la dirección.
   Lo usan SBL~Tree y Astra Hik's. Sin dependencias. */
'use strict';
(function(root){
const L = {torso: 52, neck: 7, head: 9, arm: 29, fore: 27, hand: 8, thigh: 36, shin: 34, foot: 12};
const rad = d => d * Math.PI / 180;
const go = (p, d, len) => [p[0] + Math.sin(rad(d)) * len, p[1] - Math.cos(rad(d)) * len];
/* Ángulos absolutos (0 = arriba, 90 = derecha, 180 = abajo, 270 = izquierda). La figura mira a la derecha.
   Claves de pose: t torso, a1 brazo, a2 antebrazo, w mano, l1 muslo (desde cadera), l2 pierna, f pie, h cabeza (relativa al torso)
   anchor: 'hip' (cadera fija en hx,hy) o 'foot' (tobillo fijo en fx,fy; s1 pierna hacia arriba, s2 muslo hacia arriba). */
function solve(p){
  let hip, knee, ankle;
  if(p.anchor === 'foot'){
    ankle = [p.fx, p.fy]; knee = go(ankle, p.s1, L.shin); hip = go(knee, p.s2, L.thigh);
  } else {
    hip = [p.hx, p.hy]; knee = go(hip, p.l1, L.thigh); ankle = go(knee, p.l2, L.shin);
  }
  const sh = go(hip, p.t, L.torso), neck = go(sh, p.t + (p.h || 0), L.neck), head = go(neck, p.t + (p.h || 0), L.head);
  const shoulder = [sh[0] + (p.shx || 0), sh[1] + (p.shy || 0)];
  const a1 = Number.isFinite(p.a1) ? p.a1 : 165, a2 = Number.isFinite(p.a2) ? p.a2 : 150;
  const elbow = go(shoulder, a1, L.arm * (p.ra ?? 1)), wrist = go(elbow, a2, L.fore * (p.rf ?? 1)), hand = go(wrist, p.w ?? a2, L.hand);
  const toe = go(ankle, p.f ?? 90, L.foot);
  return {hip, knee, ankle, toe, sh, shoulder, neck, head, elbow, wrist, hand};
}
/* vista de frente: brazos y piernas simétricos. a1/a2 = ángulo desde abajo hacia afuera (0 = pegado, 90 = horizontal, 180 = arriba) */
function solveFront(p){
  const cx = 100, hipY = p.hy ?? 132, shY = hipY - L.torso + (p.shy || 0), sw = 15;
  const side = s => { const sh = [cx + s * sw, shY], d1 = 180 - s * (p.a1 || 0), el = go(sh, d1, L.arm * (p.ra ?? 1)), d2 = 180 - s * (p.a2 ?? p.a1 ?? 0), wr = go(el, d2, L.fore * (p.rf ?? 1));
    const hp = [cx + s * 9, hipY], k = go(hp, 180 - s * (p.l1 || 0), L.thigh), an = go(k, 180 - s * (p.l2 ?? p.l1 ?? 0), L.shin); return {sh, el, wr, hp, k, an}; };
  return {R: side(1), Lf: side(-1), head: [cx + (p.hx || 0), shY - 18], neck: [cx, shY - 6], pelvis: [cx, hipY], chest: [cx, shY + 10]};
}
const lerp = (a, b, k) => typeof a === 'number' && typeof b === 'number' ? a + (b - a) * k : (k < .5 ? a : b);
function mix(A, B, k){ const o = {}; for(const key of new Set([...Object.keys(A), ...Object.keys(B)])) o[key] = lerp(A[key] ?? B[key], B[key] ?? A[key], k); return o; }

/* ---- patrones de movimiento: [vista, pose inicial, pose final, equipo, ancla del equipo] ---- */
const STAND = {anchor: 'foot', fx: 104, fy: 186, s1: 0, s2: 0, t: 0, f: 90};
const SIT = {anchor: 'hip', hx: 92, hy: 140, t: -4, l1: 90, l2: 180, f: 90};
const LIE = {anchor: 'hip', hx: 132, hy: 128, t: 270, l1: 75, l2: 165, f: 80, h: 0};
const PRONE = {anchor: 'hip', hx: 112, hy: 124, t: 270, l1: 90, l2: 90, f: 0};
const P = {
  curl:        ['side', {...STAND, a1: 180, a2: 180}, {...STAND, a1: 170, a2: 25}, 'db'],
  curlIncline: ['side', {...SIT, t: -35, a1: 205, a2: 205}, {...SIT, t: -35, a1: 200, a2: 40}, 'db', 'bench-incline'],
  curlPreacher:['side', {...SIT, t: 8, a1: 140, a2: 160}, {...SIT, t: 8, a1: 140, a2: 25}, 'db', 'pad-preacher'],
  curlCable:   ['side', {...STAND, a1: 200, a2: 200}, {...STAND, a1: 195, a2: 45}, 'cable-low-back'],
  curlSpider:  ['side', {...SIT, t: 45, a1: 180, a2: 180}, {...SIT, t: 45, a1: 180, a2: 40}, 'db', 'bench-incline-front'],
  supination:  ['side', {...SIT, a1: 180, a2: 90, w: 90}, {...SIT, a1: 180, a2: 90, w: 60}, 'cable-low'],
  triOver:     ['side', {...STAND, t: 0, a1: -10, a2: 200}, {...STAND, t: 0, a1: -5, a2: -5}, 'cable-low-back'],
  triPush:     ['side', {...STAND, t: 12, a1: 185, a2: 75}, {...STAND, t: 12, a1: 182, a2: 182}, 'cable-high'],
  triLying:    ['side', {...LIE, a1: 345, a2: 240}, {...LIE, a1: 0, a2: 0}, 'bar', 'bench'],
  triKick:     ['side', {...STAND, s1: 12, s2: 345, t: 65, a1: 245, a2: 160}, {...STAND, s1: 12, s2: 345, t: 65, a1: 245, a2: 245}, 'cable-low'],
  press:       ['side', {...LIE, a1: 185, a2: 0}, {...LIE, a1: 0, a2: 0}, 'bar', 'bench'],
  pressIncline:['side', {...LIE, hx: 140, hy: 140, t: 300, a1: 200, a2: 20}, {...LIE, hx: 140, hy: 140, t: 300, a1: 15, a2: 15}, 'db', 'bench-incline'],
  pressMachine:['side', {...SIT, t: -10, a1: 215, a2: 95}, {...SIT, t: -10, a1: 95, a2: 95}, 'machine-handle'],
  pressOver:   ['side', {...SIT, a1: 160, a2: 5}, {...SIT, a1: 5, a2: 5}, 'machine-handle'],
  pushup:      ['side', {anchor: 'hip', hx: 92, hy: 152, t: 78, l1: 262, l2: 262, f: 180, a1: 210, a2: 150}, {anchor: 'hip', hx: 92, hy: 140, t: 78, l1: 264, l2: 264, f: 180, a1: 170, a2: 175}, 'floor'],
  dips:        ['side', {anchor: 'hip', hx: 100, hy: 142, t: 18, l1: 200, l2: 160, f: 130, a1: 215, a2: 160}, {anchor: 'hip', hx: 100, hy: 122, t: 10, l1: 195, l2: 160, f: 130, a1: 182, a2: 180}, 'bars'],
  fly:         ['front', {a1: 90, a2: 90, ra: 1, rf: 1}, {a1: 90, a2: 90, ra: .35, rf: .25}, 'machine-arms'],
  flyCable:    ['front', {a1: 120, a2: 120}, {a1: 25, a2: 15}, 'cable-high-front'],
  flyLow:      ['front', {a1: 35, a2: 30}, {a1: 120, a2: 125, ra: .6, rf: .5}, 'cable-low-front'],
  reverseFly:  ['front', {a1: 90, a2: 90, ra: .35, rf: .25}, {a1: 90, a2: 90}, 'machine-arms'],
  lateral:     ['front', {a1: 12, a2: 14}, {a1: 88, a2: 92}, 'db'],
  lateralCable:['front', {a1: -15, a2: -12}, {a1: 85, a2: 90}, 'cable-low-front'],
  yRaise:      ['front', {a1: 30, a2: 30}, {a1: 145, a2: 150}, 'cable-low-front'],
  frontRaise:  ['side', {...STAND, a1: 180, a2: 180}, {...STAND, a1: 90, a2: 90}, 'db'],
  pulldown:    ['front', {a1: 165, a2: 178, hy: 145}, {a1: 80, a2: 175, hy: 145, rf: .9}, 'cable-high-front'],
  pullup:      ['front', {a1: 168, a2: 178, hy: 160}, {a1: 75, a2: 175, hy: 124}, 'bar-high'],
  keenanFront: ['front', {a1: 150, a2: 60, hy: 145}, {a1: 25, a2: 120, hy: 145}, 'cable-high-front'],
  keenanSag:   ['side', {...STAND, a1: 15, a2: 105}, {...STAND, a1: 180, a2: 95}, 'cable-high'],
  pullover:    ['side', {...LIE, a1: 280, a2: 278}, {...LIE, a1: 15, a2: 15}, 'db', 'bench'],
  pulloverCable:['side', {...STAND, s1: 10, s2: 350, t: 40, a1: 45, a2: 48}, {...STAND, s1: 10, s2: 350, t: 40, a1: 175, a2: 178}, 'cable-high'],
  row:         ['side', {...SIT, t: 0, a1: 95, a2: 95}, {...SIT, t: 0, a1: 210, a2: 110}, 'cable-mid'],
  rowChest:    ['side', {...STAND, s1: 10, s2: 0, t: 45, a1: 160, a2: 160}, {...STAND, s1: 10, s2: 0, t: 45, a1: 235, a2: 165}, 'db', 'bench-incline-front'],
  rowBent:     ['side', {...STAND, s1: 15, s2: 345, t: 70, a1: 180, a2: 180}, {...STAND, s1: 15, s2: 345, t: 70, a1: 235, a2: 175}, 'bar'],
  shrug:       ['side', {...STAND, a1: 180, a2: 180}, {...STAND, a1: 180, a2: 180, shy: -7}, 'db'],
  kelso:       ['side', {...STAND, s1: 10, s2: 0, t: 45, a1: 160, a2: 160}, {...STAND, s1: 10, s2: 0, t: 45, a1: 172, a2: 172, shx: -5}, 'db', 'bench-incline-front'],
  facePull:    ['side', {...STAND, a1: 90, a2: 90}, {...STAND, a1: 100, a2: 10}, 'cable-mid'],
  extRot:      ['front', {a1: 6, a2: -90, rf: .9}, {a1: 6, a2: 90, rf: .9}, 'cable-mid-front'],
  intRot:      ['front', {a1: 6, a2: 90, rf: .9}, {a1: 6, a2: -90, rf: .9}, 'cable-mid-front'],
  scaption:    ['front', {a1: 10, a2: 10}, {a1: 85, a2: 85}, 'db'],
  punch:       ['side', {...STAND, a1: 90, a2: 90}, {...STAND, a1: 90, a2: 90, shx: 7}, 'cable-mid-back'],
  squat:       ['side', {...STAND, s1: 0, s2: 0, t: 0, a1: 150, a2: 60}, {...STAND, s1: 32, s2: 275, t: 32, a1: 150, a2: 60}, 'bar-back'],
  squatMachine:['side', {...STAND, s1: 10, s2: 5, t: -10, a1: 160, a2: 20}, {...STAND, s1: 40, s2: 275, t: 5, a1: 160, a2: 20}, 'machine-pad-back'],
  legPress:    ['side', {anchor: 'hip', hx: 72, hy: 150, t: 310, l1: 20, l2: 110, f: 20, a1: 160, a2: 120}, {anchor: 'hip', hx: 72, hy: 150, t: 310, l1: 55, l2: 55, f: 55, a1: 160, a2: 120}, 'sled'],
  lunge:       ['side', {...STAND, s1: 0, s2: 0, t: 0, a1: 180, a2: 180}, {...STAND, s1: 25, s2: 280, t: 8, a1: 180, a2: 180}, 'db', 'rear-leg'],
  stepUp:      ['side', {...STAND, fy: 166, s1: 25, s2: 290, t: 15, a1: 180, a2: 180}, {...STAND, fy: 166, s1: 0, s2: 0, t: 0, a1: 180, a2: 180}, 'db', 'box'],
  legExt:      ['side', {...SIT, t: -30, l1: 90, l2: 185}, {...SIT, t: -30, l1: 88, l2: 95}, 'machine-pad-shin'],
  legCurlSeat: ['side', {...SIT, t: 0, l1: 90, l2: 92}, {...SIT, t: 0, l1: 90, l2: 205}, 'machine-pad-heel'],
  legCurlLie:  ['side', {...PRONE, l2: 90}, {...PRONE, l2: 10}, 'machine-pad-heel'],
  nordic:      ['side', {anchor: 'foot', fx: 140, fy: 182, s1: 270, s2: 0, t: 0, f: 0, a1: 160, a2: 160}, {anchor: 'foot', fx: 140, fy: 182, s1: 270, s2: 60, t: 60, f: 0, a1: 120, a2: 120}, 'none', 'ankle-hold'],
  revNordic:   ['side', {anchor: 'foot', fx: 70, fy: 182, s1: 90, s2: 0, t: 0, f: 180, a1: 180, a2: 180}, {anchor: 'foot', fx: 70, fy: 182, s1: 90, s2: 320, t: 320, f: 180, a1: 160, a2: 160}, 'none'],
  rdl:         ['side', {...STAND, s1: 5, s2: 0, t: 0, a1: 180, a2: 180}, {...STAND, s1: 8, s2: 345, t: 80, a1: 180, a2: 180}, 'bar'],
  goodMorning: ['side', {...STAND, s1: 5, s2: 0, t: 0, a1: 150, a2: 60}, {...STAND, s1: 8, s2: 345, t: 80, a1: 150, a2: 60}, 'bar-back'],
  hyperext:    ['side', {anchor: 'foot', fx: 70, fy: 176, s1: 45, s2: 45, t: 120, f: 135, a1: 180, a2: 180}, {anchor: 'foot', fx: 70, fy: 176, s1: 45, s2: 45, t: 45, f: 135, a1: 150, a2: 60}, 'db', 'pad-hyper'],
  pullThrough: ['side', {...STAND, s1: 5, s2: 345, t: 75, a1: 200, a2: 200}, {...STAND, s1: 0, s2: 0, t: 0, a1: 170, a2: 170}, 'cable-low-back'],
  hipThrust:   ['side', {anchor: 'foot', fx: 140, fy: 182, s1: 345, s2: 255, t: 275, f: 90, a1: 180, a2: 120}, {anchor: 'foot', fx: 140, fy: 182, s1: 5, s2: 272, t: 268, f: 90, a1: 180, a2: 120}, 'bar-hip', 'bench-back'],
  glKick:      ['side', {...STAND, t: 25, s1: 0, s2: 0, a1: 140, a2: 140}, {...STAND, t: 25, s1: 0, s2: 0, l1: 210, a1: 140, a2: 140}, 'cable-low', 'kick'],
  abduction:   ['front', {l1: 4, l2: 4, a1: 20, a2: 20}, {l1: 28, l2: 28, a1: 20, a2: 20}, 'machine-pad-knee'],
  adduction:   ['front', {l1: 35, l2: 35, a1: 20, a2: 20}, {l1: 4, l2: 4, a1: 20, a2: 20}, 'machine-pad-knee'],
  cossack:     ['front', {l1: 30, l2: 30, hy: 132}, {l1: 55, l2: 15, hy: 150}, 'none'],
  calf:        ['side', {...STAND, a1: 180, a2: 180, f: 90}, {...STAND, fy: 180, a1: 180, a2: 180, f: 130}, 'step'],
  calfSeated:  ['side', {...SIT, l2: 180, f: 90}, {...SIT, hy: 134, l2: 180, f: 125}, 'machine-pad-knee'],
  crunch:      ['side', {anchor: 'foot', fx: 70, fy: 182, s1: 90, s2: 0, t: 0, f: 180, a1: 30, a2: 160}, {anchor: 'foot', fx: 70, fy: 182, s1: 90, s2: 0, t: 70, h: 20, f: 180, a1: 110, a2: 220}, 'cable-high'],
  crunchMachine:['side', {...SIT, t: -5, a1: 30, a2: 160}, {...SIT, t: 45, h: 15, a1: 90, a2: 200}, 'machine-handle'],
  legRaise:    ['side', {anchor: 'hip', hx: 100, hy: 128, t: 0, l1: 180, l2: 180, f: 90, a1: 0, a2: 0}, {anchor: 'hip', hx: 100, hy: 128, t: 5, l1: 80, l2: 150, f: 80, a1: 0, a2: 0}, 'bar-high-hands'],
  revCrunch:   ['side', {...LIE, l1: 60, l2: 150}, {...LIE, l1: 10, l2: 90}, 'bench'],
  abWheel:     ['side', {anchor: 'foot', fx: 70, fy: 182, s1: 90, s2: 30, t: 40, f: 180, a1: 160, a2: 160}, {anchor: 'foot', fx: 70, fy: 182, s1: 90, s2: 70, t: 82, f: 180, a1: 95, a2: 95}, 'wheel'],
  twist:       ['front', {a1: 40, a2: 40, hx: -3}, {a1: 40, a2: 40, hx: 3, shy: 0}, 'machine-handle', 'twist'],
  sideBend:    ['front', {a1: 4, a2: 4, hx: 0}, {a1: 4, a2: 4, hx: -9, shy: 4}, 'db', 'bend'],
  plank:       ['side', {anchor: 'hip', hx: 100, hy: 150, t: 82, l1: 262, l2: 262, f: 180, a1: 180, a2: 90}, {anchor: 'hip', hx: 100, hy: 148, t: 82, l1: 262, l2: 262, f: 180, a1: 180, a2: 90}, 'floor'],
  neckFlex:    ['side', {...LIE, h: -30, a1: 120, a2: 60}, {...LIE, h: 40, a1: 120, a2: 60}, 'plate-head'],
  neckExt:     ['side', {...STAND, s1: 5, s2: 0, t: 35, h: 35, a1: 160, a2: 160}, {...STAND, s1: 5, s2: 0, t: 35, h: -40, a1: 160, a2: 160}, 'harness'],
  neckSide:    ['front', {a1: 6, a2: 6, hx: 0}, {a1: 6, a2: 6, hx: 6}, 'band-head'],
  wristCurl:   ['side', {...SIT, t: 20, a1: 150, a2: 95, w: 150}, {...SIT, t: 20, a1: 150, a2: 95, w: 50}, 'db'],
  wristExt:    ['side', {...SIT, t: 20, a1: 150, a2: 95, w: 40}, {...SIT, t: 20, a1: 150, a2: 95, w: 130}, 'db'],
  hammer:      ['side', {...STAND, a1: 180, a2: 180}, {...STAND, a1: 172, a2: 30}, 'db-neutral'],
  farmer:      ['side', {...STAND, a1: 180, a2: 180}, {...STAND, s1: 8, s2: 352, a1: 182, a2: 182}, 'db', 'walk'],
};
/* asigna un patrón por nombre (y por músculo si no hay coincidencia) */
const RULES = [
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
const BY_MUSCLE = {pecho: 'press', dorsales: 'pulldown', 'espalda-media': 'row', deltoides: 'lateral', biceps: 'curl', triceps: 'triPush', antebrazo: 'wristCurl', cuadriceps: 'squat', isquios: 'legCurlSeat', gluteos: 'hipThrust', aductores: 'adduction', pantorrillas: 'calf', abdomen: 'crunch', manguito: 'extRot', serrato: 'punch', cuello: 'neckSide'};
function patternOf(name, muscle){ for(const [re, k] of RULES) if(re.test(name)) return k; return BY_MUSCLE[muscle] || 'curl'; }

/* ---- dibujo ---- */
const MUSCLE_SEG = {
  pecho: ['chest'], dorsales: ['lat'], 'espalda-media': ['upperback'], deltoides: ['delt'], biceps: ['arm-front'], triceps: ['arm-back'],
  antebrazo: ['fore'], cuadriceps: ['thigh-front'], isquios: ['thigh-back'], gluteos: ['glute'], aductores: ['thigh-inner'], pantorrillas: ['calf'],
  abdomen: ['abs'], manguito: ['delt'], serrato: ['ribs'], cuello: ['neck'],
};
const seg = (a, b, w, c, extra = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const off = (a, b, d) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [[a[0] + dy / n * d, a[1] - dx / n * d], [b[0] + dy / n * d, b[1] - dx / n * d]]; };
const shrink = (a, b, k1, k2) => [[a[0] + (b[0] - a[0]) * k1, a[1] + (b[1] - a[1]) * k1], [a[0] + (b[0] - a[0]) * k2, a[1] + (b[1] - a[1]) * k2]];
function hlSide(J, m, C){
  const out = [], hl = (a, b, d, w) => { const [p, q] = off(a, b, d); out.push(seg(p, q, w, C.hl, 'opacity=".9"')); };
  for(const s of MUSCLE_SEG[m] || []){
    if(s === 'chest'){ const [a, b] = shrink(J.hip, J.sh, .62, .95); hl(a, b, -7, 9); }
    if(s === 'abs'){ const [a, b] = shrink(J.hip, J.sh, .12, .58); hl(a, b, -7, 8); }
    if(s === 'lat'){ const [a, b] = shrink(J.hip, J.sh, .35, .85); hl(a, b, 7, 9); }
    if(s === 'upperback'){ const [a, b] = shrink(J.hip, J.sh, .7, 1); hl(a, b, 7, 10); }
    if(s === 'ribs'){ const [a, b] = shrink(J.hip, J.sh, .5, .78); out.push(seg(a, b, 7, C.hl, 'opacity=".85"')); }
    if(s === 'glute'){ const [a, b] = shrink(J.hip, J.sh, 0, .16); hl(a, b, 8, 11); }
    if(s === 'delt'){ out.push(`<circle cx="${J.shoulder[0].toFixed(1)}" cy="${J.shoulder[1].toFixed(1)}" r="7.5" fill="${C.hl}" opacity=".9"/>`); }
    if(s === 'arm-front'){ const [a, b] = shrink(J.shoulder, J.elbow, .15, .9); hl(a, b, 3.2, 6); }
    if(s === 'arm-back'){ const [a, b] = shrink(J.shoulder, J.elbow, .15, .9); hl(a, b, -3.2, 6); }
    if(s === 'fore'){ const [a, b] = shrink(J.elbow, J.wrist, .05, .8); out.push(seg(a, b, 8, C.hl, 'opacity=".85"')); }
    if(s === 'thigh-front'){ const [a, b] = shrink(J.hip, J.knee, .12, .9); hl(a, b, 4, 8); }
    if(s === 'thigh-back'){ const [a, b] = shrink(J.hip, J.knee, .12, .9); hl(a, b, -4, 8); }
    if(s === 'thigh-inner'){ const [a, b] = shrink(J.hip, J.knee, .1, .7); out.push(seg(a, b, 9, C.hl, 'opacity=".8"')); }
    if(s === 'calf'){ const [a, b] = shrink(J.knee, J.ankle, .1, .6); hl(a, b, -3.5, 8); }
    if(s === 'neck'){ out.push(seg(J.sh, J.neck, 9, C.hl, 'opacity=".9"')); }
  }
  return out.join('');
}
function equipSide(J, eq, pose, C){
  const o = [], g = C.eq, hand = J.wrist;
  const db = (p, vert) => vert ? `<rect x="${(p[0] - 3).toFixed(1)}" y="${(p[1] - 9).toFixed(1)}" width="6" height="18" rx="2" fill="${g}"/>` : `<rect x="${(p[0] - 9).toFixed(1)}" y="${(p[1] - 3).toFixed(1)}" width="18" height="6" rx="2" fill="${g}"/><rect x="${(p[0] - 11).toFixed(1)}" y="${(p[1] - 6).toFixed(1)}" width="4" height="12" rx="1.5" fill="${g}"/><rect x="${(p[0] + 7).toFixed(1)}" y="${(p[1] - 6).toFixed(1)}" width="4" height="12" rx="1.5" fill="${g}"/>`;
  const cable = (to) => o.push(seg(hand, to, 1.6, C.cable, 'stroke-dasharray="3 2"'), `<circle cx="${to[0]}" cy="${to[1]}" r="4" fill="none" stroke="${C.cable}" stroke-width="1.6"/>`);
  if(eq === 'db') o.push(db(hand));
  if(eq === 'db-neutral') o.push(db(hand, true));
  if(eq === 'bar' || eq === 'bar-back' || eq === 'bar-hip'){ const p = eq === 'bar-back' ? J.sh : eq === 'bar-hip' ? J.hip : hand; o.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="9" fill="none" stroke="${g}" stroke-width="3"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.5" fill="${g}"/>`); }
  if(eq === 'cable-high') cable([172, 18]);
  if(eq === 'cable-low') cable([178, 182]);
  if(eq === 'cable-mid') cable([182, 100]);
  if(eq === 'cable-low-back') cable([22, 182]);
  if(eq === 'cable-mid-back') cable([20, 100]);
  if(eq === 'machine-handle') o.push(`<rect x="${(hand[0] - 5).toFixed(1)}" y="${(hand[1] - 5).toFixed(1)}" width="10" height="10" rx="3" fill="${g}"/>`);
  if(eq === 'machine-pad-shin' || eq === 'machine-pad-heel'){ const p = eq === 'machine-pad-shin' ? shrink(J.knee, J.ankle, .85, .85)[0] : J.ankle; o.push(`<circle cx="${p[0].toFixed(1)}" cy="${(p[1] + (eq === 'machine-pad-heel' ? 0 : 0)).toFixed(1)}" r="6" fill="${g}" opacity=".8"/>`); }
  if(eq === 'machine-pad-back') o.push(seg(shrink(J.hip, J.sh, .2, .2)[0], J.sh, 6, g, 'opacity=".5"'), `<circle cx="${J.sh[0].toFixed(1)}" cy="${J.sh[1].toFixed(1)}" r="5" fill="${g}"/>`);
  if(eq === 'machine-pad-knee') o.push(`<circle cx="${J.knee[0].toFixed(1)}" cy="${(J.knee[1] - 7).toFixed(1)}" r="5" fill="${g}"/>`);
  if(eq === 'plate-head') o.push(`<circle cx="${J.head[0].toFixed(1)}" cy="${(J.head[1] - 4).toFixed(1)}" r="6" fill="none" stroke="${g}" stroke-width="3"/>`);
  if(eq === 'harness') o.push(seg(J.head, [J.head[0] + 4, J.head[1] + 40], 1.6, C.cable, 'stroke-dasharray="3 2"'), db([J.head[0] + 4, J.head[1] + 44], true));
  if(eq === 'sled') o.push(seg(go(J.toe, 120, 30), go(J.toe, 300, 10), 5, g));
  if(eq === 'step') o.push(`<rect x="${(J.ankle[0] - 4).toFixed(1)}" y="${(J.ankle[1] + 2).toFixed(1)}" width="26" height="8" rx="2" fill="${g}" opacity=".7"/>`);
  if(eq === 'bars') o.push(seg([hand[0] - 14, hand[1]], [hand[0] + 14, hand[1]], 4, g));
  if(eq === 'bar-high-hands') o.push(seg([hand[0] - 20, hand[1] - 2], [hand[0] + 20, hand[1] - 2], 4, g));
  if(eq === 'wheel') o.push(`<circle cx="${hand[0].toFixed(1)}" cy="${(hand[1] + 3).toFixed(1)}" r="7" fill="none" stroke="${g}" stroke-width="3"/>`);
  return o.join('');
}
function propsSide(J, extra, C){
  const g = C.prop, o = [];
  if(extra === 'bench') o.push(`<rect x="30" y="${(J.hip[1] + 5).toFixed(1)}" width="125" height="7" rx="3" fill="${g}"/><rect x="42" y="${(J.hip[1] + 12).toFixed(1)}" width="5" height="50" fill="${g}"/><rect x="140" y="${(J.hip[1] + 12).toFixed(1)}" width="5" height="50" fill="${g}"/>`);
  if(extra === 'bench-incline') o.push(seg([J.hip[0] - 4, J.hip[1] + 8], [J.sh[0] - 8, J.sh[1] + 4], 7, g));
  if(extra === 'bench-incline-front') o.push(seg([J.hip[0] + 6, J.hip[1] + 6], [J.sh[0] + 9, J.sh[1] + 6], 7, g));
  if(extra === 'bench-back') o.push(`<rect x="${(J.sh[0] - 22).toFixed(1)}" y="${(J.sh[1] + 2).toFixed(1)}" width="26" height="30" rx="3" fill="${g}"/>`);
  if(extra === 'pad-preacher') o.push(seg([J.shoulder[0] + 4, J.shoulder[1] + 10], [J.elbow[0] + 2, J.elbow[1] + 6], 8, g));
  if(extra === 'pad-hyper') o.push(seg([J.hip[0] - 10, J.hip[1] + 6], [J.hip[0] + 6, J.hip[1] - 4], 8, g));
  if(extra === 'box') o.push(`<rect x="${(J.ankle[0] - 16).toFixed(1)}" y="${(J.ankle[1] + 2).toFixed(1)}" width="40" height="${(186 - J.ankle[1]).toFixed(1)}" rx="2" fill="${g}"/>`);
  if(extra === 'ankle-hold') o.push(`<circle cx="${J.toe[0].toFixed(1)}" cy="${(J.toe[1] - 5).toFixed(1)}" r="4" fill="${g}"/>`);
  return o.join('');
}
function bodySide(J, C){
  const b = C.body, w = 9;
  return [seg(J.hip, J.knee, w + 2, b), seg(J.knee, J.ankle, w, b), seg(J.ankle, J.toe, 5, b),
    seg(J.hip, J.sh, w + 5, b), seg(J.sh, J.neck, 6, b), `<circle cx="${J.head[0].toFixed(1)}" cy="${J.head[1].toFixed(1)}" r="8.5" fill="${b}"/>`,
    seg(J.shoulder, J.elbow, w, b), seg(J.elbow, J.wrist, w - 1.5, b), seg(J.wrist, J.hand, 5, b)].join('');
}
function bodyFront(F, C, m){
  const b = C.body, o = [], hl = C.hl;
  for(const s of [F.R, F.Lf]){ o.push(seg(s.hp, s.k, 10, b), seg(s.k, s.an, 8.5, b), seg(s.sh, s.el, 8.5, b), seg(s.el, s.wr, 7, b)); }
  o.push(seg([F.pelvis[0], F.pelvis[1]], [F.neck[0], F.neck[1] + 6], 26, b), seg(F.neck, [F.neck[0], F.neck[1] - 4], 7, b), `<circle cx="${F.head[0].toFixed(1)}" cy="${F.head[1].toFixed(1)}" r="9" fill="${b}"/>`);
  const both = f => [F.R, F.Lf].forEach(f);
  if(m === 'deltoides' || m === 'manguito') both(s => o.push(`<circle cx="${s.sh[0].toFixed(1)}" cy="${s.sh[1].toFixed(1)}" r="7" fill="${hl}" opacity=".9"/>`));
  if(m === 'dorsales') both(s => o.push(seg([s.sh[0] - (s.sh[0] - 100) * .3, s.sh[1] + 8], [s.hp[0] + (s.sh[0] - 100) * .2, s.hp[1] - 14], 7, hl, 'opacity=".85"')));
  if(m === 'pecho') o.push(seg([88, F.chest[1]], [112, F.chest[1]], 9, hl, 'opacity=".9"'));
  if(m === 'serrato') both(s => o.push(seg([s.sh[0], s.sh[1] + 14], [s.sh[0] - (s.sh[0] - 100) * .1, s.sh[1] + 26], 6, hl, 'opacity=".85"')));
  if(m === 'espalda-media') o.push(seg([90, F.neck[1] + 6], [110, F.neck[1] + 6], 8, hl, 'opacity=".9"'));
  if(m === 'abdomen') o.push(seg([100, F.chest[1] + 10], [100, F.pelvis[1] - 4], 14, hl, 'opacity=".8"'));
  if(m === 'gluteos') both(s => o.push(`<circle cx="${(s.hp[0] + (s.hp[0] - 100) * .6).toFixed(1)}" cy="${(s.hp[1] - 2).toFixed(1)}" r="6" fill="${hl}" opacity=".9"/>`));
  if(m === 'aductores') both(s => { const [a, q] = shrink(s.hp, s.k, .1, .7); o.push(seg([a[0] - (s.hp[0] - 100) * .3, a[1]], [q[0] - (s.hp[0] - 100) * .3, q[1]], 6, hl, 'opacity=".9"')); });
  if(m === 'cuello') o.push(seg(F.neck, [F.neck[0], F.neck[1] - 4], 9, hl));
  if(m === 'triceps' || m === 'biceps') both(s => o.push(seg(s.sh, s.el, 5, hl, 'opacity=".9"')));
  return o.join('');
}
function equipFront(F, eq, C){
  const o = [], g = C.eq;
  for(const s of [F.R, F.Lf]){
    const h = s.wr, side = s === F.R ? 1 : -1;
    if(eq === 'db') o.push(`<rect x="${(h[0] - 3).toFixed(1)}" y="${(h[1] - 8).toFixed(1)}" width="6" height="16" rx="2" fill="${g}"/>`);
    if(eq === 'cable-high-front') o.push(seg(h, [100 + side * 80, 14], 1.6, C.cable, 'stroke-dasharray="3 2"'));
    if(eq === 'cable-low-front') o.push(seg(h, [100 - side * 70, 186], 1.6, C.cable, 'stroke-dasharray="3 2"'));
    if(eq === 'cable-mid-front') o.push(seg(h, [100 - side * 90, h[1]], 1.6, C.cable, 'stroke-dasharray="3 2"'));
    if(eq === 'machine-arms' || eq === 'machine-handle') o.push(`<rect x="${(h[0] - 4).toFixed(1)}" y="${(h[1] - 10).toFixed(1)}" width="8" height="20" rx="3" fill="${g}" opacity=".85"/>`);
    if(eq === 'machine-pad-knee') o.push(`<circle cx="${(s.k[0] + side * 6).toFixed(1)}" cy="${s.k[1].toFixed(1)}" r="5" fill="${g}"/>`);
  }
  if(eq === 'bar-high') o.push(seg([30, F.R.wr[1] - 3], [170, F.R.wr[1] - 3], 4, g));
  if(eq === 'cable-high-front' && Math.abs(F.R.wr[0] - F.Lf.wr[0]) < 90) o.push(seg([F.Lf.wr[0] - 6, F.Lf.wr[1]], [F.R.wr[0] + 6, F.R.wr[1]], 4, g));
  if(eq === 'band-head') o.push(seg(F.head, [175, F.head[1]], 1.6, C.cable, 'stroke-dasharray="3 2"'));
  return o.join('');
}
const COLORS = () => { const css = getComputedStyle(document.documentElement), v = (k, d) => (css.getPropertyValue(k) || '').trim() || d;
  return {body: v('--fig-body', '#9fb3a7'), hl: v('--fig-hl', '#ff7a45'), eq: v('--fig-eq', '#c9a86a'), cable: v('--fig-cable', '#8fb8ff'), prop: v('--fig-prop', 'rgba(150,170,160,.35)'), floor: v('--fig-floor', 'rgba(150,170,160,.4)')}; };
function frameSVG(spec, k, C){
  const [view, A, B, eq, extra] = spec, p = mix(A, B, k);
  let body;
  if(view === 'front'){ const F = solveFront(p); body = bodyFront(F, C, spec.m) + equipFront(F, eq, C); }
  else { const J = solve(p); body = propsSide(J, extra, C) + bodySide(J, C) + hlSide(J, spec.m, C) + equipSide(J, eq, p, C); }
  return `<line x1="10" y1="188" x2="190" y2="188" stroke="${C.floor}" stroke-width="2"/>${body}`;
}
/* flecha de dirección: del punto principal al inicio hacia el final */
function arrowSVG(spec, C){
  const [view, A, B] = spec; let a, b;
  if(view === 'front'){ const F1 = solveFront(A), F2 = solveFront(B); a = F1.R.wr; b = F2.R.wr; }
  else { const J1 = solve(A), J2 = solve(B); const pick = J => (Math.hypot(J1.hand[0] - J2.hand[0], J1.hand[1] - J2.hand[1]) > 12 ? J.hand : Math.hypot(J1.ankle[0] - J2.ankle[0], J1.ankle[1] - J2.ankle[1]) > 10 ? J.ankle : J.sh); a = pick(J1); b = pick(J2); }
  if(Math.hypot(b[0] - a[0], b[1] - a[1]) < 8) return '';
  const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .25, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .25;
  return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="${C.hl}" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#fig-arrow)" opacity=".75"/>`;
}
function specFor(name, muscle){ const k = patternOf(name, muscle), s = P[k].slice(); s.m = muscle; s.key = k; return s; }
/* svg estático (inicio + fin en transparencia) */
function staticSVG(name, muscle, opts = {}){
  const C = COLORS(), s = specFor(name, muscle);
  return `<svg viewBox="0 0 200 196" class="fig" role="img" aria-label="Ejecución de ${String(name).replace(/"/g, '')}" width="${opts.w || 200}" height="${opts.h || 196}">
    <defs><marker id="fig-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.hl}"/></marker></defs>
    <g opacity=".28">${frameSVG(s, 0, C)}</g><g class="fig-live">${frameSVG(s, 1, C)}</g>${arrowSVG(s, C)}</svg>`;
}
/* animación: va y viene entre las dos posiciones; se pausa fuera de pantalla */
const live = new Set();
let raf = 0;
function tick(t){
  raf = 0; const C = live.size ? COLORS() : null;
  for(const el of live){ if(!el.isConnected){ live.delete(el); continue; } if(!el._vis) continue;
    const s = el._spec, ph = ((t + el._off) % 2600) / 2600, k = ph < .45 ? ease(ph / .45) : ph < .55 ? 1 : ph < .95 ? 1 - ease((ph - .55) / .4) : 0;
    el.querySelector('.fig-live').innerHTML = frameSVG(s, k, C); }
  if(live.size) raf = requestAnimationFrame(tick);
}
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => es.forEach(e => { e.target._vis = e.isIntersecting; if(e.isIntersecting && !raf) raf = requestAnimationFrame(tick); }), {rootMargin: '100px'}) : null;
function animate(container){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  container.querySelectorAll('[data-fig]').forEach(el => {
    if(el._spec) return;
    const s = specFor(el.dataset.fig, el.dataset.m); el._spec = s; el._off = Math.random() * 1200;
    el.innerHTML = staticSVG(el.dataset.fig, el.dataset.m);
    if(reduce) return;
    el.querySelector('g[opacity]')?.setAttribute('opacity', '.16');
    live.add(el); if(io) io.observe(el); else el._vis = true;
  });
  if(live.size && !raf) raf = requestAnimationFrame(tick);
}
/* curva de resistencia: dónde es más pesado el ejercicio */
function curveSVG(curve, C){
  C = C || COLORS();
  const f = {abajo: x => 1 - .75 * x, medio: x => .35 + .65 * Math.sin(Math.PI * x), arriba: x => .25 + .75 * x, constante: () => .7}[curve] || (() => .6);
  const pts = Array.from({length: 21}, (_, i) => { const x = i / 20; return [8 + x * 104, 34 - f(x) * 26]; });
  return `<svg viewBox="0 0 120 44" class="curve" role="img" aria-label="Curva de resistencia: ${curve}"><path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${C.hl}" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="8" y1="36" x2="112" y2="36" stroke="${C.floor}"/><text x="8" y="43" font-size="6.5" fill="currentColor" opacity=".7">estirado</text><text x="112" y="43" font-size="6.5" text-anchor="end" fill="currentColor" opacity=".7">acortado</text></svg>`;
}
root.SBLFigures = {patternOf, staticSVG, animate, curveSVG, PATTERNS: Object.keys(P)};
})(typeof window !== 'undefined' ? window : globalThis);
