/* Grey~Spell — motor y app. Seis cursos, todo en este navegador (localStorage). */
(function () {
'use strict';
const GS = window.GS, GSM = window.GSM;

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/ ([?!;:»])/g, '\u00a0$1').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Number(n).toLocaleString('es-MX');
const wpick = list => { const tot = list.reduce((s, x) => s + Math.max(0, x[1]), 0); if (tot <= 0) return null; let r = Math.random() * tot; for (const x of list) { r -= Math.max(0, x[1]); if (r <= 0) return x[0]; } return list[list.length - 1][0]; };
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= cursos ================= */
const CYR = 'й ц у к е н г ш щ з х ъ ф ы в а п р о л д ж э я ч с м и т ь б ю ё'.split(' ');
const META = {
  fr: { id: 'fr', name: 'Francés', adj: 'francés', flag: '🇫🇷', voice: 'fr-FR', keys: 'é è ê à â ç î ï ô û ù ë œ'.split(' '), arts: [['le', 'la'], ['un', 'une']], art: /^(le|la|les|l'|un|une|des|du|de la|de l')\s*/, hi: [['Bonjour !', '¡Hola!'], ['Allez, on y va !', '¡Vamos!'], ['Magnifique !', '¡Magnífico!'], ['Oh là là !', '¡Ay, caramba!'], ['Tu es génial !', '¡Eres genial!']] },
  pt: { id: 'pt', name: 'Portugués', adj: 'portugués', flag: '🇧🇷', voice: 'pt-BR', keys: 'á à â ã é ê í ó ô õ ú ç'.split(' '), arts: [['o', 'a'], ['um', 'uma']], art: /^(o|a|os|as|um|uma|uns|umas)\s+/, hi: [['Olá!', '¡Hola!'], ['Vamos lá!', '¡Vamos!'], ['Que legal!', '¡Qué padre!'], ['Beleza!', '¡Órale!'], ['Você é demais!', '¡Eres lo máximo!']] },
  sv: { id: 'sv', name: 'Sueco', adj: 'sueco', flag: '🇸🇪', voice: 'sv-SE', keys: 'å ä ö é'.split(' '), arts: [['en', 'ett']], art: /^(en|ett)\s+/, hi: [['Hej!', '¡Hola!'], ['Bra jobbat!', '¡Buen trabajo!'], ['Fika?', '¿Un cafecito?'], ['Lagom!', '¡Lo justo!'], ['Heja!', '¡Ánimo!']] },
  ru: { id: 'ru', name: 'Ruso', adj: 'ruso', flag: '🇷🇺', voice: 'ru-RU', keys: CYR, cyr: true, arts: [], art: /^$/, hi: [['Привет!', '¡Hola!'], ['Молодец!', '¡Bien hecho!'], ['Давай!', '¡Dale!'], ['Ура!', '¡Hurra!'], ['Отлично!', '¡Excelente!']] },
  de: { id: 'de', name: 'Alemán', adj: 'alemán', flag: '🇩🇪', voice: 'de-DE', keys: 'ä ö ü ß'.split(' '), arts: [['der', 'die', 'das']], art: /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)\s+/, gl: ['masculino · der', 'femenino · die', 'neutro · das'], gq: '¿Der, die o das?', hi: [['Hallo!', '¡Hola!'], ["Los geht's!", '¡Vámonos!'], ['Super gemacht!', '¡Súper bien hecho!'], ['Wunderbar!', '¡Maravilloso!'], ['Du schaffst das!', '¡Tú puedes!']] },
  en: { id: 'en', name: 'Inglés', adj: 'inglés', flag: '🇺🇸', voice: 'en-US', keys: [], arts: [], art: /^(the|a|an)\s+/, ex: expandEn, hi: [['Hello!', '¡Hola!'], ["Let's go!", '¡Vamos!'], ['Awesome!', '¡Increíble!'], ['Nailed it!', '¡Lo clavaste!'], ['You got this!', '¡Tú puedes!']] }
};
META.sv.gl = ['en-ord', 'ett-ord']; META.sv.gq = '¿En o ett?';
const CIDS = ['fr', 'pt', 'sv', 'ru', 'de', 'en'];
CIDS.forEach(id => { if (window.GSF) META[id].flag = window.GSF(id); });
/* Tema por curso: mascota (cuerpo, cara, sombrero) y color de acento de la app. Claro / oscuro. */
const THEME = {
  fr: { pet: 'Grisou', body: ['#9CA2AD', '#A9AFBA'], dark: ['#737A86', '#7E8592'], face: 'stache', hat: null, acc: [['#123C9C', '#0C2A70', '#E3EAFB'], ['#9DB9FF', '#6B8EE8', '#1F2C55']] },
  pt: { pet: 'Verdinho', body: ['#3FAF6E', '#4FC07E'], dark: ['#2A7F4F', '#33905C'], face: 'smile', hat: 'straw', acc: [['#0A6B45', '#06553A', '#DDF1E7'], ['#63D6A3', '#3BA878', '#123527']] },
  sv: { pet: 'Blåbär', body: ['#5B8BD6', '#6C9AE2'], dark: ['#3D67AA', '#4673B8'], face: 'beard', hat: 'viking', acc: [['#155FA6', '#0A4480', '#DFECF9'], ['#86BFF8', '#5795D4', '#16304E']] },
  ru: { pet: 'Misha', body: ['#D25A4E', '#DD6A5E'], dark: ['#9E3E35', '#A84A40'], face: 'cheeks', hat: 'ushanka', acc: [['#A81E27', '#8E1820', '#F9E3E3'], ['#FF958E', '#D4635D', '#401B22']] },
  de: { pet: 'Brezel', body: ['#C08A4E', '#CC965A'], dark: ['#8E6236', '#9A6C3E'], face: 'brows', hat: 'alpine', acc: [['#725400', '#573F00', '#FBF0C4'], ['#F2C800', '#C4A200', '#372F0C']] },
  en: { pet: 'Sunny', body: ['#F0A23B', '#F7B04C'], dark: ['#B9741F', '#C47F28'], face: 'grin', hat: 'phones', acc: [['#B0400A', '#8A3006', '#FBE8DD'], ['#FFA36B', '#D97B42', '#3D2416']] }
};
const SIGN = { fr: ['#0E2F8A', '#fff'], pt: ['#06553A', '#fff'], sv: ['#0A4480', '#fff'], ru: ['#8E1820', '#fff'], de: ['#F2C800', '#14171F', '#14171F', '#fff'], en: ['#16181D', '#fff'] };
const isDark = () => S.set.theme === 'dark' || (S.set.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
const PET = () => THEME[S.cur].pet;
const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const translit = s => s.replace(/[а-яё]/g, c => TR[c] ?? c).replace(/kh/g, 'h').replace(/shch/g, 'sch').replace(/j/g, 'y').replace(/iy\b/g, 'y').replace(/yy/g, 'y');

const norm = s => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss').replace(/ё/g, 'е')
  .replace(/\([^)]*\)/g, ' ').replace(/[.,!?¿¡;:«»"“”—–\-…]/g, ' ').replace(/\s+/g, ' ').trim();
/* Inglés: «I'm» = «I am», «don't» = «do not»… se aceptan ambas formas. */
const EN_C = [[/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bain't\b/g, 'is not'], [/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/'m\b/g, ' am'], [/'d\b/g, ' would'], [/\b(it|that|what|there|he|she|who|where|how|here)'s\b/g, '$1 is'], [/\bgonna\b/g, 'going to'], [/\bwanna\b/g, 'want to'], [/\bgotta\b/g, 'got to']];
function expandEn(s) { EN_C.forEach(([r, v]) => { s = s.replace(r, v); }); return s.replace(/\s+/g, ' ').trim(); }
const deacc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; const D = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) D[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) { D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1); } return D[m][n]; } /* con transposiciones: «bein» = «bien» a 1 */
const ESART = /^(el|la|los|las|lo|un|una|unos|unas)\s+/;
/* Calificación tolerante, al estilo Duolingo:
   mayúsculas, puntuación, espacios y apóstrofos no cuentan; sin acentos (francaise = française), con un error de dedo
   por palabra larga, o sin el artículo: es correcta y se muestra la forma exacta. Las palabras cortas (le/la, il/elle,
   der/die) sí deben ser exactas, porque cambian el sentido. Con «Modo riguroso» solo vale la respuesta exacta. */
const UML = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');
const flat = s => s.replace(/['\s]/g, '');
function typoOk(a, b) {
  const A = a.split(' '), B = b.split(' ');
  if (A.length !== B.length) { const L = flat(b).length; return L >= 6 && lev(flat(a), flat(b)) <= (L >= 14 ? 2 : 1); }
  let edits = 0;
  for (let k = 0; k < B.length; k++) {
    if (A[k] === B[k]) continue;
    const d = lev(A[k], B[k]), max = B[k].length >= 9 ? 2 : B[k].length >= 4 ? 1 : 0;
    if (d > max) return false; edits += d;
  }
  return edits > 0 && edits <= Math.max(1, Math.ceil(flat(b).length / 8));
}
function grade(input, answers, strict) {
  const Mm = META[cur()], xn = Mm.ex ? s => Mm.ex(norm(s)) : norm, a = xn(input); if (!a) return { ok: false };
  const N = answers.map(xn);
  if (N.includes(a)) return { ok: true };
  const T = Mm.cyr ? translit : (s => s);
  if (Mm.cyr) { const ta = translit(a); for (let i = 0; i < N.length; i++) if (translit(N[i]) === ta || translit(deacc(N[i])) === ta) return { ok: true, note: answers[i] }; }
  for (let i = 0; i < N.length; i++) if (flat(a) === flat(N[i])) return { ok: true, note: 'Revisa los espacios y apóstrofos: «' + answers[i] + '»' };
  if (strict) return { ok: false };
  for (let i = 0; i < N.length; i++) if (deacc(a) === deacc(N[i]) || UML(a) === UML(N[i]) || flat(deacc(a)) === flat(deacc(N[i]))) return { ok: true, note: 'Cuidado con los acentos: «' + answers[i] + '»' };
  const st = x => x.replace(Mm.art, '').replace(ESART, '');
  for (let i = 0; i < N.length; i++) { const a2 = st(a), b2 = st(N[i]); if (a2 && b2 && a2 === a && deacc(a2) === deacc(b2)) return { ok: true, note: 'Recuerda el artículo: «' + answers[i] + '»' }; }
  const A = T(deacc(UML(a)));
  for (let i = 0; i < N.length; i++) if (typoOk(A, T(deacc(UML(N[i]))))) return { ok: true, note: 'Tienes un error de dedo: «' + answers[i] + '»' };
  return { ok: false };
}
const toks = s => s.replace(/[.,!?¿¡;:«»"“”…]/g, ' ').replace(/\s[—–-]\s/g, ' ').split(/\s+/).filter(t => t && t !== '—' && t !== '-');

/* ================= conjugación (francés) ================= */
const IRR = {
  'être': { p: 'suis es est sommes êtes sont', pp: 'été', f: 'ser', im: 'ét', sj: 'sois sois soit soyons soyez soient', ps: 'fu', g: 'étant' },
  'avoir': { p: 'ai as a avons avez ont', pp: 'eu', f: 'aur', sj: 'aie aies ait ayons ayez aient', ps: 'eu', g: 'ayant' },
  'aller': { p: 'vais vas va allons allez vont', pp: 'allé', f: 'ir', sj: 'aille ailles aille allions alliez aillent', e: 1 },
  'faire': { p: 'fais fais fait faisons faites font', pp: 'fait', f: 'fer', sj: 'fasse fasses fasse fassions fassiez fassent', ps: 'fi' },
  'pouvoir': { p: 'peux peux peut pouvons pouvez peuvent', pp: 'pu', f: 'pourr', sj: 'puisse puisses puisse puissions puissiez puissent', ps: 'pu' },
  'vouloir': { p: 'veux veux veut voulons voulez veulent', pp: 'voulu', f: 'voudr', sj: 'veuille veuilles veuille voulions vouliez veuillent', ps: 'voulu' },
  'devoir': { p: 'dois dois doit devons devez doivent', pp: 'dû', f: 'devr', ps: 'du' },
  'savoir': { p: 'sais sais sait savons savez savent', pp: 'su', f: 'saur', sj: 'sache saches sache sachions sachiez sachent', ps: 'su', g: 'sachant' },
  'venir': { p: 'viens viens vient venons venez viennent', pp: 'venu', f: 'viendr', e: 1, ps: 'vin' },
  'tenir': { p: 'tiens tiens tient tenons tenez tiennent', pp: 'tenu', f: 'tiendr', ps: 'tin' },
  'prendre': { p: 'prends prends prend prenons prenez prennent', pp: 'pris', ps: 'pri' },
  'mettre': { p: 'mets mets met mettons mettez mettent', pp: 'mis', ps: 'mi' },
  'voir': { p: 'vois vois voit voyons voyez voient', pp: 'vu', f: 'verr', ps: 'vi' },
  'dire': { p: 'dis dis dit disons dites disent', pp: 'dit', ps: 'di' },
  'partir': { p: 'pars pars part partons partez partent', pp: 'parti', e: 1, ps: 'parti' },
  'sortir': { p: 'sors sors sort sortons sortez sortent', pp: 'sorti', e: 1, ps: 'sorti' },
  'dormir': { p: 'dors dors dort dormons dormez dorment', pp: 'dormi', ps: 'dormi' },
  'sentir': { p: 'sens sens sent sentons sentez sentent', pp: 'senti', ps: 'senti' },
  'mentir': { p: 'mens mens ment mentons mentez mentent', pp: 'menti', ps: 'menti' },
  'boire': { p: 'bois bois boit buvons buvez boivent', pp: 'bu', ps: 'bu' },
  'lire': { p: 'lis lis lit lisons lisez lisent', pp: 'lu', ps: 'lu' },
  'écrire': { p: 'écris écris écrit écrivons écrivez écrivent', pp: 'écrit', ps: 'écrivi' },
  'connaître': { p: 'connais connais connaît connaissons connaissez connaissent', pp: 'connu', ps: 'connu' },
  'disparaître': { p: 'disparais disparais disparaît disparaissons disparaissez disparaissent', pp: 'disparu', ps: 'disparu' },
  'croire': { p: 'crois crois croit croyons croyez croient', pp: 'cru', ps: 'cru' },
  'vivre': { p: 'vis vis vit vivons vivez vivent', pp: 'vécu', ps: 'vécu' },
  'courir': { p: 'cours cours court courons courez courent', pp: 'couru', f: 'courr', ps: 'couru' },
  'mourir': { p: 'meurs meurs meurt mourons mourez meurent', pp: 'mort', f: 'mourr', e: 1, ps: 'mouru' },
  'naître': { p: 'nais nais naît naissons naissez naissent', pp: 'né', e: 1, ps: 'naqui' },
  'recevoir': { p: 'reçois reçois reçoit recevons recevez reçoivent', pp: 'reçu', f: 'recevr', ps: 'reçu' },
  'peindre': { p: 'peins peins peint peignons peignez peignent', pp: 'peint', ps: 'peigni' },
  'acheter': { p: 'achète achètes achète achetons achetez achètent', f: 'achèter' },
  'lever': { p: 'lève lèves lève levons levez lèvent', f: 'lèver' },
  'appeler': { p: 'appelle appelles appelle appelons appelez appellent', f: 'appeller' },
  'préférer': { p: 'préfère préfères préfère préférons préférez préfèrent' },
  'protéger': { p: 'protège protèges protège protégeons protégez protègent' },
  'gérer': { p: 'gère gères gère gérons gérez gèrent' },
  'envoyer': { p: 'envoie envoies envoie envoyons envoyez envoient', f: 'enverr' },
  'essayer': { p: 'essaie essaies essaie essayons essayez essaient', f: 'essaier' }
};
const PREF = { comprendre: ['com', 'prendre'], apprendre: ['ap', 'prendre'], surprendre: ['sur', 'prendre'], devenir: ['de', 'venir'], revenir: ['re', 'venir'], obtenir: ['ob', 'tenir'], permettre: ['per', 'mettre'], promettre: ['pro', 'mettre'], 'élire': ['é', 'lire'], repartir: ['re', 'partir'], 'décrire': ['d', 'écrire'] };
const ESSE = new Set(['aller', 'venir', 'arriver', 'partir', 'sortir', 'entrer', 'rentrer', 'rester', 'tomber', 'naître', 'mourir', 'monter', 'descendre', 'retourner', 'devenir', 'revenir', 'repartir']);
const VOW = /^[aeiouyéèêëâàîïôûùh]/i;
const PR = ['je', 'tu', 'il', 'nous', 'vous', 'ils'], PRF = ['je', 'tu', 'elle', 'nous', 'vous', 'elles'], RF = ['me', 'te', 'se', 'nous', 'vous', 'se'];
const TN = { pres: 'presente', pc: 'passé composé (pretérito)', imp: 'imparfait (copretérito)', fut: 'futuro', cond: 'condicional', subj: 'subjuntivo', pqp: 'plus-que-parfait (había…)', fa: 'futur antérieur (habré…)', condp: 'condicional pasado (habría…)', subjp: 'subjuntivo pasado (haya…)', fp: 'futuro próximo (ir a…)', ger: 'gerundio (en …ant)', ps: 'passé simple (literario)' };
const AUXT = { pc: 'pres', pqp: 'imp', fa: 'fut', condp: 'cond', subjp: 'subj' };
function splitRefl(inf) { inf = inf.trim(); if (inf.startsWith('se ')) return [true, inf.slice(3)]; if (inf.startsWith("s'")) return [true, inf.slice(2)]; return [false, inf]; }
function canConj(inf) { const b = splitRefl(inf)[1]; if (/\s/.test(b)) return false; if (IRR[b] || PREF[b]) return true; if (/(vrir|frir)$/.test(b)) return true; if (/oir$/.test(b)) return false; return /(er|ir|re)$/.test(b); }
function soft(st, end) { if (/^[aoâ]/.test(end)) { if (/g$/.test(st)) return st + 'e' + end; if (/c$/.test(st)) return st.slice(0, -1) + 'ç' + end; } return st + end; }
function circ(st) { const m = { a: 'â', i: 'î', u: 'û' }; for (let i = st.length - 1; i >= 0; i--) if (m[st[i]]) return st.slice(0, i) + m[st[i]] + st.slice(i + 1); return st; }
const iFix = (s, end) => (end[0] === 'i' ? s.replace(/ge$/, 'g').replace(/ç$/, 'c') : s) + end;
const FC = {};
function forms(b) {
  if (FC[b]) return FC[b];
  if (PREF[b]) { const [pre, base] = PREF[b], f = forms(base), add = x => Array.isArray(x) ? x.map(y => pre + y) : pre + x; return FC[b] = { pres: add(f.pres), pp: add(f.pp), imp: add(f.imp), fut: add(f.fut), cond: add(f.cond), subj: add(f.subj), ps: add(f.ps), ger: pre + f.ger, ess: f.ess || ESSE.has(b) }; }
  const I = IRR[b] || {}, er = /er$/.test(b), re = /re$/.test(b), vr = /(vrir|frir)$/.test(b), ir = /ir$/.test(b) && !vr, st = b.slice(0, -2);
  let pres;
  if (I.p) pres = I.p.split(' ');
  else if (er || vr) pres = [st + 'e', st + 'es', st + 'e', soft(st, 'ons'), st + 'ez', st + 'ent'];
  else if (ir) pres = [st + 'is', st + 'is', st + 'it', st + 'issons', st + 'issez', st + 'issent'];
  else pres = [st + 's', st + 's', st, st + 'ons', st + 'ez', st + 'ent'];
  const pp = I.pp || (er ? st + 'é' : vr ? st.slice(0, -1) + 'ert' : ir ? st + 'i' : st + 'u');
  const nous = pres[3].replace(/ons$/, ''), impSt = I.im || nous;
  const IE = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'], FE = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
  const imp = IE.map(e => iFix(impSt, e)), fst = I.f || (re ? b.slice(0, -1) : b);
  const fut = FE.map(e => fst + e), cond = IE.map(e => fst + e);
  let subj; if (I.sj) subj = I.sj.split(' '); else { const a = pres[5].replace(/ent$/, ''); subj = [a + 'e', a + 'es', a + 'e', iFix(impSt, 'ions'), iFix(impSt, 'iez'), a + 'ent']; }
  let ps; if (I.ps || !er) { const s = I.ps || st + 'i'; ps = [s + 's', s + 's', s + 't', circ(s) + 'mes', circ(s) + 'tes', s + 'rent']; } else ps = ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'].map(e => soft(st, e));
  return FC[b] = { pres, pp, imp, fut, cond, subj, ps, ger: I.g || nous + 'ant', ess: !!I.e || ESSE.has(b) };
}
const rf = (p, v) => (VOW.test(v) && p !== 3 && p !== 4) ? RF[p][0] + "'" + v : RF[p] + ' ' + v;
const withS = (p, fem, rest) => { const s = (fem ? PRF : PR)[p]; return (s === 'je' && VOW.test(rest)) ? "j'" + rest : s + ' ' + rest; };
function conj(inf, t, p, fem) {
  const [refl, b] = splitRefl(inf), F = forms(b);
  if (t === 'ger') return 'en ' + (refl ? rf(2, F.ger) : F.ger);
  let rest;
  if (t === 'fp') rest = forms('aller').pres[p] + ' ' + (refl ? rf(p, b) : b);
  else if (AUXT[t]) { const ess = refl || F.ess, aux = forms(ess ? 'être' : 'avoir')[AUXT[t]][p]; let pp = F.pp; if (ess) { if (fem) pp += 'e'; if (p >= 3 && !/s$/.test(pp)) pp += 's'; } rest = (refl ? rf(p, aux) : aux) + ' ' + pp; }
  else { rest = F[t][p]; if (refl) rest = rf(p, rest); }
  let out = withS(p, fem, rest);
  if (t === 'subj' || t === 'subjp') out = (VOW.test(out) ? "qu'" : 'que ') + out;
  return out;
}
const N0 = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' ');
const NT = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
function n100(n) { if (n < 20) return N0[n]; if (n < 70) { const t = NT[Math.floor(n / 10)], u = n % 10; return u === 0 ? t : u === 1 ? t + ' et un' : t + '-' + N0[u]; } if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + N0[n - 60]; if (n === 80) return 'quatre-vingts'; return 'quatre-vingt-' + N0[n - 80]; }
function n1000(n) { if (n < 100) return n100(n); const c = Math.floor(n / 100), r = n % 100; const s = c === 1 ? 'cent' : N0[c] + ' cent' + (r === 0 ? 's' : ''); return r ? s + ' ' + n100(r) : s; }
function frNum(n) { if (n < 1000) return n1000(n); const k = Math.floor(n / 1000), r = n % 1000; const s = k === 1 ? 'mille' : n1000(k).replace(/cents$/, 'cent') + ' mille'; return r ? s + ' ' + n1000(r) : s; }

/* ================= datos de cada curso ================= */
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LVNAME = { A1: 'Principiante', A2: 'Básico', B1: 'Intermedio', B2: 'Intermedio alto', C1: 'Avanzado', C2: 'Maestría' };
const NODES = [
  { k: 'vocab', g: 0, n: 'Palabras I' }, { k: 'vocab', g: 1, n: 'Palabras II' }, { k: 'frases', n: 'Frases clave' },
  { k: 'gram', n: 'Gramática' }, { k: 'vocab', g: 2, n: 'Palabras III' }, { k: 'escucha', n: 'Escucha' },
  { k: 'vocab', g: 3, n: 'Palabras IV' }, { k: 'habla', n: 'Pronunciación' }, { k: 'lectura', n: 'Lectura' },
  { k: 'cultura', n: 'Cultura y trampas' }, { k: 'repaso', n: 'Repaso de unidad' }, { k: 'examen', n: 'Examen' }
];
const PER_LEVEL = 3, LEVELS = 5, PER_NODE = PER_LEVEL * LEVELS, PASS = 0.85, CERT_PASS = 0.85;
const DATA = {}, WMAP = {}, SMAP = {};
function course(id) {
  if (DATA[id]) return DATA[id];
  const src = id === 'fr' ? { units: GS.units, ff: GS.FF, cult: GS.CULT, phon: GS.FPHON } : (GS.extra && GS.extra[id]) || { units: [] };
  const Mm = META[id];
  const units = src.units.map((u, i) => {
    const words = u.w.trim().split('\n').map((line, j) => {
      const parts = line.split('='), tx = parts[0].trim(), alts = (parts[1] || '').split('/').map(s => s.trim()).filter(Boolean);
      let gender = null; Mm.arts.forEach(set => set.forEach((a, k) => { if (gender == null && tx.startsWith(a + ' ')) gender = k; }));
      const w = { id: id + ':' + i + ':' + j, c: id, u: i, fr: tx, es: alts[0], alts, em: parts[2] && parts[2].trim(), gender, g: 0 };
      WMAP[w.id] = w; return w;
    });
    const per = Math.ceil(words.length / 4); words.forEach((w, j) => { w.g = Math.min(3, Math.floor(j / per)); });
    const sents = u.s.trim().split('\n').map((line, j) => { const k = line.indexOf('='); const s = { id: id + ':' + i + ':s' + j, c: id, u: i, fr: line.slice(0, k).trim(), es: line.slice(k + 1).trim() }; SMAP[s.id] = s; return s; });
    const verbs = id !== 'fr' ? [] : (u.g.v || '').split(',').map(x => { const [f, e] = x.split('='); return { inf: (f || '').trim(), es: (e || '').trim() }; }).filter(v => v.inf && canConj(v.inf));
    return { i, lv: u.lv, t: u.t, es: u.es, ic: u.ic, gt: u.g.t, note: u.g.n, words, sents, verbs, tenses: (u.g.ct || 'pres').split('|'), keys: (u.g.k || '').split(/\s+/).filter(Boolean) };
  });
  const lines = s => (s || '').trim().split('\n').filter(Boolean);
  return DATA[id] = {
    id, units,
    ff: lines(src.ff).map(l => { const [fr, trap, real] = l.split('|'); return { fr, trap, real }; }),
    cult: lines(src.cult).map(l => { const [q, a, b, c] = l.split('|'); return { q, a, w: [b, c] }; }),
    phon: lines(src.phon).map(l => { const [s, d, ex] = l.split('|'); return { s, d, ex: ex.split(' · ') }; }),
    idioms: [32, 40].flatMap(i => units[i] ? units[i].words : []),
    hist: serie(id, units), pares: ((GS.PARES || {})[id] || '').trim().split('\n').filter(Boolean).map(l => { const [a, b, d] = l.split('|').map(x => x.trim()); return { a, b, d }; })
  };
}
/* cada episodio aporta también sus líneas cortas a las frases de su unidad: la historia se practica, no solo se escucha */
function serie(id, units) {
  const H = (GS.hist || {})[id] || { me: '', nombre: '', eps: [] };
  return { me: H.me, nombre: H.nombre, eps: H.eps.map((e, i) => {
    const lines = e.l.trim().split('\n').map((l, j) => { const c = l.indexOf(':'), k = l.indexOf('=', c), x = { id: id + ':' + i + ':h' + j, c: id, u: i, who: l.slice(0, c).trim(), fr: l.slice(c + 1, k).trim(), es: l.slice(k + 1).trim() }; SMAP[x.id] = x; return x; });
    if (units[i]) units[i].sents.push(...lines.filter(x => { const n = GSM.words(x.fr).length; return n >= 3 && n <= 12; }));
    return { t: e.t, es: e.es, lines, q: e.q.trim().split('\n').map(l => { const [q, a, ...w] = l.split('|').map(x => x.trim()); return { q, a, w }; }) };
  }) };
}
const TOTAL = () => course(cur()).units.length * NODES.length * PER_NODE;

/* ================= estado ================= */
const KEY = 'greyspell.v1', MINS = [10, 15, 20, 30, 45];
const freshC = () => ({ nodes: {}, floor: 0, words: {}, mist: [], cert: {}, les: 0, ex: 0, ok: 0, started: 0, ms: 0, sn: {}, ep: {}, tries: {}, diary: [], mine: [], fav: {}, conf: {}, sk: {}, po: null, draft: null });
const fresh = () => ({
  v: 3, name: '', created: Date.now(), xp: 0, gems: 60, streak: 0, best: 0, last: null, freezes: 1, days: {}, mins: 30, ses: {}, cur: 'fr', C: {},
  ach: {}, own: {}, wear: {}, logo: 'clasico', plate: 'grafito', boost: 0, onb: false, offL: 0, offS: 0,
  st: { cards: 0, chests: 0, les: 0, perf: 0, ex: 0, ok: 0, conj: 0, dict: 0, speak: 0, ms: 0, speed: 0, early: 0, night: 0, wknd: 0, goalDays: 0, exam: 0, jump: 0, shop: 0, combo: 0, table: 0, cert: 0, logo: 0, share: 0, phon: 0, surv: 0, turbo: 0, hands: 0, reto: 0, eps: 0, ses: 0, diary: 0 },
  set: { sound: true, rate: 0.9, listen: true, speak: true, theme: 'auto', auto: true, strict: false, haptic: true, mvoice: true, mono: false, turbo: true, tap: false, size: 1, view: 'plano' }, voices: {}, no: {}, bk: 0, rem: '19:00', reto: null, cards: {}, q: null, miles: {}
});
function migrate(o) {
  const st = Object.assign(fresh(), o);
  st.st = Object.assign(fresh().st, o.st); st.set = Object.assign(fresh().set, o.set); st.C = o.C || {}; st.cards = o.cards || {}; st.miles = o.miles || {};
  if (!o.v || o.v < 2) { // v1: un solo curso de francés
    const c = freshC(); c.nodes = o.nodes || {}; c.floor = o.floor || 0; c.started = o.created || Date.now();
    Object.entries(o.words || {}).forEach(([k, v]) => { c.words['fr:' + k] = v; });
    c.mist = (o.mist || []).map(m => ({ k: m.k, id: 'fr:' + m.id })); c.les = (o.st && o.st.les) || 0; c.ex = (o.st && o.st.ex) || 0; c.ok = (o.st && o.st.ok) || 0;
    st.C = { fr: c }; st.cur = 'fr'; ['nodes', 'floor', 'words', 'mist', 'lg'].forEach(k => delete st[k]); st.v = 2;
    if (st.ach) { delete st.ach.top3; delete st.ach.t5; delete st.ach.t9; }
  }
  if (!META[st.cur]) st.cur = 'fr';
  const total = Object.values(st.C).reduce((a, c) => a + (c.les || 0), 0) || 1, now = Date.now();
  Object.keys(st.C).forEach(k => {
    const c = st.C[k] = Object.assign(freshC(), st.C[k]);
    if (!o.v || o.v < 3) { c.ms = st.st.ms * (c.les || 0) / total; Object.keys(c.nodes).forEach(n => { if (/-11$/.test(n) && c.nodes[n] > 0) c.nodes[n] = Math.max(PER_LEVEL, c.nodes[n]); }); }
    [c.words, c.sn].forEach(m => Object.keys(m).forEach(id => { m[id] = GSM.upgrade(m[id], now); }));
  });
  st.best = Math.max(st.best || 0, st.streak || 0); st.v = 3; st.ses = o.ses || {}; if (!MINS.includes(st.mins)) st.mins = 30; delete st.goal;
  return st;
}
/* si lo guardado no se puede leer, se aparta una copia antes de empezar de nuevo: nunca se pisa */
let BROKEN = false;
function load() { let raw = null; try { raw = localStorage.getItem(KEY); if (raw) return migrate(JSON.parse(raw)); } catch (e) { if (raw) { BROKEN = true; try { localStorage.setItem(KEY + '.dañado', raw); } catch (x) { /* sin espacio */ } } } return fresh(); }
let S = load();
let saveBad = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!saveBad) { saveBad = true; setTimeout(() => toast('alert', 'No se pudo guardar tu progreso', 'Guarda un respaldo en Perfil y libera espacio en el navegador'), 0); } } }
const cur = () => S.cur;
const CS = (id = S.cur) => S.C[id] || (S.C[id] = Object.assign(freshC(), { started: Date.now() }));
const CD = () => course(S.cur);
const M = () => META[S.cur];

const dkey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const today = () => S.days[dkey()] || { l: 0, x: 0 };
const minsOf = r => Math.round(((r && r.ms) || 0) / 6e4);
function checkStreak() {
  if (!S.last) return; const t = dkey(), d = dayDiff(S.last, t); if (d <= 1) return;
  const miss = d - 1;
  if (S.streak > 0 && S.freezes >= miss) {
    S.freezes -= miss;
    for (let i = 1; i <= miss; i++) { const dd = new Date(S.last + 'T12:00'); dd.setDate(dd.getDate() + i); const k = dkey(dd); S.days[k] = Object.assign(S.days[k] || { l: 0, x: 0 }, { fz: 1 }); }
    S.last = dkey(new Date(Date.now() - 864e5));
    setTimeout(() => toast('ice', 'Tu protector salvó la racha', miss + (miss > 1 ? ' días' : ' día') + ' sin practicar'), 700);
  } else if (S.streak > 0) { setTimeout(() => toast('heartbreak', 'Perdiste tu racha de ' + S.streak + ' días', 'Hoy empieza una nueva.'), 700); S.streak = 0; }
  save();
}

/* ---- nodos y desbloqueo (curso actual) ---- */
const nd = (u, i) => CS().nodes[u + '-' + i] || 0;
const unitAvail = u => u === 0 || u <= CS().floor || nd(u - 1, NODES.length - 1) >= PER_LEVEL;
const nodeAvail = (u, i) => unitAvail(u) && (i === 0 || u < CS().floor || nd(u, i - 1) >= PER_LEVEL);
const unitDone = u => nd(u, NODES.length - 1) >= PER_LEVEL || u < CS().floor;
function current() { const U = CD().units; for (let u = Math.min(CS().floor, U.length - 1); u < U.length; u++) { if (!unitAvail(u)) break; for (let i = 0; i < NODES.length; i++) if (nodeAvail(u, i) && nd(u, i) < PER_LEVEL) return [u, i]; } return [U.length - 1, NODES.length - 1]; }
const unitsDoneOf = id => { const c = S.C[id]; if (!c) return 0; let n = 0; for (let u = 0; u < 48; u++) if ((c.nodes[u + '-11'] || 0) >= PER_LEVEL || u < c.floor) n++; return n; };
const levelOf = id => { const n = unitsDoneOf(id); return n >= 48 ? 'C2+' : LV[Math.floor(n / 8)]; };
const lessonsInPath = () => Object.values(CS().nodes).reduce((a, b) => a + b, 0);
const learned = (id = S.cur) => Object.keys((S.C[id] || {}).words || {}).filter(k => S.C[id].words[k][0] >= 1).length;
const learnedAll = () => CIDS.reduce((a, id) => a + learned(id), 0);
const levelDone = lv => CD().units.filter(u => u.lv === lv).every(u => unitDone(u.i));

/* ---- repetición espaciada ---- */
/* g: 1 fallo, 2 la reconociste, 3 la produjiste, 4 al instante (ver motor.js) */
function touchWord(id, ok, g) { const W = CS().words, was = W[id] && W[id][0] >= 1; W[id] = GSM.review(W[id], ok ? (g == null ? 2 : g) : 1, Date.now()); if (!was && W[id][0] >= 1) { const k = dkey(), d = S.days[k] || (S.days[k] = { l: 0, x: 0 }); d.w = (d.w || 0) + 1; } }
function touchSent(id, ok, g) { const N = CS().sn; if (!N[id] && ok && g < 3) return; N[id] = GSM.review(N[id], ok ? g : 1, Date.now()); }
const strength = id => (CS().words[id] ? CS().words[id][0] : -1);
function addMistake(k, id) { const c = CS(); c.mist = c.mist.filter(m => !(m.k === k && m.id === id)); c.mist.unshift({ k, id }); c.mist = c.mist.slice(0, 150); }
function dropMistake(k, id) { const c = CS(); c.mist = c.mist.filter(m => !(m.k === k && m.id === id)); }
const dueWords = (t = Date.now()) => { CD(); return Object.keys(CS().words).filter(id => WMAP[id] && CS().words[id][1] <= t); };
const dueSents = (t = Date.now()) => { CD(); return Object.keys(CS().sn).filter(id => SMAP[id] && CS().sn[id][1] <= t); };
const countDue = t => dueWords(t).length + dueSents(t).length, dueCount = () => countDue(Date.now());

/* ================= audio ================= */
const HAS_TTS = 'speechSynthesis' in window;
let VOICES = [];
function loadVoices() { if (HAS_TTS) VOICES = speechSynthesis.getVoices(); }
function voiceFor(lang) { const own = S.voices && S.voices[lang] && VOICES.find(v => v.voiceURI === S.voices[lang]); if (own) return own; const p = lang.slice(0, 2); const good = /google|natural|premium|enhanced|neural|siri/i; return VOICES.find(v => v.lang.replace('_', '-') === lang && good.test(v.name)) || VOICES.find(v => v.lang.replace('_', '-') === lang) || VOICES.find(v => v.lang.startsWith(p)) || null; }
if (HAS_TTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const noVoice = () => HAS_TTS && VOICES.length > 0 && !voiceFor(M().voice);
function say(text, slow) {
  if (!HAS_TTS || !text) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text).replace(/\([^)]*\)/g, '')); u.lang = M().voice; const v = voiceFor(M().voice); if (v) u.voice = v; u.rate = slow ? 0.55 : S.set.rate; speechSynthesis.speak(u); } catch (e) { /* sin voz */ }
}
function utter(text, lang, rate, pitch) { const u = new SpeechSynthesisUtterance(String(text).replace(/\([^)]*\)/g, '')); u.lang = lang; const v = voiceFor(lang); if (v) u.voice = v; u.rate = rate; u.pitch = pitch; return u; }
const ESV = ['es-MX', 'es-US', 'es-419', 'es-ES'];
function petVoice() { for (const l of ESV) { const v = voiceFor(l); if (v && v.lang.replace('_', '-').startsWith(l.slice(0, 5))) return [l, v]; } const v = VOICES.find(x => /^es/i.test(x.lang)); return v ? [v.lang, v] : ['es-MX', null]; }
/* Grisou habla en español con voz amable (tono un poco más alto, ritmo claro); después dice el idioma meta si hace falta. */
function grisou(line, then, slow) {
  if (!HAS_TTS) return;
  if (!S.set.mvoice || !line) { if (then) say(then, slow); return; }
  try {
    speechSynthesis.cancel(); const [lang, v] = petVoice();
    const u = new SpeechSynthesisUtterance(line); u.lang = lang; if (v) u.voice = v; u.rate = 1.02; u.pitch = 1.28;
    u.onstart = () => document.body.classList.add('talking'); u.onend = u.onerror = () => document.body.classList.remove('talking');
    speechSynthesis.speak(u);
    if (then) speechSynthesis.speak(utter(then, M().voice, slow ? 0.55 : S.set.rate, 1));
  } catch (e) { /* sin voz */ }
}
const PRAISE = ['¡Excelente!', '¡Muy bien!', '¡Eso es!', '¡Perfecto!', '¡Así se hace!', '¡Vas volando!', '¡Qué bien lo haces!', '¡Bravo!'];
const CHEER = ['¡Hola! ¿Practicamos un ratito?', '¡Me da gusto verte!', '¡Tú puedes con esto!', '¡Vamos por la racha de hoy!', '¡Cada lección cuenta!', '¡Hoy vas a aprender algo nuevo!'];
const listenOn = () => HAS_TTS && S.set.listen && Date.now() > S.offL;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const speakOn = () => S.set.speak && Date.now() > S.offS;
let AC = null;
function beep(seq) { if (!S.set.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t0 = AC.currentTime; seq.forEach(([f, d, s = 0, type = 'sine', v = 0.14]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + s); g.gain.exponentialRampToValueAtTime(v, t0 + s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d); o.connect(g).connect(AC.destination); o.start(t0 + s); o.stop(t0 + s + d + 0.05); }); } catch (e) { /* sin audio */ } }
const buzz = p => { if (S.set.haptic && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* nada */ } };
const SFX = {
  ok: () => { beep([[659, 0.12], [988, 0.22, 0.08]]); buzz(15); },
  bad: () => { beep([[233, 0.22, 0, 'triangle', 0.16], [196, 0.3, 0.12, 'triangle', 0.14]]); buzz([40, 40, 40]); },
  done: () => { beep([[523, 0.14], [659, 0.14, 0.11], [784, 0.14, 0.22], [1047, 0.4, 0.33]]); buzz([20, 30, 60]); },
  tap: () => beep([[600, 0.05, 0, 'sine', 0.05]]),
  match: () => beep([[784, 0.08], [1175, 0.12, 0.06]]),
  boop: () => beep([[440, 0.06, 0, 'square', 0.05], [660, 0.08, 0.06, 'square', 0.05]])
};
function speechSim(a, b) { const f = x => { let y = deacc(norm(x)); if (M().cyr) y = translit(y); return y.split(' '); }; const A = f(a), B = f(b), pool = [...A]; let hit = 0; B.forEach(w => { const i = pool.indexOf(w); if (i >= 0) { hit++; pool.splice(i, 1); } }); return hit / Math.max(B.length, 1); }

/* ================= iconos ================= */
const ICO = {
  path: '<path d="M4 20c4-1 4-6 8-6s4 5 8 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="5" cy="7" r="3" fill="currentColor"/><circle cx="19" cy="6" r="3" fill="currentColor"/><circle cx="12" cy="10" r="2.2" fill="currentColor"/>',
  dumb: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  medal: '<circle cx="12" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M8 3l3 6M16 3l-3 6M12 11.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  user: '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2V5zM4 20a2 2 0 0 0 2 2h13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 8h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  gram: '<path d="M5 4h14v16H5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 9h8M8 13h5M8 17h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  shop: '<path d="M4 9h16l-1.5 11h-13zM8 9V7a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  vocab: '<path d="M4 6h7v12H4zM13 6h7v12h-7z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M6.5 10h2M15.5 10h2M6.5 13h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  frases: '<path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  escucha: '<path d="M4 15v-3a8 8 0 0 1 16 0v3" fill="none" stroke="currentColor" stroke-width="2.3"/><rect x="3" y="14" width="5" height="7" rx="2" fill="currentColor"/><rect x="16" y="14" width="5" height="7" rx="2" fill="currentColor"/>',
  habla: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  lectura: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  cultura: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  repaso: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  examen: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="currentColor"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2.5" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  spk: '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  turtle: '<ellipse cx="12" cy="13" rx="6.5" ry="4.5" fill="currentColor"/><circle cx="20" cy="12" r="2" fill="currentColor"/><path d="M7 17l-1 2M17 17l1 2M5.5 13H3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  jump: '<path d="M5 19h14M12 15V4M7 9l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  down: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  cert: '<rect x="3" y="4" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="15" r="3" fill="currentColor"/><path d="M14.5 17.5L14 22l2-1 2 1-.5-4.5M7 8h7M7 11h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  banana: '<path d="M5 15.5c5.5 3.8 12.6.2 13.4-8.6" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"/><path d="M18.2 6.6l.7-3M4.6 15.2l-1.4.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'
};
Object.assign(ICO, window.GSI || {});
const UICON = window.GSUICON || [];
const ico = (k, cls = '') => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + ICO[k] + '</svg>';

/* ================= Grisou: mascota por partes, animada ================= */
const LIT = { blond: '#F2C94C', steel: '#8E99A8', fur: '#6B4A35', green2: '#1E8E4E', mascot: '#9CA2AD', 'mascot-d': '#737A86', pix: '#151820', beret: '#1D2236', gold: '#E3A00F', red: '#D33A3A', navy: '#2A3FBF', white: '#FFFFFF', tan: '#D8A35A', tear: '#58A6F0', acc: '#3046E8', ok: '#1B9350', flame: '#EE5A24', pink: '#F27BB0', book: '#B5452F', paper: '#F4F1E8', glass: '#7FD3F7' };
const POSES = [
  { id: 'clasico', n: 'Clásico', mood: 'idle', anim: 'idle', wear: {}, lv: 1 },
  { id: 'saludo', n: 'Saludando', mood: 'happy', anim: 'wave', wear: {}, lv: 1 },
  { id: 'parisino', n: 'Parisino', mood: 'idle', anim: 'idle', wear: { beret: 1, baguette: 1 }, lv: 2 },
  { id: 'lector', n: 'Lector', mood: 'think', anim: 'read', wear: { glasses: 1, book: 1 }, lv: 3 },
  { id: 'dormilon', n: 'Dormilón', mood: 'sleep', anim: 'sleep', wear: { cap: 1 }, lv: 5 },
  { id: 'fiesta', n: 'Fiesta', mood: 'happy', anim: 'party', wear: { party: 1 }, lv: 7 },
  { id: 'chef', n: 'Chef', mood: 'happy', anim: 'idle', wear: { chef: 1, stache2: 1 }, lv: 10 },
  { id: 'astro', n: 'Astronauta', mood: 'idle', anim: 'float', wear: { helmet: 1 }, lv: 14 },
  { id: 'rey', n: 'Rey del idioma', mood: 'happy', anim: 'idle', wear: { crown: 1, scarf: 1 }, lv: 20 }
];
const poseOf = id => POSES.find(p => p.id === id) || POSES[0];
/* nivel de jugador: cada nivel pide un poco más de XP */
const needFor = lv => 60 + lv * 30;
function lvlInfo(xp = S.xp) { let lv = 1, rest = xp; while (rest >= needFor(lv)) { rest -= needFor(lv); lv++; } return { lv, into: rest, need: needFor(lv) }; }
const unlockedPose = id => { const p = poseOf(id); return p.lv <= lvlInfo().lv ? id : 'clasico'; };
/* mascot({mood, anim, wear, lit}) → SVG por partes: sombra, piernas, cuerpo, brazos, cara, accesorios, efectos. */
function mascot(o = {}) {
  const lit = o.lit, th = THEME[o.course || S.cur] || THEME.fr, dk = lit ? 0 : isDark() ? 1 : 0;
  const C = k => k === 'mascot' ? th.body[dk] : k === 'mascot-d' ? th.dark[dk] : lit ? LIT[k] : 'var(--' + k + ')';
  const R = (x, y, w, h, c, cls) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + C(c) + '"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  const mood = o.mood || 'idle', anim = o.anim || (mood === 'happy' ? 'hop' : mood === 'sad' ? 'sad' : mood === 'think' ? 'think' : mood === 'sleep' ? 'sleep' : 'idle');
  const wear = Object.assign({}, o.wear === undefined ? S.wear : o.wear);
  const legs = [3, 5, 10, 12].map((x, i) => R(x, 7, 1, 2, 'mascot-d', 'm-leg m-l' + (i % 2))).join('');
  let eyes;
  if (mood === 'happy') eyes = R(4, 3, 1, 1, 'pix') + R(5, 2, 1, 1, 'pix') + R(6, 3, 1, 1, 'pix') + R(9, 3, 1, 1, 'pix') + R(10, 2, 1, 1, 'pix') + R(11, 3, 1, 1, 'pix');
  else if (mood === 'sad') eyes = R(5, 3, 1, 1, 'pix') + R(10, 3, 1, 1, 'pix') + R(4, 2, 1, 1, 'pix') + R(11, 2, 1, 1, 'pix');
  else if (mood === 'sleep') eyes = R(4, 3, 2, 1, 'pix') + R(10, 3, 2, 1, 'pix');
  else if (mood === 'think') eyes = R(6, 1, 1, 2, 'pix') + R(11, 1, 1, 2, 'pix');
  else eyes = '<g class="m-look">' + R(5, 2, 1, 2, 'pix') + R(10, 2, 1, 2, 'pix') + '</g>';
  const face = wear.stache2 ? 'stache2' : th.face;
  const stache = face === 'stache2' ? R(5, 4, 6, 1, 'pix') + R(3, 5, 3, 1, 'pix') + R(10, 5, 3, 1, 'pix') + R(2, 4, 1, 1, 'pix') + R(13, 4, 1, 1, 'pix')
    : face === 'smile' ? R(6, 5, 4, 1, 'pix') + R(5, 4, 1, 1, 'pix') + R(10, 4, 1, 1, 'pix') + R(3, 4, 1, 1, 'gold') + R(12, 4, 1, 1, 'gold')
    : face === 'beard' ? R(6, 4, 4, 1, 'blond') + R(3, 5, 10, 1, 'blond') + R(4, 6, 8, 1, 'blond') + R(6, 7, 4, 1, 'blond')
    : face === 'cheeks' ? R(3, 4, 2, 1, 'pink') + R(11, 4, 2, 1, 'pink') + R(7, 5, 2, 1, 'pix')
    : face === 'brows' ? R(4, 1, 3, 1, 'pix') + R(9, 1, 3, 1, 'pix') + R(6, 5, 4, 1, 'pix') + R(3, 4, 1, 1, 'pink') + R(12, 4, 1, 1, 'pink')
    : face === 'grin' ? R(5, 4, 6, 1, 'pix') + R(6, 4, 4, 1, 'white') + R(6, 5, 4, 1, 'pix') + R(3, 4, 1, 1, 'pink') + R(12, 4, 1, 1, 'pink')
    : R(5, 4, 6, 1, 'pix') + R(3, 5, 2, 1, 'pix') + R(11, 5, 2, 1, 'pix') + R(2, 4, 1, 1, 'pix') + R(13, 4, 1, 1, 'pix');
  const arms = '<g class="m-armL">' + R(0, 3, 2, 2, 'mascot') + '</g><g class="m-armR">' + R(14, 3, 2, 2, 'mascot') + '</g>' + (anim === 'none' ? '' : '<g class="m-armRup">' + R(14, 1, 2, 2, 'mascot') + R(15, -1, 1, 2, 'mascot') + '</g><g class="m-armLup">' + R(0, 1, 2, 2, 'mascot') + R(0, -1, 1, 2, 'mascot') + '</g>');
  let acc = '', fx = '';
  if (wear.crown) acc += R(4, -1, 8, 1, 'gold') + R(4, -2, 1, 1, 'gold') + R(7, -2, 2, 1, 'gold') + R(11, -2, 1, 1, 'gold') + R(4, -3, 1, 1, 'gold') + R(7, -3, 2, 1, 'gold') + R(11, -3, 1, 1, 'gold') + R(7, -1, 2, 1, 'red');
  else if (wear.beret) acc += R(3, -1, 10, 1, 'beret') + R(4, -2, 8, 1, 'beret') + R(8, -3, 1, 1, 'beret');
  else if (wear.party) acc += R(7, -1, 3, 1, 'pink') + R(7, -2, 2, 1, 'acc') + R(8, -3, 1, 1, 'pink') + R(8, -4, 1, 1, 'gold');
  else if (wear.chef) acc += R(4, -1, 8, 1, 'white') + R(3, -3, 10, 2, 'white') + R(4, -4, 3, 1, 'white') + R(9, -4, 3, 1, 'white');
  else if (wear.cap) acc += R(4, -1, 8, 1, 'navy') + R(5, -2, 6, 1, 'navy') + R(10, -3, 2, 1, 'navy') + R(12, -3, 1, 1, 'white');
  else if (!o.plain && th.hat === 'straw') acc += R(1, -1, 14, 1, 'tan') + R(4, -3, 8, 2, 'tan') + R(4, -2, 8, 1, 'green2') + R(5, -4, 6, 1, 'tan');
  else if (!o.plain && th.hat === 'viking') acc += R(3, -2, 10, 2, 'steel') + R(5, -3, 6, 1, 'steel') + R(7, -1, 2, 1, 'gold') + R(1, -2, 2, 1, 'white') + R(0, -4, 1, 2, 'white') + R(13, -2, 2, 1, 'white') + R(15, -4, 1, 2, 'white');
  else if (!o.plain && th.hat === 'ushanka') acc += R(2, -2, 12, 2, 'fur') + R(3, -3, 10, 1, 'fur') + R(1, 0, 2, 3, 'fur') + R(13, 0, 2, 3, 'fur') + R(7, -2, 2, 1, 'gold');
  else if (!o.plain && th.hat === 'alpine') acc += R(2, -1, 12, 1, 'green2') + R(4, -3, 8, 2, 'green2') + R(4, -2, 8, 1, 'tan') + R(5, -4, 6, 1, 'green2') + R(11, -5, 1, 2, 'red') + R(12, -6, 1, 1, 'red');
  else if (!o.plain && th.hat === 'phones') acc += R(3, -2, 10, 1, 'pix') + R(2, -1, 1, 1, 'pix') + R(13, -1, 1, 1, 'pix') + R(1, 0, 2, 3, 'navy') + R(13, 0, 2, 3, 'navy') + R(1, 1, 1, 1, 'acc') + R(14, 1, 1, 1, 'acc');
  if (wear.scarf) acc += [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(x => R(x, 6, 1, 1, x % 3 === 0 ? 'navy' : x % 3 === 1 ? 'white' : 'red')).join('') + R(8, 7, 1, 1, 'red') + R(8, 8, 1, 1, 'navy');
  if (wear.mono) acc += [[9, 1], [10, 1], [11, 1], [9, 4], [11, 4], [11, 2], [11, 3], [9, 2]].map(([x, y]) => R(x, y, 1, 1, 'gold')).join('');
  if (wear.glasses) acc += R(3, 1, 4, 1, 'pix') + R(9, 1, 4, 1, 'pix') + R(7, 2, 2, 1, 'pix') + R(3, 2, 1, 2, 'pix') + R(12, 2, 1, 2, 'pix');
  if (wear.baguette) acc += '<g class="m-prop">' + [[16, 2], [17, 1], [18, 0], [19, -1], [16, 3], [17, 0]].map(([x, y]) => R(x, y, 1, 1, 'tan')).join('') + '</g>';
  if (wear.book) acc += '<g class="m-prop">' + R(5, 5, 6, 3, 'book') + R(6, 5, 4, 2, 'paper') + R(8, 5, 0.3, 3, 'pix') + '</g>';
  if (wear.helmet) acc += '<rect x="0.5" y="-2.5" width="15" height="11" rx="4" fill="' + C('glass') + '" opacity=".28" stroke="' + C('white') + '" stroke-width=".35"/>' + R(3, -2, 2, 1, 'white');
  if (anim === 'sleep') fx += '<g class="m-z"><text x="14" y="-1" font-size="3" font-family="monospace" font-weight="700" fill="' + C('acc') + '">z</text><text x="16.5" y="-3.5" font-size="2.4" font-family="monospace" font-weight="700" fill="' + C('acc') + '">z</text></g>';
  if (anim === 'think') fx += '<g class="m-dots">' + R(16, -2, 1, 1, 'mascot-d', 'd1') + R(18, -3, 1, 1, 'mascot-d', 'd2') + R(20, -4, 1, 1, 'mascot-d', 'd3') + '</g>';
  if (anim === 'party' || anim === 'cheer') fx += '<g class="m-conf">' + [[-2, -3, 'gold'], [18, -2, 'acc'], [-1, 1, 'red'], [19, 2, 'ok'], [2, -5, 'pink'], [15, -5, 'gold']].map(([x, y, c], i) => '<rect class="cf c' + i + '" x="' + x + '" y="' + y + '" width="1" height="1" fill="' + C(c) + '"/>').join('') + '</g>';
  if (mood === 'sad') fx += '<g class="m-tear">' + R(5, 4, 1, 1, 'tear') + '</g>';
  return '<svg class="masc a-' + anim + '" viewBox="-3 -6 25 16" shape-rendering="crispEdges" role="img" aria-label="' + th.pet + '">' +
    '<ellipse class="m-shadow" cx="8" cy="9.4" rx="6.5" ry=".7" fill="' + (lit ? '#000' : 'currentColor') + '" opacity=".15"/>' +
    '<g class="m-root"><g class="m-legs">' + legs + '</g><g class="m-body">' + R(2, 0, 12, 7, 'mascot') + arms +
    '<g class="m-eyes">' + eyes + '</g><g class="m-stache">' + stache + '</g>' + acc + '</g>' + fx + '</g></svg>';
}
const logoMascot = (o = {}) => { const p = poseOf(unlockedPose(S.logo)); return mascot(Object.assign({ mood: p.mood, anim: p.anim, wear: p.wear }, o)); };
const logoHTML = () => '<span class="logo-m">' + logoMascot() + '</span><span class="logo-t">Grey<span class="tilde">~</span>Spell</span>';
function setFavicon() {
  const p = poseOf(unlockedPose(S.logo)); const svg = mascot({ mood: p.mood === 'think' ? 'idle' : p.mood, anim: 'none', wear: p.wear, lit: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  let l = $('link[rel="icon"]'); if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); } l.type = 'image/svg+xml'; l.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* ================= generador de ejercicios ================= */
function poolAround(u) { const U = CD().units; let p = U[u].words.slice(); for (let d = 1; p.length < 14 && d < U.length; d++) { if (U[u - d]) p = p.concat(U[u - d].words); if (U[u + d] && p.length < 14) p = p.concat(U[u + d].words); } return p; }
function distract(correct, pool, key, n = 3) { const seen = new Set([norm(correct)]), out = []; for (const w of shuffle(pool)) { const v = typeof w === 'string' ? w : w[key]; if (!v) continue; const k = norm(v); if (!k || seen.has(k)) continue; seen.add(k); out.push(w); if (out.length >= n) break; } return out; }
function pickWord(ws) { const list = ws.map(w => { const s = strength(w.id); return [w, s < 0 ? 5 : Math.pow(7 - s, 1.6)]; }); return wpick(list); }
const sentPool = u => { const U = CD().units; let p = U[u].sents.slice(); if (u > 0) p = p.concat(U[u - 1].sents); if (u + 1 < U.length) p = p.concat(U[u + 1].sents.slice(0, 3)); return p; };
const L = () => M().adj;
/* Modo Mono: cada ejercicio de escribir se cambia por su versión de tocar. La certificación no cambia. */
let RIGOR = false;
const mono = () => !!S.set.mono && !RIGOR;
const MONOK = { tef: 'mef', tfe: 'mfe', dw: 'lw', ds: 'lt', ts: 'tsf' };
const X = {
  intro: w => ({ t: 'intro', w, key: 'in' + w.id }),
  mcFrEs(w, pool) { const ds = distract(w.es, pool, 'es'); if (ds.length < 3) return null; return { t: 'choice', kind: 'Traduce', q: '¿Qué significa?', big: w.fr, audio: w.fr, opts: shuffle([w.es, ...ds.map(d => d.es)]), ans: w.es, wid: [w.id], key: 'mfe' + w.id }; },
  mcEsFr(w, pool) { const ds = distract(w.fr, pool, 'fr'); if (ds.length < 3) return null; return { t: 'choice', kind: 'Traduce', q: '¿Cómo se dice en ' + L() + '?', big: w.es, opts: shuffle([w.fr, ...ds.map(d => d.fr)]), optSay: true, ans: w.fr, wid: [w.id], key: 'mef' + w.id }; },
  pic(w, pool) { if (!w.em) return null; const ds = distract(w.fr, pool.filter(x => x.em && x.em !== w.em), 'fr'); if (ds.length < 3) return null; return { t: 'choice', pics: true, kind: 'Palabra', q: 'Selecciona «' + w.es + '»', opts: shuffle([w, ...ds]).map(x => ({ em: x.em, text: x.fr })), optSay: true, ans: w.fr, wid: [w.id], key: 'pic' + w.id }; },
  listenWord(w, pool) { if (!listenOn()) return null; const ds = distract(w.fr, pool, 'fr'); if (ds.length < 3) return null; return { t: 'choice', kind: 'Escucha', listen: true, q: '¿Qué escuchaste?', audio: w.fr, opts: shuffle([w.fr, ...ds.map(d => d.fr)]), ans: w.fr, wid: [w.id], key: 'lw' + w.id }; },
  listenSent(s, pool) { if (!listenOn()) return null; const ds = distract(s.fr, pool, 'fr'); if (ds.length < 2) return null; return { t: 'choice', kind: 'Escucha', listen: true, q: '¿Qué frase escuchaste?', audio: s.fr, opts: shuffle([s.fr, ...ds.map(d => d.fr)]), ans: s.fr, sid: s.id, key: 'ls' + s.id }; },
  typeEsFr: w => ({ t: 'type', kind: 'Escribe', q: 'Escríbelo en ' + L(), big: w.es, answers: [w.fr], lang: 'fr', wid: [w.id], key: 'tef' + w.id }),
  typeFrEs: w => ({ t: 'type', kind: 'Escribe', q: 'Escríbelo en español', big: w.fr, audio: w.fr, answers: w.alts, lang: 'es', wid: [w.id], key: 'tfe' + w.id }),
  dictWord: w => listenOn() ? { t: 'type', kind: 'Dictado', q: 'Escribe lo que escuchas', listen: true, audio: w.fr, answers: [w.fr], lang: 'fr', wid: [w.id], dict: 1, key: 'dw' + w.id } : null,
  dictSent: s => listenOn() && GSM.words(s.fr).length <= 12 ? { t: 'type', kind: 'Dictado', q: 'Escribe la frase que escuchas', listen: true, audio: s.fr, answers: [s.fr], lang: 'fr', sid: s.id, dict: 1, key: 'ds' + s.id } : null,
  typeSent: s => GSM.words(s.fr).length <= 12 ? { t: 'type', kind: 'Escribe', q: 'Escríbelo en ' + L(), big: s.es, answers: [s.fr], lang: 'fr', sid: s.id, long: 1, key: 'ts' + s.id } : null,
  tilesEsFr(s, pool) { const ans = toks(s.fr); if (ans.length > 15) return null; const extra = distract('', pool.flatMap(x => toks(x.fr)).filter(t => !ans.map(norm).includes(norm(t))), null, 3); return { t: 'tiles', kind: 'Traduce', q: 'Traduce esta frase', big: s.es, answer: ans, bank: shuffle([...ans, ...extra]), lang: 'fr', sid: s.id, after: s.fr, key: 'tsf' + s.id }; },
  tilesFrEs(s, pool) { const ans = toks(s.es); if (ans.length > 15) return null; const extra = distract('', pool.flatMap(x => toks(x.es)).filter(t => !ans.map(norm).includes(norm(t))), null, 3); return { t: 'tiles', kind: 'Traduce', q: 'Traduce esta frase', big: s.fr, audio: s.fr, answer: ans, bank: shuffle([...ans, ...extra]), lang: 'es', sid: s.id, key: 'tfs' + s.id }; },
  listenTiles(s, pool) { if (!listenOn()) return null; const ans = toks(s.fr); if (ans.length > 15) return null; const extra = distract('', pool.flatMap(x => toks(x.fr)).filter(t => !ans.map(norm).includes(norm(t))), null, 2); return { t: 'tiles', kind: 'Escucha', q: 'Toca lo que escuchas', listen: true, audio: s.fr, answer: ans, bank: shuffle([...ans, ...extra]), lang: 'fr', sid: s.id, key: 'lt' + s.id }; },
  pairs(ws) { const sel = [], sf = new Set(), se = new Set(); for (const w of shuffle(ws)) { const a = norm(w.fr), b = norm(w.es); if (sf.has(a) || se.has(b)) continue; sf.add(a); se.add(b); sel.push(w); if (sel.length === 5) break; } if (sel.length < 4) return null; return { t: 'pairs', kind: 'Parejas', q: 'Toca los pares', pairs: sel, wid: sel.map(w => w.id), key: 'pr' + sel.map(w => w.id).join() }; },
  gender(w) { if (w.gender == null) return null; const pair = M().arts.find(p => p.some(a => w.fr.startsWith(a + ' '))); if (!pair) return null; const noun = w.fr.slice(w.fr.indexOf(' ') + 1); const ans = pair[w.gender] + ' ' + noun; return { t: 'choice', kind: 'Género', q: M().gq || '¿Masculino o femenino?', big: noun, sub: w.es, opts: pair.map(a => a + ' ' + noun), optSay: true, ans, wid: [w.id], key: 'g' + w.id }; },
  cloze(s, unit) {
    const T = toks(s.fr), keys = unit.keys.map(norm);
    let idx = T.map((t, i) => keys.includes(norm(t)) ? i : -1).filter(i => i >= 0), opts;
    if (idx.length) { const i = pick(idx); const ds = distract(T[i], unit.keys, null, 3); if (ds.length < 2) idx = []; else opts = [i, ds]; }
    if (!idx.length) { const cand = T.map((t, i) => norm(t).length >= 4 ? i : -1).filter(i => i >= 0); if (!cand.length) return null; const i = pick(cand); const others = sentPool(unit.i).flatMap(x => toks(x.fr)).filter(t => norm(t).length >= 3); const ds = distract(T[i], others, null, 3); if (ds.length < 3) return null; opts = [i, ds]; }
    const [i, ds] = opts, ans = T[i];
    return { t: 'choice', kind: 'Completa', q: 'Completa la frase', cloze: T.map((t, j) => j === i ? null : t), sub: s.es, opts: shuffle([ans, ...ds]), ans, sid: s.id, after: s.fr, key: 'cz' + s.id + i };
  },
  fixSent(s, unit) { const T = toks(s.fr), keys = unit.keys.map(norm), idx = T.map((t, i) => keys.includes(norm(t)) ? i : -1).filter(i => i >= 0); if (!idx.length) return null; const i = pick(idx), ds = distract(T[i], unit.keys, null, 2); if (ds.length < 2) return null; const right = T.join(' '); return { t: 'choice', kind: 'Gramática', q: '¿Cuál frase es correcta?', sub: s.es, opts: shuffle([right, ...ds.map(d => T.map((t, j) => j === i ? d : t).join(' '))]), optSay: true, ans: right, sid: s.id, key: 'fx' + s.id }; },
  tf(s, pool) { const other = pick(pool.filter(x => x.id !== s.id && norm(x.es) !== norm(s.es))); if (!other) return null; const right = Math.random() < 0.5; return { t: 'choice', kind: 'Comprensión', q: '¿La traducción es correcta?', big: s.fr, audio: s.fr, sub: '«' + (right ? s.es : other.es) + '»', opts: ['Sí, es correcta', 'No, es incorrecta'], ans: right ? 'Sí, es correcta' : 'No, es incorrecta', reveal: s.es, sid: s.id, key: 'tf' + s.id }; },
  speak: (text, es) => speakOn() ? { t: 'speak', kind: 'Pronunciación', q: 'Lee en voz alta', text, es, key: 'sp' + text } : null,
  read(unit) { const ep = CD().hist.eps[unit.i], ss = ep && ep.lines.length >= 5 && Math.random() < 0.6 ? ep.lines : unit.sents.filter(x => !x.who); if (ss.length < 5) return null; const start = rnd(ss.length - 3), part = ss.slice(start, start + 4), hi = rnd(part.length), s = part[hi]; const ds = distract(s.es, ss.filter(x => x.id !== s.id), 'es', 3); if (ds.length < 3) return null; return { t: 'read', kind: 'Lectura', q: '¿Qué significa la frase resaltada?', passage: part.map(x => x.fr), hi, opts: shuffle([s.es, ...ds.map(d => d.es)]), ans: s.es, sid: s.id, key: 'rd' + s.id }; },
  conj(v, t, typeMode) {
    if (mono()) typeMode = false;
    const p = t === 'ger' ? 2 : rnd(6), fem = (p === 2 || p === 5) && Math.random() < 0.35, ans = conj(v.inf, t, p, fem);
    const answers = [ans]; if ([0, 1, 3, 4].includes(p)) { const alt = conj(v.inf, t, p, true); if (alt !== ans) answers.push(alt); }
    const base = { kind: 'Conjugación', big: t === 'ger' ? v.inf : (fem ? PRF : PR)[p] + ' (' + v.inf + ')', sub: (v.es ? v.es + ', ' : '') + TN[t], conj: 1, cv: v.inf, ct: t, cp: p, key: 'cj' + v.inf + t + p + fem };
    if (typeMode) return Object.assign(base, { t: 'type', q: 'Conjuga (escribe la frase completa)', answers, lang: 'fr' });
    const pool = []; ['pres', 'pc', 'imp', 'fut', 'cond', 'subj', 'pqp'].filter(x => x !== t).forEach(x => pool.push(conj(v.inf, x, p, fem))); [0, 1, 2, 3, 4, 5].filter(x => x !== p).forEach(q => pool.push(conj(v.inf, t, q, fem && (q === 2 || q === 5))));
    const ds = distract(ans, pool, null, 3); if (ds.length < 3) return null;
    return Object.assign(base, { t: 'choice', q: 'Elige la conjugación correcta', opts: shuffle([ans, ...ds]), optSay: true, ans });
  },
  table(v, t) { if (mono()) return X.conj(v, t, false); if (t === 'ger') t = 'pres'; return { t: 'table', kind: 'Tabla completa', q: 'Conjuga ' + v.inf + ' en ' + TN[t], sub: v.es, rows: [0, 1, 2, 3, 4, 5].map(p => ({ label: PR[p], answers: [conj(v.inf, t, p, false), conj(v.inf, t, p, true)] })), conj: 1, key: 'tb' + v.inf + t }; },
  number(L2) { L2 = Math.floor(L2); const max = [20, 100, 1000, 10000, 10000][L2 - 1] || 100; const n = rnd(max); if (listenOn() && !mono() && Math.random() < 0.6) return { t: 'type', kind: 'Números', q: 'Escribe en cifras el número que escuchas', listen: true, audio: frNum(n), answers: [String(n), frNum(n)], lang: 'num', key: 'nl' + n }; const set = new Set([n]); [1, -1, 10, -10, 20, 100].forEach(d => { if (n + d >= 0) set.add(n + d); }); const ds = shuffle([...set].filter(x => x !== n)).slice(0, 3); return { t: 'choice', kind: 'Números', q: '¿Cómo se escribe este número?', big: fmt(n), opts: shuffle([n, ...ds].map(frNum)), optSay: true, ans: frNum(n), key: 'nc' + n }; },
  ff() { const F = CD().ff; if (F.length < 4) return null; const f = pick(F); if (Math.random() < 0.55) { const ds = distract(f.real, [f.trap, ...shuffle(F.filter(x => x !== f).map(x => x.real))], null, 3); return { t: 'choice', kind: 'Trampa', q: '¿Qué significa realmente?', big: f.fr, audio: f.fr, opts: shuffle([f.real, ...ds]), ans: f.real, key: 'ff' + f.fr }; } const truth = Math.random() < 0.3; return { t: 'choice', kind: 'Trampa', q: '¿Verdadero o falso?', big: '«' + f.fr + '» significa «' + (truth ? f.real : f.trap) + '»', audio: f.fr, opts: ['Verdadero', 'Falso'], ans: truth ? 'Verdadero' : 'Falso', reveal: f.fr + ' = ' + f.real, key: 'ffb' + f.fr }; },
  cult() { const C = CD().cult; if (!C.length) return null; const c = pick(C); return { t: 'choice', kind: 'Cultura', q: c.q, opts: shuffle([c.a, ...c.w]), ans: c.a, key: 'cu' + c.q }; },
  idiom() { const I = CD().idioms; return I.length ? X.mcFrEs(pick(I), I) : null; },
  phon() { const P = CD().phon; if (P.length < 4) return null; const p = pick(P), ex = pick(p.ex); if (listenOn() && Math.random() < 0.6) { const others = shuffle(P.filter(x => x !== p)).slice(0, 3).map(x => pick(x.ex)); return { t: 'choice', kind: 'Fonética', listen: true, q: '¿Qué palabra escuchaste?', audio: ex, opts: shuffle([ex, ...others]), ans: ex, reveal: p.s + ': ' + p.d, phon: 1, key: 'ph' + ex }; } const ds = shuffle(P.filter(x => x !== p)).slice(0, 3).map(x => x.d); return { t: 'choice', kind: 'Fonética', q: '¿Cómo suena «' + p.s + '»?', big: p.ex.join(' · '), audio: p.ex.join(', '), opts: shuffle([p.d, ...ds]), ans: p.d, phon: 1, key: 'phd' + p.s }; }
};

/* ---- armado de lecciones ---- */
function genSet(kinds, n, make) { const out = [], used = new Set(); let guard = 0, ks = kinds.slice(); while (out.length < n && guard++ < n * 15) { const k = wpick(ks); if (!k) break; let it = null; try { it = make(k); } catch (e) { it = null; } if (!it || used.has(it.key)) continue; used.add(it.key); out.push(it); if (k === 'pairs' || k === 'tb') ks = ks.filter(x => x[0] !== k); } return out; }
function wordItem(k, w, pool) {
  if (!w) return null; if (mono()) k = MONOK[k] || k;
  switch (k) { case 'mfe': return X.mcFrEs(w, pool); case 'mef': return X.mcEsFr(w, pool); case 'pic': return X.pic(w, pool); case 'lw': return X.listenWord(w, pool); case 'tef': return X.typeEsFr(w); case 'tfe': return X.typeFrEs(w); case 'dw': return X.dictWord(w); case 'gen': return X.gender(w); case 'spw': return X.speak(w.fr, w.es); default: return null; }
}
function sentItem(k, s, unit, pool) {
  if (!s) return null; if (mono()) k = MONOK[k] || k;
  switch (k) { case 'tsf': return X.tilesEsFr(s, pool); case 'tfs': return X.tilesFrEs(s, pool); case 'lt': return X.listenTiles(s, pool); case 'ds': return X.dictSent(s); case 'ts': return X.typeSent(s); case 'tf': return X.tf(s, pool); case 'cz': return X.cloze(s, unit); case 'fx': return X.fixSent(s, unit); case 'ls': return X.listenSent(s, pool); case 'sps': { const it = X.speak(s.fr, s.es); return it && Object.assign(it, { sid: s.id }); } default: return null; }
}
const WORDK = ['mfe', 'mef', 'pic', 'lw', 'tef', 'tfe', 'dw', 'gen', 'spw'];
function mixed(unit, words, sents, Lv, n, bias = 0) {
  const p = clamp((Lv - 1) / 4 + bias, 0, 1), pool = poolAround(unit.i), sp = sentPool(unit.i);
  const kinds = [['mfe', 3 * (1 - p) + 0.6], ['mef', 2 * (1 - p) + 0.6], ['pic', 1.6 * (1 - p)], ['lw', 1.2], ['pairs', 0.8], ['gen', 0.6], ['tef', 3 * p + 0.3], ['tfe', 1.5 * p + 0.2], ['dw', 1.6 * p + 0.2], ['spw', 0.4],
    ['tsf', sents.length ? 2.2 : 0], ['tfs', sents.length ? 1.6 : 0], ['lt', sents.length ? 1.2 : 0], ['ds', sents.length ? 1.4 * p : 0], ['cz', sents.length ? 1 : 0], ['tf', sents.length ? 0.6 : 0]];
  return genSet(kinds, n, k => k === 'pairs' ? X.pairs(words.length >= 4 ? words : pool) : WORDK.includes(k) ? wordItem(k, pickWord(words), pool) : sentItem(k, pick(sents), unit, sp));
}
function nodeLesson(u, ni) {
  const unit = CD().units[u], node = NODES[ni], done = nd(u, ni), Lv = Math.min(LEVELS, 1 + done * 0.9);
  const pool = poolAround(u), sp = sentPool(u), N = node.k === 'examen' ? 16 : 10, p = (Lv - 1) / 4, fr = S.cur === 'fr';
  const sI = k => sentItem(k, pick(unit.sents), unit, sp);
  let items = [];
  if (node.k === 'vocab') {
    const ws = unit.words.filter(w => w.g === node.g), unseen = ws.filter(w => !CS().words[w.id]).slice(0, 4);
    items = unseen.map(X.intro).concat(genSet([['mfe', 3 * (1 - p) + 0.5], ['mef', 2 * (1 - p) + 0.5], ['pic', 2 * (1 - p)], ['lw', 1.3], ['pairs', 1], ['gen', 0.9], ['tef', 3 * p + 0.2], ['tfe', 2 * p + 0.2], ['dw', 2 * p], ['spw', 0.4]], N, k => k === 'pairs' ? X.pairs(ws.length >= 4 ? ws : pool) : wordItem(k, unseen.length && Math.random() < 0.5 ? pick(unseen) : pickWord(ws), pool)));
  } else if (node.k === 'frases') {
    items = genSet([['tsf', 3 - p], ['ts', 3 * p], ['tfs', 2 - p], ['lt', 2], ['ds', 2 * p + 0.2], ['tf', 1 - p], ['cz', 1.4], ['fx', 0.8], ['sps', 0.5], ['ls', 1]], N, sI);
  } else if (node.k === 'gram') {
    if (done % PER_LEVEL === 0) items.push({ t: 'note', u, key: 'note' + u });
    const hasV = unit.verbs.length > 0;
    items = items.concat(genSet([['cjc', hasV ? 3 * (1 - p) + 1 : 0], ['cjt', hasV ? 3 * p + 0.4 : 0], ['tb', hasV && Lv >= 2 ? 1.2 : 0], ['cz', 2.4], ['fx', 2.2], ['tsf', 1.6], ['ds', p]], N, k => {
      if (k === 'cjc' || k === 'cjt') return X.conj(pick(unit.verbs), pick(unit.tenses), k === 'cjt');
      if (k === 'tb') return X.table(pick(unit.verbs), pick(unit.tenses));
      return sI(k);
    }));
  } else if (node.k === 'escucha') {
    items = genSet([['lw', 2], ['ls', 2], ['dw', 2], ['ds', 2 * p + 0.6], ['lt', 2.2], ['num', fr ? (u < 4 ? 1.5 : 0.5) : 0], ['ph', 0.8]], N, k => k === 'num' ? X.number(Math.min(5, Lv + (u > 3 ? 1 : 0))) : k === 'ph' ? X.phon() : (k === 'lw' || k === 'dw') ? wordItem(k, pickWord(unit.words), pool) : sI(k));
    if (items.length < 4) items = mixed(unit, unit.words, unit.sents, Lv, N);
  } else if (node.k === 'habla') {
    items = genSet([['sps', 3], ['spw', 2], ['lt', 2], ['ls', 1], ['ph', 1.5], ['tsf', 1]], N, k => k === 'spw' ? X.speak(pickWord(unit.words).fr, null) : k === 'ph' ? X.phon() : sI(k));
    if (items.length < 4) items = mixed(unit, unit.words, unit.sents, Lv, N);
  } else if (node.k === 'lectura') {
    if (CD().hist.eps[u] && done % 2 === 0) items = [storyItem(u), ...epQuestions(u), ...epWork(u, 5)];
    else items = genSet([['rd', 4], ['tfs', 2], ['tf', 2], ['mfe', 1], ['cz', 1]], N, k => k === 'rd' ? X.read(unit) : k === 'mfe' ? X.mcFrEs(pickWord(unit.words), pool) : sI(k));
  } else if (node.k === 'cultura') {
    items = genSet([['ff', 4], ['cu', 3], ['id', u >= 8 ? 2 : 0.6], ['ph', 1], ['mfe', 1]], N, k => k === 'ff' ? X.ff() : k === 'cu' ? X.cult() : k === 'id' ? X.idiom() : k === 'ph' ? X.phon() : X.mcFrEs(pickWord(unit.words), pool));
  } else if (node.k === 'repaso') {
    const prev = u > 0 ? CD().units.slice(Math.max(0, u - 4), u).flatMap(x => x.words).filter(w => CS().words[w.id]) : [];
    items = mixed(unit, unit.words.concat(shuffle(prev.filter(w => CS().words[w.id][1] <= Date.now())).slice(0, 12)), unit.sents, Lv, N, 0.1);
  } else if (node.k === 'examen') {
    items = genSet([['tef', 2], ['ts', 2], ['tsf', 2], ['tfs', 1.5], ['ds', 1.5], ['dw', 1], ['cjt', unit.verbs.length ? 2 : 0], ['cjc', unit.verbs.length ? 1 : 0], ['tb', unit.verbs.length ? 0.6 : 0], ['cz', 2], ['fx', 1], ['mfe', 1], ['mef', 1], ['lt', 1.5], ['rd', 1]], N, k => {
      if (k === 'cjt' || k === 'cjc') return X.conj(pick(unit.verbs), pick(unit.tenses), k === 'cjt');
      if (k === 'tb') return X.table(pick(unit.verbs), pick(unit.tenses));
      if (k === 'rd') return X.read(unit);
      if (['tef', 'dw', 'mfe', 'mef'].includes(k)) return wordItem(k, pickWord(unit.words), pool);
      return sI(k);
    });
  }
  if (items.filter(x => x.t !== 'intro' && x.t !== 'note').length < 5) items = items.concat(mixed(unit, unit.words, unit.sents, Lv, N - items.length));
  return { items, ctx: { type: 'node', u, ni, L: Lv, exam: node.k === 'examen' } };
}
const availUnits = () => { const out = []; CD().units.forEach((_, u) => { if (unitAvail(u)) out.push(u); }); return out.length ? out : [0]; };
function practiceLesson(mode) {
  const U = CD().units, us = availUnits(), Lv = 3;
  const seen = Object.keys(CS().words).filter(id => WMAP[id]).map(id => WMAP[id]);
  const allW = seen.length >= 6 ? seen : us.flatMap(u => U[u].words), allS = us.flatMap(u => U[u].sents);
  const pool = allW.length >= 8 ? allW : poolAround(0), u0 = U[us[us.length - 1]];
  let items = [];
  if (mode === 'srs') { const due = dueWords().map(id => WMAP[id]); const weak = seen.slice().sort((a, b) => strength(a.id) - strength(b.id)); const src = (due.length >= 5 ? due : due.concat(weak)).slice(0, 20); const s2 = src.length ? src : allW; items = genSet([['mfe', 2], ['mef', 2], ['tef', 2.5], ['tfe', 1], ['lw', 1.2], ['dw', 1.2], ['pairs', 1], ['pic', 1]], 12, k => k === 'pairs' ? X.pairs(s2) : wordItem(k, pickWord(s2), pool)); }
  else if (mode === 'errores') { const ms = CS().mist.slice(0, 30); items = genSet([['x', 1]], 12, () => { const m = pick(ms); if (!m) return null; if (m.k === 'w') return wordItem(pick(['tef', 'mef', 'mfe', 'dw']), WMAP[m.id], pool); const s = SMAP[m.id]; return s ? sentItem(pick(['tsf', 'tfs', 'cz', 'ds']), s, U[s.u], sentPool(s.u)) : null; }); }
  else if (mode === 'escucha') items = genSet([['lw', 2], ['ls', 2], ['dw', 2], ['ds', 2], ['lt', 2], ['num', S.cur === 'fr' ? 1 : 0], ['ph', 1]], 12, k => k === 'num' ? X.number(3) : k === 'ph' ? X.phon() : (k === 'lw' || k === 'dw') ? wordItem(k, pick(allW), pool) : (s => sentItem(k, s, U[s.u], sentPool(s.u)))(pick(allS)));
  else if (mode === 'conj' || mode === 'tabla') { const vs = us.flatMap(u => U[u].verbs.map(v => [v, U[u].tenses])); const extra = [['être', 'ser/estar'], ['avoir', 'tener'], ['aller', 'ir'], ['faire', 'hacer'], ['parler', 'hablar'], ['finir', 'terminar']].map(([inf, es]) => [{ inf, es }, ['pres']]); const src = vs.concat(extra); items = mode === 'tabla' ? Array.from({ length: 5 }, () => { const [v, ts] = pick(src); return X.table(v, pick(ts)); }) : genSet([['c', 2], ['t', 1.5]], 12, k => { const [v, ts] = pick(src); return X.conj(v, pick(ts), k === 't'); }); }
  else if (mode === 'mono') items = genSet([['pic', 3], ['mfe', 2], ['mef', 2], ['lw', 1.5], ['pairs', 1], ['tsf', 1.5], ['lt', 1]], 8, k => k === 'pairs' ? X.pairs(allW) : ['tsf', 'lt'].includes(k) ? (s => sentItem(k, s, U[s.u], sentPool(s.u)))(pick(allS)) : wordItem(k, pickWord(allW), pool));
  else if (mode === 'reto') items = mixed(u0, allW, allS, 4, 15, 0.2);
  else if (mode === 'numeros') items = genSet([['n', 1]], 12, () => X.number(1 + rnd(5)));
  else if (mode === 'habla') items = genSet([['s', 3], ['w', 1]], 10, k => { if (k === 's') { const s = pick(allS); return X.speak(s.fr, s.es); } const w = pick(allW); return X.speak(w.fr, w.es); });
  else if (mode === 'ff') items = genSet([['f', 1]], 12, () => X.ff());
  else if (mode === 'cultura') items = genSet([['c', 2], ['i', 2]], 12, k => k === 'c' ? X.cult() : X.idiom());
  else if (mode === 'pares') items = genSet([['p', 1]], 12, parItem);
  else if (mode === 'dictado') items = genSet([['ds', 1]], 10, () => { const s = pick(allS); return sentItem('ds', s, U[s.u], sentPool(s.u)); });
  else if (mode === 'traducir') items = genSet([['ts', 1]], 10, () => { const s = pick(allS); return sentItem('ts', s, U[s.u], sentPool(s.u)); });
  else if (mode === 'fonetica') items = genSet([['p', 3], ['s', 1]], 12, k => k === 'p' ? X.phon() : (w => X.speak(w.fr, w.es))(pick(allW)));
  else if (mode === 'tarjetas') items = XT.cardLesson();
  else if (mode === 'conf') items = XT.confItems();
  if (!items.length) items = mixed(u0, allW, allS, Lv, 10);
  return { items, ctx: { type: 'practice', mode } };
}
/* repasar justo lo que falló en la lección que acaba de terminar */
function fixLesson(ms) {
  const U = CD().units, mk = (m, ks) => { for (const k of ks) { const w = WMAP[m.id], s = SMAP[m.id], it = m.k === 'w' ? wordItem(k, w, poolAround(w.u)) : sentItem(k, s, U[s.u], sentPool(s.u)); if (it) return it; } return null; };
  const items = ms.flatMap(m => [mk(m, m.k === 'w' ? ['mef', 'mfe'] : ['tfs', 'tf']), mk(m, m.k === 'w' ? ['tef', 'mef'] : ['tsf', 'cz'])]).filter(Boolean);
  return { items: items.filter((x, i) => i % 2 === 0).concat(items.filter((x, i) => i % 2)), ctx: { type: 'practice', mode: 'errores' } };
}
/* ================= sesión diaria: un trayecto de cinco paradas, medido en minutos reales ================= */
const BLK = {
  rep: { n: 'Repaso', w: 'el repaso', d: 'Lo que estás por olvidar', ic: 'brain' }, nue: { n: 'Lo nuevo', w: 'lo nuevo', d: 'El siguiente paso de tu línea', ic: 'vocab' },
  his: { n: 'Historia', w: 'la historia', d: 'Escucha, entiende y trabaja un episodio', ic: 'escucha' }, hab: { n: 'Habla', w: 'el habla', d: 'Actúa tu papel y afina el oído', ic: 'habla' },
  esc: { n: 'Escribe', w: 'la escritura', d: 'Frases completas y tu diario', ic: 'pen' }
};
const PLAN = { 10: { rep: 3, nue: 4, his: 3 }, 15: { rep: 4, nue: 5, his: 3, hab: 3 }, 20: { rep: 5, nue: 6, his: 4, hab: 3, esc: 2 }, 30: { rep: 7, nue: 8, his: 6, hab: 5, esc: 4 }, 45: { rep: 10, nue: 13, his: 8, hab: 8, esc: 6 } };
function makeSes(min) { const b = Object.entries(PLAN[min] || PLAN[30]).map(([k, m]) => ({ k, m, ms: 0, done: 0, ok: 0, n: 0 })); if (dueCount() < 3 && !CS().mist.length && learned() < 6) { const r = b.shift(), h = b.find(x => x.k === 'hab') || b[1]; b[0].m += Math.ceil(r.m / 2); h.m += Math.floor(r.m / 2); } /* si el repaso se acumula, hoy pesa más que lo nuevo */ const R1 = b.find(x => x.k === 'rep'), N1 = b.find(x => x.k === 'nue'); if (R1 && N1.m > 5 && dueCount() > 35) { R1.m += 3; N1.m -= 3; } return { day: dkey(), min, b, w0: learned(), v: 0 }; }
function ses() { const all = S.ses; let s = all[S.cur]; if (!s || s.day !== dkey()) { s = all[S.cur] = makeSes(S.mins); save(); } return s; }
const sesNext = () => ses().b.findIndex(x => !x.done);
function setMins(m) { S.mins = m; const s = S.ses[S.cur]; if (s && s.day === dkey() && !s.b.some(b => b.done || b.ms)) S.ses[S.cur] = makeSes(m); else if (s && s.day === dkey()) { const P = PLAN[m]; s.min = m; s.b = s.b.filter(b => b.done || P[b.k]); s.b.forEach(b => { if (!b.done && P[b.k]) b.m = P[b.k]; }); Object.keys(P).forEach(k => { if (!s.b.some(b => b.k === k) && k !== 'rep') s.b.push({ k, m: P[k], ms: 0, done: 0, ok: 0, n: 0 }); }); } save(); }

/* ---- tramos: cada parada encadena tramos cortos hasta completar sus minutos ---- */
function repSeg() {
  const now = Date.now(), W = CS().words, N = CS().sn, U = CD().units;
  const dw = dueWords().sort((a, b) => GSM.recall(W[a], now) - GSM.recall(W[b], now)).slice(0, 8), ds = dueSents().sort((a, b) => GSM.recall(N[a], now) - GSM.recall(N[b], now)).slice(0, dw.length < 6 ? 8 - dw.length : 3);
  let items = dw.map(id => { const w = WMAP[id], pool = poolAround(w.u), st = strength(id); const ks = st <= 0 ? ['mfe', 'mef', 'lw', 'pic'] : st === 1 ? ['mef', 'lw', 'tef', 'gen'] : ['tef', 'dw', 'tef', 'tfe', 'spw']; for (const k of shuffle(ks).concat('mef', 'mfe')) { const it = wordItem(k, w, pool); if (it) return it; } return null; })
    .concat(ds.map(id => { const s = SMAP[id], st = (N[id] || [0])[0]; for (const k of shuffle(st <= 1 ? ['tsf', 'cz', 'lt'] : ['tsf', 'ts', 'ds', 'sps']).concat('tsf', 'cz')) { const it = sentItem(k, s, U[s.u], sentPool(s.u)); if (it) return it; } return null; })).filter(Boolean);
  if (items.length < 5) { const m = practiceLesson(CS().mist.length >= 3 ? 'errores' : 'srs').items; items = items.concat(m.slice(0, 8 - items.length)); }
  return learned() || items.length ? { items: shuffle(items) } : null;
}
/* el examen pide 85 %, pero cada intento fallido baja 10 puntos (mínimo 65 %): lo que falta ya quedó en el repaso y no tiene caso atorarse */
const examNeed = c => c.cert ? CERT_PASS : c.type === 'node' ? Math.max(0.65, PASS - 0.1 * (CS().tries[c.u] || 0)) : PASS;
const examFail = c => { if (c.type === 'node') CS().tries[c.u] = (CS().tries[c.u] || 0) + 1; };
function nueSeg(b) {
  if (b.failed) { const u = current()[0]; return { items: CS().mist.length > 4 && Math.random() < 0.6 ? practiceLesson('errores').items : nodeLesson(u, 10).items }; }
   const [u, i] = current(), L0 = nodeLesson(u, i); return { items: L0.items, node: L0.ctx, retry: !L0.ctx.exam }; }
function escSeg(b) {
  const us = availUnits(), U = CD().units, u0 = current()[0], near = us.filter(u => u > u0 - 4 && u <= u0), S0 = near.flatMap(u => U[u].sents.filter(s => (CS().sn[s.id] || strengthOf(u) > 0))), src = S0.length >= 4 ? S0 : U[u0].sents;
  if (!b.diary && !mono() && b.ms + (LS && LS.ctx.b === b ? LS.act : 0) > b.m * 6e4 * 0.35) { b.diary = 1; return { items: [diaryItem()] }; }
  return { items: genSet([['ts', 4], ['tsf', 1.2], ['ds', 0.8], ['cj', U[u0].verbs.length ? 2 : 0], ['tef', 1]], 5, k => { if (k === 'cj') { const v = U[pick(near)]; return v.verbs.length ? X.conj(pick(v.verbs), pick(v.tenses), true) : null; } if (k === 'tef') return wordItem('tef', pickWord(U[u0].words), poolAround(u0)); const s = pick(src); return sentItem(k, s, U[s.u], sentPool(s.u)); }) };
}
const strengthOf = u => CD().units[u].words.some(w => CS().words[w.id]) ? 1 : 0;

/* ---- historias ---- */
const HIST = () => CD().hist;
const epSeen = i => CS().ep[i] || [0, 0];
/* la serie va un poco adelante de tu unidad: con dos escuchas se abre el siguiente, hasta tres por delante */
const epAvail = i => { const u = current()[0]; return i <= u || (i <= u + 3 && epSeen(i - 1)[0] >= 2); };
const epLock = i => i <= current()[0] + 3 ? 'Escucha dos veces el episodio ' + i : 'Se abre en la unidad ' + (i - 2);
function pickEp() { const H = HIST(), c = H.eps.map((_, i) => i).filter(epAvail), from = c.filter(i => i >= Math.min(CS().floor, H.eps.length - 1)); if (!c.length) return -1; const fresh1 = from.find(i => epSeen(i)[0] === 0); if (fresh1 != null) return fresh1; const low = from.filter(i => epSeen(i)[0] < 3); return (low.length ? low[low.length - 1] : c.sort((a, b) => epSeen(a)[1] - epSeen(b)[1])[0]); }
const storyItem = i => ({ t: 'story', kind: HIST().nombre, ep: i, key: 'st' + i, first: epSeen(i)[0] === 0 });
const epQuestions = i => HIST().eps[i].q.map((q, k) => ({ t: 'choice', kind: 'Comprensión', q: q.q, opts: shuffle([q.a, ...q.w]), ans: q.a, key: 'eq' + i + '-' + k }));
function epWork(i, n) { const e = HIST().eps[i], unit = CD().units[i], P = e.lines.filter(l => toks(l.fr).length <= 14); return genSet([['lt', 2], ['cz', 2], ['ds', 1.2], ['tfs', 1], ['tsf', 1.5], ['sps', 0.8]], n, k => sentItem(k, pick(P), unit, e.lines)); }
function hisSeg(b, n) {
  if (n === 0 && !b.seg) { b.ep = pickEp(); if (b.ep >= 0) return { items: [storyItem(b.ep), ...epQuestions(b.ep)], ep: b.ep }; }
  if (b.ep >= 0 && (b.seg || 0) < 3) return { items: epWork(b.ep, 6) };
  const u = current()[0], unit = CD().units[u], sp = sentPool(u); return { items: genSet([['rd', 2], ['lt', 2], ['ds', 1], ['tfs', 1.5], ['cz', 1]], 6, k => k === 'rd' ? X.read(unit) : sentItem(k, pick(unit.sents), unit, sp)) };
}
function roleItems(i) { const e = HIST().eps[i], me = HIST().me; return e.lines.map((l, k) => l.who === me ? { t: 'role', kind: 'Actúa tu papel', ep: i, ln: k, text: l.fr, es: l.es, sid: l.id, bank: shuffle([...toks(l.fr), ...distract('', e.lines.filter(x => x !== l).flatMap(x => toks(x.fr)).filter(t => !toks(l.fr).map(norm).includes(norm(t))), null, 3)]), key: 'ro' + i + '-' + k } : null).filter(Boolean); }
const parItem = () => { if (!listenOn() || !CD().pares.length) return null; const p = pick(CD().pares), a = Math.random() < 0.5 ? p.a : p.b; return { t: 'choice', kind: 'Pares de sonidos', listen: true, q: '¿Cuál escuchaste?', audio: a, opts: [p.a, p.b], ans: a, reveal: p.d, phon: 1, par: 1, key: 'pa' + p.a + a }; };
function habSeg(b) {
  const n = b.seg || 0, h = ses().b.find(x => x.k === 'his'), ep = h && h.ep >= 0 ? h.ep : HIST().eps.findIndex((_, i) => epSeen(i)[0] > 0 && epAvail(i));
  if (n === 0 && ep >= 0) return { items: roleItems(ep) };
  const pa = n % 2 ? genSet([['p', 1]], 5, parItem) : []; if (pa.length) return { items: pa };
  const us = availUnits().slice(-3), src = us.flatMap(u => CD().units[u].sents); const it = speakOn() ? genSet([['s', 1]], 4, () => { const s = pick(src); return Object.assign(X.speak(s.fr, s.es), { sid: s.id }); }) : [];
  return { items: it.length ? it : genSet([['lt', 1], ['tsf', 1]], 5, k => { const s = pick(src); return sentItem(k, s, CD().units[s.u], sentPool(s.u)); }) };
}
const SEG = { rep: repSeg, nue: nueSeg, his: hisSeg, hab: habSeg, esc: escSeg };
function startBlock(i) {
  const s = ses(), b = s.b[i]; if (!b) return; b.diary = b.diary || 0;
  const seg = SEG[b.k](b, 0); if (!seg || !seg.items.length) { b.done = 1; save(); const n = sesNext(); return n >= 0 ? startBlock(n) : (render(), undefined); }
  startLesson({ items: seg.items, ctx: { type: 'block', b, bi: i, seg, segN: 0 } });
}
/* al vaciarse la fila: acredita el tramo y, si queda tiempo, trae otro */
function blockFlow() {
  const c = LS.ctx, b = c.b, seg = c.seg;
  if (seg.node) { const n = LS.graded - (seg.g0 || 0), ok = LS.ok - (seg.o0 || 0), acc = n ? ok / n : 1; const need = seg.node.exam ? examNeed(seg.node) : 0; if (acc >= need) { const r = creditNode(seg.node, acc === 1 && n >= 6); if (seg.node.exam) { toast('examen', '¡Examen aprobado!', 'Se abre la unidad ' + (seg.node.u + 2)); confetti(); } if (r.card != null) LS.cards.push(r.card); } else { examFail(seg.node); b.failed = 1; toast('target', 'El examen quedó en ' + Math.round(acc * 100) + ' %', 'Repasamos lo que falló y mañana vas con ' + Math.round(examNeed(seg.node) * 100) + ' %.'); } }
  b.seg = (b.seg || 0) + 1; c.segN++; save();
  if (LS.act + b.ms < b.m * 6e4 * 0.85 && c.segN < 14) {
    const sg = SEG[b.k](b, c.segN); if (sg && sg.items.length) { sg.g0 = LS.graded; sg.o0 = LS.ok; c.seg = sg; LS.retry = sg.retry !== false; LS.again = new Set(); LS.queue.push(...sg.items); LS.total = LS.step + sg.items.length; return true; }
  }
  return false;
}
function stopsHTML(s, now) { return '<ol class="stops">' + s.b.map((b, i) => '<li class="' + (b.done ? 'done' : i === now ? 'now' : '') + '">' + (i === now ? '<span class="rider">' + mascot({ mood: 'happy', anim: 'walk', plain: false }) + '</span>' : '') + '<i class="dot">' + (b.done ? ico('check') : '') + '</i><b>' + BLK[b.k].n + '</b><small>' + b.m + ' min</small></li>').join('') + '</ol>'; }
function blockEnd() {
  const Ls = LS, b = Ls.ctx.b, s = ses(), acc = Ls.graded ? Ls.ok / Ls.graded : 1, xp = Math.round(Ls.act / 6e4 * 6) + 5 + Math.floor(Ls.maxCombo / 5), r = bank(Ls.act, xp, 3, 1);
  b.ms += Ls.act; b.done = 1; b.ok += Ls.ok; b.n += Ls.graded; s.x = (s.x || 0) + xp; const n = sesNext(), fin = n < 0;
  if (fin) { S.gems += 15; S.st.ses = (S.st.ses || 0) + 1; s.v++; }
  save(); SFX.done(); Ls.after = r.after.concat(Ls.cards.map(cardScreen)); $('#lesson .l-prog i').style.width = '100%';
  const tot = s.b.reduce((a, x) => a + x.ms, 0), ok = s.b.reduce((a, x) => a + x.ok, 0), nn = s.b.reduce((a, x) => a + x.n, 0);
  if (fin) {
    confetti(); grisou('¡Llegaste a la terminal! Hoy practicaste ' + Math.round(tot / 6e4) + ' minutos.');
    const miss = CS().mist.slice(0, 4).map(m => m.k === 'w' ? WMAP[m.id] : SMAP[m.id]).filter(Boolean), tom = countDue(Date.now() + 864e5);
    $('#lbody').innerHTML = '<div class="result fin"><div class="sign"><h1>Fin del trayecto</h1>' + stopsHTML(s, -1) + '</div><dl class="facts"><div><dt>Tiempo activo</dt><dd>' + Math.max(1, Math.round(tot / 6e4)) + ' min</dd></div><div><dt>Precisión</dt><dd>' + (nn ? Math.round(ok / nn * 100) : 100) + ' %</dd></div><div><dt>Palabras nuevas</dt><dd>' + Math.max(0, learned() - s.w0) + '</dd></div><div><dt>Repaso mañana</dt><dd>' + tom + '</dd></div></dl>' + (miss.length ? '<div class="left"><h3>Quédate con esto</h3><div class="wlist">' + miss.map(m => '<button class="wrow two" data-say="' + esc(m.fr) + '"><b>' + esc(m.fr) + '</b><span>' + esc(m.es) + '</span></button>').join('') + '</div></div>' : '') + '</div>';
    $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn" data-act="done">Terminar</button></div></div>';
  } else {
    grisou(pick(PRAISE) + ' Siguiente parada: ' + BLK[s.b[n].k].n + '.');
    $('#lbody').innerHTML = '<div class="result fin"><div class="sign"><p>Próxima parada</p><h1>' + BLK[s.b[n].k].n + '</h1>' + stopsHTML(s, n) + '</div><p class="sub">' + BLK[b.k].n + ': ' + Ls.ok + ' de ' + Ls.graded + ' aciertos en ' + Math.max(1, Math.round(b.ms / 6e4)) + ' min.</p><p>' + BLK[s.b[n].k].d + '. Unos ' + s.b[n].m + ' minutos.</p></div>';
    $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn ghost" data-act="done">Pausar aquí</button><button class="btn" data-act="sesgo">Seguir</button></div></div>';
  }
  $('#lfoot').className = 'l-foot';
}

/* ---- cuentas comunes al terminar cualquier práctica ---- */
function creditNode(ctx, perfect) {
  const k = ctx.u + '-' + ctx.ni, was = CS().nodes[k] || 0, turbo = perfect && !ctx.exam && S.set.turbo && was + 1 < PER_NODE; if (turbo) S.st.turbo++;
  CS().nodes[k] = Math.max(was, Math.min(PER_NODE, ctx.exam ? Math.max(PER_LEVEL, was + 1) : was + (turbo ? 2 : 1))); if (ctx.exam) S.st.exam++;
  let card = null; if (ctx.exam && !S.cards[S.cur + ':' + ctx.u]) { S.cards[S.cur + ':' + ctx.u] = Date.now(); S.st.cards++; S.gems += 20; card = ctx.u; }
  return { turbo, card };
}
const cardScreen = u => () => { grisou('¡Nueva postal para tu álbum!'); return '<div class="result"><h1>¡Nueva postal!</h1>' + postcard(S.cur, u, true) + '<p class="sub">+20 croissants. Está en Logros, pestaña Álbum.</p></div>'; };
function bank(ms, xp, gems, les) {
  const t = dkey(), day = S.days[t] || (S.days[t] = { l: 0, x: 0 }), lv0 = lvlInfo().lv, m0 = (day.ms || 0) / 6e4;
  day.ms = (day.ms || 0) + ms; S.st.ms += ms; CS().ms = (CS().ms || 0) + ms; day.x += xp; S.xp += xp; S.gems += gems; qbump('xp', xp);
  if (navigator.storage && navigator.storage.persist && !bank.p) { bank.p = 1; navigator.storage.persist().catch(() => { /* el navegador decide */ }); }
  if (les) { day.l += les; day.c = day.c || {}; day.c[S.cur] = (day.c[S.cur] || 0) + les; S.st.les += les; CS().les += les; qbump('les', les); const hr = new Date().getHours(), wd = new Date().getDay(); if (hr < 7) S.st.early++; if (hr >= 23) S.st.night++; if (wd === 0 || wd === 6) S.st.wknd++; }
  let ext = false, mile = null; if ((les || day.ms >= 3e5) && S.last !== t) { S.streak = (S.last && dayDiff(S.last, t) === 1) ? S.streak + 1 : 1; S.last = t; ext = true; S.best = Math.max(S.best, S.streak); if ([3, 7, 14, 30, 50, 100, 200, 365, 500, 1000].includes(S.streak) && !S.miles[S.streak]) { mile = S.streak; S.miles[mile] = Date.now(); S.gems += mile * 5; if (S.freezes < 3) S.freezes++; } }
  const goalHit = m0 < S.mins * 0.85 && day.ms / 6e4 >= S.mins * 0.85; if (goalHit) { S.st.goalDays++; S.gems += 10; }
  const lv1 = lvlInfo().lv; if (lv1 > lv0) S.gems += 15 * lv1; save();
  const after = [];
  if (ext) after.push(() => { grisou(S.streak === 1 ? '¡Empezaste una racha! Vuelve mañana.' : '¡Llevas ' + S.streak + ' días de racha!' + (mile ? ' Te ganaste un premio.' : '')); return '<div class="result"><div class="flame">' + ico('flame') + '</div><h1>' + S.streak + (S.streak === 1 ? ' día' : ' días') + ' de racha</h1>' + weekStrip() + (mile ? '<div class="reward">' + ico('gift') + '<div><b>Premio de racha</b><small>+' + mile * 5 + ' croissants y un protector</small></div></div>' : '') + '<p class="sub">Vuelve mañana para que crezca.</p></div>'; });
  if (goalHit) after.push(() => { grisou('¡Cumpliste tu meta diaria! Estoy muy orgulloso de ti.'); return '<div class="result"><div class="rm">' + mascot({ mood: 'happy', anim: 'party', wear: { party: 1 } }) + '</div><h1>Meta diaria cumplida</h1><p class="sub">+10 croissants.</p></div>'; });
  if (lv1 > lv0) after.push(() => { const unl = POSES.filter(p => p.lv === lv1); grisou('¡Subiste al nivel ' + lv1 + '!'); return '<div class="result"><div class="lvbig">' + ico('level') + '<b>' + lv1 + '</b></div><h1>¡Nivel ' + lv1 + '!</h1><p class="sub">+' + 15 * lv1 + ' croissants.</p>' + (unl.length ? '<div class="reward"><div class="rw-m">' + mascot({ mood: unl[0].mood, anim: unl[0].anim, wear: unl[0].wear }) + '</div><div><b>Pose desbloqueada: ' + unl[0].n + '</b><small>Úsala como logo en Perfil.</small></div></div>' : '') + '</div>'; });
  return { after, day };
}

/* ---- voces de una historia: cada personaje suena distinto ---- */
let PLAY = 0;
function stopPlay() { PLAY++; if (HAS_TTS) try { speechSynthesis.cancel(); } catch (e) { /* nada */ } }
function voicesOf(lang) { const p = lang.slice(0, 2), good = /google|natural|premium|enhanced|neural|siri/i, a = VOICES.filter(v => v.lang.replace('_', '-') === lang), l = a.length ? a : VOICES.filter(v => v.lang.startsWith(p)), g = l.filter(v => good.test(v.name)); return g.length >= 2 ? g : l; }
function lineUtter(l, who, slow) { const vs = voicesOf(M().voice), i = Math.max(0, who.indexOf(l.who)), me = l.who === HIST().me, u = new SpeechSynthesisUtterance(l.fr); u.lang = M().voice; const v = vs.length > 1 ? vs[i % vs.length] : voiceFor(M().voice); if (v) u.voice = v; u.pitch = vs.length > 1 ? 1 : me ? 1.15 : 0.85 + (i % 2) * 0.1; u.rate = slow ? 0.65 : S.set.rate; return u; }
function playLines(e, from, to, slow, onLine, onEnd) {
  stopPlay(); if (!HAS_TTS) return; const tok = PLAY, who = [...new Set(e.lines.map(l => l.who))].sort((a, b) => (a === HIST().me ? -1 : b === HIST().me ? 1 : 0));
  const go = i => { if (tok !== PLAY) return; if (i >= to) { onLine && onLine(-1); onEnd && onEnd(); return; } onLine && onLine(i); let f = false; const nx = () => { if (f) return; f = true; clearTimeout(wd); setTimeout(() => go(i + 1), 320); }, wd = setTimeout(nx, 4000 + e.lines[i].fr.length * 130); try { const u = lineUtter(e.lines[i], who, slow); u.onend = u.onerror = nx; speechSynthesis.speak(u); } catch (x) { nx(); } };
  setTimeout(() => go(from), 60);
}
const chatHTML = (e, hide, n = 99) => '<div class="chat' + (hide ? ' veil' : '') + '" id="chat">' + e.lines.slice(0, n).map((l, i) => '<button class="ln' + (l.who === HIST().me ? ' me' : '') + '" data-ln="' + i + '"><small>' + esc(l.who) + '</small><b lang="' + M().voice + '">' + esc(l.fr) + '</b><span hidden>' + esc(l.es) + '</span></button>').join('') + '</div>';
const markLine = i => { $$('#chat .ln').forEach((x, k) => x.classList.toggle('on', k === i)); const el = $$('#chat .ln')[i]; if (el && LS) el.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); };
function renderStory(it) {
  const e = HIST().eps[it.ep], veil = HAS_TTS && listenOn();
  $('#lbody').innerHTML = '<div class="ep-h"><span class="bul">' + (it.ep + 1) + '</span><div><h2>' + esc(e.t) + '</h2><p>' + esc(e.es) + '</p></div></div>' + (HAS_TTS ? '<div class="player"><button class="btn" data-act="stplay">' + ico('spk') + 'Escuchar</button><button class="btn ghost ico" data-act="stslow" aria-label="Escuchar despacio">' + ico('turtle') + '</button><button class="btn ghost" data-act="stveil" aria-pressed="' + !veil + '">' + (veil ? 'Mostrar texto' : 'Ocultar texto') + '</button></div>' : '') + '<p class="sub small" id="sttip">' + (veil ? 'Primero solo escucha, sin leer. Luego muestra el texto y toca una línea para oírla y ver qué significa.' : 'Toca una línea para oírla y ver qué significa.') + '</p>' + chatHTML(e, veil);
  foot('go', { label: LS.ctx.solo ? 'Terminar' : 'Ir a las preguntas' }); if (veil && S.set.auto) setTimeout(() => LS && LS.cur === it && playLines(e, 0, e.lines.length, false, markLine), 500);
}
function openEp(i) { startLesson({ items: [storyItem(i), ...epQuestions(i), ...epWork(i, 5)], ctx: { type: 'practice', mode: 'historia', ep: i } }); }
function openRole(i) { startLesson({ items: roleItems(i), ctx: { type: 'practice', mode: 'papel' } }); }

/* ---- actuar tu papel: te dan la idea en español, tú lo dices o lo escribes ---- */
function renderRole(it) {
  const e = HIST().eps[it.ep], prev = it.ln ? e.lines[it.ln - 1] : null;
  $('#lbody').innerHTML = '<div class="l-kind">' + esc(e.t) + '</div>' + (it.ln === 0 || prev.who === HIST().me ? '' : '<div class="chat"><button class="ln" data-ln="' + (it.ln - 1) + '"><small>' + esc(prev.who) + '</small><b lang="' + M().voice + '">' + esc(prev.fr) + '</b><span hidden>' + esc(prev.es) + '</span></button></div>') +
    '<div class="cue"><small>Te toca. Di en ' + L() + ':</small><b>' + esc(it.es) + '</b></div>' + (mono() ? '<div class="tline" id="tline" aria-label="Tu respuesta"></div><div class="bank" id="tbank">' + it.bank.map((t, i) => '<button class="tile" data-tile="' + i + '">' + esc(t) + '</button>').join('') + '</div>'
      : '<textarea class="typebox" id="tbox" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" lang="' + M().voice + '" placeholder="Dilo con el micrófono o escríbelo" aria-label="Tu respuesta"></textarea><div class="role-b">' + (SR && speakOn() ? '<button class="mic sm" id="micBtn" aria-label="Hablar">' + ico('habla') + '</button>' : '') + '<button class="btn ghost sm" data-act="rohint">Dame una pista</button></div><p class="sub small" id="micMsg" aria-live="polite"></p>' + keyboard('fr'));
  LS.sel = []; LS.hint = 0; foot('ask'); const t = $('#tbox'); if (t) { t.addEventListener('input', () => ready(t.value.trim().length > 0)); t.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (LS.state === 'ask' && t.value.trim()) check(); else if (LS.state !== 'ask') next(); } }); }
  if (prev && prev.who !== HIST().me) setTimeout(() => LS && LS.cur === it && playLines(e, it.ln - 1, it.ln, false), 250);
}

/* ---- grabarte y compararte con el modelo ---- */
let REC = null;
async function recGo(btn) {
  const it = LS.cur, msg = $('#micMsg');
  if (REC) { REC.stop(); return; }
  try {
    stopPlay(); const st = await navigator.mediaDevices.getUserMedia({ audio: true }), mr = new MediaRecorder(st), ch = []; REC = mr;
    mr.ondataavailable = ev => ch.push(ev.data);
    mr.onstop = () => { st.getTracks().forEach(t => t.stop()); REC = null; if (!LS || LS.cur !== it) return; const url = URL.createObjectURL(new Blob(ch, { type: mr.mimeType })); btn.classList.remove('rec'); btn.innerHTML = ico('voice') + 'Grabar otra vez'; msg.textContent = 'Primero el modelo, luego tú. ¿Suenan igual?'; const me = new Audio(url), u = utter(it.text, M().voice, S.set.rate, 1); let f = false; const go = () => { if (f) return; f = true; me.play().catch(() => { /* nada */ }); }; u.onend = u.onerror = go; setTimeout(go, 3000 + it.text.length * 110); speechSynthesis.speak(u); };
    mr.start(); btn.classList.add('rec'); btn.innerHTML = ico('voice') + 'Detener'; msg.textContent = 'Grabando… lee la frase y toca Detener.'; setTimeout(() => { if (REC === mr) mr.stop(); }, 12000);
  } catch (e) { REC = null; msg.textContent = 'No pude usar el micrófono. Dale permiso en tu navegador o repite en voz alta.'; }
}
const CAN_REC = !!(navigator.mediaDevices && window.MediaRecorder && HAS_TTS);

/* ---- diario: escritura libre ---- */
const TEMAS = {
  A1: ['Preséntate: quién eres, de dónde vienes y cómo estás hoy.', 'Describe a una persona de tu familia.', '¿Qué desayunas normalmente?', 'Describe tu cuarto: ¿qué hay?', '¿Cómo es un día normal para ti?', '¿Qué ropa traes puesta hoy?'],
  A2: ['¿Qué hiciste ayer?', '¿Qué vas a hacer este fin de semana?', 'Cuenta un viaje corto.', '¿Qué te gusta y qué no te gusta hacer?', 'Describe el clima de tu ciudad.', 'Cuenta la última vez que fuiste a un restaurante.'],
  B1: ['¿Cómo era tu vida cuando tenías diez años?', 'Cuenta una anécdota que te dio risa.', '¿Dónde te ves en cinco años?', 'Recomienda una película y di por qué.', '¿Qué harías si no tuvieras que trabajar?', 'Da tu opinión: ¿ciudad o campo?'],
  B2: ['¿Las redes sociales nos acercan o nos alejan?', 'Escribe a tu jefe para pedir un día libre.', '¿Qué cambiarías de tu ciudad?', 'Cuenta un error que te enseñó algo.', 'Defiende una opinión impopular.', '¿Se puede vivir sin plástico?'],
  C1: ['Resume un debate actual y toma postura.', 'Escribe el inicio de un cuento.', '¿Qué se pierde al traducir un chiste?', 'Carta formal: reclama un servicio mal hecho.', '¿El progreso siempre es progreso?', 'Describe un lugar para que se sienta, no solo se vea.'],
  C2: ['Escribe un editorial de un párrafo.', 'Imita el estilo de un autor que admires.', 'Defiende una postura con la que no estás de acuerdo.', 'Retrata a alguien solo con sus acciones.', '¿Qué dice tu idioma de ti?', 'Escribe el discurso que darías en tu despedida.']
};
function diaryItem() { const u = current()[0], unit = CD().units[u], T = TEMAS[unit.lv] || TEMAS.A1, seen = unit.words.filter(w => CS().words[w.id]); return { t: 'diary', kind: 'Tu diario', tema: T[(CS().diary.length) % T.length], ws: shuffle(seen.length >= 3 ? seen : unit.words).slice(0, 3), lv: unit.lv, u, min: { A1: 6, A2: 12, B1: 25, B2: 40, C1: 60, C2: 60 }[unit.lv], key: 'di' + Date.now() }; }
function renderDiary(it) {
  $('#lbody').innerHTML = '<div class="l-kind">Tu diario</div><h2 class="l-q">' + esc(it.tema) + '</h2><p class="sub">Escribe en ' + L() + ', sin traductor. Equivocarte aquí está bien. Intenta usar:</p><div class="chips-w">' + it.ws.map(w => '<button class="chipb" data-say="' + esc(w.fr) + '">' + ico('spk') + esc(w.fr) + ' <small>' + esc(w.es) + '</small></button>').join('') + '</div><textarea class="typebox tall" id="tbox" rows="6" lang="' + M().voice + '" spellcheck="true" placeholder="Unas ' + it.min + ' palabras o más" aria-label="Tu texto"></textarea><p class="sub small" id="dcount">0 palabras</p>' + keyboard('fr');
  $('#lfoot').className = 'l-foot'; $('#lfoot').innerHTML = '<div class="f-in"><div class="f-skip"><button class="btn ghost" data-act="next">Hoy no</button></div><div class="f-btns"><button class="btn" id="checkBtn" data-act="dsave" disabled>Guardar</button></div></div>'; LS.state = 'ok';
  const t = $('#tbox'), used = () => { const x = ' ' + norm(t.value).replace(/'/g, "' ") + ' '; $$('.chips-w [data-say]').forEach(c => c.classList.toggle('used', x.includes(' ' + norm(c.dataset.say).replace(M().art, '').trim() + ' '))); };
  t.addEventListener('input', () => { CS().draft = t.value.trim() ? { p: it.tema, t: t.value } : null; clearTimeout(renderDiary.t); renderDiary.t = setTimeout(save, 600); used(); const n = GSM.words(t.value).length; $('#dcount').textContent = n + (n === 1 ? ' palabra' : ' palabras') + (n >= it.min ? '. ¡Listo para guardar!' : ' de ' + it.min); ready(n >= 3); });
  const dr = CS().draft; if (dr && dr.t) { t.value = dr.t; t.dispatchEvent(new Event('input')); $('#dcount').textContent += '. Recuperé tu borrador.'; }
}
const aiFix = d => 'Soy hispanohablante de México y estudio ' + L() + ' (nivel ' + (d.lv || levelOf(S.cur)) + '). Corrige mi texto. 1) Dame la versión corregida. 2) Explícame en español cada error, uno por renglón, con la regla. 3) Dame una versión más natural, como lo diría un nativo. 4) Dime las dos cosas que más me conviene practicar.\n\nTema: ' + d.p + '\nMi texto:\n' + d.t;
function aiTalk() { const u = current()[0], unit = CD().units[u], H = HIST().eps[Math.min(u, HIST().eps.length - 1)], ws = shuffle(unit.words.filter(w => CS().words[w.id])).slice(0, 12).map(w => w.fr), bad = CS().mist.slice(0, 8).map(m => m.k === 'w' ? WMAP[m.id] : SMAP[m.id]).filter(Boolean).map(x => x.fr); return 'Eres mi compañero de conversación en ' + L() + '. Soy hispanohablante de México, nivel ' + unit.lv + '.\n\nSituación: ' + (H ? H.es : unit.es) + ' Tú haces el otro personaje.\n\nReglas:\n- Habla solo en ' + L() + ', con frases cortas de nivel ' + unit.lv + '. Una pregunta a la vez y espera mi respuesta.\n- Si me equivoco, repite mi frase bien dicha y sigue la conversación, sin sermones.\n- Si me trabo, dame una pista en español.\n- Tema de gramática que estoy viendo: ' + unit.gt + '.\n' + (ws.length ? '- Haz que use estas palabras: ' + ws.join(', ') + '.\n' : '') + (bad.length ? '- Últimamente fallo en: ' + bad.join(' / ') + '.\n' : '') + '- Después de 10 turnos, termina y dame en español mis 3 errores principales con su corrección.\n\nEmpieza tú.'; }
function showPrompt(title, txt, text) { modal('<h2>' + title + '</h2><p>' + txt + '</p><textarea class="code" id="bk" readonly rows="9">' + esc(text) + '</textarea><div class="row-btn"><button class="btn" data-act="copybk">Copiar</button><button class="btn ghost" data-act="closemodal">Cerrar</button></div>'); }

/* ---- por qué estuvo mal ---- */
function explain(it, mine) {
  const right = it.answers ? it.answers[0] : it.answer ? (it.after || it.answer.join(' ')) : it.text || it.ans, out = [];
  if (!mine) return '';
  if (it.conj && it.cv) { const f = norm(mine); search: for (const t of ['pres', 'pc', 'imp', 'fut', 'cond', 'subj', 'pqp']) for (let p = 0; p < 6; p++) if (norm(conj(it.cv, t, p, false)) === f || norm(conj(it.cv, t, p, true)) === f) { if (t !== it.ct || p !== it.cp) out.push('«' + mine.trim() + '» es ' + TN[t] + (p !== it.cp ? ', para «' + PR[p] + '»' : '') + '. Aquí toca ' + TN[it.ct] + '.'); break search; } }
  if (it.t === 'choice' && it.wid && it.kind !== 'Género') { const U = CD().units, u = WMAP[it.wid[0]].u, near = [u, u - 1, u + 1, u - 2, u + 2].filter(x => U[x]).flatMap(x => U[x].words), w = near.find(x => norm(x.fr) === norm(mine)) || near.find(x => norm(x.es) === norm(mine)); if (w && w.id !== it.wid[0]) out.push('«' + w.fr + '» es «' + w.es + '».'); }
  if (it.kind === 'Género') { const w = WMAP[it.wid[0]]; const e = ruleGender(w); out.push(e || 'Apréndela siempre con su artículo: ' + it.ans + '.'); }
  if (it.lang === 'fr' || it.t === 'role' || it.cloze) { const h = GSM.hint(S.cur, it.cloze ? it.cloze.map(x => x === null ? mine : x).join(' ') : mine, it.after || right); if (h) out.push(h); }
  return out.map(x => '<span class="why">' + esc(x) + '</span>').join('');
}
/* terminaciones francesas que casi siempre dan el género */
const FRG = [[/(tion|sion|té|ette|ence|ance|ure|ie|esse|ude)$/, 1], [/(age|ment|eau|isme|oir|al|et|ier|in)$/, 0]];
function ruleGender(w) { if (S.cur !== 'fr' || !w) return ''; const n = w.fr.split(' ').pop(); for (const [re, g] of FRG) { const m = n.match(re); if (m && w.gender === g) return 'Pista: casi todas las palabras en «-' + m[1] + '» son ' + (g ? 'femeninas' : 'masculinas') + '.'; } return ''; }
const diffHTML = (mine, right) => GSM.diff(mine, right).map(x => x.ok ? esc(x.w) : '<mark>' + esc(x.w) + '</mark>').join(' ');

/* ---- prueba de ubicación adaptativa: busca tu unidad en unos 5 minutos ---- */
function placeBatch() { const c = LS ? LS.ctx : placeBatch.c, u = c.mid = Math.floor((c.lo + c.hi + 1) / 2), unit = CD().units[u - 1], sp = sentPool(u - 1); c.g0 = LS ? LS.graded : 0; c.o0 = LS ? LS.ok : 0; return genSet([['tsf', 2], ['cz', 2], ['mef', 1.5], ['mfe', 1]], 4, k => WORDK.includes(k) ? wordItem(k, pick(unit.words), poolAround(u - 1)) : sentItem(k, pick(unit.sents), unit, sp)); }
function startPlace() { const ctx = { type: 'place', lo: 0, hi: 47, mid: 0, n: 0 }; placeBatch.c = ctx; LS = null; startLesson({ items: placeBatch(), ctx }); }
function placeFlow() { const c = LS.ctx, pass = LS.ok - c.o0 >= 3; if (pass) c.lo = c.mid; else c.hi = c.mid - 1; c.n++; if (c.lo >= c.hi || c.n >= 6) return false; const b = placeBatch(); LS.queue.push(...b); LS.total = LS.step + b.length * Math.max(1, Math.ceil(Math.log2(c.hi - c.lo + 1))); return true; }
function placeEnd() { const u = LS.ctx.lo, unit = CD().units[Math.min(47, u)]; bank(LS.act, 10, 5, 1); CS().floor = Math.max(CS().floor, u); if (u) S.st.jump++; delete S.ses[S.cur]; save(); SFX.done(); $('#lesson .l-prog i').style.width = '100%'; $('#lfoot').className = 'l-foot'; $('#lbody').innerHTML = '<div class="result fin"><div class="sign"><p>Tu lugar en la línea</p><h1>Unidad ' + (Math.min(47, u) + 1) + ', nivel ' + unit.lv + '</h1></div><h2>' + esc(unit.t) + '</h2><p class="sub">' + (u ? 'Todo lo anterior queda abierto para repasar. Si te queda fácil o difícil, puedes saltar de unidad cuando quieras.' : 'Empezamos desde la primera estación, con buenos cimientos.') + '</p></div>'; $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn" data-act="close">Ver mi línea</button></div></div>'; }

/* ---- pronóstico honesto: horas acumuladas contra horas típicas por nivel ---- */
const HORAS = { fr: [70, 170, 330, 530, 780], pt: [50, 130, 260, 430, 650], en: [80, 190, 370, 570, 820], de: [90, 210, 420, 640, 920], sv: [80, 190, 380, 580, 850], ru: [130, 290, 540, 850, 1200] };
function pace() { let ms = 0, n = 0; for (let i = 1; i <= 14; i++) { const r = S.days[dkey(new Date(Date.now() - i * 864e5))]; if (r) n++; ms += (r && r.ms) || 0; } return n >= 5 ? Math.max(3, ms / 14 / 6e4) : S.mins; }
function routeCard() {
  const H = HORAS[S.cur], base = CS().floor ? (H[Math.floor(CS().floor / 8) - 1] || 0) : 0, h = base + (CS().ms || 0) / 36e5, p = pace(), max = H[3];
  const rows = ['A1', 'A2', 'B1', 'B2'].map((l, i) => { const left = H[i] - h, d = new Date(Date.now() + Math.max(0, left) / (p / 60) * 864e5); return '<li class="' + (left <= 0 ? 'done' : '') + '" style="--lv:var(--' + l + ')"><span class="bul">' + l + '</span><div><b>' + LVNAME[l] + '</b><small>' + (left <= 0 ? 'Horas cumplidas' : 'Hacia ' + d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })) + '</small></div><span class="hrs">' + H[i] + ' h</span></li>'; }).join('');
  return '<div class="card"><h3>¿Cuándo llego?</h3><p class="sub">Llevas ' + h.toFixed(1) + ' h de ' + L() + '. Con ' + Math.round(p) + ' min al día:</p><ol class="route">' + rows + '</ol><p class="small sub">Es una estimación con horas típicas para hispanohablantes, no una promesa. Desde B1, sumar conversación real, series y lectura acelera mucho.</p></div>';
}

/* ---- vistas nuevas ---- */
function viewHistorias() {
  const H = HIST(), nx = pickEp();
  return '<div class="sec-h"><div><h2>' + esc(H.nombre) + '</h2><p>Una serie por episodios. Primero escucha, luego lee y al final actúa el papel de ' + esc(H.me) + '.</p></div></div><ol class="line eps">' + H.eps.map((e, i) => { const n = epSeen(i)[0], ok = epAvail(i), u = CD().units[i]; return '<li class="' + (n ? 'done' : ok ? 'open' : 'lock') + (i === nx ? ' now' : '') + '" style="--lv:' + lvColor(u.lv) + '"><button class="st" data-ep="' + i + '"' + (ok ? '' : ' aria-disabled="true"') + '><i class="dot">' + (n ? ico('check') : ok ? '' : ico('lock')) + '</i><span class="st-t"><b>' + (i + 1) + '. ' + esc(e.t) + '</b><small>' + (ok ? esc(e.es) : epLock(i)) + '</small></span><span class="st-r">' + (n ? n + (n === 1 ? ' vez' : ' veces') : ok && i === nx ? 'Nuevo' : '') + '</span></button></li>'; }).join('') + '</ol>' + (H.eps.length < 48 ? '<p class="sub small">Esta serie cubre A1 y A2. Después, tu sesión usa lecturas de cada unidad.</p>' : '');
}
function epSheet(i) { const e = HIST().eps[i]; if (!epAvail(i)) { toast('lock', 'Episodio ' + (i + 1) + ' bloqueado', epLock(i)); return; } modal('<h2>' + (i + 1) + '. ' + esc(e.t) + '</h2><p>' + esc(e.es) + '</p><div class="stack"><button class="btn block" data-act="epgo" data-i="' + i + '">' + ico('spk') + 'Escuchar y entender</button><button class="btn ghost block" data-act="eprole" data-i="' + i + '">' + ico('habla') + 'Actuar el papel de ' + esc(HIST().me) + '</button></div>'); }
function viewDiario() { const D = CS().diary; return '<div class="sec-h"><div><h2>Tu diario</h2><p>' + (D.length ? D.length + (D.length === 1 ? ' texto' : ' textos') + ' en ' + L() + '. Vuelve a leer los primeros: ahí se nota el avance.' : 'Aquí se guarda lo que escribes en ' + L() + '.') + '</p></div></div><button class="btn block" data-act="diary">Escribir algo hoy</button><div class="stack mt">' + D.map((d, i) => '<article class="card"><small class="sub">' + new Date(d.d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) + '</small><h3>' + esc(d.p) + '</h3><p class="d-t" lang="' + M().voice + '">' + esc(d.t) + '</p><div class="row-btn"><button class="btn ghost sm" data-say="' + esc(d.t) + '">Escuchar</button><button class="btn ghost sm" data-dfix="' + i + '">Corregir con IA</button></div></article>').reverse().join('') + '</div>'; }

/* ---- supervivencia: 3 vidas, sin fin; cada 6 aciertos sube la dificultad ---- */
function survBatch(n) {
  const U = CD().units, us = availUnits(), seen = Object.keys(CS().words).filter(id => WMAP[id]).map(id => WMAP[id]);
  const allW = seen.length >= 8 ? seen : us.flatMap(u => U[u].words), allS = us.flatMap(u => U[u].sents), pool = allW.length >= 8 ? allW : poolAround(0);
  const tier = Math.min(3, Math.floor((LS && LS.ctx.surv ? LS.ok : 0) / 6)), on = c => c ? 1 : 0;
  const kinds = [['mfe', 3], ['mef', 2.5], ['pic', tier < 2 ? 1.5 : 0.3], ['lw', 1.2], ['pairs', on(tier < 2) * 0.6], ['tsf', on(tier >= 1) * 2], ['tfs', on(tier >= 1) * 1.5], ['cz', on(tier >= 1) * 1.5], ['lt', on(tier >= 1)], ['tef', on(tier >= 2) * 2.5], ['dw', on(tier >= 2) * 1.2], ['fx', on(tier >= 2)], ['ds', on(tier >= 3) * 1.5]];
  return genSet(kinds, n, k => k === 'pairs' ? X.pairs(allW) : WORDK.includes(k) ? wordItem(k, pickWord(allW), pool) : (s => s ? sentItem(k, s, U[s.u], sentPool(s.u)) : null)(pick(allS)));
}
const survLesson = () => ({ items: survBatch(6), ctx: { type: 'surv', surv: true, mode: 'surv' } });
function jumpLesson(u) {
  const U = CD().units.slice(Math.max(0, u - 6), u);
  const items = genSet([['tef', 2], ['tsf', 3], ['mef', 1], ['cz', 2], ['cj', S.cur === 'fr' ? 2 : 0], ['ds', 1]], 16, k => { const unit = pick(U); if (k === 'cj') return unit.verbs.length ? X.conj(pick(unit.verbs), pick(unit.tenses), Math.random() < 0.5) : null; if (k === 'tef' || k === 'mef') return wordItem(k, pick(unit.words), poolAround(unit.i)); return sentItem(k, pick(unit.sents), unit, sentPool(unit.i)); });
  return { items, ctx: { type: 'jump', u, exam: true } };
}
function certLesson(lv) { RIGOR = true; try { return certLesson0(lv); } finally { RIGOR = false; } }
function certLesson0(lv) {
  const U = CD().units.filter(x => x.lv === lv);
  const items = genSet([['tef', 3], ['tsf', 4], ['tfs', 2], ['ds', 2], ['dw', 1], ['cz', 3], ['fx', 2], ['rd', 2], ['cjt', S.cur === 'fr' ? 3 : 0], ['tb', S.cur === 'fr' ? 1 : 0], ['lt', 1.5], ['ff', 1]], 30, k => {
    const unit = pick(U);
    if (k === 'cjt') return unit.verbs.length ? X.conj(pick(unit.verbs), pick(unit.tenses), true) : null;
    if (k === 'tb') return unit.verbs.length ? X.table(pick(unit.verbs), pick(unit.tenses)) : null;
    if (k === 'rd') return X.read(unit); if (k === 'ff') return X.ff();
    if (k === 'tef' || k === 'dw') return wordItem(k, pick(unit.words), poolAround(unit.i));
    return sentItem(k, pick(unit.sents), unit, sentPool(unit.i));
  });
  return { items, ctx: { type: 'cert', lv, exam: true, cert: true } };
}

/* ================= plantillas ================= */
const sayBtn = (text, slow) => '<button class="say' + (slow ? ' slow' : '') + '" data-say="' + esc(text) + '"' + (slow ? ' data-slow="1"' : '') + ' aria-label="' + (slow ? 'Escuchar despacio' : 'Escuchar') + '">' + ico(slow ? 'turtle' : 'spk') + '</button>';
function md(n) {
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  let html = '', tbl = []; const flush = () => { if (tbl.length) { html += '<div class="tw"><table class="gt">' + tbl.map(r => '<tr>' + r.map((c, i) => '<td' + (i === 0 ? ' data-say="' + esc(c.replace(/\(.*?\)/g, '')) + '"' : '') + '>' + inl(c) + '</td>').join('') + '</tr>').join('') + '</table></div>'; tbl = []; } };
  for (const l of (n || '').split('\n')) { if (l.startsWith('|')) { tbl.push(l.slice(1).split('|')); continue; } flush(); if (l.startsWith('!')) html += '<p class="tip"><b>Ojo, hispanohablante</b>' + inl(l.slice(1)) + '</p>'; else if (l.trim()) html += '<p>' + inl(l) + '</p>'; }
  flush(); return '<div class="gnote">' + html + '</div>';
}
const lvColor = lv => 'var(--' + lv.replace('+', '') + ')';

/* ---------- navegación ---------- */
const ROUTES = [['aprender', 'Hoy', 'path'], ['historias', 'Historias', 'lectura'], ['practicar', 'Practicar', 'dumb'], ['stats', 'Progreso', 'stats'], ['perfil', 'Perfil', 'user']];
const EXTRA = [['guia', 'Guía', 'gram'], ['palabras', 'Diccionario', 'book'], ['diario', 'Diario', 'pen'], ['logros', 'Logros', 'medal'], ['tienda', 'Tienda', 'shop']];
let route = 'aprender';
function renderNav() {
  const b = ([id, n, ic]) => '<button class="nav-b" data-go="' + id + '"' + (route === id ? ' aria-current="page"' : '') + '>' + ico(ic) + '<span>' + n + '</span></button>';
  $('#navSide').innerHTML = ROUTES.concat(EXTRA).map(b).join('');
  $('#navTabs').innerHTML = ROUTES.map(b).join('');
  $('#logoSide').innerHTML = logoHTML(); $('#logoTop').innerHTML = logoHTML();
}
function renderChips() {
  if (navigator.setAppBadge) { const n = dueCount(); (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { /* solo en la app instalada */ }); }
  const m = minsOf(today());
  $('#chips').innerHTML =
    '<button class="chip mins" data-go="stats" aria-label="' + m + ' de ' + S.mins + ' minutos hoy"><span class="ring" style="--p:' + clamp(m / S.mins * 100, 0, 100) + '"></span><b>' + m + '</b> min</button>' +
    '<button class="chip fire' + (S.last === dkey() ? '' : ' dim') + '" data-go="stats" aria-label="Racha de ' + S.streak + ' días"><span class="ic">' + ico('flame') + '</span><b>' + S.streak + '</b></button>' +
    '<button class="chip flag" data-act="course" aria-label="Cambiar de idioma. Ahora: ' + M().name + '"><span class="ic">' + M().flag + '</span></button>';
}
function weekStrip() {
  const dow = (new Date().getDay() + 6) % 7, days = ['L', 'M', 'M', 'J', 'V', 'S', 'D']; let h = '';
  for (let i = 0; i < 7; i++) { const dd = new Date(); dd.setDate(dd.getDate() - dow + i); const r = S.days[dkey(dd)]; h += '<div>' + days[i] + '<i class="' + (r && (r.l || r.ms) ? 'on' : r && r.fz ? 'fz' : '') + (i === dow ? ' today' : '') + '">' + (r && (r.l || r.ms) ? ico('check') : r && r.fz ? ico('ice') : '') + '</i></div>'; }
  return '<div class="week">' + h + '</div>';
}
function renderRail() {
  const tips = CD().units.slice(0, current()[0] + 1).flatMap(u => (u.note || '').split('\n').filter(l => l.startsWith('!')).map(l => l.slice(1))), tip = tips.length ? tips[(new Date().getDate() * 7) % tips.length] : '';
  $('#rail').innerHTML = '<div class="card"><h3>' + (S.streak ? S.streak + (S.streak === 1 ? ' día' : ' días') + ' de racha' : 'Empieza tu racha hoy') + '</h3>' + weekStrip() + '</div>' + (route === 'stats' ? '' : routeCard() + questsCard(true)) + (tip ? '<div class="card tip-card"><h3>Consejo de ' + PET() + '</h3><p>' + esc(tip) + '</p></div>' : '');
}

/* ---------- recompensas: misiones del día y cofres ---------- */
function seeded(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const QPOOL = [['xp', 'Gana {n} XP', [40, 80, 120], 'star'], ['les', 'Completa {n} lecciones', [3, 6, 10], 'book'], ['perf', 'Haz {n} lecciones perfectas', [1, 2, 3], 'gem'], ['combo', 'Logra un combo de {n}', [8, 12, 15], 'bolt'], ['listen', 'Acierta {n} ejercicios de escucha', [4, 8, 12], 'escucha'], ['write', 'Escribe bien {n} respuestas', [5, 10, 15], 'pen'], ['speak', 'Pronuncia {n} frases', [3, 5, 8], 'habla']];
function quests() {
  const t = dkey();
  if (!S.q || S.q.day !== t) { const r = seeded(t + S.created); const pool = QPOOL.slice().sort(() => r() - 0.5).slice(0, 3); S.q = { day: t, items: pool.map(([id, txt, ns, ic]) => ({ id, txt, ic, n: ns[Math.floor(r() * ns.length)], p: 0, c: 0 })), bonus: 0 }; save(); }
  return S.q;
}
function qbump(id, v, max) { quests().items.forEach(it => { if (it.id === id) it.p = max ? Math.max(it.p, v) : it.p + v; }); }
function questsCard(rail) {
  const q = quests(), all = q.items.every(i => i.c);
  return '<div class="card quests' + (rail ? '' : ' mt') + '"><div class="q-h"><div><h3>Misiones del día</h3><small class="sub">' + q.items.filter(i => i.c).length + ' de 3 cofres</small></div>' + (all && !q.bonus ? '<button class="btn sm" data-claim="bonus">' + ico('chest') + 'Cofre grande</button>' : '<span class="q-ch' + (q.bonus ? ' open' : '') + '">' + ico('chest') + '</span>') + '</div>' +
    q.items.map((it, i) => { const done = it.p >= it.n; return '<div class="q-row"><span class="q-i">' + ico(it.ic) + '</span><div class="q-t"><b>' + it.txt.replace('{n}', it.n).replace(/ 1 lecciones perfectas/, ' 1 lección perfecta') + '</b><div class="bar acc"><i style="width:' + clamp(it.p / it.n * 100, 0, 100) + '%"></i></div></div>' + (it.c ? '<span class="q-ok">' + ico('checkc') + '</span>' : done ? '<button class="btn sm ok q-btn" data-claim="' + i + '">Abrir</button>' : '<span class="q-n mono">' + Math.min(it.p, it.n) + '/' + it.n + '</span>') + '</div>'; }).join('') + '</div>';
}
function claim(k) {
  const q = quests(); let gain = 0, extra = '';
  if (k === 'bonus') { if (q.bonus || !q.items.every(i => i.c)) return; q.bonus = 1; gain = 50 + rnd(51); if (S.freezes < 3 && Math.random() < 0.5) { S.freezes++; extra = ' y un protector de racha'; } }
  else { const it = q.items[+k]; if (!it || it.c || it.p < it.n) return; it.c = 1; gain = 10 + rnd(21); }
  S.gems += gain; S.st.chests++; save(); SFX.done(); buzz([20, 40, 80]);
  modal('<div class="chestbox">' + '<div class="bigchest">' + ico('chest') + '</div><div class="burst">' + Array.from({ length: 10 }, (_, i) => '<i style="--a:' + i * 36 + 'deg">' + ico('croissant') + '</i>').join('') + '</div></div><h2 class="center">¡Cofre abierto!</h2><p class="center big-gain">+' + gain + ' croissants' + extra + '</p><button class="btn block" data-act="closemodal">¡Gracias, ' + PET() + '!</button>');
  grisou('¡Abriste un cofre! Ganaste ' + gain + ' croissants' + extra + '.'); confetti(); render(); checkAch();
}
/* ---------- vista: hoy (el trayecto y la línea) ---------- */
let openU = null;
function todayCard() {
  const s = ses(), n = sesNext(), left = s.b.filter(b => !b.done).reduce((a, b) => a + Math.max(1, b.m - b.ms / 6e4), 0), started = s.b.some(b => b.done || b.ms > 2e4), b = s.b[n];
  if (n < 0) return '<section class="sign today"><div class="sg-h"><h1>Trayecto completo</h1><p>Hoy practicaste ' + minsOf(today()) + ' minutos. Mañana te esperan ' + countDue(Date.now() + 864e5) + ' repasos.</p></div>' + stopsHTML(s, -1) + '<button class="btn gold block" data-act="nextnode">Seguir con la línea</button><button class="s-link" data-act="newses">Hacer otro trayecto</button></section>';
  return '<section class="sign today"><div class="sg-h"><h1>' + s.min + ' minutos de ' + L() + '</h1><p>' + (started ? 'Te quedan unos ' + Math.round(left) + ' minutos.' : (S.name ? esc(S.name) + ', tu' : 'Tu') + ' trayecto de hoy tiene ' + s.b.length + ' paradas.') + '</p></div>' + stopsHTML(s, n) + '<button class="btn gold block" data-act="sesgo">' + (started ? 'Seguir con ' : 'Empezar con ') + BLK[b.k].w + '</button><p class="s-note">' + BLK[b.k].d + '.</p></section>';
}
const pips = done => '<span class="pips" aria-label="' + Math.min(done, PER_NODE) + ' de ' + PER_NODE + '">' + [0, 1, 2].map(k => '<i class="' + (done >= PER_NODE || done % PER_LEVEL > k || (done >= PER_LEVEL && done % PER_LEVEL === 0) ? 'on' : '') + '"></i>').join('') + '</span>';
function unitHTML(unit, u, cu, ci) {
  const avail = unitAvail(u), done = unitDone(u), cls = u === cu ? 'now' : done ? 'done' : avail ? 'open' : 'lock', got = NODES.reduce((a, _, i) => a + Math.min(nd(u, i), PER_LEVEL), 0), pct = Math.round(got / (NODES.length * PER_LEVEL) * 100);
  const head = '<i class="dot">' + (done ? ico('check') : '') + '</i><span class="st-t"><b>' + esc(unit.t) + '</b><small>' + (u + 1) + '. ' + esc(unit.es) + '</small></span>';
  if (!avail) return '<li class="lock"><button class="st" data-jump="' + u + '">' + head + '<span class="st-r">Saltar</span></button></li>';
  const isOpen = openU == null ? u === cu : openU === u;
  return '<li class="' + cls + '" id="u' + u + '"><details' + (isOpen ? ' open' : '') + ' data-unit="' + u + '"><summary class="st">' + head + '<span class="st-r">' + (done && pct < 100 ? '' : pct + ' %') + '</span></summary>' + (isOpen ? nodesHTML(unit, u, cu, ci) : '') + '</details></li>';
}
function nodesHTML(unit, u, cu, ci) {
  return '<div class="nodes"><button class="node-g" data-guide="' + u + '">' + ico('gram') + '<span>Guía: ' + esc(unit.gt) + '</span></button>' + NODES.map((node, i) => {
    const d = nd(u, i), ok = nodeAvail(u, i), now = u === cu && i === ci && ok, lvl = Math.floor(d / PER_LEVEL);
    return '<button class="node' + (now ? ' cur' : '') + (!ok ? ' lock' : d >= PER_LEVEL ? ' done' : '') + '" data-node="' + u + ',' + i + '"><span class="ni">' + ico(ok ? node.k : 'lock') + '</span><span class="nt"><b>' + esc(node.n) + '</b>' + (now ? '<small>' + (d ? 'Aquí te quedaste' : 'Lo que sigue') + '</small>' : lvl ? '<small>Dominio ' + lvl + ' de ' + LEVELS + '</small>' : '') + '</span>' + (ok ? pips(d) : '') + '</button>';
  }).join('') + '</div>';
}
function viewAprender() {
  const U = CD().units, [cu, ci] = current(), cl = U[cu].lv;
  const by = LV.map(lv => {
    const us = U.filter(x => x.lv === lv), dn = us.filter(x => unitDone(x.i)).length, ok = levelDone(lv), got = CS().cert[lv];
    return '<details class="lvl" style="--lv:var(--' + lv + ')"' + (lv === cl ? ' open' : '') + '><summary><span class="bul">' + lv + '</span><b>' + LVNAME[lv] + '</b><small>' + dn + ' de ' + us.length + '</small></summary><ol class="line">' + us.map(x => unitHTML(x, x.i, cu, ci)).join('') +
      '<li class="cert' + (got ? ' done' : ok ? ' open' : ' lock') + '"><button class="st" ' + (ok ? 'data-cert="' + lv + '"' : 'aria-disabled="true"') + '><i class="dot">' + (got ? ico('check') : '') + '</i><span class="st-t"><b>Certificación ' + lv + '</b><small>' + (got ? 'Aprobada el ' + new Date(got).toLocaleDateString('es-MX') : ok ? '30 preguntas. Necesitas 85 %.' : 'Se abre al terminar las unidades de ' + lv) + '</small></span></button></li></ol></details>';
  }).join('');
  const due = dueCount();
  const plano = S.set.view !== 'lista', cn = NODES[ci];
  return todayCard() + XT.notice() + '<div class="quick"><button data-prac="srs">' + ico('brain') + '<span><b>' + due + '</b> por repasar</span></button><button data-act="diary">' + ico('pen') + '<span>Escribir en tu diario</span></button></div>' +
    '<div class="sec-h"><div><h2>Tu línea</h2><p>Unidad ' + (cu + 1) + ' de 48. ' + (cu < 2 && !CS().floor ? '¿Ya sabes algo?' : '') + '</p></div>' + (cu < 2 && !CS().floor ? '<button class="btn ghost sm" data-act="place">Prueba de ubicación</button>' : '') + '</div><div class="seg big-seg" role="group" aria-label="Cómo ver tu línea"><button data-set="view" data-val="plano" aria-pressed="' + plano + '">Plano</button><button data-set="view" data-val="lista" aria-pressed="' + !plano + '">Lista</button></div>' + (plano ? '<button class="card upnext" data-st="' + cu + '"><span class="pi">' + ico(cn.k) + '</span><span class="pt"><small>Lo que sigue en ' + esc(U[cu].t) + '</small><b>' + esc(cn.n) + '</b></span>' + pips(nd(cu, ci)) + '</button>' + XT.mapView() : by);
}

/* ---------- vista: practicar ---------- */
function viewPracticar() {
  const due = dueCount(), mist = CS().mist.length, fr = S.cur === 'fr', np = CD().pares.length;
  const P = (attr, em, t, d, tag) => '<button class="prow" ' + attr + '><span class="pi">' + ico(em) + '</span><span class="pt"><b>' + t + '</b><small>' + d + '</small></span>' + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</button>', p = m => 'data-prac="' + m + '"';
  const G = (t, rows) => '<section class="pgrp"><h3>' + t + '</h3><div class="card list">' + rows.filter(Boolean).join('') + '</div></section>';
  return '<div class="sec-h"><div><h2>Practicar</h2><p>Para reforzar algo en especial. Todo cuenta para tus ' + S.mins + ' minutos.</p></div></div>' + XT.coachCard() +
    G('Hablar', [P('data-act="aitalk"', 'frases', 'Conversar con una IA', 'Te preparo la instrucción con tu nivel, tus palabras y tus errores.'), P(p('sombra'), 'habla', 'Leer en voz alta', 'Escucha, repite y compara tu voz.'), np ? P(p('pares'), 'lips', 'Pares de sonidos', 'Sonidos que al hispanohablante le suenan iguales.', np + ' pares') : '']) +
    G('Escuchar', [P('data-go="historias"', 'book', 'Historias', esc(CD().hist.nombre) + ', ' + CD().hist.eps.length + ' episodios.'), P(p('dictado'), 'pen', 'Dictado', 'Escribe frases completas de oído.'), P(p('escucha'), 'escucha', 'Oído fino', 'Palabras, frases y sonidos mezclados.'), P(p('radio'), 'music', 'Radio', 'Tus episodios seguidos, para el camino.'), P(p('hands'), 'spk', 'Manos libres', 'Escucha y repite sin tocar la pantalla.')]) +
    G('Recordar', [P(p('srs'), 'brain', 'Repaso inteligente', 'Justo lo que estás por olvidar.', due ? due + ' hoy' : ''), P(p('tarjetas'), 'grid', 'Tarjetas', 'Voltea, sé honesto y desliza.'), XT.confs().length ? P(p('conf'), 'swap', 'Tus confusiones', 'Palabras que tú sueles mezclar.', XT.confs().length + (XT.confs().length === 1 ? ' par' : ' pares')) : '', P(p('errores'), 'target', 'Tus errores', 'Vuelve a lo que fallaste hasta dominarlo.', mist ? String(mist) : ''), P(p('ff'), 'alert', 'Trampas', 'Palabras que parecen español y no lo son.')]) +
    G('Escribir y gramática', [P(p('traducir'), 'pen', 'Traducir frases', 'Del español al ' + L() + ', sin opciones.'), fr ? P(p('conj'), 'repaso', 'Practicar verbos', 'Todos los tiempos que ya viste.') : '', fr ? P(p('tabla'), 'grid', 'Tablas completas', 'Las seis personas de un verbo.') : '', fr ? P(p('numeros'), 'hash', 'Números', 'Soixante-dix, quatre-vingts…') : '', P(p('fonetica'), 'lips', 'Fonética', 'Cómo se lee cada combinación de letras.'), P(p('cultura'), 'map', 'Cultura y expresiones', 'Costumbres y modismos.')]) +
    G('Jugar', [P(p('oculta'), 'hash', 'Palabra oculta', 'Una palabra al día, seis intentos.', CS().po && CS().po.day === dkey() && CS().po.end ? 'Hecha' : ''), P(p('surv'), 'heart', 'Supervivencia', 'Tres vidas, sin fin.', 'Récord ' + S.st.surv), P(p('speed'), 'timer', 'Contrarreloj', '60 segundos.', 'Récord ' + S.st.speed), P(p('reto'), 'sparkle', 'Reto del día', '15 preguntas de todo lo que llevas.', S.reto === dkey() ? 'Hecho' : 'XP doble'), P(p('mono'), 'banana', 'Modo Mono', 'Tres minutos solo tocando.')]) +
    G('Consultar', [P('data-go="guia"', 'gram', 'Guía de gramática', '48 temas explicados desde el español.'), P('data-go="palabras"', 'book', 'Diccionario', 'Busca, guarda y agrega palabras. ' + learned() + ' aprendidas.'), fr ? P('data-act="conjv"', 'repaso', 'Conjugador de consulta', 'Las formas de cualquier verbo del curso.') : '', P('data-go="diario"', 'pen', 'Mi diario', CS().diary.length ? CS().diary.length + ' textos.' : 'Aún sin textos.')]);
}

/* ---------- stats + placa ---------- */
const PLATES = { grafito: { n: 'Grafito', bg: '#1A1E26', bg2: '#232833', ink: '#EEF0F4', mute: '#9AA3B2', acc: '#7A8EFF', rim: '#3A4150' }, papel: { n: 'Papel', bg: '#F1EEE6', bg2: '#E6E1D5', ink: '#1A1C22', mute: '#6B6A66', acc: '#3046E8', rim: '#C9C2B1' }, bleu: { n: 'Bleu', bg: '#1C2C8C', bg2: '#2437A8', ink: '#FFFFFF', mute: '#B9C3FF', acc: '#FFD24A', rim: '#4C5FD0' }, menta: { n: 'Menta', bg: '#DDF2E8', bg2: '#C7E9D9', ink: '#0E3326', mute: '#4A7564', acc: '#0F9C86', rim: '#9CCFB8' } };
function statsData() {
  const days = Object.entries(S.days), active = days.filter(([, d]) => d.l > 0).length;
  const bestDay = days.reduce((a, [k, d]) => d.x > a.x ? { k, x: d.x } : a, { k: '', x: 0 });
  return { active, bestDay, acc: S.st.ex ? Math.round(S.st.ok / S.st.ex * 100) : 0, hrs: S.st.ms / 36e5, words: learnedAll() };
}
function minChart() {
  const n = 14, W = 340, H = 150, pl = 24, pb = 20, data = Array.from({ length: n }, (_, i) => { const d = new Date(Date.now() - (n - 1 - i) * 864e5); return { d, m: minsOf(S.days[dkey(d)]) }; });
  const max = Math.max(S.mins * 1.25, ...data.map(d => d.m)), y = v => H - pb - (H - pb - 8) * v / max, bw = (W - pl) / n;
  return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Minutos de los últimos 14 días. Tu meta es ' + S.mins + '.">' + '<line x1="' + pl + '" x2="' + W + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--line)"/>' + data.map((d, i) => '<rect x="' + (pl + i * bw + 3) + '" y="' + y(d.m) + '" width="' + (bw - 6) + '" height="' + (y(0) - y(d.m)) + '" rx="2" fill="' + (d.m >= S.mins * 0.85 ? 'var(--acc)' : 'color-mix(in srgb,var(--acc) 45%,var(--card))') + '"><title>' + dkey(d.d) + ': ' + d.m + ' min</title></rect>' + ((n - 1 - i) % 3 === 0 ? '<text x="' + (pl + i * bw + bw / 2) + '" y="' + (H - 5) + '" text-anchor="middle" class="ax">' + d.d.getDate() + '</text>' : '')).join('') + '<line x1="' + pl + '" x2="' + W + '" y1="' + y(S.mins) + '" y2="' + y(S.mins) + '" stroke="var(--ink2)" stroke-dasharray="4 4"/><text x="' + (pl - 5) + '" y="' + (y(S.mins) + 4) + '" text-anchor="end" class="ax">' + S.mins + '</text><text x="' + (pl - 5) + '" y="' + (y(0) + 4) + '" text-anchor="end" class="ax">0</text></svg></div>';
}
function memChart() {
  const b = [0, 0, 0, 0, 0, 0, 0]; Object.values(CS().words).forEach(r => { b[clamp(r[0], 0, 6)]++; }); const max = Math.max(1, ...b);
  const lab = ['Hoy', '1 d', '3 d', '1 sem', '2 sem', '1 mes', '3 m+'];
  return '<div class="vbars">' + b.map((v, i) => '<div title="' + lab[i] + ': ' + v + ' palabras"><b>' + v + '</b><i style="height:' + (v / max * 100) + '%;opacity:' + (0.35 + i * 0.1) + '"></i><span>' + lab[i] + '</span></div>').join('') + '</div>';
}
function heatmap() {
  let h = ''; const end = new Date(), s0 = new Date(); s0.setDate(s0.getDate() - 7 * 25 - ((s0.getDay() + 6) % 7));
  for (let i = 0; i < 26 * 7; i++) { const d = new Date(s0); d.setDate(s0.getDate() + i); if (d > end) { h += '<i style="visibility:hidden"></i>'; continue; } const r = S.days[dkey(d)], l = r ? minsOf(r) || (r.l ? 1 : 0) : 0; h += '<i class="' + (r && r.fz && !l ? 'fz' : l >= 30 ? 'h4' : l >= 20 ? 'h3' : l >= 10 ? 'h2' : l >= 1 ? 'h1' : '') + '" title="' + dkey(d) + ': ' + l + ' min"></i>'; }
  return '<div class="heat">' + h + '</div><div class="heat-leg"><span>Menos</span><i></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>Más</span></div>';
}
function viewStats() {
  const D = statsData(), t = today(), m = minsOf(t);
  let wk = 0; for (let i = 0; i < 7; i++) wk += minsOf(S.days[dkey(new Date(Date.now() - i * 864e5))]);
  const courses = CIDS.filter(id => S.C[id]).map(id => { const c = S.C[id], x = META[id], n = unitsDoneOf(id); return '<div class="crs"><span class="cf">' + x.flag + '</span><div><b>' + x.name + ', ' + levelOf(id) + '</b><div class="bar acc"><i style="width:' + (n / 48 * 100) + '%"></i></div><small>' + n + ' de 48 unidades, ' + learned(id) + ' palabras, ' + ((c.ms || 0) / 36e5).toFixed(1) + ' h' + (Object.keys(c.cert || {}).length ? ', certificado ' + Object.keys(c.cert).join(' ') : '') + '</small></div></div>'; }).join('');
  const rows = [['Hoy', m + ' de ' + S.mins + ' min'], ['Últimos 7 días', wk + ' min'], ['Racha', S.streak + (S.streak === 1 ? ' día' : ' días') + ' (mejor: ' + S.best + ')'], ['Protectores de racha', S.freezes], ['Palabras aprendidas', fmt(learned())], ['Precisión', D.acc + ' %'], ['Trayectos completos', fmt(S.st.ses)], ['Episodios escuchados', fmt(S.st.eps)], ['Textos en tu diario', CS().diary.length], ['Nivel de jugador', lvlInfo().lv + ' (' + fmt(S.xp) + ' XP)']];
  return '<div class="sec-h"><div><h2>Progreso</h2><p>Minutos reales, sin contar pausas.</p></div></div>' +
    '<div class="card"><h3>Minutos por día</h3>' + minChart() + weekStrip() + '</div>' + XT.weekCard() + XT.skillsCard() + XT.forecastCard() + '<div class="card mt rec">' + rows.map(([a, b]) => '<div><span>' + a + '</span><b>' + b + '</b></div>').join('') + '</div><div class="mt">' + routeCard() + '</div>' +
    '<div class="card mt"><h3>Tu memoria</h3><p class="sub">Palabras por fuerza del recuerdo. Mañana tocan ' + countDue(Date.now() + 864e5) + ' repasos.</p>' + memChart() + '</div>' +
    '<div class="card mt"><h3>Últimas 26 semanas</h3>' + heatmap() + '</div><div class="mt">' + questsCard() + '</div>' +
    '<div class="linkrow mt"><button data-go="logros">' + ico('medal') + 'Logros y álbum</button><button data-go="tienda">' + ico('shop') + 'Tienda</button></div>' +
    '<div class="sec-h"><div><h2>Tus idiomas</h2></div></div><div class="card crs-list">' + courses + '<button class="btn ghost sm" data-act="course">Agregar o cambiar idioma</button></div>' +
    '<div class="sec-h"><div><h2>Tu placa</h2><p>Con tus números de hoy y la pose de tu logo.</p></div></div><div class="card plate-card"><div class="plate-wrap"><canvas id="plate" width="1080" height="1350" aria-label="Tu placa de Grey~Spell"></canvas></div><div class="plate-ctl"><div class="seg" role="group" aria-label="Estilo de la placa">' + Object.entries(PLATES).map(([k, p]) => '<button data-plate="' + k + '" aria-pressed="' + (S.plate === k) + '"><i class="sw-dot" style="background:' + p.bg + ';border-color:' + p.acc + '"></i>' + p.n + '</button>').join('') + '</div><div class="row-btn"><button class="btn" data-act="share">Compartir</button><button class="btn ghost" data-act="download">Guardar PNG</button></div></div></div>';
}
/* dibujo de la placa en canvas */
function drawPlate(cv) {
  if (!cv) return; const P = PLATES[S.plate] || PLATES.grafito, x = cv.getContext('2d'), W = cv.width, H = cv.height, D = statsData();
  const F = (w, s, f) => w + ' ' + s + 'px ' + f;
  const disp = "'Sofia Sans Condensed', 'Segoe UI', sans-serif", body = "'Sofia Sans', 'Segoe UI', sans-serif", mono = body;
  const rr = (X0, Y, w, h, r) => { x.beginPath(); x.moveTo(X0 + r, Y); x.arcTo(X0 + w, Y, X0 + w, Y + h, r); x.arcTo(X0 + w, Y + h, X0, Y + h, r); x.arcTo(X0, Y + h, X0, Y, r); x.arcTo(X0, Y, X0 + w, Y, r); x.closePath(); };
  x.clearRect(0, 0, W, H); x.fillStyle = P.rim; rr(0, 0, W, H, 64); x.fill();
  x.fillStyle = P.bg; rr(18, 18, W - 36, H - 36, 50); x.fill();
  x.save(); rr(18, 18, W - 36, H - 36, 50); x.clip(); x.fillStyle = P.bg2; for (let i = 0; i < W; i += 36) for (let j = 0; j < H; j += 36) if (((i + j) / 36) % 2 === 0) x.fillRect(i, j, 4, 4); x.restore();
  [[56, 56], [W - 56, 56], [56, H - 56], [W - 56, H - 56]].forEach(([a, b]) => { x.fillStyle = P.rim; x.beginPath(); x.arc(a, b, 13, 0, 7); x.fill(); x.fillStyle = P.bg2; x.beginPath(); x.arc(a - 3, b - 3, 5, 0, 7); x.fill(); });
  x.textBaseline = 'alphabetic'; x.fillStyle = P.ink; x.font = F(800, 46, disp); x.fillText('Grey', 96, 132); const gw = x.measureText('Grey').width; x.fillStyle = P.acc; x.font = F(700, 46, mono); x.fillText('~', 96 + gw, 132); const tw = x.measureText('~').width; x.fillStyle = P.ink; x.font = F(800, 46, disp); x.fillText('Spell', 96 + gw + tw, 132);
  x.fillStyle = P.mute; x.font = F(700, 22, mono); x.textAlign = 'right'; x.fillText('Placa nº ' + String(S.created % 1e6).padStart(6, '0'), W - 96, 104); x.fillText(new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }), W - 96, 136); x.textAlign = 'left';
  const p = poseOf(S.logo), svg = mascot({ mood: p.mood, anim: 'none', wear: p.wear, lit: true });
  const px = []; svg.replace(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9A-Fa-f]{6})"/g, (m, a, b, c, d, f) => { px.push([+a, +b, +c, +d, f]); return m; });
  const sc = 26, ox = W / 2 - 8 * sc - 20, oy = 230 + 6 * sc;
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(ox + 8 * sc, oy + 9.4 * sc, 6.5 * sc, 0.6 * sc, 0, 0, 7); x.fill();
  px.forEach(([a, b, c, d, f]) => { x.fillStyle = f; x.fillRect(ox + a * sc, oy + b * sc, c * sc + 0.5, d * sc + 0.5); });
  x.textAlign = 'center'; x.fillStyle = P.ink; x.font = F(800, 72, disp); x.fillText(S.name || 'Estudiante', W / 2, 720); x.fillStyle = P.acc; x.font = F(700, 22, mono); x.fillText('Nivel ' + lvlInfo().lv + ', ' + Object.keys(S.cards).length + ' postales', W / 2, 180);
  x.fillStyle = P.mute; x.font = F(800, 26, body); x.fillText(CIDS.filter(id => S.C[id]).map(id => META[id].name + ' ' + levelOf(id)).join('  ·  ') || 'Aprendiendo idiomas', W / 2, 766);
  x.font = F(800, 110, disp); const sw2 = x.measureText(String(S.streak)).width, fx0 = W / 2 - (sw2 + 100) / 2; x.save(); x.translate(fx0, 790); x.scale(4, 4); x.fillStyle = '#EE5A24'; x.fill(new Path2D(window.GSFLAME[0])); x.fillStyle = '#E3A00F'; x.fill(new Path2D(window.GSFLAME[1])); x.restore(); x.fillStyle = P.acc; x.textAlign = 'left'; x.fillText(String(S.streak), fx0 + 104, 880); x.textAlign = 'center'; x.fillStyle = P.mute; x.font = F(800, 26, mono); x.fillText(S.streak === 1 ? 'día de racha' : 'días de racha', W / 2, 948);
  const cells = [['XP', fmt(S.xp)], ['Lecciones', fmt(S.st.les)], ['Palabras', fmt(D.words)], ['Precisión', D.acc + '%'], ['Horas', D.hrs.toFixed(1)], ['Mejor racha', S.best]];
  const cw = (W - 192 - 40) / 3; cells.forEach(([l, v], i) => { const cx = 96 + (i % 3) * (cw + 20), cy = 990 + Math.floor(i / 3) * 140; x.fillStyle = P.bg2; rr(cx, cy, cw, 120, 22); x.fill(); x.textAlign = 'left'; x.fillStyle = P.mute; x.font = F(700, 20, mono); x.fillText(l, cx + 22, cy + 40); x.fillStyle = P.ink; x.font = F(800, 46, disp); x.fillText(String(v), cx + 22, cy + 96); });
  x.textAlign = 'center'; x.fillStyle = P.mute; x.font = F(700, 20, mono); const certs = CIDS.flatMap(id => Object.keys((S.C[id] || {}).cert || {}).map(l => id.toUpperCase() + ' ' + l)); x.fillText((certs.length ? 'Certificado ' + certs.join(' ') + '.  ' : '') + 'Grey~Spell, idiomas desde México', W / 2, H - 70); x.textAlign = 'left';
}
const plateReady = () => (document.fonts ? Promise.all([document.fonts.load("800 46px 'Sofia Sans Condensed'"), document.fonts.load("700 26px 'Sofia Sans'")]).catch(() => { /* usa la del sistema */ }) : Promise.resolve());
function plateBlob() { return new Promise(res => { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; drawPlate(cv); cv.toBlob(b => res(b), 'image/png'); }); }
async function sharePlate(download) {
  await plateReady(); const blob = await plateBlob(); if (!blob) { toast('warning', 'No se pudo generar la imagen'); return; }
  const file = new File([blob], 'grey-spell-placa.png', { type: 'image/png' }), text = 'Llevo ' + S.streak + ' días de racha y ' + fmt(S.xp) + ' XP aprendiendo idiomas en Grey~Spell.';
  S.st.share++; save(); checkAch();
  if (!download && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Mi placa de Grey~Spell', text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'grey-spell-placa.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast('image', 'Placa guardada', 'Búscala en tus descargas');
}

/* ---------- logros ---------- */
const maxUnits = () => Math.max(...CIDS.map(unitsDoneOf));
const ACH = [
  ['l1', 'steps', 'Primer paso', 'Termina tu primera lección', () => [S.st.les, 1], 5], ['l10', 'bolt', 'En marcha', '10 lecciones', () => [S.st.les, 10], 10], ['l100', 'star', 'Centenario', '100 lecciones', () => [S.st.les, 100], 30], ['l500', 'book2', 'Medio millar', '500 lecciones', () => [S.st.les, 500], 60], ['l1k', 'medal', 'Mil lecciones', '1 000 lecciones', () => [S.st.les, 1000], 100], ['l5k', 'rocket', 'Imparable', '5 000 lecciones', () => [S.st.les, 5000], 200], ['l10k', 'mountain', 'Leyenda', '10 000 lecciones', () => [S.st.les, 10000], 400], ['l25k', 'trophy2', 'Camino completo', '25 000 lecciones', () => [S.st.les, 25000], 1000],
  ['s3', 'flame', 'Chispa', 'Racha de 3 días', () => [S.best, 3], 10], ['s7', 'flame', 'Una semana', 'Racha de 7 días', () => [S.best, 7], 20], ['s30', 'flame', 'Un mes', 'Racha de 30 días', () => [S.best, 30], 60], ['s100', 'sparkle', 'Cien días', 'Racha de 100 días', () => [S.best, 100], 150], ['s365', 'sun', 'Un año entero', 'Racha de 365 días', () => [S.best, 365], 400], ['s1000', 'moon', 'Mil días', 'Racha de 1 000 días', () => [S.best, 1000], 1000],
  ['x1k', 'star', 'Mil XP', 'Gana 1 000 XP', () => [S.xp, 1000], 20], ['x10k', 'sparkle', 'Diez mil XP', 'Gana 10 000 XP', () => [S.xp, 10000], 80], ['x100k', 'crown', 'Cien mil XP', 'Gana 100 000 XP', () => [S.xp, 100000], 300],
  ['p1', 'gem', 'Impecable', 'Una lección sin errores', () => [S.st.perf, 1], 5], ['p25', 'gem', 'Precisión', '25 lecciones perfectas', () => [S.st.perf, 25], 40], ['p250', 'crown', 'Perfeccionista', '250 lecciones perfectas', () => [S.st.perf, 250], 150], ['c20', 'bolt', 'Combo ×20', '20 aciertos seguidos', () => [S.st.combo, 20], 30],
  ['w50', 'book', 'Vocabulario', '50 palabras aprendidas', () => [learnedAll(), 50], 20], ['w300', 'book2', 'Diccionario andante', '300 palabras', () => [learnedAll(), 300], 60], ['w1000', 'book2', 'Enciclopedia', '1 000 palabras', () => [learnedAll(), 1000], 200], ['w3000', 'brain', 'Memoria políglota', '3 000 palabras', () => [learnedAll(), 3000], 500],
  ['u1', 'cap', 'Unidad 1', 'Aprueba un examen de unidad', () => [maxUnits(), 1], 15], ['A1', 'cap', 'Nivel A1', 'Termina A1 en algún idioma', () => [maxUnits(), 8], 100], ['B1', 'cap', 'Nivel B1', 'Termina B1', () => [maxUnits(), 24], 200], ['C1', 'cap', 'Nivel C1', 'Termina C1', () => [maxUnits(), 40], 400], ['C2', 'trophy2', 'Maestría', 'Completa las 48 unidades', () => [maxUnits(), 48], 1000],
  ['cert1', 'medal', 'Certificado', 'Aprueba una certificación', () => [S.st.cert, 1], 50], ['cert6', 'cert', 'Seis sellos', 'Aprueba 6 certificaciones', () => [S.st.cert, 6], 300],
  ['poly2', 'cultura', 'Bilingüe en camino', 'Practica 2 idiomas', () => [CIDS.filter(id => S.C[id] && S.C[id].les > 0).length, 2], 30], ['poly4', 'map', 'Políglota', 'Practica 4 idiomas', () => [CIDS.filter(id => S.C[id] && S.C[id].les > 0).length, 4], 120], ['poly6', 'crown', 'Hiperpolíglota', 'Practica los 6 idiomas', () => [CIDS.filter(id => S.C[id] && S.C[id].les > 0).length, 6], 250],
  ['surv25', 'heart', 'Sobreviviente', '25 aciertos en Supervivencia', () => [S.st.surv, 25], 40], ['turbo10', 'bolt', 'Turbo', '10 lecciones en Turbo', () => [S.st.turbo, 10], 30], ['hands1', 'escucha', 'Oído de camión', 'Termina una ronda de Manos libres', () => [S.st.hands, 1], 10], ['reto7', 'sparkle', 'Retador', 'Supera 7 retos del día', () => [S.st.reto, 7], 40],
  ['g7', 'target', 'Constancia', 'Cumple tu meta 7 veces', () => [S.st.goalDays, 7], 30], ['g30', 'target', 'Disciplina', 'Cumple tu meta 30 veces', () => [S.st.goalDays, 30], 100],
  ['early', 'sun', 'Madrugador', 'Una lección antes de las 7 a. m.', () => [S.st.early, 1], 10], ['night', 'moon', 'Búho', 'Una lección después de las 11 p. m.', () => [S.st.night, 1], 10], ['wknd', 'calendar', 'Guerrero de finde', '20 lecciones en fin de semana', () => [S.st.wknd, 20], 20],
  ['cj100', 'repaso', 'Conjugador', '100 conjugaciones correctas', () => [S.st.conj, 100], 30], ['cj1k', 'gear', 'Máquina verbal', '1 000 conjugaciones', () => [S.st.conj, 1000], 120], ['tb25', 'grid', 'Tabla perfecta', '25 tablas correctas', () => [S.st.table, 25], 60],
  ['d100', 'escucha', 'Oído fino', '100 dictados correctos', () => [S.st.dict, 100], 40], ['sp50', 'habla', 'Lengua suelta', '50 ejercicios de pronunciación', () => [S.st.speak, 50], 30], ['ph50', 'lips', 'Fonetista', '50 ejercicios de fonética', () => [S.st.phon, 50], 30], ['spd', 'bolt', 'Rayo', '20 aciertos en contrarreloj', () => [S.st.speed, 20], 30],
  ['ex10', 'pen', 'Examinador', 'Aprueba 10 exámenes', () => [S.st.exam, 10], 40], ['jump', 'jump', 'Salto', 'Aprueba una prueba para saltar', () => [S.st.jump, 1], 20], ['shop', 'tophat', 'Très chic', 'Compra un accesorio', () => [S.st.shop, 1], 10], ['logo', 'palette', 'Nueva imagen', 'Cambia la pose del logo', () => [S.st.logo, 1], 5], ['share', 'megaphone', 'Presumido', 'Comparte tu placa', () => [S.st.share, 1], 10],
  ['ses1', 'sparkle', 'Terminal', 'Completa un trayecto entero', () => [S.st.ses, 1], 15], ['ses30', 'rocket', 'Pasajero frecuente', 'Completa 30 trayectos', () => [S.st.ses, 30], 150], ['ep10', 'escucha', 'Buen oyente', 'Escucha 10 episodios', () => [S.st.eps, 10], 40], ['di10', 'pen', 'Querido diario', 'Escribe 10 textos', () => [S.st.diary, 10], 60],
  ['lv10', 'level', 'Nivel 10', 'Llega al nivel 10 de jugador', () => [lvlInfo().lv, 10], 50], ['lv25', 'level', 'Nivel 25', 'Llega al nivel 25', () => [lvlInfo().lv, 25], 150],
  ['card10', 'postcard', 'Coleccionista', 'Junta 10 postales', () => [Object.keys(S.cards).length, 10], 50], ['card48', 'postcard', 'Álbum completo', 'Junta 48 postales', () => [Object.keys(S.cards).length, 48], 300],
  ['chest10', 'chest', 'Cazatesoros', 'Abre 10 cofres', () => [S.st.chests, 10], 40], ['chest100', 'chest', 'Pirata del idioma', 'Abre 100 cofres', () => [S.st.chests, 100], 200]
];
function checkAch(silent) {
  if (LS && !silent) return;
  const got = [];
  ACH.forEach(([id, em, n, d, fn, rw]) => { if (S.ach[id]) return; const [c, t] = fn(); if (c >= t) { S.ach[id] = Date.now(); S.gems += rw; got.push([em, n, rw]); } });
  if (got.length) { save(); if (!silent) got.forEach((g, i) => setTimeout(() => { toast(g[0], 'Logro: ' + g[1], '+' + g[2] + ' croissants'); SFX.match(); }, 400 + i * 900)); }
}
let achTab = 'logros';
function postcard(c, u, big) {
  const un = course(c).units[u], got = S.cards[c + ':' + u];
  if (!got && !big) return '<div class="pc lockd"><span class="pcn">' + (u + 1) + '</span>' + ico('lock') + '</div>';
  return '<button class="pc' + (big ? ' big' : '') + '" style="--lv:' + lvColor(un.lv) + '" data-card="' + c + ':' + u + '"><span class="pc-st">' + META[c].flag + '</span><span class="pc-i">' + ico(UICON[u] || 'book') + '</span><b>' + esc(un.t) + '</b><small>Unidad ' + (u + 1) + ' · ' + un.lv + '</small></button>';
}
function viewAlbum() {
  const have = course(S.cur).units.filter((_, u) => S.cards[S.cur + ':' + u]).length;
  return '<div class="sec-h"><div><h2>Álbum</h2><p>' + have + ' de 48 postales. Ganas una al aprobar el examen de cada unidad.</p></div></div><div class="album">' + course(S.cur).units.map((_, u) => postcard(S.cur, u)).join('') + '</div>';
}
function viewLogros() {
  const n = ACH.filter(a => S.ach[a[0]]).length;
  const tabs = '<div class="seg big-seg"><button data-atab="logros" aria-pressed="' + (achTab === 'logros') + '">Logros</button><button data-atab="album" aria-pressed="' + (achTab === 'album') + '">Álbum de postales</button></div>';
  if (achTab === 'album') return '<div style="height:12px"></div>' + tabs + viewAlbum();
  return '<div class="sec-h"><div><h2>Logros</h2><p>' + n + ' de ' + ACH.length + ' desbloqueados. Cada uno da croissants.</p></div></div>' + tabs + '<div class="bar mb"><i style="width:' + (n / ACH.length * 100) + '%"></i></div><div class="ach">' +
    ACH.map(([id, em, nm, d, fn, rw]) => { const [c, t] = fn(), got = S.ach[id]; return '<div class="ab' + (got ? ' got' : '') + '"><div class="md">' + ico(em) + '</div><b>' + esc(nm) + '</b><small>' + esc(d) + '</small>' + (got ? '<small class="okc">' + ico('check') + 'Desbloqueado</small>' : '<div class="bar"><i style="width:' + clamp(c / t * 100, 0, 100) + '%"></i></div><small class="mono">' + fmt(Math.min(c, t)) + '/' + fmt(t) + ', +' + rw + '</small>') + '</div>'; }).join('') + '</div>';
}

/* ---------- perfil ---------- */
let installEvt = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (route === 'perfil') render(); });
function viewPerfil() {
  const seg = (key, vals) => '<div class="seg">' + vals.map(([v, l]) => '<button data-set="' + key + '" data-val="' + v + '" aria-pressed="' + (String(S.set[key]) === String(v)) + '">' + l + '</button>').join('') + '</div>';
  const goalSeg = '<div class="seg">' + MINS.map(v => '<button data-mins="' + v + '" aria-pressed="' + (S.mins === v) + '">' + v + '</button>').join('') + '</div>';
  const sw = (key, l, d) => '<div class="set-row"><label for="sw-' + key + '">' + l + '<small>' + d + '</small></label><input type="checkbox" class="sw" id="sw-' + key + '" data-sw="' + key + '"' + (S.set[key] ? ' checked' : '') + '></div>';
  const v = voiceFor(M().voice), vs = VOICES.filter(x => x.lang.slice(0, 2) === M().voice.slice(0, 2)), IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone, H = t => '<div class="sec-h"><div><h2>' + t + '</h2></div></div>';
  return '<div class="card mt0"><div class="prof"><div class="pm">' + logoMascot() + '</div><div style="min-width:0"><h2>' + esc(S.name || 'Sin nombre') + '</h2><small class="sub">Aprendiendo desde ' + new Date(S.created).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }) + '</small><div class="flags">' + CIDS.filter(id => S.C[id]).map(id => '<span>' + META[id].flag + ' ' + levelOf(id) + '</span>').join('') + '</div><button class="link" data-act="rename">Cambiar nombre</button></div></div></div>' +
    H('Tu estudio') + '<div class="card">' +
    '<div class="set-row"><label>Minutos al día<small>Tu trayecto diario se arma con este tiempo.</small></label>' + goalSeg + '</div>' +
    sw('mono', 'Modo Mono', 'Todo se contesta tocando, sin teclado. Las certificaciones sí piden escribir.') + sw('tap', 'Responder con un toque', 'Al elegir una opción se califica de inmediato, sin tocar Comprobar.') + sw('turbo', 'Turbo de dominio', 'Una lección perfecta cuenta doble: avanzas más rápido en lo que ya dominas.') +
    sw('strict', 'Modo riguroso', 'Solo vale la respuesta exacta. Sin él, se aceptan acentos faltantes y errores de dedo, y te mostramos la forma correcta.') + sw('listen', 'Ejercicios de escucha', 'Dictados y comprensión auditiva.') + sw('speak', 'Ejercicios de pronunciación', 'Usan el micrófono si tu navegador lo permite.') + '</div>' +
    H('Recordatorio') + '<div class="card"><div class="set-row"><label for="remt">Hora de estudiar<small>Descarga un evento diario con alarma para el calendario de tu teléfono.</small></label><input type="time" id="remt" value="' + esc(S.rem || '19:00') + '"><button class="btn sm" data-act="reminder">Agregar al calendario</button></div></div>' +
    H('Voz y sonido') + '<div class="card"><div class="set-row"><label for="vsel">Voz en ' + L() + '<small>' + (!HAS_TTS ? 'Tu navegador no tiene voz.' : noVoice() ? 'No está instalada en este dispositivo. <button class="link" data-act="voicehelp">Cómo instalarla</button>' : 'Prueba varias: algunas suenan mucho más naturales.') + '</small></label>' + (vs.length > 1 ? '<select id="vsel">' + vs.map(x => '<option value="' + esc(x.voiceURI) + '"' + (v && v.voiceURI === x.voiceURI ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') + '</select>' : '') + '</div>' +
    '<div class="set-row"><label>Velocidad de voz</label>' + seg('rate', [[0.7, 'Lenta'], [0.9, 'Normal'], [1.05, 'Rápida']]) + '</div>' +
    sw('auto', 'Audio automático', 'Pronuncia al aparecer cada palabra.') + sw('mvoice', 'Voz de la mascota', PET() + ' te habla en español: te felicita, te corrige y te lee las guías.') + sw('sound', 'Efectos de sonido', 'Suenan al acertar y al fallar.') + sw('haptic', 'Vibración', 'En celulares compatibles.') + '</div>' +
    H('Apariencia') + '<div class="card"><div class="set-row"><label>Tema</label>' + seg('theme', [['auto', 'Auto'], ['light', 'Claro'], ['dark', 'Oscuro']]) + '</div><div class="set-row"><label>Tamaño de letra</label>' + seg('size', [[1, 'Normal'], [1.12, 'Grande'], [1.25, 'Muy grande']]) + '</div><div class="set-row"><label>Atajos de teclado<small>Si estudias en computadora.</small></label><button class="btn ghost sm" data-act="keys">Ver atajos</button></div></div>' +
    (installEvt || IOS ? H('Instalar') + '<div class="card"><div class="set-row"><label>Grey~Spell como app<small>' + (installEvt ? 'Ícono en tu pantalla de inicio y funciona sin internet.' : 'En Safari toca Compartir y luego «Agregar a inicio». Funciona sin internet.') + '</small></label>' + (installEvt ? '<button class="btn sm" data-act="install">Instalar</button>' : '') + '</div></div>' : '') +
    '<div class="sec-h"><div><h2>Logo de la app</h2><p>Elige la pose de ' + PET() + ': cambia el logo, el ícono de la pestaña y tu placa. Subir de nivel desbloquea poses.</p></div></div><div class="poses">' + POSES.map(p => { const lk = p.lv > lvlInfo().lv; return '<button class="pose' + (S.logo === p.id ? ' on' : '') + (lk ? ' lk' : '') + '" data-logo="' + p.id + '" aria-pressed="' + (S.logo === p.id) + '">' + mascot({ mood: p.mood, anim: lk ? 'none' : p.anim, wear: p.wear }) + '<span>' + (lk ? ico('lock') + 'Nivel ' + p.lv : p.n) + '</span></button>'; }).join('') + '</div>' +
    '<div class="sec-h"><div><h2>Tus datos</h2><p>Tu progreso vive solo en este navegador. ' + (S.bk ? 'Último respaldo: ' + new Date(S.bk).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' }) + '.' : 'Guarda un respaldo de vez en cuando.') + '</p></div></div><div class="card"><div class="row-btn"><button class="btn sm" data-act="bkfile">Guardar respaldo</button><button class="btn ghost sm" data-act="bksend">Enviar a otro dispositivo</button><button class="btn ghost sm" data-act="import">Restaurar</button><button class="btn ghost sm" data-act="export">Copiar como texto</button><button class="btn ghost sm" data-act="place">Repetir la prueba de ubicación</button><button class="btn ghost sm danger" data-act="reset">Borrar progreso</button></div></div>';
}

/* ---------- guía y tienda ---------- */
let guideTab = 'gram';
function viewGuia() {
  const tabs = '<div class="seg big-seg"><button data-gtab="gram" aria-pressed="' + (guideTab === 'gram') + '">Gramática</button><button data-gtab="phon" aria-pressed="' + (guideTab === 'phon') + '">Fonética</button></div>';
  const body = guideTab === 'phon'
    ? '<div class="phon">' + CD().phon.map(p => '<div class="ph"><b class="phs">' + esc(p.s) + '</b><div><p>' + esc(p.d) + '</p><div class="phx">' + p.ex.map(e => '<button class="chipb" data-say="' + esc(e) + '">' + ico('spk') + esc(e) + '</button>').join('') + '</div></div></div>').join('') + '</div>'
    : CD().units.map((u, i) => '<details class="gram" style="--lv:' + lvColor(u.lv) + '"' + (i === current()[0] ? ' open' : '') + '><summary><span class="lv">' + u.lv + '</span><span>' + (i + 1) + '. ' + esc(u.gt) + '</span></summary><div class="gbody">' + md(u.note) + '</div></details>').join('');
  return '<div class="sec-h"><div><h2>Guía de ' + L() + '</h2><p>Explicada desde el español de México. Toca el ' + L() + ' para oírlo.</p></div></div>' + tabs + body;
}
const SHOP = [
  ['freeze', 'ice', 'Protector de racha', 'Si un día no practicas, tu racha sigue viva. Máximo 3.', 200],
  ['boost', 'bolt', 'Doble XP por 15 min', 'Tus lecciones valen el doble durante 15 minutos.', 120],
  ['beret', 'beret', 'Boina negra', 'El clásico parisino.', 150], ['scarf', 'scarf', 'Bufanda tricolor', 'Azul, blanco y rojo.', 250], ['baguette', 'baguette', 'Baguette', 'Recién salida de la boulangerie.', 300],
  ['glasses', 'glasses', 'Lentes de estudio', 'Para leer a Pushkin y a Machado.', 350], ['mono', 'mono', 'Monóculo dorado', 'Para leer a Proust con elegancia.', 450], ['crown', 'crown', 'Corona', 'Solo para la realeza de los idiomas.', 1500]
];
const HATS = ['beret', 'crown', 'party', 'chef', 'cap'];
function viewTienda() {
  return '<div class="sec-h"><div><h2>Tienda</h2><p>Tienes <b>' + fmt(S.gems) + '</b> croissants. Se ganan con lecciones, metas y logros.</p></div></div><div class="shop">' +
    SHOP.map(([id, em, n, d, cost]) => {
      const cos = !['freeze', 'boost'].includes(id), own = S.own[id], wearing = S.wear[id];
      let btn;
      if (cos && own) btn = '<button class="btn sm ' + (wearing ? 'ok' : 'ghost') + '" data-wear="' + id + '">' + (wearing ? 'Puesto' : 'Ponerlo') + '</button>';
      else if (id === 'freeze' && S.freezes >= 3) btn = '<button class="btn sm" disabled>Tienes 3</button>';
      else if (id === 'boost' && S.boost > Date.now()) btn = '<button class="btn sm" disabled>Activo</button>';
      else btn = '<button class="btn sm" data-buy="' + id + '"' + (S.gems < cost ? ' disabled' : '') + '>' + ico('croissant') + cost + '</button>';
      return '<div class="item"><div class="ii">' + (cos ? mascot({ wear: { [id]: 1 }, anim: 'idle' }) : ico(em)) + '</div><div><b>' + esc(n) + (id === 'freeze' ? ' (tienes ' + S.freezes + ')' : '') + '</b><small>' + esc(d) + '</small></div>' + btn + '</div>';
    }).join('') + '</div><p class="sub center small">Los accesorios se ven en ' + PET() + ' dentro de las lecciones. Para el logo, elige una pose en Perfil.</p>';
}

/* ---------- render principal ---------- */
let RDAY = '';
function render() {
  const r = (location.hash || '#aprender').slice(1);
  route = [...ROUTES, ...EXTRA].some(x => x[0] === r) ? r : r === 'ligas' ? 'stats' : r === 'gramatica' ? 'guia' : 'aprender';
  RDAY = dkey(); XT.regMine(); XT.hideTip(); applyTheme(); renderNav(); renderChips(); renderRail();
  const V = { historias: viewHistorias, diario: viewDiario, aprender: viewAprender, practicar: viewPracticar, stats: viewStats, logros: viewLogros, perfil: viewPerfil, palabras: XT.viewPalabras, guia: viewGuia, tienda: viewTienda };
  const v = $('#view'); v.innerHTML = V[route](); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
  if (route === 'palabras') XT.mountPalabras();
  if (route === 'stats') plateReady().then(() => drawPlate($('#plate')));
}
function applyTheme() { const t = S.set.theme, R0 = document.documentElement; if (t === 'auto') R0.removeAttribute('data-theme'); else R0.setAttribute('data-theme', t); R0.dataset.course = S.cur; R0.style.setProperty('--z', S.set.size || 1); const g = SIGN[S.cur]; [['--sign', g[0]], ['--sign-ink', g[1]], ['--cta', g[2] || '#FFCE00'], ['--cta-ink', g[3] || '#101B3B']].forEach(x => R0.style.setProperty(...x)); const a = THEME[S.cur].acc[isDark() ? 1 : 0]; R0.style.setProperty('--acc', a[0]); R0.style.setProperty('--acc-2', a[1]); R0.style.setProperty('--acc-soft', a[2]); R0.style.setProperty('--mascot', THEME[S.cur].body[isDark() ? 1 : 0]); R0.style.setProperty('--mascot-d', THEME[S.cur].dark[isDark() ? 1 : 0]); const mc = $('meta[name="theme-color"]'); if (mc) mc.content = getComputedStyle(document.body).backgroundColor; }
function go(r) { if (location.hash === '#' + r) render(); else location.hash = r; window.scrollTo(0, 0); }

/* ================= modal, toasts, confeti ================= */
let FOC = null;
const inert = (sel, on) => { const e = $(sel); if (e) e.inert = on; };
function modal(html, mount) { const m = $('#modal'); if (m.hidden) FOC = document.activeElement; inert('#app', true); inert('#lesson', true); guard(); m.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1"><span class="grab"></span>' + html + '</div>'; m.hidden = false; const sh = $('.sheet', m), h = $('h2', m); if (h) { h.id = 'mtitle'; sh.setAttribute('aria-labelledby', 'mtitle'); } sh.focus({ preventScroll: true }); if (mount) mount(m); }
function closeModal() { const m = $('#modal'); if (m.hidden) return; m.hidden = true; m.innerHTML = ''; inert('#lesson', false); inert('#app', !$('#lesson').hidden); if (FOC && FOC.isConnected) FOC.focus({ preventScroll: true }); FOC = null; }
/* El botón Atrás del teléfono cierra lo que está abierto en vez de sacarte de la app: al abrir algo se agrega
   una entrada de más al historial (la «guarda») y al regresar se usa para cerrar. */
let GUARD = false, GHASH = '';
const opened = () => !$('#modal').hidden || !$('#lesson').hidden;
function guard() { if (GUARD) return; try { GHASH = location.hash; history.pushState({ gs: 1 }, ''); GUARD = true; } catch (e) { /* historial no disponible */ } }
window.addEventListener('popstate', () => {
  if (history.state && history.state.gs) { GUARD = true; GHASH = location.hash; if (!opened()) history.back(); return; }
  if (location.hash !== GHASH) { GUARD = false; return; }
  const was = GUARD; GUARD = false;
  if (opened()) { if (!$('#modal').hidden) { if (S.onb) closeModal(); } else quit(); if (opened()) guard(); } else if (was) history.back();
});
function toast(em, t, s) { const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = '<span class="ti">' + (ICO[em] ? ico(em) : em) + '</span><div>' + esc(t) + (s ? '<small>' + esc(s) + '</small>' : '') + '</div>'; const T = $('#toasts'); while (T.children.length > 1) T.firstChild.remove(); T.appendChild(el); setTimeout(() => el.remove(), 3600); }
function confetti() { if (RM()) return; const c = document.createElement('div'); c.className = 'confetti'; const cols = ['var(--acc)', 'var(--gold)', 'var(--red)', 'var(--ok)', 'var(--white)', 'var(--flame)']; for (let i = 0; i < 70; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = pick(cols); p.style.animationDuration = 1.6 + Math.random() * 1.8 + 's'; p.style.animationDelay = Math.random() * 0.5 + 's'; c.appendChild(p); } document.body.appendChild(c); setTimeout(() => c.remove(), 4200); }
function poke(el) {
  const a = pick(['hop', 'spin', 'wave', 'cheer', 'dance']), hi = pick(M().hi);
  const host = el.closest('.hero-m, .rider') || el, hero = host.classList.contains('hero-m');
  host.innerHTML = mascot({ mood: 'happy', anim: a, wear: hero ? poseOf(S.logo).wear : undefined });
  SFX.boop(); buzz(10); grisou(pick(CHEER), hi[0]);
  const b = $('#hiBubble'); if (b) { b.innerHTML = '<b>' + esc(hi[0]) + '</b> <span>' + esc(hi[1]) + '</span>'; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  clearTimeout(poke.t); poke.t = setTimeout(() => { if (host.isConnected) host.innerHTML = hero ? logoMascot() : mascot({ anim: 'walk' }); }, 1800);
}

/* ================= motor de lección ================= */
let LS = null;
/* tiempo activo: cada pantalla cuenta hasta un tope, así dejar el teléfono sobre la mesa no suma */
function tick() { if (!LS || !LS.tk) return; const n = Date.now(), long = LS.cur && ['story', 'diary', 'note'].includes(LS.cur.t); LS.act += Math.min(n - LS.tk, long ? 3e5 : 6e4); LS.tk = n; }
/* la pantalla no se apaga mientras escuchas o lees */
let WAKE = null;
function awake() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(w => { if (LS) WAKE = w; else w.release(); }, () => { /* batería baja o sin permiso */ }); }
const announce = t => { const l = $('#live'); if (l) l.textContent = t; };
function openStage(label) { const el = $('#lesson'); el.hidden = false; inert('#app', true); guard(); setTimeout(awake, 0); document.body.style.overflow = 'hidden'; el.innerHTML = '<div class="l-top"><button class="l-x" data-act="quit" aria-label="Salir">' + ico('x') + '</button><div class="l-prog" role="progressbar" aria-label="Progreso"><i><b class="l-ride">' + mascot({ anim: 'none', mood: 'happy' }) + '</b></i></div><div class="l-combo" id="lcombo">' + (label ? '<span class="xtag">' + label + '</span>' : '') + '</div></div><div class="l-body"><div class="l-inner" id="lbody"></div></div><div class="l-foot" id="lfoot"></div>'; }
function startLesson(pack) {
  if (!pack.items.length) { toast('alert', 'No hay ejercicios disponibles', 'Activa audio o pronunciación en Perfil'); return; }
  closeModal(); stopPlay(); const c = pack.ctx;
  LS = { ctx: c, queue: pack.items.slice(), total: pack.items.length, step: 0, graded: 0, ok: 0, combo: 0, maxCombo: 0, act: 0, tk: Date.now(), pr: 0, retry: !c.exam && !c.surv && c.type !== 'place' && !(c.seg && c.seg.retry === false), strict: S.set.strict, cur: null, state: 'ask', sel: null, again: new Set(), lives: 3, cards: [], missed: [] };
  LS.label = c.surv ? '' : c.type === 'block' ? BLK[c.b.k].n : c.type === 'place' ? 'Ubicación' : c.cert ? 'Certificación ' + c.lv : c.type === 'jump' ? 'Prueba de salto' : c.exam ? 'Examen' : '';
  openStage(LS.label); next();
}
function progress() {
  const bar = $('#lesson .l-prog i'), c = LS.ctx, el = $('#lcombo');
  if (c.surv) { bar.style.width = (LS.ok % 6) / 6 * 100 + '%'; el.innerHTML = '<span class="lives" role="img" aria-label="' + LS.lives + ' vidas">' + [0, 1, 2].map(i => ico(i < LS.lives ? 'heart' : 'heartbreak', i < LS.lives ? 'on' : 'off')).join('') + '</span><span class="xtag">' + LS.ok + '</span>'; return; }
  const p = c.type === 'block' ? Math.min(0.96, (c.b.ms + LS.act) / (c.b.m * 6e4 * 0.85)) : c.type === 'place' ? (c.n + (LS.step - (c.s0 || 0)) / 4) / 7 : LS.step / LS.total;
  LS.pr = Math.max(LS.pr, p); bar.style.width = LS.pr * 100 + '%'; bar.parentNode.setAttribute('aria-valuenow', Math.round(LS.pr * 100));
  if (!c.exam) el.innerHTML = LS.combo >= 3 ? '<span class="combo">' + ico('flame') + LS.combo + '</span>' : LS.label ? '<span class="xtag">' + LS.label + '</span>' : '';
}
function next() {
  tick(); stopPlay(); if (REC) REC.stop();
  if (LS.ctx.surv) { if (LS.lives <= 0) return finishLesson(); if (LS.queue.length < 2) LS.queue.push(...survBatch(6)); }
  if (!LS.queue.length) { const ty = LS.ctx.type; if (ty === 'block') { if (!blockFlow()) return blockEnd(); } else if (ty === 'place') { if (!placeFlow()) return placeEnd(); } else return finishLesson(); }
  LS.cur = LS.queue.shift(); LS.state = 'ask'; LS.sel = null; LS.undo = null; LS.hint = 0; LS.it0 = Date.now(); progress(); renderItem(); const b = $('.l-body'); if (b) b.scrollTop = 0;
}
/* salir a medias: el tiempo practicado siempre cuenta */
function leave() {
  XT.leave(LS);
  if (LS && LS.hands && LS.heard > 2) bank(Math.min(Date.now() - LS.t0, LS.heard * 15e3), LS.heard, 0, 0);
  if (LS && !LS.hands && !LS.speed && LS.act != null && !LS.after) { tick(); const c = LS.ctx; if (c.type === 'block') { c.b.ms += LS.act; c.b.ok += LS.ok; c.b.n += LS.graded; } if (LS.act > 15e3) bank(LS.act, Math.round(LS.act / 6e4 * 4), 0, 0); LS.act = 0; }
  if (LS && LS.iv) clearInterval(LS.iv); if (LS && LS.tm) clearTimeout(LS.tm); closeLesson();
}
function foot(mode, data = {}) {
  if (mode === 'none') return;
  const f = $('#lfoot'); f.className = 'l-foot' + (mode === 'ok' ? ' ok' : mode === 'bad' ? ' bad' : ''); const it = LS.cur;
  if (mode === 'ask') {
    const skip = it.listen ? '<button class="btn ghost" data-act="noaudio">Ahora no puedo escuchar</button>' : it.t === 'speak' ? '<button class="btn ghost" data-act="nomic">Ahora no puedo hablar</button>' : (['choice', 'type', 'tiles', 'table', 'role', 'read'].includes(it.t) && !LS.ctx.exam ? '<button class="btn ghost" data-act="skip">No lo sé</button>' : '');
    f.innerHTML = '<div class="f-in"><div class="f-skip">' + skip + '</div><div class="f-btns"><button class="btn" id="checkBtn" data-act="check" disabled>Comprobar</button></div></div>';
  } else if (mode === 'go') { f.innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn" data-act="next">' + (data.label || 'Continuar') + '</button></div></div>'; setTimeout(() => { const b = f.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); }, 30); }
  else {
    const ok = mode === 'ok';
    f.innerHTML = '<div class="f-in"><div class="f-msg"><span class="fi">' + mascot({ mood: ok ? 'happy' : 'sad', anim: ok ? 'hop' : 'sad', wear: {} }) + '</span><div><h3>' + (data.title || (ok ? pick(PRAISE) : 'La respuesta es:')) + '</h3>' + (data.msg ? '<p>' + data.msg + '</p>' : '') + (data.why || '') + (data.links ? '<div class="f-links">' + data.links + '</div>' : '') + '</div></div><div class="f-btns"><button class="btn ' + (ok ? 'ok' : 'bad') + '" data-act="next">Continuar</button></div></div>';
    setTimeout(() => { const b = f.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); }, 30);
  }
}
const ready = on => { const b = $('#checkBtn'); if (b) b.disabled = !on; };
function promptHTML(it) {
  if (it.listen) return '<div class="bigsay">' + sayBtn(it.audio) + sayBtn(it.audio, true) + '</div>';
  const big = it.cloze ? '<div class="cloze">' + it.cloze.map(t => t === null ? '<span class="gap" id="gap">&nbsp;</span>' : esc(t)).join(' ') + '</div>' : (it.big ? '<div class="big">' + (it.audio && it.sid ? XT.glossHTML(it.big) : esc(it.big)) + '</div>' : '');
  return '<div class="prompt"><div class="pm" id="pmasc">' + mascot({ mood: 'think' }) + '</div><div class="bubble">' + (it.audio ? '<div class="bline">' + sayBtn(it.audio) + big + '</div>' : big) + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</div></div>';
}
function keyboard(lang) {
  if (lang !== 'fr' || (!M().cyr && !M().keys.length)) return '';
  if (M().cyr) { const rows = ['й ц у к е н г ш щ з х ъ', 'ф ы в а п р о л д ж э', 'я ч с м и т ь б ю ё']; return '<div class="kbd">' + rows.map(r => '<div>' + r.split(' ').map(c => '<button data-acc="' + c + '">' + c + '</button>').join('') + '</div>').join('') + '<div><button class="wide" data-acc=" ">espacio</button><button data-act="bksp" aria-label="Borrar">⌫</button></div><small class="sub">También puedes escribir en letras latinas: privet = привет</small></div>'; }
  return '<div class="accents">' + M().keys.map(c => '<button data-acc="' + c + '">' + c + '</button>').join('') + '</div>';
}
const HINT = '<div class="hintrow"><button class="link" data-act="hint">Dame una pista</button><span id="hintMsg" aria-live="polite"></span></div>';
function renderItem() {
  const it = LS.cur, b = $('#lbody'); b.dataset.t = it.t; b.classList.toggle('short', !!it.big && it.big.length < 26 && it.t === 'choice');
  if (it.t === 'card') return XT.renderCard(it);
  let h = '';
  if (it.t === 'intro') {
    const w = it.w;
    b.innerHTML = '<h2 class="l-q">Palabra nueva</h2><div class="intro pop-in">' + (w.em ? '<div class="em">' + w.em + '</div>' : '<div class="intro-m">' + mascot({ mood: 'happy', anim: 'wave' }) + '</div>') + '<div class="bline">' + sayBtn(w.fr) + '<div class="big">' + esc(w.fr) + '</div></div>' + (M().cyr ? '<div class="sub mono">' + esc(translit(norm(w.fr))) + '</div>' : '') + '<div class="intro-es">' + esc(w.alts.join(', ')) + '</div>' + (w.gender != null ? '<span class="gtag">' + (M().gl || ['masculino', 'femenino'])[w.gender] + '</span>' : '') + sayBtn(w.fr, true) + '</div>';
    foot('go', { label: 'Lo tengo' }); if (S.set.auto) grisou(pick(['Palabra nueva.', 'Mira esta palabra.', 'Esta te va a servir.']), w.fr); return;
  }
  if (it.t === 'story') return renderStory(it);
  if (it.t === 'role') return renderRole(it);
  if (it.t === 'diary') return renderDiary(it);
  if (it.t === 'note') { const u = CD().units[it.u]; b.innerHTML = '<h2 class="l-q">' + esc(u.gt) + '</h2><div class="prompt"><div class="pm">' + mascot({ mood: 'happy', anim: 'wave' }) + '</div><div class="bubble small-b">Te explico rápido. <button class="btn ghost sm" data-act="readnote" data-u="' + it.u + '">' + ico('voice') + 'Escuchar a ' + PET() + '</button></div></div><div class="card">' + md(u.note) + '</div>'; foot('go', { label: '¡Entendido!' }); return; }
  h += '<h2 class="l-q">' + esc(it.q) + '</h2>';
  if (it.t === 'choice') h += (it.pics ? '' : promptHTML(it)) + '<div class="opts' + (it.pics ? ' pics' : '') + '" role="radiogroup" aria-label="Opciones">' + it.opts.map((o, i) => { const txt = typeof o === 'string' ? o : o.text; return '<button class="opt' + (it.pics ? ' pic' : '') + '" data-opt="' + i + '" role="radio" aria-checked="false" style="--d:' + i * 40 + 'ms">' + (it.pics ? '<span class="em">' + o.em + '</span>' : '<span class="k">' + (i + 1) + '</span>') + '<span>' + esc(txt) + '</span></button>'; }).join('') + '</div>';
  else if (it.t === 'read') h += '<div class="passage">' + it.passage.map((s, i) => i === it.hi ? '<mark>' + XT.glossHTML(s) + '</mark>' : XT.glossHTML(s)).join(' ') + '</div><div class="bline">' + sayBtn(it.passage.join(' ')) + sayBtn(it.passage.join(' '), true) + '</div><div class="opts">' + it.opts.map((o, i) => '<button class="opt" data-opt="' + i + '" style="--d:' + i * 40 + 'ms"><span class="k">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>';
  else if (it.t === 'type') h += promptHTML(it) + '<textarea class="typebox" id="tbox" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" lang="' + (it.lang === 'es' ? 'es' : M().voice) + '" placeholder="' + (it.lang === 'es' ? 'Escribe en español' : it.lang === 'num' ? 'Escribe el número' : 'Escribe en ' + L()) + '" aria-label="Tu respuesta"></textarea>' + keyboard(it.lang) + (it.lang === 'num' || LS.ctx.exam ? '' : HINT) + (LS.strict && it.lang !== 'num' ? '<small class="sub">Modo riguroso: acentos y artículos cuentan.</small>' : '');
  else if (it.t === 'table') h += '<div class="prompt"><div class="pm" id="pmasc">' + mascot({ mood: 'think' }) + '</div><div class="bubble"><div class="big" style="font-size:24px">' + esc(it.q.replace('Conjuga ', '')) + '</div><small>' + esc(it.sub || '') + '</small></div></div><div class="ctable">' + it.rows.map((r, i) => '<label><span>' + r.label + '</span><input id="tb' + i + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + r.label + ' …" aria-label="Forma para ' + r.label + '"></label>').join('') + '</div>' + keyboard('fr');
  else if (it.t === 'tiles') { h += promptHTML(it) + '<div class="tline" id="tline" aria-label="Tu respuesta"></div><div class="bank" id="tbank">' + it.bank.map((t, i) => '<button class="tile" data-tile="' + i + '">' + esc(t) + '</button>').join('') + '</div>' + (LS.ctx.exam ? '' : HINT); LS.sel = []; }
  else if (it.t === 'pairs') { const Lf = shuffle(it.pairs.map((w, i) => [i, w.fr])), R = shuffle(it.pairs.map((w, i) => [i, w.es])); h += '<div class="pairs"><div class="col">' + Lf.map(([i, t]) => '<button class="opt" data-pl="' + i + '">' + esc(t) + '</button>').join('') + '</div><div class="col">' + R.map(([i, t]) => '<button class="opt" data-pr="' + i + '">' + esc(t) + '</button>').join('') + '</div></div>'; LS.sel = { l: null, r: null, left: it.pairs.length, miss: 0 }; }
  else if (it.t === 'speak') h += '<div class="prompt"><div class="pm" id="pmasc">' + mascot({ mood: 'happy', anim: 'wave' }) + '</div><div class="bubble"><div class="bline">' + sayBtn(it.text) + '<div class="big" style="font-size:26px">' + esc(it.text) + '</div></div>' + (it.es ? '<small>' + esc(it.es) + '</small>' : '') + '</div></div><button class="mic" id="micBtn" aria-label="Hablar">' + ico('habla') + '</button><p class="center sub" id="micMsg">' + (SR ? 'Toca el micrófono y lee en voz alta.' : 'Escucha, repite en voz alta y marca cómo te fue.') + '</p>' + (CAN_REC ? '<div class="center"><button class="btn ghost sm" data-act="recgo">' + ico('voice') + 'Grabarme y comparar</button></div>' : '') + '<div class="center" id="selfBox">' + (SR ? '<p class="sub small">¿Sin micrófono? Repite en voz alta y márcalo tú:</p>' : '') + '<div class="row-btn center-row"><button class="btn ok sm" data-act="selfok">Lo dije bien</button><button class="btn ghost sm" data-act="selfbad">Me costó</button></div></div>';
  b.innerHTML = h;
  foot(it.t === 'pairs' ? 'none' : 'ask');
  if (it.t === 'pairs') $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn" disabled>Encuentra todos los pares</button></div></div>';
  if (it.t === 'type') { const t = $('#tbox'); setTimeout(() => t?.focus({ preventScroll: true }), 60); t.addEventListener('input', () => ready(t.value.trim().length > 0)); t.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (LS.state === 'ask' && t.value.trim()) check(); else if (LS.state !== 'ask') next(); } }); }
  if (it.t === 'table') { const ins = $$('.ctable input'); setTimeout(() => ins[0]?.focus({ preventScroll: true }), 60); ins.forEach((inp, i) => { inp.addEventListener('focus', () => { LS.focusIn = inp; }); inp.addEventListener('input', () => ready(ins.every(x => x.value.trim()))); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (LS.state !== 'ask') return next(); if (i < 5) ins[i + 1].focus(); else if (ins.every(x => x.value.trim())) check(); } }); }); LS.focusIn = ins[0]; }
  if (it.audio && (it.listen || S.set.auto)) setTimeout(() => say(it.audio), 260);
}
function check() {
  const it = LS.cur; if (LS.state !== 'ask') return;
  let ok = false, msg = '', mine = '', g = 2; const fast = Date.now() - LS.it0;
  if (it.t === 'choice' || it.t === 'read') {
    if (LS.sel == null) return;
    const o = it.opts[LS.sel], txt = typeof o === 'string' ? o : o.text; mine = txt; ok = norm(txt) === norm(it.ans);
    $$('#lbody [data-opt]').forEach((bt, i) => { bt.disabled = true; const t = typeof it.opts[i] === 'string' ? it.opts[i] : it.opts[i].text; if (norm(t) === norm(it.ans)) bt.classList.add('right'); else if (i === LS.sel) bt.classList.add('wrong'); });
    if (it.cloze) $('#gap').textContent = it.ans;
    msg = ok ? (it.reveal ? esc(it.reveal) : it.after ? XT.glossHTML(it.after) : '') : esc(it.ans) + (it.reveal ? '<br>' + esc(it.reveal) : '');
  } else if (it.t === 'type') {
    const G = grade($('#tbox').value, it.answers, LS.strict && it.lang !== 'num'); mine = $('#tbox').value; ok = G.ok; g = !G.note && fast < 2500 + it.answers[0].length * 260 ? 4 : 3; $('#tbox').readOnly = true;
    msg = ok ? (G.note ? esc(G.note) : it.lang === 'num' ? esc(it.answers[0] + ' = ' + it.answers[1]) : it.dict && it.sid ? XT.glossHTML(it.answers[0]) : '') : it.lang === 'num' ? esc(it.answers[0] + ' = ' + it.answers[1]) : diffHTML(mine, it.answers[0]);
  } else if (it.t === 'tiles') {
    const got = LS.sel.map(i => it.bank[i]).join(' '); mine = got; g = it.lang === 'fr' ? 3 : 2; ok = deacc(norm(got)) === deacc(norm(it.answer.join(' ')));
    msg = ok ? (it.after ? XT.glossHTML(it.after) : it.listen ? XT.glossHTML(it.audio) : '') : diffHTML(got, it.after || it.answer.join(' '));
  } else if (it.t === 'role') {
    const box = $('#tbox'); mine = box ? box.value : LS.sel.map(i => it.bank[i]).join(' '); g = LS.hint ? 2 : 3; if (box) box.readOnly = true;
    ok = grade(mine, [it.text], false).ok || GSM.similar(mine, it.text) >= 0.75; const same = GSM.plain(mine) === GSM.plain(it.text);
    msg = ok ? (same ? XT.glossHTML(it.text) : 'Se entiende. En la historia dice: ' + esc(it.text)) : diffHTML(mine, it.text);
  } else if (it.t === 'table') {
    let all = true; it.rows.forEach((r, i) => { const inp = $('#tb' + i), g = grade(inp.value, r.answers, LS.strict); inp.readOnly = true; inp.parentNode.classList.add(g.ok ? 'right' : 'wrong'); if (!g.ok) { all = false; inp.value = inp.value + ' ✗ ' + r.answers[0]; } });
    ok = all; if (ok) S.st.table++; msg = ok ? 'Las seis formas, perfectas.' : 'Revisa las formas en rojo.';
  }
  if (LS.hint) g = Math.min(g, 2);
  resolve(ok, msg, mine, g);
}
/* pista: dos letras más de lo que falta, o la siguiente palabra en su lugar. Cuenta como reconocida, no como producida. */
function hint() {
  const it = LS.cur; if (LS.state !== 'ask' || LS.ctx.exam) return;
  if (it.t === 'type') { const a = it.answers[0], c = [...a]; LS.hint = Math.min(c.length, (LS.hint || 0) + 2); $('#hintMsg').textContent = c.slice(0, LS.hint).join('') + (LS.hint < c.length ? '…' : ''); }
  else if (it.t === 'tiles') {
    let n = 0; while (n < LS.sel.length && norm(it.bank[LS.sel[n]]) === norm(it.answer[n] || '')) n++;
    while (LS.sel.length > n) $('#tline .tile:last-child').click();
    if (n < it.answer.length) { const i = it.bank.findIndex((t, k) => t === it.answer[n] && !LS.sel.includes(k)); LS.hint = (LS.hint || 0) + 1; if (i >= 0) $('#tbank [data-tile="' + i + '"]').click(); }
  }
}
const miss = (k, id) => { if (LS && LS.missed && !LS.missed.some(m => m.id === id)) LS.missed.push({ k, id }); };
function resolve(ok, msg, mine = '', g = 3) {
  tick(); const it = LS.cur; if (!ok && LS.ctx.surv) LS.lives = Math.max(0, LS.lives - 1); LS.state = ok ? 'ok' : 'bad'; LS.graded++; S.st.ex++; const C = CS(); C.ex++;
  if (ok) { LS.ok++; S.st.ok++; C.ok++; LS.combo++; LS.maxCombo = Math.max(LS.maxCombo, LS.combo); S.st.combo = Math.max(S.st.combo, LS.combo); LS.step++; SFX.ok(); if (it.conj) S.st.conj++; if (it.dict) S.st.dict++; if (it.phon) S.st.phon++; }
  else { LS.combo = 0; SFX.bad(); if (LS.retry && !LS.again.has(it.key)) { LS.again.add(it.key); LS.queue.push(it); } else LS.step++; const lb = $('#lbody'); if (lb && !RM()) { lb.classList.remove('shake-x'); void lb.offsetWidth; lb.classList.add('shake-x'); } }
  XT.track(it, ok); if (ok && it.cf) XT.confDone(it.cf);
  if (!ok) { (it.wid || []).forEach(id => miss('w', id)); if (it.sid) miss('s', it.sid); if (it.t === 'choice' && it.wid && mine && it.kind !== 'Género') { const w = WMAP[it.wid[0]], es = norm(it.ans) !== norm(w.fr), x = [w.u, w.u - 1, w.u + 1, w.u - 2, w.u + 2].filter(u => CD().units[u]).flatMap(u => CD().units[u].words).concat(Object.keys(C.words).map(id => WMAP[id]).filter(Boolean)).find(q => norm(es ? q.es : q.fr) === norm(mine)); XT.noteConf(w, x); } }
  const fix = LS.ctx.mode === 'errores' || (LS.ctx.type === 'block' && LS.ctx.b.k === 'rep');
  LS.undo = { w: (it.wid || []).map(id => [id, CS().words[id]]), s: it.sid ? [it.sid, CS().sn[it.sid]] : null, g };
  (it.wid || []).forEach(id => { touchWord(id, ok, g); if (!ok) addMistake('w', id); else if (fix) dropMistake('w', id); });
  if (it.sid) { touchSent(it.sid, ok, g); if (!ok) addMistake('s', it.sid); else if (fix) dropMistake('s', it.sid); }
  const pm = $('#pmasc'); if (pm) pm.innerHTML = mascot({ mood: ok ? 'happy' : 'sad' });
  const tgt = ok ? ((it.after || (it.t === 'choice' && it.optSay)) ? (it.after || it.ans) : null) : ((it.after || it.lang === 'fr' || it.optSay || it.t === 'role') ? (it.after || (it.answers ? it.answers[0] : it.t === 'role' ? it.text : it.ans)) : null);
  const title = ok ? pick(PRAISE) : null;
  if (ok) { if (it.listen) qbump('listen', 1); if (['type', 'table', 'tiles', 'role'].includes(it.t)) qbump('write', 1); if (it.t === 'speak' || it.t === 'role') qbump('speak', 1); }
  if (ok) { if (LS.combo === 1 || LS.combo % 4 === 0 || !tgt) grisou(title, tgt); else if (tgt) say(tgt); }
  else grisou(tgt ? pick(['Casi. Se dice así:', 'Uy, casi. Escucha:', 'No pasa nada. Es así:']) : pick(['Casi. Mira la respuesta.', 'No pasa nada, a la próxima.']), tgt);
  let links = ''; if (!ok && !LS.ctx.exam) { if (it.sid && !it.dict && it.t !== 'read') links += '<button class="link" data-guide="' + SMAP[it.sid].u + '">Ver la regla</button>'; if (!LS.ctx.surv && mine && !it.dict && !it.conj && ((it.t === 'type' && it.lang !== 'num') || it.t === 'role')) links += '<button class="link" data-act="override">Mi respuesta también vale</button>'; }
  announce((title || 'La respuesta es:') + ' ' + String(msg || '').replace(/<[^>]+>/g, ' ')); progress(); foot(ok ? 'ok' : 'bad', { msg, title, why: ok ? '' : explain(it, mine), links }); save();
}
/* el curso no conoce todas las traducciones posibles: tú puedes corregir al corrector */
function override() {
  const it = LS.cur, u = LS.undo; if (!u || LS.state !== 'bad') return; LS.undo = null; const C = CS();
  LS.ok++; S.st.ok++; C.ok++; LS.combo++; const q = LS.queue.lastIndexOf(it); if (q >= 0) { LS.queue.splice(q, 1); LS.step++; }
  u.w.forEach(([id, r]) => { if (r) C.words[id] = r; else delete C.words[id]; touchWord(id, true, 3); dropMistake('w', id); }); LS.missed = LS.missed.filter(m => m.id !== it.sid && !(it.wid || []).includes(m.id));
  if (u.s) { if (u.s[1]) C.sn[u.s[0]] = u.s[1]; else delete C.sn[u.s[0]]; touchSent(u.s[0], true, 3); dropMistake('s', u.s[0]); }
  LS.state = 'ok'; save(); next();
}
function finishLesson() {
  if (LS.ctx.surv) return survEnd();
  tick(); const Ls = LS, ctx = Ls.ctx, acc = Ls.graded ? Ls.ok / Ls.graded : 1, ms = Ls.act, need = examNeed(ctx), passed = !ctx.exam || acc >= need;
  $('#lesson .l-prog i').style.width = '100%';
  if (!passed) {
    examFail(ctx); bank(ms, 5, 0, 1); Ls.after = []; Ls.act = 0;
    $('#lbody').innerHTML = '<div class="result"><div class="rm">' + mascot({ mood: 'sad' }) + '</div><h1>Casi lo logras</h1><p class="sub">Necesitas ' + Math.round(need * 100) + ' % y obtuviste ' + Math.round(acc * 100) + ' %. Tus errores ya están en Practicar, listos para repasar.</p></div>';
    $('#lfoot').className = 'l-foot'; $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn ghost" data-act="close">Salir</button><button class="btn" data-act="retry">Reintentar</button></div></div>'; return;
  }
  const perfect = Ls.graded >= 5 && Ls.ok === Ls.graded, t = dkey();
  let xp = 10 + (perfect ? 5 : 0) + Math.floor(Ls.maxCombo / 5) + (ctx.exam ? 10 : 0) + (ctx.cert ? 40 : 0); if (S.boost > Date.now()) xp *= 2;
  const reto = ctx.mode === 'reto' && S.reto !== t; if (reto) { xp *= 2; S.reto = t; S.st.reto++; }
  const gems = 2 + (perfect ? 3 : 0) + (ctx.exam ? 5 : 0) + (ctx.cert ? 50 : 0) + (reto ? 25 : 0); if (perfect) { S.st.perf++; qbump('perf', 1); } qbump('combo', Ls.maxCombo, true);
  let nr = {}; if (ctx.type === 'node') nr = creditNode(ctx, perfect);
  if (ctx.type === 'jump') { CS().floor = Math.max(CS().floor, ctx.u); S.st.jump++; }
  if (ctx.cert) { if (!CS().cert[ctx.lv]) S.st.cert++; CS().cert[ctx.lv] = Date.now(); }
  const r = bank(ms, xp, gems, 1); Ls.after = r.after; if (nr.card != null) Ls.after.push(cardScreen(nr.card)); Ls.act = 0; SFX.done(); if (perfect || ctx.exam) confetti();
  grisou((ctx.cert ? '¡Aprobaste la certificación!' : ctx.exam ? '¡Aprobaste el examen!' : perfect ? '¡Lección perfecta!' : '¡Lección completada!'));
  const title = reto ? 'Reto del día superado' : ctx.cert ? 'Certificación ' + ctx.lv + ' aprobada' : ctx.type === 'jump' ? 'Salto aprobado' : ctx.exam ? 'Examen aprobado' : ctx.mode === 'diario' ? 'Guardado en tu diario' : perfect ? 'Lección perfecta' : 'Lección completada', mm = minsOf(r.day);
  $('#lbody').innerHTML = '<div class="result"><div class="rm">' + mascot({ mood: 'happy', anim: 'cheer', wear: ctx.cert ? { crown: 1 } : undefined }) + '</div><h1>' + title + '</h1>' +
    (ctx.type === 'jump' ? '<p class="sub">Desbloqueaste la unidad ' + (ctx.u + 1) + ' y todo lo anterior.</p>' : '') +
    '<dl class="facts"><div><dt>Hoy llevas</dt><dd>' + mm + ' de ' + S.mins + ' min</dd></div>' + (Ls.graded ? '<div><dt>Aciertos</dt><dd>' + Ls.ok + ' de ' + Ls.graded + '</dd></div>' : '') + '<div><dt>XP</dt><dd>+' + xp + '</dd></div><div><dt>Croissants</dt><dd>+' + gems + '</dd></div></dl>' + (nr.turbo ? '<p class="turbo">' + ico('bolt') + 'Turbo: por no fallar, avanzas doble</p>' : '') + (Ls.missed.length ? '<div class="left"><h3>Para recordar</h3><div class="wlist">' + Ls.missed.slice(0, 6).map(m => m.k === 'w' ? WMAP[m.id] : SMAP[m.id]).filter(Boolean).map(m => '<button class="wrow two" data-say="' + esc(m.fr) + '"><b>' + esc(m.fr) + '</b><span>' + esc(m.es) + '</span></button>').join('') + '</div></div>' : '') + '</div>';
  $('#lfoot').className = 'l-foot';
  $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns">' + (Ls.missed.length ? '<button class="btn ghost" data-act="fixmiss">Repasar errores</button>' : ctx.type === 'node' ? '<button class="btn ghost" data-act="again">Otra lección</button>' : '') + '<button class="btn" data-act="done">Continuar</button></div></div>';
}
function closeLesson() { stopPlay(); if (REC) REC.stop(); $('#lesson').hidden = true; $('#lesson').innerHTML = ''; document.body.style.overflow = ''; inert('#app', false); if (WAKE) { WAKE.release().catch(() => { /* ya estaba libre */ }); WAKE = null; } XT.hideTip(); LS = null; render(); checkAch(); }

/* ---- supervivencia: resultado ---- */
function survEnd() {
  tick(); const sc = LS.ok, rec = sc > S.st.surv; S.st.surv = Math.max(S.st.surv, sc);
  const xp = Math.max(5, sc) * (S.boost > Date.now() ? 2 : 1), gems = Math.floor(sc / 5); LS.after = bank(LS.act, xp, gems, 1).after; SFX.done(); if (rec && sc) confetti();
  grisou(sc + (sc === 1 ? ' acierto' : ' aciertos') + ' con tres vidas. ' + (rec ? '¡Nuevo récord!' : '¡Bien jugado!'));
  $('#lesson .l-prog i').style.width = '100%'; $('#lfoot').className = 'l-foot';
  $('#lbody').innerHTML = '<div class="result"><div class="rm">' + mascot({ mood: 'happy', anim: 'cheer' }) + '</div><h1>' + sc + (sc === 1 ? ' acierto' : ' aciertos') + '</h1><p class="sub">' + (rec ? '¡Nuevo récord personal!' : 'Tu récord: ' + S.st.surv) + ' +' + xp + ' XP' + (gems ? ' y +' + gems + ' croissants' : '') + '</p><p class="sub">Cada 6 aciertos la dificultad sube: de tocar, a armar frases, a escribir.</p></div>';
  $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn ghost" data-act="survagain">Otra vez</button><button class="btn" data-act="done">Listo</button></div></div>';
}

/* ---- manos libres: escucha sin tocar nada (palabras por repasar, nuevas y frases) ---- */
function startHands() {
  if (!HAS_TTS) { toast('mute', 'Tu navegador no tiene voz', 'Prueba en Chrome, Edge o Safari'); return; }
  closeModal(); stopPlay();
  const U = CD().units, cu = current()[0], due = dueWords().map(id => WMAP[id]), seen = Object.keys(CS().words).filter(id => WMAP[id]).map(id => WMAP[id]);
  const nw = U[cu].words.filter(w => !CS().words[w.id]).slice(0, 6), base = due.length ? due : shuffle(seen);
  let list = shuffle(base.slice(0, 12)).concat(nw).concat(shuffle(U[cu].sents).slice(0, 4));
  if (list.length < 6) list = U[cu].words.slice(0, 12).concat(U[cu].sents.slice(0, 4));
  LS = { ctx: { type: 'hands' }, hands: true, list, i: 0, heard: 0, paused: false, t0: Date.now(), tok: 0 };
  openStage('Manos libres');
  handsStep();
}
function handsFoot() { $('#lfoot').innerHTML = '<div class="f-in"><div class="f-skip"><button class="btn ghost" data-act="hpause">' + (LS.paused ? 'Seguir' : 'Pausa') + '</button></div><div class="f-btns"><button class="btn" data-act="hnext">Siguiente</button></div></div>'; }
function handsStep() {
  if (!LS || !LS.hands) return;
  if (LS.i >= LS.list.length) return handsEnd();
  const it = LS.list[LS.i], es = it.alts ? it.alts.slice(0, 2).join(', ') : it.es, tok = ++LS.tok;
  $('#lesson .l-prog i').style.width = (LS.i / LS.list.length * 100) + '%';
  $('#lbody').innerHTML = '<p class="sub center">Escucha y repite en voz alta. ' + (LS.i + 1) + ' de ' + LS.list.length + '</p><div class="intro hands pop-in">' + (it.em ? '<div class="em">' + it.em + '</div>' : '<div class="intro-m">' + mascot({ mood: 'happy', anim: 'idle' }) + '</div>') + '<div class="big">' + esc(it.fr) + '</div>' + (M().cyr ? '<div class="sub mono">' + esc(translit(norm(it.fr))) + '</div>' : '') + '<div class="intro-es" id="hes" style="visibility:hidden">' + esc(es) + '</div></div>';
  handsFoot();
  const pv = petVoice()[0], parts = [{ text: it.fr, lang: M().voice, rate: S.set.rate }, { wait: 900 }, { show: 1 }, { text: es, lang: pv, rate: 1.02, pitch: 1.2 }, { wait: 500 }, { text: it.fr, lang: M().voice, rate: 0.7 }, { wait: 1400 }];
  const step = i => {
    if (!LS || !LS.hands || LS.tok !== tok || LS.paused) return;
    if (i >= parts.length) { LS.heard++; LS.i++; return handsStep(); }
    const p = parts[i];
    if (p.wait) { LS.tm = setTimeout(() => step(i + 1), p.wait); return; }
    if (p.show) { const h = $('#hes'); if (h) h.style.visibility = 'visible'; return step(i + 1); }
    let fired = false; const go = () => { if (fired) return; fired = true; clearTimeout(wd); LS && (LS.tm = setTimeout(() => step(i + 1), 300)); };
    const wd = setTimeout(go, 2500 + p.text.length * 120 / p.rate);
    try { const u = utter(p.text, p.lang, p.rate, p.pitch || 1); u.onend = u.onerror = go; speechSynthesis.speak(u); } catch (e) { go(); }
  };
  try { speechSynthesis.cancel(); } catch (e) { /* nada */ }
  step(0);
}
function handsEnd() {
  const n = LS.heard, ms = Date.now() - LS.t0, xp = Math.max(3, Math.round(n / 2)) * (S.boost > Date.now() ? 2 : 1);
  LS.hands = false; S.st.hands++; qbump('listen', n); LS.after = bank(Math.min(ms, LS.list.length * 15e3), xp, 0, n >= 5 ? 1 : 0).after; SFX.done();
  grisou('¡Muy bien! Escuchaste ' + n + ' palabras y frases.');
  $('#lesson .l-prog i').style.width = '100%';
  $('#lbody').innerHTML = '<div class="result"><div class="rm">' + mascot({ mood: 'happy', anim: 'cheer' }) + '</div><h1>Ronda terminada</h1><p class="sub">Escuchaste ' + n + ' palabras y frases. +' + xp + ' XP</p><p class="sub">Tu oído aprende aunque no toques la pantalla. Úsalo en el camión, en el súper o al cocinar.</p></div>';
  $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn ghost" data-act="handsagain">Otra ronda</button><button class="btn" data-act="done">Listo</button></div></div>';
}

/* ---- contrarreloj ---- */
function startSpeed() {
  const seen = Object.keys(CS().words).filter(id => WMAP[id]).map(id => WMAP[id]); const ws = seen.length >= 10 ? seen : availUnits().flatMap(u => CD().units[u].words);
  LS = { ctx: { type: 'speed' }, score: 0, end: Date.now() + 60000, speed: true, ws, t0: Date.now() };
  openStage(''); $('#lcombo').innerHTML = '<div class="timer" id="stimer">60</div>'; $('#lfoot').innerHTML = '<div class="f-in"><div class="mono" id="sscore">Aciertos: 0</div></div>';
  speedQ();
  LS.iv = setInterval(() => { if (!LS || !LS.speed) return; const left = Math.max(0, LS.end - Date.now()); $('#stimer').textContent = Math.ceil(left / 1000); $('#lesson .l-prog i').style.width = (left / 600) + '%'; if (left <= 0) speedEnd(); }, 200);
}
function speedQ() { let it = null, g = 0; while (!it && g++ < 20) { const w = pick(LS.ws); it = Math.random() < 0.5 ? X.mcFrEs(w, LS.ws) : X.mcEsFr(w, LS.ws); } if (!it) return speedEnd(); LS.cur = it; $('#lbody').innerHTML = '<div class="big center pop-in">' + esc(it.big) + '</div><div class="opts">' + it.opts.map((o, i) => '<button class="opt" data-sopt="' + i + '"><span class="k">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>'; }
function speedAnswer(i) { const it = LS.cur, ok = norm(it.opts[i]) === norm(it.ans); (it.wid || []).forEach(id => touchWord(id, ok)); if (ok) { LS.score++; SFX.ok(); } else { SFX.bad(); LS.end -= 3000; } $('#sscore').textContent = 'Aciertos: ' + LS.score + (ok ? '' : ', −3 s'); speedQ(); }
function speedEnd() {
  if (!LS || !LS.speed) return; clearInterval(LS.iv); const sc = LS.score; LS.speed = false; const rec = sc > S.st.speed; S.st.speed = Math.max(S.st.speed, sc);
  const xp = Math.max(5, sc) * (S.boost > Date.now() ? 2 : 1); LS.after = bank(6e4, xp, 0, 1).after; SFX.done(); if (rec) confetti();
  grisou(sc + ' aciertos. ' + (rec ? '¡Nuevo récord!' : '¡Bien jugado!'));
  $('#lbody').innerHTML = '<div class="result"><div class="rm">' + mascot({ mood: 'happy', anim: 'cheer' }) + '</div><h1>' + sc + ' aciertos</h1><p class="sub">' + (rec ? '¡Nuevo récord personal!' : 'Tu récord: ' + S.st.speed) + ' +' + xp + ' XP</p></div>';
  $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn ghost" data-act="speedagain">Otra vez</button><button class="btn" data-act="done">Listo</button></div></div>';
}

/* ================= eventos ================= */
function quit() { if (LS && LS.after) closeLesson(); else if (LS && LS.ctx.type === 'block') leave(); else if (LS && (LS.step > 0 || LS.speed) && !LS.hands) modal('<h2>¿Salir de la lección?</h2><p>No contará como terminada, pero tu tiempo y las palabras que ya contestaste sí se guardan.</p><div class="row-btn"><button class="btn ghost" data-act="closemodal">Seguir</button><button class="btn bad" data-act="forcequit">Salir</button></div>'); else leave(); }
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-say]'); if (!t) { XT.hideTip(); if (e.target === $('#modal') && S.onb) closeModal(); return; }
  const d = t.dataset; if (XT.onClick(t, d)) return;
  if (d.say !== undefined && !t.closest('.opt')) { say(d.say, !!d.slow); if (t.classList.contains('say') && !RM()) { t.classList.remove('pulse'); void t.offsetWidth; t.classList.add('pulse'); } return; }
  if (d.go) { go(d.go); return; }
  if (d.ln !== undefined) { lineTap(t, +d.ln); return; }
  if (d.ep) { epSheet(+d.ep); return; }
  if (d.dfix) { showPrompt('Corregir con IA', 'Copia esto y pégalo en Claude, ChatGPT o el chat que uses. Yo no envío nada por mi cuenta.', aiFix(CS().diary[+d.dfix])); return; }
  if (d.node) { const [u, i] = d.node.split(',').map(Number); openNode(u, i); return; }
  if (d.guide) { const u = CD().units[+d.guide]; modal('<h2>' + esc(u.gt) + '</h2>' + md(u.note) + '<button class="btn block" data-act="closemodal">Cerrar</button>'); return; }
  if (d.jump) { openJump(+d.jump); return; }
  if (d.cert) { modal('<h2>Certificación ' + d.cert + '</h2><p>30 preguntas de todas las unidades de ' + d.cert + ': escritura, dictado, comprensión y gramática. Necesitas 85 %. Al aprobar ganas +50 croissants y un sello en tu placa.</p><div class="row-btn"><button class="btn ghost" data-act="closemodal">Ahora no</button><button class="btn" data-act="startcert" data-lv="' + d.cert + '">Empezar</button></div>'); return; }
  if (d.prac) { if (d.prac === 'speed') startSpeed(); else if (d.prac === 'surv') startLesson(survLesson()); else if (d.prac === 'hands') startHands(); else startLesson(practiceLesson(d.prac === 'sombra' ? 'habla' : d.prac)); return; }
  if (d.buy) { buy(d.buy); return; }
  if (d.wear) { const id = d.wear; if (S.wear[id]) delete S.wear[id]; else { if (HATS.includes(id)) HATS.forEach(h => delete S.wear[h]); S.wear[id] = 1; } save(); render(); return; }
  if (d.logo) { const p = poseOf(d.logo); if (p.lv > lvlInfo().lv) { toast('lock', 'Se desbloquea en el nivel ' + p.lv, 'Gana XP con lecciones para subir'); grisou('Esa pose se desbloquea en el nivel ' + p.lv + '.'); return; } if (S.logo !== d.logo) { S.logo = d.logo; S.st.logo++; save(); setFavicon(); render(); SFX.boop(); toast('palette', 'Nuevo logo: ' + p.n); grisou('¡Me encanta mi nueva pose!'); checkAch(); } return; }
  if (d.claim !== undefined) { claim(d.claim); return; }
  if (d.card) { const [c, u] = d.card.split(':'); const un = course(c).units[+u]; const tip = (un.note || '').split('\n').find(l => l.startsWith('!')); modal(postcard(c, +u, true) + (tip ? '<p class="tipp">' + esc(tip.slice(1)) + '</p>' : '') + '<button class="btn block" data-act="closemodal">Cerrar</button>'); return; }
  if (d.atab) { achTab = d.atab; render(); return; }
  if (d.plate) { S.plate = d.plate; save(); $$('[data-plate]').forEach(bt => bt.setAttribute('aria-pressed', bt.dataset.plate === S.plate)); drawPlate($('#plate')); return; }
  if (d.gtab) { guideTab = d.gtab; render(); return; }
  if (d.course) { switchCourse(d.course); return; }
  if (d.mins) { setMins(+d.mins); render(); return; }
  if (d.set) { const v = d.val; S.set[d.set] = isNaN(+v) ? v : +v; save(); render(); if (d.set === 'rate') say(pick(M().hi)[0]); return; }
  if (d.sopt !== undefined && LS && LS.speed) { speedAnswer(+d.sopt); return; }
  if (d.opt !== undefined && LS && LS.state === 'ask') { LS.sel = +d.opt; $$('#lbody [data-opt]').forEach((bt, i) => { bt.classList.toggle('sel', i === LS.sel); bt.setAttribute('aria-checked', i === LS.sel); }); if (S.set.tap) { check(); return; } ready(true); SFX.tap(); const o = LS.cur.opts[LS.sel]; if (LS.cur.optSay) say(typeof o === 'string' ? o : o.text); if (LS.cur.cloze) $('#gap').textContent = typeof o === 'string' ? o : o.text; return; }
  if (d.acc !== undefined) { const tb = LS && LS.cur && LS.cur.t === 'table' ? LS.focusIn : $('#tbox'); if (tb && !tb.readOnly) { const s = tb.selectionStart ?? tb.value.length, en = tb.selectionEnd ?? s; tb.value = tb.value.slice(0, s) + d.acc + tb.value.slice(en); tb.focus(); tb.selectionStart = tb.selectionEnd = s + d.acc.length; tb.dispatchEvent(new Event('input')); } return; }
  if (d.tile !== undefined && LS && LS.state === 'ask') { const i = +d.tile; if (t.closest('#tbank')) { LS.sel.push(i); t.classList.add('ghost'); const nb = document.createElement('button'); nb.className = 'tile pop-in'; nb.dataset.tile = i; nb.textContent = LS.cur.bank[i]; $('#tline').appendChild(nb); if (LS.cur.lang === 'fr') say(LS.cur.bank[i]); } else { LS.sel.splice(LS.sel.indexOf(i), 1); t.remove(); const g = $('#tbank [data-tile="' + i + '"]'); if (g) g.classList.remove('ghost'); } SFX.tap(); ready(LS.sel.length > 0); return; }
  if ((d.pl !== undefined || d.pr !== undefined) && LS && LS.cur.t === 'pairs') { pairTap(t); return; }
  if (t.id === 'micBtn') { micGo(); return; }
  const a = d.act; if (!a) return;
  if (a === 'check') check();
  else if (a === 'next') { const k = LS.cur.t; if (LS.state === 'ask' && !['intro', 'note', 'story'].includes(k)) return; if (k === 'intro') touchWord(LS.cur.w.id, true, 0); if (k === 'story') { const ep = epSeen(LS.cur.ep); CS().ep[LS.cur.ep] = [ep[0] + 1, Date.now()]; S.st.eps++; save(); } if (['intro', 'note', 'story'].includes(k)) LS.step++; next(); }
  else if (a === 'sesgo') { if (LS && LS.after && LS.after.length) { afterScreen(); LS.go = 1; } else { if (LS) closeLesson(); const n = sesNext(); if (n >= 0) startBlock(n); } }
  else if (a === 'newses') { S.ses[S.cur] = makeSes(S.mins); const n = sesNext(); save(); render(); if (n >= 0) startBlock(n); }
  else if (a === 'nextnode') startLesson(nodeLesson(...current()));
  else if (a === 'place') modal('<h2>Prueba de ubicación</h2><p>Unas 20 preguntas de ' + L() + '. Sube o baja de nivel según contestes y al final te deja en la unidad que te toca. Tarda unos 5 minutos. No pierdes nada de lo que ya tienes.</p><div class="row-btn"><button class="btn ghost" data-act="closemodal">Ahora no</button><button class="btn" data-act="placego">Empezar</button></div>');
  else if (a === 'placego') startPlace();
  else if (a === 'override') override();
  else if (a === 'recgo') recGo(t);
  else if (a === 'rohint') { const w = GSM.words(LS.cur.text); LS.hint = Math.min(w.length, LS.hint + 2); $('#micMsg').textContent = w.slice(0, LS.hint).join(' ') + (LS.hint < w.length ? ' …' : ''); }
  else if (a === 'stplay' || a === 'stslow') { const e2 = CD().hist.eps[LS.cur.ep]; playLines(e2, 0, e2.lines.length, a === 'stslow', markLine); }
  else if (a === 'stveil') { const c = $('#chat'), v = c.classList.toggle('veil'); t.textContent = v ? 'Mostrar texto' : 'Ocultar texto'; $('#sttip').textContent = v ? 'Primero solo escucha, sin leer.' : 'Toca una línea para oírla y ver qué significa.'; }
  else if (a === 'epgo') openEp(+d.i);
  else if (a === 'eprole') openRole(+d.i);
  else if (a === 'diary') startLesson({ items: [diaryItem()], ctx: { type: 'practice', mode: 'diario' } });
  else if (a === 'dsave') { const it = LS.cur; CS().diary.push({ d: Date.now(), p: it.tema, t: $('#tbox').value.trim(), lv: it.lv }); clearTimeout(renderDiary.t); CS().draft = null; S.st.diary++; LS.step++; save(); toast('pen', 'Guardado en tu diario', 'Ahí mismo puedes pedir que lo corrija una IA'); next(); }
  else if (a === 'aitalk') showPrompt('Conversar con una IA', 'Copia esta instrucción y pégala en Claude, ChatGPT o el chat que uses. En su modo de voz funciona como una llamada. Yo no envío nada por mi cuenta.', aiTalk());
  else if (a === 'bkfile') { const b = new Blob([JSON.stringify(S)], { type: 'application/json' }), l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'grey-spell-respaldo-' + dkey() + '.json'; document.body.appendChild(l); l.click(); setTimeout(() => { URL.revokeObjectURL(l.href); l.remove(); }, 1500); S.bk = Date.now(); save(); toast('down', 'Respaldo guardado', 'Está en tus descargas'); if (!LS) render(); }
  else if (a === 'skip') { const c = LS.cur; if (c.opts) $$('#lbody [data-opt]').forEach((bt, i) => { bt.disabled = true; const o = c.opts[i]; if (norm(typeof o === 'string' ? o : o.text) === norm(c.ans)) bt.classList.add('right'); }); resolve(false, esc(c.t === 'role' ? c.text : c.answers ? c.answers[0] : c.answer ? c.after || c.answer.join(' ') : c.rows ? c.rows.map(r => r.answers[0]).join(' · ') : c.ans)); }
  else if (a === 'bksp') { const tb = LS && LS.cur && LS.cur.t === 'table' ? LS.focusIn : $('#tbox'); if (tb && !tb.readOnly) { tb.value = tb.value.slice(0, -1); tb.focus(); tb.dispatchEvent(new Event('input')); } }
  else if (a === 'noaudio') { S.offL = Date.now() + 15 * 60e3; save(); toast('mute', 'Sin escucha por 15 minutos'); LS.queue = LS.queue.filter(x => !x.listen); LS.total = LS.step + LS.queue.length; next(); }
  else if (a === 'nomic') { S.offS = Date.now() + 15 * 60e3; save(); toast('micoff', 'Sin pronunciación por 15 minutos'); LS.queue = LS.queue.filter(x => x.t !== 'speak'); LS.total = LS.step + LS.queue.length; next(); }
  else if (a === 'selfok' || a === 'selfbad') { S.st.speak++; resolve(a === 'selfok', a === 'selfok' ? '' : esc(LS.cur.text)); }
  else if (a === 'quit') quit();
  else if (a === 'forcequit') { closeModal(); leave(); }
  else if (a === 'closemodal') closeModal();
  else if (a === 'hpause' && LS && LS.hands) { LS.paused = !LS.paused; if (LS.paused) { clearTimeout(LS.tm); try { speechSynthesis.cancel(); } catch (err) { /* nada */ } handsFoot(); } else handsStep(); }
  else if (a === 'hnext' && LS && LS.hands) { clearTimeout(LS.tm); LS.paused = false; LS.heard++; LS.i++; handsStep(); }
  else if (a === 'handsagain') { closeLesson(); startHands(); }
  else if (a === 'survagain') { closeLesson(); startLesson(survLesson()); }
  else if (a === 'onbstyle') { S.set.mono = t.dataset.v === '1'; save(); onbLevel(); }
  else if (a === 'close') closeLesson();
  else if (a === 'retry') { const c = LS.ctx; closeLesson(); startLesson(c.cert ? certLesson(c.lv) : c.type === 'jump' ? jumpLesson(c.u) : nodeLesson(c.u, c.ni)); }
  else if (a === 'hint') hint();
  else if (a === 'done' || a === 'again' || a === 'fixmiss') {
    if (a === 'fixmiss') LS.fix = LS.missed.slice(0, 6);
    if (LS.after && LS.after.length) { afterScreen(); LS.pendingAgain = LS.pendingAgain || a === 'again'; return; }
    const again = a === 'again' || LS.pendingAgain, c = LS.ctx, go2 = LS.go, fx = LS.fix; closeLesson(); if (fx) { startLesson(fixLesson(fx)); return; } if (go2) { const n = sesNext(); if (n >= 0) startBlock(n); return; }
    if (again && c.type === 'node') { const [u, i] = nd(c.u, c.ni) >= PER_NODE ? current() : [c.u, c.ni]; startLesson(nodeLesson(u, i)); }
  }
  else if (a === 'speedagain') { closeLesson(); startSpeed(); }
  else if (a === 'poke') poke(t);
  else if (a === 'readnote') { const u = course(S.cur).units[+t.dataset.u]; grisou((u.gt + '. ' + (u.note || '').replace(/\*\*/g, '').split('\n').filter(l => !l.startsWith('|')).map(l => l.replace(/^!/, 'Ojo: ')).join(' ')).slice(0, 900)); }
  else if (a === 'course') openCourses();
  else if (a === 'share') sharePlate(false);
  else if (a === 'download') sharePlate(true);
  else if (a === 'install') { if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); } }
  else if (a === 'rename') askName();
  else if (a === 'export') modal('<h2>Respaldo</h2><p>Copia este texto y guárdalo (notas, correo, WhatsApp). Para restaurar, pégalo en «Restaurar respaldo».</p><textarea class="code" id="bk" readonly>' + esc(JSON.stringify(S)) + '</textarea><div class="row-btn"><button class="btn" data-act="copybk">Copiar</button><button class="btn ghost" data-act="closemodal">Cerrar</button></div>');
  else if (a === 'copybk') { const ta = $('#bk'); try { navigator.clipboard.writeText(ta.value).then(() => toast('clipboard', 'Copiado'), () => { ta.select(); toast('clipboard', 'Selecciona y copia el texto'); }); } catch (err) { ta.select(); } }
  else if (a === 'import') modal('<h2>Restaurar respaldo</h2><p>Elige el archivo de tu respaldo o pega el texto. Reemplaza el progreso de este navegador.</p><input type="file" id="bkfile" accept=".json,application/json,text/plain" aria-label="Archivo de respaldo"><textarea class="code" id="bkin" placeholder="{&quot;v&quot;:2,…}"></textarea><p id="bkerr" class="err" hidden></p><div class="row-btn"><button class="btn" data-act="doimport">Restaurar</button><button class="btn ghost" data-act="closemodal">Cancelar</button></div>');
  else if (a === 'doimport') { try { const o = JSON.parse($('#bkin').value); if (!o || typeof o !== 'object' || !('xp' in o)) throw new Error('x'); S = migrate(o); save(); closeModal(); setFavicon(); render(); toast('checkc', 'Progreso restaurado'); } catch (err) { const p = $('#bkerr'); p.hidden = false; p.textContent = 'Ese texto no es un respaldo válido de Grey~Spell. Copia el respaldo completo, desde { hasta }.'; } }
  else if (a === 'reset') modal('<h2>¿Borrar todo tu progreso?</h2><p>Se eliminan racha, XP, palabras, logros y accesorios de los 6 idiomas en este navegador. No se puede deshacer.</p><div class="row-btn"><button class="btn ghost" data-act="closemodal">Cancelar</button><button class="btn bad" data-act="doreset">Borrar todo</button></div>');
  else if (a === 'doreset') { S = fresh(); save(); closeModal(); setFavicon(); render(); onboarding(); }
  else if (a === 'startnode') { const [u, i] = t.dataset.n.split(',').map(Number); startLesson(nodeLesson(u, i)); }
  else if (a === 'startjump') startLesson(jumpLesson(+t.dataset.u));
  else if (a === 'startcert') startLesson(certLesson(t.dataset.lv));
  else if (a === 'onbback') ONB()[+d.n]();
  else if (a === 'onbname') { S.name = (($('#nm').value || '').trim().slice(0, 24)) || 'Estudiante'; save(); grisou('¡Mucho gusto, ' + S.name + '! ¿Qué idioma quieres aprender?'); onbCourse(); }
  else if (a === 'onbcourse') { S.cur = t.dataset.c; CS(); save(); setFavicon(); applyTheme(); grisou('¡Hola! Yo soy ' + PET() + '. ¡Vamos a aprender ' + M().adj + '!', pick(M().hi)[0]); onbGoal(); }
  else if (a === 'onbgoal') { setMins(+t.dataset.v); onbStyle(); }
  else if (a === 'onbzero') { S.onb = true; delete S.ses[S.cur]; save(); closeModal(); render(); }
  else if (a === 'onbplace') { S.onb = true; delete S.ses[S.cur]; save(); closeModal(); render(); startPlace(); }
  else if (a === 'savename') { const v = ($('#nm').value || '').trim().slice(0, 24); if (v) S.name = v; save(); closeModal(); render(); }
});
function afterScreen() { $('#lbody').innerHTML = LS.after.shift()(); $('#lfoot').innerHTML = '<div class="f-in"><div></div><div class="f-btns"><button class="btn" data-act="done">Continuar</button></div></div>'; SFX.match(); confetti(); }
/* tocar una línea del diálogo: se oye con la voz de su personaje y muestra qué significa */
function lineTap(t, i) { const e = CD().hist.eps[LS.cur.ep], veil = t.closest('.veil'); if (veil) t.classList.add('show'); else { const x = t.querySelector('span'); x.hidden = !x.hidden; } playLines(e, i, i + 1, false, null); }
document.addEventListener('toggle', e => { const d = e.target; if (!d.dataset || d.dataset.unit === undefined || !d.open) return; const u = +d.dataset.unit; openU = u; $$('details[data-unit]').forEach(x => { if (x !== d) x.open = false; }); if (!d.querySelector('.nodes')) d.insertAdjacentHTML('beforeend', nodesHTML(CD().units[u], u, ...current())); }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) { if (S.onb) closeModal(); } else if (LS) quit(); return; }
  if (e.key === '?' && $('#modal').hidden && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { XT.keysHelp(); return; }
  if (XT.onKey(e)) return;
  if (!LS || $('#lesson').hidden || !$('#modal').hidden) return;
  if (e.target && (e.target.id === 'tbox' || (e.target.closest && e.target.closest('.ctable')))) return;
  if (LS.cur && LS.state === 'ask') { if (e.key === ' ' && LS.cur.audio) { e.preventDefault(); say(LS.cur.audio); return; } if (e.key === 'Backspace' && LS.cur.t === 'tiles') { const x = $('#tline .tile:last-child'); if (x) x.click(); return; } if (e.key.toLowerCase() === 'p' && $('[data-act="hint"]')) { hint(); return; } }
  if (LS.speed && /^[1-4]$/.test(e.key)) { speedAnswer(+e.key - 1); return; }
  if (/^[1-9]$/.test(e.key) && LS.state === 'ask') { const bt = $('#lbody [data-opt="' + (+e.key - 1) + '"]'); if (bt) bt.click(); }
  if (e.key === 'Enter') { const bt = $('#lfoot .f-btns .btn:not([disabled]):last-child'); if (bt) { e.preventDefault(); bt.click(); } }
});
document.addEventListener('change', e => { if (e.target.id === 'vsel') { S.voices[M().voice] = e.target.value; save(); say(pick(M().hi)[0]); return; } if (e.target.id === 'remt') { S.rem = e.target.value || '19:00'; save(); return; } if (e.target.id === 'bkfile' && e.target.files[0]) { e.target.files[0].text().then(x => { $('#bkin').value = x; }); return; } const k = e.target.dataset && e.target.dataset.sw; if (k) { S.set[k] = e.target.checked; save(); renderChips(); } });
window.addEventListener('hashchange', render);
/* con el teclado abierto, la lección se ajusta a lo que queda visible y el botón no se tapa */
if (window.visualViewport) { const vv = window.visualViewport, fit = () => { const R0 = document.documentElement, kb = innerHeight - vv.height > 120; R0.style.setProperty('--vvh', vv.height + 'px'); R0.style.setProperty('--vvt', vv.offsetTop + 'px'); document.body.classList.toggle('kb', kb); }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopPlay(); if (LS && LS.tk) tick(); } else if (LS && LS.tk) LS.tk = Date.now(); if (!document.hidden && !LS && $('#modal').hidden) { checkStreak(); if (RDAY !== dkey() || route === 'aprender') render(); } if (!document.hidden && LS) awake(); });
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.set.theme === 'auto') render(); }); } catch (e) { /* navegador viejo */ }

function pairTap(t) {
  const P = LS.sel, isL = t.dataset.pl !== undefined, idx = +(isL ? t.dataset.pl : t.dataset.pr);
  if (isL) { $$('#lbody [data-pl]').forEach(b => b.classList.remove('sel')); P.l = idx; t.classList.add('sel'); say(LS.cur.pairs[idx].fr); } else { $$('#lbody [data-pr]').forEach(b => b.classList.remove('sel')); P.r = idx; t.classList.add('sel'); }
  if (P.l == null || P.r == null) return;
  const Lb = $('#lbody [data-pl="' + P.l + '"]'), Rb = $('#lbody [data-pr="' + P.r + '"]');
  if (P.l === P.r) { Lb.className = Rb.className = 'opt gone'; SFX.match(); P.left--; touchWord(LS.cur.pairs[P.l].id, true, 2); }
  else { P.miss++; [Lb, Rb].forEach(b => { b.classList.remove('sel'); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 320); }); SFX.bad(); }
  P.l = P.r = null;
  if (P.left === 0) { const ok = P.miss <= 2; if (!ok && LS.ctx.surv) LS.lives = Math.max(0, LS.lives - 1); LS.state = ok ? 'ok' : 'bad'; LS.graded++; S.st.ex++; CS().ex++; LS.step++; if (ok) { LS.ok++; S.st.ok++; CS().ok++; LS.combo++; LS.maxCombo = Math.max(LS.maxCombo, LS.combo); } else LS.combo = 0; progress(); foot(ok ? 'ok' : 'bad', { msg: ok ? '' : 'Tuviste ' + P.miss + ' confusiones.' }); save(); }
}
let recog = null;
function micGo() {
  const it = LS.cur, btn = $('#micBtn'), msg = $('#micMsg'); stopPlay();
  if (!SR) { say(it.text); return; }
  if (recog) { try { recog.stop(); } catch (e) { /* nada */ } return; }
  try {
    recog = new SR(); recog.lang = M().voice; recog.interimResults = false; recog.maxAlternatives = 3;
    btn.classList.add('rec'); msg.textContent = 'Escuchando… lee la frase.';
    recog.onresult = ev => { const alts = [...ev.results[0]].map(x => x.transcript); const best = Math.max(...alts.map(x => speechSim(x, it.text))); S.st.speak++; recog = null; btn.classList.remove('rec'); if (it.t === 'role') { const tb = $('#tbox'); if (tb) { tb.value = alts.slice().sort((x, y) => GSM.similar(y, it.text) - GSM.similar(x, it.text))[0]; tb.dispatchEvent(new Event('input')); msg.textContent = 'Eso entendí. Corrígelo si hace falta y comprueba.'; } return; } const b1 = alts.slice().sort((x, y) => speechSim(y, it.text) - speechSim(x, it.text))[0]; if (best >= 0.7) resolve(true, 'Entendí: «' + esc(b1) + '»', '', 3); else msg.innerHTML = 'Esto no te lo entendí: ' + diffHTML(b1, it.text) + '<br>Inténtalo otra vez o márcalo tú.'; };
    recog.onerror = ev => { recog = null; btn.classList.remove('rec'); msg.textContent = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'El micrófono no está disponible aquí. Repite en voz alta y márcalo tú.' : 'No te escuché bien. Intenta de nuevo o márcalo tú.'; };
    recog.onend = () => { if (recog) { recog = null; btn.classList.remove('rec'); } };
    recog.start();
  } catch (err) { recog = null; btn.classList.remove('rec'); msg.textContent = 'El micrófono no está disponible. Repite en voz alta y márcalo tú.'; }
}

/* ---- nodos, salto, idiomas, tienda ---- */
function openNode(u, i) {
  const node = NODES[i], unit = CD().units[u], done = nd(u, i), ok = nodeAvail(u, i), lvl = Math.floor(done / PER_LEVEL);
  if (!ok) { modal('<h2>Bloqueado</h2><p>Termina el paso anterior para abrir «' + esc(node.n) + '».</p>' + (!unitAvail(u) ? '<button class="btn block" data-jump="' + u + '">Hacer prueba para saltar aquí</button><div class="gap10"></div>' : '') + '<button class="btn ghost block" data-act="closemodal">Entendido</button>'); return; }
  const full = done >= PER_NODE;
  const desc = { vocab: 'Palabras nuevas con imágenes, audio, parejas y escritura.', frases: 'Construye y traduce frases reales.', gram: unit.gt + '. Empieza con una guía breve.', escucha: 'Dictados, comprensión auditiva y fonética.', habla: 'Lee en voz alta; ' + PET() + ' te escucha.', lectura: 'Lee textos breves y demuestra que entiendes.', cultura: 'Trampas para hispanohablantes, costumbres y expresiones.', repaso: 'Toda la unidad más repaso espaciado.', examen: '16 preguntas sin pistas. Necesitas ' + Math.round(examNeed({ type: 'node', u }) * 100) + ' % para abrir la siguiente unidad.' }[node.k];
  modal('<h2>' + esc(node.k === 'gram' ? unit.gt : node.n) + '</h2><p>' + esc(desc) + '</p><div class="crowns left">' + Array.from({ length: LEVELS }, (_, k) => '<i class="' + (k < lvl ? 'on' : '') + '"></i>').join('') + '</div><p class="mono small">' + (full ? 'Dominado por completo.' : 'Dominio ' + Math.min(LEVELS, lvl + 1) + ' de ' + LEVELS + ', lección ' + (done % PER_LEVEL + 1) + ' de ' + PER_LEVEL + '.') + '</p><div class="row-btn">' + (node.k === 'gram' ? '<button class="btn ghost" data-guide="' + u + '">Ver guía</button>' : '') + '<button class="btn" data-act="startnode" data-n="' + u + ',' + i + '">' + (full ? 'Practicar' : done ? 'Continuar' : 'Empezar') + '</button></div>');
}
function openJump(u) { modal('<h2>Saltar a la unidad ' + (u + 1) + '</h2><p>16 preguntas de las unidades anteriores. Con 85 % desbloqueas «' + esc(CD().units[u].t) + '» y todo lo anterior.</p><div class="row-btn"><button class="btn ghost" data-act="closemodal">Ahora no</button><button class="btn" data-act="startjump" data-u="' + u + '">Empezar prueba</button></div>'); }
function openCourses() {
  modal('<h2>Tus idiomas</h2><p>Cada idioma tiene su propio camino de 48 unidades. La racha, el XP y los logros son compartidos.</p><div class="courses">' + CIDS.map(id => { const m = META[id], c = S.C[id], n = unitsDoneOf(id); return '<button class="course' + (S.cur === id ? ' on' : '') + '" data-course="' + id + '"><span class="cpet">' + mascot({ course: id, mood: 'happy', anim: S.cur === id ? 'hop' : 'idle', wear: {} }) + '</span><span class="cflag">' + m.flag + '</span><span class="cinfo"><b>' + m.name + '</b><small>' + (c && c.les ? levelOf(id) + ', ' + n + ' de 48 unidades, ' + learned(id) + ' palabras' : 'Empieza desde cero') + '</small></span>' + (S.cur === id ? '<span class="ctag">Actual</span>' : '') + '</button>'; }).join('') + '</div>');
}
function switchCourse(id) { if (!META[id]) return; S.cur = id; CS(); save(); closeModal(); openU = null; setFavicon(); render(); const hi = pick(META[id].hi); toast(META[id].flag, 'Ahora estudias ' + META[id].adj, PET() + ' te acompaña'); grisou('¡Hola! Soy ' + PET() + '. ¡Vamos con el ' + META[id].adj + '!', hi[0]); }
function buy(id) {
  const it = SHOP.find(x => x[0] === id); if (!it || S.gems < it[4]) return;
  S.gems -= it[4];
  if (id === 'freeze') S.freezes = Math.min(3, S.freezes + 1); else if (id === 'boost') S.boost = Date.now() + 15 * 60e3;
  else { S.own[id] = 1; S.st.shop++; if (HATS.includes(id)) HATS.forEach(h => delete S.wear[h]); S.wear[id] = 1; }
  save(); SFX.match(); toast(['freeze', 'boost'].includes(id) ? it[1] : 'shop', 'Compraste: ' + it[2]); grisou('¡Buena compra!'); render(); checkAch();
}

/* ---- bienvenida ---- */
const ONB = () => [onboarding, onbCourse, onbGoal, onbStyle, onbLevel];
const onbHead = n => '<div class="onb-h"><button class="l-x" data-act="onbback" data-n="' + (n - 1) + '" aria-label="Regresar">' + ico('back') + '</button><span class="onb-p" role="img" aria-label="Paso ' + (n + 1) + ' de 5">' + [0, 1, 2, 3, 4].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span></div>';
function askName() { modal('<h2>¿Cómo te llamas?</h2><input type="text" id="nm" maxlength="24" value="' + esc(S.name) + '" placeholder="Tu nombre"><div class="row-btn"><button class="btn" data-act="savename">Guardar</button></div>', () => setTimeout(() => $('#nm')?.focus(), 50)); }
function onboarding() { modal('<div class="onb-m">' + mascot({ mood: 'happy', anim: 'wave', wear: { beret: 1 } }) + '</div><h2 class="center">¡Hola! Soy Grisou</h2><p class="center">Cada día te armo un trayecto con lo que más te conviene: repaso, algo nuevo, una historia, hablar y escribir. Todo explicado desde el español de México.</p><input type="text" id="nm" maxlength="24" placeholder="¿Cómo te llamas?" aria-label="Tu nombre" value="' + esc(S.name === 'Estudiante' ? '' : S.name) + '"><button class="btn block" data-act="onbname">Continuar</button>', () => setTimeout(() => $('#nm')?.focus(), 80)); }
function onbCourse() { modal(onbHead(1) + '<h2>¿Qué idioma quieres aprender?</h2><p>Puedes estudiar los seis; empieza con uno.</p><div class="courses">' + CIDS.map(id => '<button class="course" data-act="onbcourse" data-c="' + id + '"><span class="cpet">' + mascot({ course: id, mood: 'happy', anim: 'idle', wear: {} }) + '</span><span class="cflag">' + META[id].flag + '</span><span class="cinfo"><b>' + META[id].name + ' con ' + THEME[id].pet + '</b><small>' + { fr: 'El idioma del arte, la diplomacia y 29 países.', pt: 'Brasil, Portugal y 260 millones de hablantes.', sv: 'Escandinavia, diseño, fika y lagom.', ru: 'Nuevo alfabeto, Tolstói y 11 husos horarios.', de: 'Europa, ingeniería y 130 millones de hablantes.', en: 'El idioma del trabajo, los viajes e internet.' }[id] + '</small></span></button>').join('') + '</div>'); }
function onbGoal() { modal(onbHead(2) + '<h2>¿Cuánto tiempo al día?</h2><p>Tu trayecto se arma con esos minutos. Lo puedes cambiar cuando quieras.</p><div class="choicegrid one">' + [[15, 'Para mantener el hábito'], [30, 'Recomendado: alcanza para hablar y escribir cada día'], [45, 'Para avanzar más rápido']].map(([v, d]) => '<button class="opt" data-act="onbgoal" data-v="' + v + '"><b>' + v + ' minutos</b><small>' + d + '</small></button>').join('') + '</div>'); }
function onbStyle() { modal(onbHead(3) + '<h2>¿Cómo quieres aprender?</h2><p>Lo puedes cambiar en Perfil cuando quieras.</p><div class="choicegrid one"><button class="opt" data-act="onbstyle" data-v="0"><b>Completo</b><small>Tocar, escribir, dictados y hablar. Es como más se aprende.</small></button><button class="opt" data-act="onbstyle" data-v="1"><b>Modo Mono</b><small>Solo tocar: imágenes, audio y parejas. Cero estrés, ideal para empezar.</small></button></div>'); }
function onbLevel() { modal(onbHead(4) + '<h2>¿Cuánto ' + L() + ' sabes?</h2><div class="choicegrid one"><button class="opt" data-act="onbzero"><b>Empiezo de cero</b><small>Desde la primera palabra.</small></button><button class="opt" data-act="onbplace"><b>Ya sé algo</b><small>Una prueba de 5 minutos encuentra tu unidad.</small></button></div>'); }

/* ================= arranque ================= */
const XT = window.GSX({ $, $$, esc, fmt, pick, shuffle, ico, dkey, norm, deacc, GSM, LV, LVNAME, NODES, PER_LEVEL, WMAP, SMAP, say, modal, closeModal, toast, save, mascot, CS, CD, M, L, PET, IRR, PREF, TN, conj, forms, canConj, course, current, unitDone, unitAvail, levelDone, nodesHTML, openJump, lvColor, translit, sayBtn, seeded, SFX, bank, confetti, touchWord, addMistake, dropMistake, miss, tick, next: () => next(), openStage, closeLesson, chatHTML, markLine, playLines, stopPlay, epSeen, noVoice, dueCount, HAS_TTS, render: () => render(), route: () => route, get S() { return S; }, get LS() { return LS; }, set LS(v) { LS = v; } });
/* otra pestaña guardó algo más nuevo: se adopta, salvo que haya una lección abierta aquí */
window.addEventListener('storage', e => { if (e.key !== KEY || !e.newValue || LS) return; try { S = migrate(JSON.parse(e.newValue)); render(); } catch (x) { /* se ignora */ } });
checkStreak(); CS(); setFavicon(); render(); checkAch(true);
if (!S.onb) onboarding();
if (BROKEN) toast('alert', 'No pude leer tu progreso guardado', 'Aparté una copia. Restaura tu respaldo en Perfil.');
/* accesos directos del ícono de la app: ?ir=… */
const IR = new URLSearchParams(location.search).get('ir');
if (IR) { history.replaceState(null, '', location.pathname + location.hash); if (S.onb) { if (IR === 'trayecto') { const n = sesNext(); if (n >= 0) startBlock(n); } else if (IR === 'repaso') startLesson(practiceLesson('srs')); else if (IR === 'oculta') XT.poStart(); else if (IR === 'diccionario') go('palabras'); } }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; XT.setUpd(); if (!LS && $('#modal').hidden && route === 'aprender') render(); });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo offline */ }));
}
window.GreySpell = { XT, abre: k => { const s = CD().units[0].sents[0]; startLesson({ items: [sentItem(k, s, CD().units[0], sentPool(0))], ctx: { type: 'practice', mode: 'prueba' } }); }, THEME, lvlInfo, quests, conj, frNum, course, nodeLesson, practiceLesson, startBlock, SEG, ses, bank, current, pickEp, startPlace, openEp, openRole, migrate, ls: () => LS, setS: o => { S = migrate(o); save(); render(); },  certLesson, survBatch, translit, grade, META, mascot, POSES, state: () => S };
})();
