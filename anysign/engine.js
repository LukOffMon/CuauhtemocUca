/* AnySign · intérprete en español (México). Funciones puras, sin DOM ni red.
   AnyEngine.interpret(texto, {now, tasks, last}) → {actions: [...], low}
   Acciones: add · move · shift · done · delete · query · undo · ask · unknown.
   last: ids de la nota anterior, para «no, mejor a las 6» o «bórrala».
   Fechas 'AAAA-MM-DD' y horas 'HH:MM', siempre en la hora local del dispositivo. */
(function(root, make){ const E = make(); if(typeof module === 'object' && module.exports) module.exports = E; else root.AnyEngine = E; })(typeof self !== 'undefined' ? self : this, function(){ 'use strict';

/* ---------- fechas ---------- */
const p2 = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const dow = s => pd(s).getDay();
const diffD = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const lastDay = (y, m) => new Date(y, m + 1, 0).getDate();
const addM = (s, n) => { const d = pd(s), t = new Date(d.getFullYear(), d.getMonth() + n, 1, 12); t.setDate(Math.min(d.getDate(), lastDay(t.getFullYear(), t.getMonth()))); return ds(t); };
const hm = min => `${p2(Math.floor(min / 60))}:${p2(min % 60)}`;
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const monday = s => addD(s, -((dow(s) + 6) % 7));
const at = (date, time) => { const [y, m, d] = date.split('-').map(Number), [h, i] = time.split(':').map(Number); return new Date(y, m - 1, d, h, i); };

/* ---------- texto ---------- */
const norm = s => { let r = ''; for(const c of s) for(let i = 0; i < c.length; i++){ const u = c.length > 1 ? '*' : c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); r += u.length === 1 ? u : '*'; } return r; };
const NW = {un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, 'treinta y uno': 31, 'treinta y cinco': 35, cuarenta: 40, 'cuarenta y cinco': 45, cincuenta: 50, 'cincuenta y cinco': 55, sesenta: 60, noventa: 90};
const NUM = '(?:\\d{1,3}|' + Object.keys(NW).sort((a, b) => b.length - a.length).join('|') + ')';
const num = s => /^\d+$/.test(s) ? +s : NW[s];
const DAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const WD = '(?:lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)';
const wdN = s => DAYS.indexOf(s.replace(/^(sabado|domingo)s$/, '$1'));
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MO = '(?:' + MONTHS.join('|') + '|setiembre)';
const moN = s => s === 'setiembre' ? 8 : MONTHS.indexOf(s);
const DUR = `(?:(?:una )?hora y (?:media|cuarto)|media hora|(?:un )?cuarto de hora|${NUM} (?:horas?|dias?|semanas?|minutos?|mins?)(?: y (?:media|cuarto))?|\\d+ ?(?:min|h)\\b)`;
const durMin = s => { if(/^(?:una )?hora y/.test(s)) return /cuarto$/.test(s) ? 75 : 90; if(s === 'media hora') return 30; if(/cuarto de hora/.test(s)) return 15;
  const m = s.match(new RegExp(`^(${NUM}) ?(h|d|s|m)`)); const n = num(m[1]) * ({h: 60, d: 1440, s: 10080, m: 1})[m[2]];
  return n + (/y media$/.test(s) ? (m[2] === 'd' ? 720 : 30) : /y cuarto$/.test(s) ? 15 : 0); };
const MER = `(?: ?(am|pm|hrs?|horas)\\b\\.?)?(?: (?:de|en|por) la (manana|tarde|noche|madrugada)\\b| del? (mediodia|medio dia|dia)\\b)?`;
const MIN5 = '(?:\\d{2}|cinco|diez|quince|veinte|veinticinco|treinta y cinco|treinta|cuarenta y cinco|cuarenta|cincuenta y cinco|cincuenta)';
const CLOCK = `(${NUM})(?: ?[:.] ?(\\d{2})\\b|(?: y| con) (media|cuarto|${MIN5})\\b| menos (cuarto|${MIN5})\\b)?${MER}`;

/* cinta de texto: lo que se entiende se tapa con «|» y lo que sobra es el título */
class Tape {
  constructor(o){ this.o = o; this.n = norm(o); }
  take(src, guard){ const re = new RegExp('(?<![\\w])(?:'.replace('(?<![\\w])', '(^|[^a-z0-9])') + src + ')(?![a-z0-9])', 'g'); let m;
    while((m = re.exec(this.n))){ const i = m.index + m[1].length, len = m[0].length - m[1].length;
      if(!guard || guard(this.n.slice(0, i), this.n.slice(i + len))){ this.n = this.n.slice(0, i) + '|'.repeat(len) + this.n.slice(i + len); this.o = this.o.slice(0, i) + '|'.repeat(len) + this.o.slice(i + len); return [m[0].slice(m[1].length), ...m.slice(2)]; }
      re.lastIndex = m.index + m[1].length + 1; }
    return null; }
}

/* ---------- limpieza: cómo habla la gente y cómo escribe el dictado ---------- */
/* reemplaza buscando en el texto sin acentos y cambia el original en el mismo lugar */
function swap(s, re, f){ const n = norm(s); let out = '', at = 0, m; re = new RegExp(re.source, 'g'); while((m = re.exec(n))){ if(!m[0]){ re.lastIndex++; continue; } const v = typeof f === 'function' ? f(m, s, n) : f; if(v === null) continue; out += s.slice(at, m.index) + v; at = m.index + m[0].length; } return (out + s.slice(at)).replace(/\s{2,}/g, ' ').trim(); }
const FILL = new RegExp(`^(?:[\\s,.¿¡]|(?:eh+|mm+|em+|ah+|oye|hola|ok|okey|bueno|pues|mira|fijate(?: que)?|a ver(?: si)?|haber(?: si)?|ay|uy|hijole|orale|o sea|digamos|gracias|por favor|porfa(?:vor)?|(?:ya |casi )?se me (?:olvidaba|estaba olvidando|iba)(?: que)?|(?:necesito|quiero|te pido|ocupo) que me (?:recuerdes|acuerdes|avises)|este(?! (?:${WD}|manana|noche|tarde|mes|ano|fin|finde|proximo|dia)\\b))(?![a-z0-9]))+`);
function tidy(s){
  s = swap(s, /\balas (?=\d|una\b|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)/, 'a las '); s = swap(s, /\bala una\b/, 'a la una');
  s = swap(s, /\b(recuerda|acuerda) me\b/, 'recuérdame'); s = swap(s, /\b(?:ahi|ay) que (?=[a-z]+[aei]r)/, 'hay que ');
  s = swap(s, new RegExp(`\\b(las? )(${NUM}) ([0-5]\\d)\\b(?! (?:de (?:${MO})|pesos|personas|minutos|dias|horas|piezas|cosas))`), m => num(m[2]) <= 24 ? `${m[1]}${num(m[2])}:${m[3]}` : null);
  s = swap(s, /\b(las? )(\d{1,2})([0-5]\d)\b(?! (?:pesos|personas|piezas))/, m => +m[2] <= 24 ? `${m[1]}${m[2]}:${m[3]}` : null);
  s = swap(s, new RegExp(`(de (?:${MO})(?: del? \\d{4})?),? (\\d{1,2})[ :]([0-5]\\d)(?= (?:de la|am|pm|hrs))`), m => `${m[1]} a las ${m[2]}:${m[3]}`);
  s = swap(s, /\b(\d|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|media|cuarto|[ap]m|manana|tarde|noche),? en punto\b/, m => m[1] === 'manana' ? 'mañana' : m[1]);
  s = swap(s, /[\s,]*¿?\b(?:no|ok|va|sale|verdad|si|eh)\s*\?+\s*$/, ''); s = swap(s, /[\s,]+(?:por favor|porfa(?:vor)?|gracias)[\s.!]*$/, '');
  s = swap(s, /,? ?\b(?:eh+|mm+|em+|o sea|digamos|por favor)\b,?/, ' ');
  s = swap(s, /\bantes de(?= las? (?:\d|una\b|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)| medio ?dia)/, (m, o, n) => /(?:minutos?|mins?|horas?|dias?)\s*$/.test(n.slice(0, m.index)) ? null : 'a');
  s = swap(s, /\b(?:empezando|comenzando|iniciando|a partir de)(?= (?:a las?|hoy|manana|el) )/, '');
  const f = norm(s).match(FILL); if(f && s.slice(f[0].length).trim()) s = s.slice(f[0].length);
  s = swap(s, /^(?:no,? )?mejor (?=[a-z]+[aei]r\b)/, '');
  return fix(s); }
/* correcciones a media frase: «a las 5, no, a las 6», «comprar leche, perdón, jugo» */
const TP = `(?:(?:como |tipo )?(?:a|para) las? ${NUM}(?:[:.]\\d{2})?(?: y (?:media|cuarto|${MIN5}))?(?: ?[ap]m\\b)?(?: (?:de|en|por) la (?:manana|tarde|noche|madrugada))?)`, DP = `(?:(?:para |de |desde )?(?:el |este |al )?(?:proximo )?(?:pasado manana|manana(?! a la manana)|hoy|${WD}(?: \\d{1,2}(?! ?[:\\d]))?|(?:dia )?${NUM} de ${MO})(?: que viene)?)`;
const STRONG = '(?:o )?(?:bueno,? )?(?:no,? )?(?:perdon(?:ame)?|digo|mejor dicho|mas bien|quise decir|quiero decir|corrijo|me equivoque)|(?:bueno,? )?no,? (?:mejor|espera|no)|bueno,? no', WEAK = 'no|mejor';
function fix(s){
  for(let k = 0; k < 4; k++){
    const n = norm(s), m = n.match(new RegExp(`^(.*?[a-z0-9].*?)[\\s,]+(?:(${STRONG})|(${WEAK}))(?:[\\s,.]+)(?=\\S)`)); if(!m) break;
    let found = null; const re = new RegExp(`[\\s,]+(?:(${STRONG})|(${WEAK}))(?:[\\s,.]+)(?=\\S)`, 'g'); let x;
    while((x = re.exec(n))){ const L = n.slice(0, x.index), R = n.slice(x.index + x[0].length); if(!L.trim() || (/perdon/.test(x[0]) && /(?:pedir(?:le|les)?|pido|pide|ofrecer|dar)$/.test(L))) continue; const head = new RegExp(`^(?:${TP}|${DP})(?![a-z0-9])`).test(R); if(x[1] || (head && new RegExp(`(?:${TP}|${DP})`).test(L))){ found = {i: x.index, j: x.index + x[0].length, head}; break; } }
    if(!found) break;
    let L = s.slice(0, found.i), R = s.slice(found.j), rn = norm(R);
    if(found.head){ let h; while((h = rn.match(new RegExp(`^[\\s,]*(?:(${TP})|(${DP}))(?![a-z0-9])`)))){ const r0 = cutLast(L, h[1] ? TP : DP); L = r0.s; const per = r0.cut.match(/ (?:de|en|por) la (?:manana|tarde|noche|madrugada)$| ?[ap]m$/); let keep = R.slice(0, h[0].length); if(h[1] && per && !/ la (?:manana|tarde|noche|madrugada)| ?[ap]m$/.test(norm(keep))) keep += per[0].replace('manana', 'mañana'); L = `${L} ${keep}`; R = R.slice(h[0].length); rn = norm(R); }
      s = `${L} ${R}`; }
    else { const w = rn.split(/[^a-z0-9]+/).filter(Boolean)[0] || '', ln = norm(L), i = /^(?:a|al|con|de|del|en|por|para|el|la|los|las|un|una)$/.test(w) ? ln.lastIndexOf(` ${w} `) : -1;
      if(i > 0) L = L.slice(0, i); else if(/^[a-z]+(?:ar|er|ir)(?:me|le|les|lo|la)?$/.test(w) && !NOUNS.test(w)) L = whens(L); else L = L.replace(/\s*\S+\s*$/, '');
      s = `${L} ${R}`; }
    s = s.replace(/\s{2,}/g, ' ').replace(/^[\s,]+/, ''); }
  return s; }
function cutLast(s, src){ const n = norm(s), re = new RegExp(`(^|[\\s,])${src}(?![a-z0-9])`, 'g'); let m, z = null; while((m = re.exec(n))) z = m; return z ? {s: s.slice(0, z.index) + ' ' + s.slice(z.index + z[0].length), cut: z[0]} : {s, cut: ''}; }
const whens = s => { const n = norm(s), out = []; let m; const re = new RegExp(`(?:^|[\\s,])(${TP}|${DP})(?![a-z0-9])`, 'g'); while((m = re.exec(n))) out.push(s.slice(m.index, m.index + m[0].length).trim()); return out.join(' '); };

/* ---------- momentos y fechas con nombre ---------- */
const MOMENTS = [['antes de (?:dormir(?:me)?|acostarme|irme a dormir)|al (?:dormir|acostarme)', '22:00'], ['a primera hora', '08:00'], ['al (?:despertar(?:me)?|levantarme)', '07:00'], ['en ayunas', '07:00', 1], ['(?:despues de|al terminar de) (?:desayunar|el desayuno)|con el desayuno', '09:00', 1], ['antes de (?:comer|la comida)', '14:00', 1], ['(?:despues de (?:comer|la comida)|con la comida)', '15:00', 1], ['(?:despues de (?:cenar|la cena)|con la cena)', '21:00', 1], ['(?:saliendo|al salir) (?:del trabajo|de trabajar|de la (?:oficina|chamba))', '18:00'], ['(?:saliendo|al salir) de (?:la escuela|clases)', '15:00']];
const FEST = {'navidad': [12, 25], 'nochebuena': [12, 24], '(?:ano nuevo)': [1, 1], '(?:fin de ano|nochevieja)': [12, 31], '(?:dia de )?(?:los )?reyes(?: magos)?': [1, 6], '(?:san valentin|dia del amor)': [2, 14], 'dia de las madres': [5, 10], 'dia de muertos': [11, 2]};
const ORD = {primer: 1, segundo: 2, tercer: 3, cuarto: 4, ultimo: 5};

/* ---------- categorías ---------- */
const CATS = {
  salud: ['Salud', /\b(dentista|doctor|doctora|medic|cita medica|pastilla|vitamina|medicina|medicamento|hospital|consulta|terapia|psicolog|vacuna|analisis de sangre|farmacia|receta medica|antibiotico|nutriolog|oculista|dermatolog|tomar agua)/],
  ejercicio: ['Ejercicio', /\b(gym|gimnasio|entrena|correr|yoga|futbol|nadar|natacion|pesas|crossfit|cardio|ejercicio|basquet|box|caminar|bici|pierna)/],
  escuela: ['Escuela', /\b(examen|tarea|ensayo|escuela|clase|proyecto final|exposicion|estudiar|parcial|moodle|aleks|profesor|profesora|maestr|universidad|prepa|calculo|frances|libro|investigacion)/],
  trabajo: ['Trabajo', /\b(junta|reunion|cliente|oficina|trabajo|jefe|reporte|presentacion|correo|entrevista|factura|cotizacion|videollamada)/],
  dinero: ['Dinero', /\b(pagar|pago|renta|banco|tarjeta|deposit|transfer|luz|recibo|impuesto|colegiatura|suscripcion|cobrar)/],
  compras: ['Compras', /\b(comprar|super|mercado|leche|despensa|tortilla|walmart|oxxo|pedido)/],
  casa: ['Casa', /\b(lavadora|ropa|limpiar|lavar|basura|cocinar|trastes|plantas|regar|barrer|perro|gato|casa|cuarto|gas\b|horno)/],
  social: ['Social', /\b(cumple|fiesta|cena|comida con|cafe con|cine|boda|amig|mama|papa|abuel|novi[ao]|concierto|llamar a|felicitar|visitar|regalo)/],
  personal: ['Personal', /$^/]};
const category = title => { const n = norm(title); for(const k in CATS) if(CATS[k][1].test(n)) return k; return 'personal'; };
const SLOT = {salud: 10, ejercicio: 18, escuela: 16, trabajo: 10, dinero: 11, compras: 17, casa: 18, social: 19, personal: 12};
const DURS = {salud: 30, ejercicio: 60, escuela: 60, trabajo: 60, social: 90};

/* ---------- repeticiones ---------- */
function occursOn(t, date){
  if(!t.date) return false; if(!t.rep) return t.date === date;
  if(date < t.date || (t.rep.until && date > t.rep.until) || (t.skip && t.skip[date])) return false;
  const r = t.rep, n = r.n || 1;
  if(r.f === 'd') return diffD(t.date, date) % n === 0;
  if(r.f === 'w') return (r.days && r.days.length ? r.days : [dow(t.date)]).includes(dow(date)) && (diffD(monday(t.date), monday(date)) / 7) % n === 0;
  const a = pd(t.date), b = pd(date), months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  const day = Math.min(r.day || a.getDate(), lastDay(b.getFullYear(), b.getMonth()));
  return b.getDate() === day && months % (r.f === 'y' ? 12 * n : n) === 0;
}
const isDone = (t, date) => t.rep ? !!(t.doneOn && t.doneOn[date]) : !!t.done;
function nextDate(t, from, pendingOnly){ if(!t.date) return null; if(!t.rep) return t.date;
  let d = from > t.date ? from : t.date; for(let i = 0; i < 800; i++, d = addD(d, 1)){ if(t.rep.until && d > t.rep.until) return null; if(occursOn(t, d) && !(pendingOnly && isDone(t, d))) return d; } return null; }
const onDay = (tasks, date) => tasks.filter(t => occursOn(t, date)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || a.title.localeCompare(b.title));
/* lo que se pasó: tareas de una sola vez, con fecha anterior a hoy y sin hacer */
const overdue = (tasks, today) => tasks.filter(t => !t.rep && !t.done && t.date && t.date < today).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99'));
/* avisos próximos: [{k, id, date, at (ms), title}] */
const leads = (t, def) => [...new Set([t.lead == null ? def : t.lead, ...(t.also || [])])];
function reminders(tasks, from, days, defLead = 10, nag = false){
  const out = [], start = ds(new Date(from));
  for(const t of tasks){
    if(t.snooze && t.snooze > from && !t.done) out.push({k: `${t.id}@s${t.snooze}`, id: t.id, date: t.snoozeDate || t.date || start, time: t.time, at: t.snooze, title: t.title, lead: 0});
    if(!t.time || !t.date || (!t.rep && t.done)) continue;
    /* lo urgente insiste a los 5 y 10 minutos si no está hecho */
    for(const lead of leads(t, defLead).concat(nag && t.pri === 2 ? [-5, -10] : [])){ const extra = Math.ceil(Math.max(0, lead) / 1440), back = lead < 0 ? -1 : 0;
      const push = d => { const ms = at(d, t.time).getTime() - lead * 6e4; if(!isDone(t, d) && ms > from) out.push({k: `${t.id}@${d}T${t.time}-${lead}`, id: t.id, date: d, time: t.time, at: ms, title: t.title, lead}); };
      if(!t.rep){ if(diffD(start, t.date) <= days + extra) push(t.date); }
      else for(let i = back; i <= days + extra; i++){ const d = addD(start, i); if(occursOn(t, d)) push(d); } }
  }
  return out.sort((a, b) => a.at - b.at);
}
function streak(t, today){ let d = isDone(t, today) ? today : addD(today, -1), n = 0; for(let i = 0; i < 800 && d >= t.date; i++, d = addD(d, -1)){ if(!occursOn(t, d)) continue; if(!isDone(t, d)) break; n++; } return n; }

/* ---------- calendario del teléfono ---------- */
/* horas «flotantes», sin zona: el evento queda a la misma hora local que en AnySign */
const RD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], cd = d => d.replace(/-/g, ''), ct = (d, t) => `${cd(d)}T${t.replace(':', '')}00`;
function rrule(t){ const r = t.rep; if(!r) return ''; const n = r.n > 1 ? `;INTERVAL=${r.n}` : '', x = pd(t.date), day = r.day || x.getDate(); let s;
  if(r.f === 'd') s = `FREQ=DAILY${n}`;
  else if(r.f === 'w') s = `FREQ=WEEKLY${n};WKST=MO;BYDAY=${(r.days && r.days.length ? r.days : [dow(t.date)]).map(d => RD[d]).join(',')}`;
  /* día 29, 30 o 31: en meses cortos cae en el último día, igual que en la app */
  else if(r.f === 'm') s = `FREQ=MONTHLY${n};BYMONTHDAY=${day < 29 ? day : Array.from({length: day - 27}, (_, i) => 28 + i).join(',') + ';BYSETPOS=-1'}`;
  else s = `FREQ=YEARLY${n};BYMONTH=${x.getMonth() + 1};BYMONTHDAY=${x.getMonth() === 1 && x.getDate() === 29 ? -1 : x.getDate()}`;
  return s + (r.until ? `;UNTIL=${t.time ? ct(r.until, '23:59') : cd(r.until)}` : ''); }
const calSig = (t, lead) => [t.date, t.time || '', t.dur, t.rep ? rrule(t) : '', t.lead ?? lead, (t.also || []).join('+'), t.title].join('|').slice(0, 300);
function ics(tasks, now, defLead = 10){
  const txt = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n'), stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), size = c => { const k = c.codePointAt(0); return k < 128 ? 1 : k < 2048 ? 2 : k < 65536 ? 3 : 4; };
  /* las líneas de más de 75 bytes se parten sin cortar letras */
  const fold = l => { let o = '', n = 0; for(const c of l){ if(n + size(c) > 74){ o += '\r\n '; n = 1; } o += c; n += size(c); } return o; };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AnySign//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for(const t of tasks){ const d = t.date && nextDate(t, ds(now), true); if(!d) continue;
    L.push('BEGIN:VEVENT', `UID:${t.id}@anysign`, `DTSTAMP:${stamp}`, t.time ? `DTSTART:${ct(d, t.time)}` : `DTSTART;VALUE=DATE:${cd(d)}`, t.time ? `DURATION:PT${t.dur || 30}M` : 'DURATION:P1D', `SUMMARY:${txt(t.title)}`);
    if(t.rep){ L.push(`RRULE:${rrule(t)}`); const no = Object.keys(t.skip || {}).filter(x => x >= d).sort(); if(no.length) L.push(t.time ? `EXDATE:${no.map(x => ct(x, t.time)).join(',')}` : `EXDATE;VALUE=DATE:${no.map(cd).join(',')}`); }
    if(t.time) for(const m of leads(t, defLead)) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${txt(t.title)}`, `TRIGGER:${m ? `-PT${m}M` : 'PT0S'}`, 'END:VALARM');
    L.push('END:VEVENT'); }
  return L.concat('END:VCALENDAR', '').map(fold).join('\r\n'); }
/* lo que se manda a Recordatorios de iPhone: una línea por aviso; de lo que se repite, los próximos 7 días */
function outbox(tasks, now, defLead = 10, days = 7){ const T = ds(now), out = [];
  for(const t of tasks){ if(!t.date || (!t.rep && t.done)) continue; const sent = t.rep && t.rem && t.rem.s === calSig(t, defLead) ? t.rem.to : '';
    const L = t.rep ? Array.from({length: days}, (_, i) => addD(T, i)).filter(d => d > sent && occursOn(t, d) && !isDone(t, d)) : t.date >= T ? [t.date] : [];
    for(const d of L){ const ev = at(d, t.time || '09:00').getTime(); if(ev <= now.getTime()) continue; for(const ms of new Set((t.time ? leads(t, defLead) : [0]).map(m => ev - m * 6e4 > now.getTime() ? ev - m * 6e4 : ev))){ const x = new Date(ms);
      out.push({titulo: t.title + (t.time && ms !== ev ? ` (${time12(t.time)}${ds(x) !== d ? ', ' + dayName(d, x).toLowerCase() : ''})` : ''), fecha: `${ds(x)} ${hm(x.getHours() * 60 + x.getMinutes())}`}); } } }
  return out.sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 60); }
const outlook = (t, now) => { const d = nextDate(t, ds(now), true) || t.date, a = at(d, t.time || '00:00'), z = new Date(a.getTime() + (t.time ? t.dur || 30 : 1440) * 6e4); return `https://outlook.live.com/calendar/0/action/compose?rru=addevent&subject=${encodeURIComponent(t.title)}&startdt=${encodeURIComponent(a.toISOString())}&enddt=${encodeURIComponent(z.toISOString())}${t.time ? '' : '&allday=true'}`; };
function gcal(t, now){ const d = nextDate(t, ds(now), true) || t.date; let dates; if(t.time){ const z = new Date(at(d, t.time).getTime() + (t.dur || 30) * 6e4); dates = `${ct(d, t.time)}/${ct(ds(z), hm(z.getHours() * 60 + z.getMinutes()))}`; } else dates = `${cd(d)}/${cd(addD(d, 1))}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(t.title)}&dates=${encodeURIComponent(dates)}${t.rep ? '&recur=' + encodeURIComponent('RRULE:' + rrule(t)) : ''}`; }

/* ---------- huecos y choques ---------- */
function busyOn(date, tasks, exceptId){
  const b = tasks.filter(t => t.id !== exceptId && t.time && occursOn(t, date) && !isDone(t, date)).map(t => ({s: mins(t.time), e: mins(t.time) + (t.dur || 30), title: t.title, task: t}));
  return b.sort((a, z) => a.s - z.s);
}
function freeSlot(date, dur, want, ctx, exceptId){
  const b = busyOn(date, ctx.tasks || [], exceptId), today = ds(ctx.now), nowM = ctx.now.getHours() * 60 + ctx.now.getMinutes();
  const lo = date === today ? Math.max(480, Math.ceil((nowM + 20) / 30) * 30) : 480, hi = 1320;
  const ok = s => s >= lo && s + dur <= hi + 30 && !b.some(x => s < x.e && s + dur > x.s);
  for(let k = 0; k <= 28; k++) for(const s of k ? [want + k * 30, want - k * 30] : [want]) if(ok(s)) return hm(s);
  return null;
}
/* ratos libres de un día, de 8 a 22, de media hora o más */
function gaps(date, tasks, now){ const today = ds(now), lo = date === today ? Math.max(480, Math.ceil((now.getHours() * 60 + now.getMinutes()) / 15) * 15) : 480, out = []; let c = lo; for(const b of busyOn(date, tasks).concat({s: 1320, e: 1320})){ const s = Math.min(b.s, 1320); if(s - c >= 30) out.push([hm(c), hm(s)]); c = Math.max(c, b.e); } return out; }
function conflict(task, ctx){ if(!task.time || !task.date) return null; const date = nextDate(task, ds(ctx.now)) || task.date;
  const s = mins(task.time), e = s + (task.dur || 30), hit = busyOn(date, ctx.tasks || [], task.id).find(x => s < x.e && e > x.s);
  return hit ? {title: hit.title, time: hm(hit.s), alt: freeSlot(date, task.dur || 30, Math.round(hit.e / 30) * 30, ctx, task.id)} : null; }

/* acomoda en los huecos de hoy lo atrasado y lo que no tiene hora fija; lo importante va primero */
function plan(ctx){ const T = ds(ctx.now), nowM = ctx.now.getHours() * 60 + ctx.now.getMinutes(), loose = overdue(ctx.tasks, T).concat(ctx.tasks.filter(t => !t.rep && !t.done && t.date === T && (!t.time || t.suggested || mins(t.time) < nowM))).sort((a, b) => b.pri - a.pri || a.date.localeCompare(b.date)), ids = new Set(loose.map(t => t.id)), work = ctx.tasks.filter(t => !ids.has(t.id)), moves = [], left = [];
  for(const t of loose){ const time = freeSlot(T, t.dur || 30, Math.max(Math.ceil((nowM + 20) / 30) * 30, t.pri === 2 ? 0 : (SLOT[t.cat] || 12) * 60), {...ctx, tasks: work}); if(time){ work.push({...t, date: T, time, done: 0}); moves.push({id: t.id, time}); } else left.push(t.id); }
  return {moves: moves.sort((a, b) => a.time.localeCompare(b.time)), left}; }

/* ---------- extracción de fecha, hora, repetición… ---------- */
const PM_HINT = /\b(cen(a|ar)|cine|fiesta|antro|pelicula|concierto|novela|bar|dormir)\b/, AM_HINT = /\b(gym|gimnasio|correr|despert|levantar|desayun|vuelo|aeropuerto|amanecer|entrenar)/;
function extract(text, ctx){
  const now = ctx.now, today = ds(now), T = new Tape(text), r = {times: [], dates: []}; let m, period = null;
  /* «estudiar para el examen del viernes»: esa fecha es del examen, no de la tarea; «antes del viernes» es un día antes */
  if(/\b(?:estudiar|repasar|preparar(?:me)?)\b/.test(T.n)) T.n = T.n.replace(new RegExp(`(\\b(?:para|de|del) .*?\\b(?:examen|exposicion|parcial|junta|clase|fiesta|entrevista|presentacion)\\b[a-z ]*?) (?:del? (?:el )?(?:proximo )?(?:${WD}|manana|dia ${NUM}|${NUM} de ${MO}))\\b`), (x, a) => a + '#'.repeat(x.length - a.length));
  const before = T.take('antes de(?:l)?', (a, b) => new RegExp(`^ (?:el )?(?:dia )?(?:proximo )?(?:${WD}|manana|${NUM}\\b|fin)`).test(b));
  /* aviso previo */
  while((m = T.take(`(?:y |pero )?(?:(?:avisame|recuerdame(?:lo)?|notificame|avisa|con (?:un )?aviso|con recordatorio)(?: de)? )?(?:unos |con )?(${DUR}) (?:antes|de anticipacion)`))) { const v = durMin(m[1]); if(r.lead == null) r.lead = v; else if(v !== r.lead) r.also = [...(r.also || []), v].slice(0, 3); }
  /* prioridad */
  if(T.take('(?:(?:y )?(?:es|esta) )?(?:muy |super )?(?:urgente|urgentisimo|importantisim[oa]|muy importante|de vida o muerte)(?:mente)?') || T.take('(?:y )?es importante|prioridad alta')) r.pri = 2;
  if(T.take('(?:para )?cuando (?:pueda|tenga tiempo)|sin prisas?|algun dia|prioridad baja|un dia de estos')){ r.pri = 0; r.someday = true; }
  if(T.take('(?:a |en )?la misma hora')) r.sameTime = true; if(T.take('(?:el )?mismo dia')) r.sameDay = true;
  if(/^\W*(?:idea|nota)\b/.test(T.n)){ r.someday = true; if(/^\W*nota\b(?! (?:musical|de (?:remision|venta|credito)))/.test(T.n) && T.n.trim().split(' ').length > 2) T.take('nota(?: de| que|:)?', a => !a.trim()); }
  /* fin de una repetición */
  let until = null, span = null;
  if((m = T.take(`hasta (?:el )?(?:dia )?(${NUM}|primero) de (${MO})`))) until = dayMonth(m[1], m[2]);
  else if((m = T.take(`hasta (?:el )?(?:proximo )?(${WD})`))) until = nextWd(wdN(m[1]));
  else if(T.take('hasta (?:el )?fin(?:al)? de(?:l)? mes')) until = `${today.slice(0, 8)}${p2(lastDay(now.getFullYear(), now.getMonth()))}`;
  else if((m = T.take(`(?:durante|por) (?:los proximos |las proximas )?(${NUM}) (dias?|semanas?|mes(?:es)?)`))) span = [num(m[1]), m[2][0]];
  /* repetición */
  const hourly = T.take(`cada (${NUM}) horas`) || (T.take('cada hora') && ['', '1']), perDay = T.take(`(${NUM}) veces (?:al|por|cada) dia`);
  if(T.take('(?:cada|a|todos los) (?:fin(?:al)?(?:es)?|ultimo) de (?:cada )?mes(?! que)', (a, b) => /cada|todos/.test(T.n.slice(a.length, T.n.length - b.length)))) r.rep = {f: 'm', n: 1, day: 31};
  else if((m = T.take(`cada (${NUM}) de (${MO})`))){ r.rep = {f: 'y', n: 1}; r.dates.push(dayMonth(m[1], m[2])); }
  else if((m = T.take(`(?:(?:el|los|cada) )?(?:dias? )?(${NUM}|primero) de (?:cada|todos los) mes(?:es)?|cada (?:dia )?(${NUM})(?: del mes)?(?! (?:dias?|semanas?|mes|meses|anos?|horas?|minutos?))`))){ const d = m[1] === 'primero' ? 1 : num(m[1] || m[2]); r.rep = {f: 'm', n: 1, day: d}; r.dates.push(domNext(d)); }
  else if((m = T.take(`(?:todos los meses|cada mes|mensualmente),? (?:(?:el|los) (?:dias? )?|dia )(${NUM}|primero)(?! de)|(?:el dia|los dias|el|los|dia) (${NUM}|primero),? (?:todos los meses|cada mes|mensualmente)`))){ const v = m[1] || m[2], d = v === 'primero' ? 1 : num(v); if(d >= 1 && d <= 31){ r.rep = {f: 'm', n: 1, day: d}; r.dates.push(domNext(d)); } }
  else if((m = T.take('entre semana|(?:todos )?los dias (?:habiles|de escuela|de clases|entre semana)'))) r.rep = {f: 'w', n: 1, days: [1, 2, 3, 4, 5]};
  else if((m = T.take(`(?:de |del )(${WD}) a(?:l)? (${WD})`))){ const a = wdN(m[1]), b = wdN(m[2]), days = []; for(let i = a; ; i = (i + 1) % 7){ days.push(i); if(i === b) break; } r.rep = {f: 'w', n: 1, days: days.sort()}; }
  else if(T.take('(?:todos |cada |en )?(?:los )?fines de semana|cada fin de semana')) r.rep = {f: 'w', n: 1, days: [0, 6]};
  else if((m = T.take(`(?:todos los|todas los|cada|los) (${WD}(?:(?:,| y|, y| e)? (?:los |cada )?${WD})*)`))) r.rep = {f: 'w', n: 1, days: wds(m[1])};
  else if(T.take('cada (?:tercer dia|tercero dia)|un dia si y (?:un dia|otro) no')) r.rep = {f: 'd', n: 2};
  else if(T.take('cada quincena|quincenalmente')) r.rep = {f: 'w', n: 2};
  else if((m = T.take(`cada (${NUM}) (dias|semanas|meses|anos)`))) r.rep = {f: {d: 'd', s: 'w', m: 'm', a: 'y'}[m[2][0]], n: num(m[1])};
  else if(T.take('tod[oa]s (?:los|las) (?:semanas)|cada semana|semanalmente|una vez (?:a la|por) semana')) r.rep = {f: 'w', n: 1};
  else if(T.take('todos los meses|cada mes|mensualmente|una vez al mes')) r.rep = {f: 'm', n: 1};
  else if(T.take('todos los anos|cada ano|anualmente|una vez al ano')) r.rep = {f: 'y', n: 1};
  else if((m = T.take('(?:todas las|cada|por las) (mananas?|tardes?|noches?)|en las (mananas|tardes|noches)'))){ r.rep = {f: 'd', n: 1}; period = (m[1] || m[2]).replace(/s$/, ''); }
  else if(T.take('(?:todos los (?:santos )?dias|a diario|diariamente|diari[oa]s?|cada dia|dia con dia)', (a) => !/\b(mi|el|un|su|tu)\s$/.test(a))) r.rep = {f: 'd', n: 1};
  /* relativo */
  if((m = T.take(`(?:en|dentro de) (?:unos |unas )?(${DUR}|${NUM} mes(?:es)?)`, (a, b) => !/^ (?:de|del) /.test(b) || true))){
    if(/mes/.test(m[1])) r.dates.push(addM(today, num(m[1].split(' ')[0])));
    else { const n = durMin(m[1]); if(/\b(?:dias?|semanas?)\b/.test(m[1])) r.dates.push(addD(today, Math.round(n / 1440))); else { const d = new Date(now.getTime() + n * 6e4); r.dates.push(ds(d)); r.times.push(hm(d.getHours() * 60 + d.getMinutes())); r.relative = true; } } }
  /* rango de horas */
  const ap = [];
  if((m = T.take(`(?:de|desde) (?:las? )?${CLOCK} (?:a|hasta) (?:las? )?${CLOCK}`, (a, b) => !/^ (?:de (?:${MO})|paginas|personas|pesos)/.test(b)))) ap.push({range: [m.slice(1, 8), m.slice(8, 15)]});
  /* cuarto para las cinco */
  while(!r.relative && (m = T.take(`(?:al? |faltando )?(cuarto|${NUM})(?: minutos)? para las? ${CLOCK}`, null))) { const c = m.slice(2, 9); ap.push({c, minus: m[1] === 'cuarto' ? 15 : num(m[1])}); }
  while(!r.relative && (m = T.take(`(?:y )?(?:(?:como |tipo |eso de |alrededor de )?(?:a |para |sobre |tipo )?las? )${CLOCK}`, (a, b) => !/^ (?:cosas|personas|paginas|veces|tareas|materias|semanas|pastillas|partes)/.test(b)))) ap.push({c: m.slice(1, 8)});
  if(!ap.length && !r.relative) while((m = T.take(`(\\d{1,2}):(\\d{2})${MER}`)) ) ap.push({c: [m[1], m[2], , , m[3], m[4], m[5]]});
  if(!r.relative && !ap.some(x => x.range)) while((m = T.take(`${ap.length ? '(?:y |, ?)' : ''}(${NUM})(?::([0-5]\\d))? ?(am|pm|hrs)`))) ap.push({c: [m[1], m[2], , , m[3]]});
  let midnight = false;
  if(!ap.length && T.take('(?:a |al )?medianoche|a la media noche')){ r.times.push('00:00'); midnight = true; }
  else if(!ap.length && T.take('al? (?:mediodia|medio dia)')) r.times.push('12:00');
  /* duración */
  if((m = T.take(`(?:durante|por|dura|que dura) (${DUR})`))) r.dur = durMin(m[1]);
  else if(!r.dur && !r.relative && (m = T.n.match(new RegExp(`(?:^|[^a-z0-9])(${NUM} (?:horas?|minutos?)(?: y (?:media|cuarto))?|media hora)(?![a-z0-9])`)))) r.dur = durMin(m[1]);
  /* «antes de dormir», «saliendo del trabajo» */
  if(!ap.length && !r.times.length && !r.relative) for(const [src, t, keep] of MOMENTS){ const o = T.o; if(T.take(src)){ r.times.push(t); r.guess = true; if(keep && category(text) === 'salud') T.o = o; break; } }
  /* «al rato», «más tarde»: en unas dos horas, sin pasar de las 10 de la noche */
  if(!ap.length && !r.times.length && !r.relative && !r.dates.length && T.take('(?:para )?(?:mas )?(?:al rat(?:it)?o|en un rat(?:it)?o|mas tarde|mas tardecito)', a => !/(?:minutos?|horas?|dias?|semanas?)\s$/.test(a))){ const n0 = now.getHours() * 60 + now.getMinutes(); if(n0 < 1290){ r.times.push(hm(Math.min(1320, Math.ceil((n0 + 120) / 30) * 30))); r.guess = true; } r.dates.push(today); }
  /* parte del día */
  if(T.take('ahorita(?: mismo)?|ahora mismo|de una vez')) r.dates.push(today);
  if((m = T.take('(hoy|manana) (?:temprano)'))){ period = 'manana'; r.dates.push(m[1] === 'hoy' ? today : addD(today, 1)); }
  if((m = T.take('esta (manana|tarde|noche)'))){ period = m[1]; r.dates.push(today); }
  if((m = T.take('(?:(?:muy )?(?:en|por|a) la|de la) (manana|tarde|noche|madrugada)'))) period = m[1];
  else if(!period && T.take('(?:muy )?temprano')) period = 'manana';
  /* fechas */
  const take = f => { const v = f(); if(v) r.dates.push(v); return v; };
  if((m = T.take(`(?:para )?(?:el )?(primer|segundo|tercer|cuarto|ultimo) (${WD}) (?:de |del )(${MO}|(?:proximo )?mes(?: que (?:viene|entra))?)`))) r.dates.push(nthWd(ORD[m[1]], wdN(m[2]), m[3]));
  for(const k in FEST) if(!r.dates.length && T.take(`(?:en|para(?: el)?|el(?: dia de)?|este) ${k}`)) r.dates.push(dayMonth(String(FEST[k][1]), MONTHS[FEST[k][0] - 1]));
  if((m = T.take(`(?:(?:para |este )?el |al |este |para el )?${WD} (\\d{1,2})`, (a, b) => /^(?: (?:a|de|en|por|para|tengo|hay|es|con|y)\b|[,.|]|\s*$)/.test(b) && !new RegExp(`^ de (?:${MO})`).test(b))) && +m[1] <= 31) r.dates.push(domNext(+m[1]));
  while((m = T.take(`(?:(?:el|al|para el) )?(?:${WD} )?(?:dia )?(${NUM}|primero) de (${MO})(?: del? (\\d{4}))?`))) r.dates.push(dayMonth(m[1], m[2], m[3]));
  if((m = T.take(`(?:(?:el|al) )?(\\d{1,2})[/-](\\d{1,2})(?:[/-](\\d{2,4}))?`, () => true)) && +m[2] >= 1 && +m[2] <= 12) r.dates.push(dayMonth(m[1], MONTHS[m[2] - 1], m[3] && (m[3].length === 2 ? '20' + m[3] : m[3])));
  if((m = T.take(`(?:(?:el|al|este) )?(${WD}) (?:de )?(?:la )?(?:proxima semana|semana que (?:viene|entra)|semana siguiente)`))) r.dates.push(addD(addD(monday(today), 7), (wdN(m[1]) + 6) % 7));
  if(T.take('(?:para |en )?(?:la |de la )?(?:proxima semana|semana que (?:viene|entra))')) r.dates.length || r.dates.push(addD(monday(today), 7));
  if(T.take('(?:para |en )?(?:el )?(?:proximo ano(?! nuevo)|ano que (?:viene|entra))')) r.dates.length || r.dates.push(`${now.getFullYear() + 1}-01-02`);
  if(T.take('(?:para |en )?(?:el )?(?:proximo mes|mes que (?:viene|entra))')) r.dates.length || r.dates.push(addM(today, 1));
  if(T.take('(?:a |al |para )?(?:el )?fin(?:al)?(?:es)? de(?:l)? mes')) r.dates.push(`${today.slice(0, 8)}${p2(lastDay(now.getFullYear(), now.getMonth()))}`);
  if(T.take('(?:el |este |en el |en |para el )?(?:proximo )?fin(?:de)?(?: de semana)?(?: que viene)?', (a, b) => /^( |$|[,.|])/.test(b) && !/^ de/.test(b))) r.dates.push(nextWd(6, true));
  while(T.take('(?:para )?pasado manana')) r.dates.push(addD(today, 2));
  while(T.take('(?:para |desde |a partir de )?(?:el dia de )?hoy(?: mismo)?')) r.dates.push(today);
  while(T.take('(?:para |desde |a partir de )?(?:el dia de )?manana')) r.dates.push(addD(today, 1));
  if(!r.dates.length && (m = T.take(`(?:en|para|durante) (${MO})`))){ const f = dayMonth('1', m[1]), k = moN(m[1]); r.dates.push(k === now.getMonth() ? today : f); }
  if((m = T.take(`(?:el |para el )?otro (${WD})`))) r.dates.push(addD(nextWd(wdN(m[1])), 7));
  /* días de la semana sueltos */
  if((m = T.take(`((?:(?:para |desde |a partir del |en )?(?:el|al|este|proximo|del) )?(?:proximo )?${WD}(?:(?:,| y|, y| e)? (?:(?:el|este|al) )?${WD})*)(?: (?:que (?:viene|entra)|proximo))?`))){
    const L = wds(m[1]);
    if(L.length > 1 && !/\b(?:y|e|,) ?(?:el|este|al) /.test(m[1]) && !/^(?:este|para este) /.test(m[1]) && !r.rep) r.rep = {f: 'w', n: 1, days: L};
    else if(r.rep && r.rep.f === 'w' && !r.rep.days) r.rep.days = L;
    else for(const d of L) r.dates.push(nextWd(d, /\beste\b/.test(m[1]))); }
  if(!r.dates.length && !r.rep && (m = T.take(`(?:el|al|para el) (?:dia )?(${NUM})`, (a, b) => (!a.trim() && !/^ (?:de|por|personas|veces)\b/.test(b)) || !/^ [a-z]/.test(b) || /^ (?:a|tengo|hay|es|que|de|en|por|para|ir|pagar)\b/.test(b))) && num(m[1]) <= 31) r.dates.push(domNext(num(m[1])));
  if(!r.dates.length && !r.rep && (m = T.take(`dia (${NUM})`)) && num(m[1]) <= 31) r.dates.push(domNext(num(m[1])));

  /* cierre: horas */
  const low = norm(text);
  const clock = (c, pref) => { let h = num(c[0]), mi = c[1] ? +c[1] : c[2] ? (c[2] === 'media' ? 30 : c[2] === 'cuarto' ? 15 : num(c[2])) : 0; if(h > 24 || mi > 59) return null; if(h === 24) h = 0;
    const per = c[5] || (c[6] ? (c[6] === 'dia' ? 'dia' : 'mediodia') : null) || (c[4] === 'am' ? 'am' : c[4] === 'pm' ? 'pm' : null) || pref || period;
    if(c[3]) mi -= c[3] === 'cuarto' ? 15 : num(c[3]);
    let next = false, sure = !!per;
    if(h > 12 || h === 0 || /^0\d/.test(c[0])) sure = true;
    else if(per === 'am' || per === 'manana' || per === 'madrugada') h = h === 12 ? 0 : h;
    else if(per === 'noche' && (h === 12 || h < 4)){ h = h === 12 ? 0 : h; next = true; }
    else if(per && per !== 'dia') h = h === 12 ? 12 : h + 12;
    else if(h !== 12){ const early = h <= 6; let pm = early; if(early && h >= 4 && AM_HINT.test(low)) pm = false; if(!early && PM_HINT.test(low)) pm = true; if(pm) h += 12; }
    return {t: h * 60 + mi, next, sure, h12: h % 12}; };
  const got = [];
  for(const x of ap){ if(x.range){ let b = clock(x.range[1]); if(!b) continue; const per = x.range[1][5] || x.range[1][4], a0 = num(x.range[0][0]); let a = clock(x.range[0]); if(!a) continue;
      if(!a.sure && a0 <= 12){ const base = (a0 % 12) * 60 + a.t % 60, o = [base, base + 720].filter(v => v < b.t); a = {...a, t: per || b.sure ? Math.max(...(o.length ? o : [a.t])) : a.t}; }
      if(b.t <= a.t) b = {...b, t: b.t + 720}; r.dur = Math.min(b.t - a.t, 720); got.push({...a, sure: a.sure || b.sure}); }
    else { const c = clock(x.c, got[0] && got[0].per); if(c){ if(x.minus) c.t = (c.t - x.minus + 1440) % 1440; got.push(c); } } }
  let nextDay = midnight;
  if(got.length){
    const soon = !hourly && !r.rep && (!r.dates.length || r.dates[0] === today), nowM = now.getHours() * 60 + now.getMinutes();
    for(const g of got){ if(soon && !g.sure && !got.some(z => z.sure && z.t >= 780) && g.t <= nowM && g.t < 720 && g.t + 720 > nowM) g.t += 720; if(g.t < 0) g.t += 1440; r.times.push(hm(g.t)); if(g.next) nextDay = true; } }
  if(hourly){ const n = num(hourly[1]); if(n >= 1 && n <= 24){ const s = r.times.length ? mins(r.times[0]) : 480, rango = ap.some(x => x.range) && r.dur; r.times = [];
      /* con horario («de 9 a 6») se queda dentro; cada 1, 2 o 3 horas sin horario, solo mientras estás despierto */
      const fin = rango ? s + r.dur : n <= 3 ? Math.max(s, 1320) : s + 1439; for(let t = s; t <= fin && r.times.length < 24; t += n * 60) r.times.push(hm(t % 1440)); if(rango) r.dur = null; if(n <= 3) r.dur = 5; r.rep = r.rep || {f: 'd', n: 1}; r.times.sort(); } }
  if(perDay){ const n = num(perDay[1]), L = {1: ['09:00'], 2: ['09:00', '21:00'], 3: ['08:00', '14:00', '20:00'], 4: ['08:00', '12:00', '16:00', '20:00']}[n]; if(L){ if(r.times.length !== n){ r.times = L.slice(); r.guess = true; } r.rep = r.rep || {f: 'd', n: 1}; } }
  if(nextDay && !r.rep){ if(!r.dates.length) r.dates.push(today); r.dates = r.dates.map(d => addD(d, 1)); }
  if(before) r.dates = r.dates.map(d => d > today ? addD(d, -1) : d);
  if(span){ if(r.rep) until = addD(span[1] === 'm' ? addM(today, span[0]) : addD(today, span[0] * (span[1] === 's' ? 7 : 1)), -1); }
  if(until){ if(r.rep) r.rep.until = until; else if(!r.dates.length) r.dates.push(until); }
  r.period = period; r.title = clean(T.o); r.hasWhen = !!(r.dates.length || r.times.length || r.rep); r.first = /^\W*\|/.test(T.o);
  return r;

  function wds(s){ return [...new Set((s.match(new RegExp(WD, 'g')) || []).map(wdN))].sort(); }
  function nextWd(d, same){ const k = (d - now.getDay() + 7) % 7; return addD(today, k || (same ? 0 : 7)); }
  function domNext(d){ let y = now.getFullYear(), mo = now.getMonth(); if(d < now.getDate()) mo++; while(lastDay(y, mo) < d) mo++; return ds(new Date(y, mo, d, 12)); }
  function nthWd(k, d, mo){ let y = now.getFullYear(), M = MONTHS.indexOf(mo) >= 0 ? moN(mo) : now.getMonth() + (/^mes$/.test(mo) ? 0 : 1); if(M > 11){ M = 0; y++; } const f = () => { const a = new Date(y, M, 1, 12), o = (d - a.getDay() + 7) % 7 + 1; let v = o + (k - 1) * 7; while(v > lastDay(y, M)) v -= 7; return ds(new Date(y, M, v, 12)); }; if(f() < today) MONTHS.indexOf(mo) >= 0 ? y++ : M === 11 ? (M = 0, y++) : M++; return f(); }
  function dayMonth(d, mo, y){ d = d === 'primero' ? 1 : num(d); mo = moN(mo); let yy = y ? +y : now.getFullYear(); let s = ds(new Date(yy, mo, Math.min(d, lastDay(yy, mo)), 12)); if(!y && s < today){ yy++; s = ds(new Date(yy, mo, Math.min(d, lastDay(yy, mo)), 12)); } return s; }
}

/* ---------- título ---------- */
const START = `(?:oye|hola|ok|bueno|eh|este|mira|por favor|porfa(?:vor)?|(?:que )?no se me (?:vaya a )?olvid(?:e|ar)|no olvidar|no (?:me )?dejes que (?:se me )?olvide|(?:me )?(?:puedes |podrias )?(?:recuerda|acuerda|recordar|recuerde)(?:me)?|recuerdame(?:lo)?|acuerdame|avisame|hazme acordar|(?:agrega|agenda|anota|apunta|pon|crea|programa|agendar|agregar|anotar|apuntar|ponme|crear)(?:me|r)?|(?:una? )?(?:nueva )?(?:tarea(?! de\\b)|recordatorio|alarma|pendiente|evento)(?: (?:de|para|que))?|tengo que|tengo|tenemos|hay que|hay|necesito|debo(?: de)?|quiero|me toca|me (?:encargaron|pidieron|dejaron|faltan?)(?: de tarea)?(?: que)?|voy a|es|que|de)`;
const STARTRE = new RegExp(`^${START}(?![a-z0-9])[\\s,:|]*`);
const IMP = {sacame: 'Sacar', saca: 'Sacar', llamame: 'Llamar', despiertame: 'Despertar', despiertes: 'Despertar', levantes: 'Levantarme', levantame: 'Levantarme', comprame: 'Comprar', mandame: 'Mandar'};
function clean(s){
  s = s.replace(/[|\s]*\|[|\s]*/g, ' | ').replace(/[¿?¡!"«»]/g, '').trim();
  const TAIL = /[\s,;:.|-]+$|\s+(?:a|al|para|el|la|los|las|en|de|del|y|e|que|por|desde|como|tipo|con|este|es)$/i, HEAD = /^(?:[\s,;:.|-]+|(?:y|e|a|al|en|para|que|de|del|por|desde|pero|como)(?=\s|\|)[\s|]*)/i;
  for(let k = 0; k < 30; k++){ const b = s; s = s.replace(TAIL, '').replace(HEAD, ''); const m = norm(s).match(STARTRE); if(m && m[0].length) s = s.slice(m[0].length); if(s === b) break; }
  s = s.replace(/\s+(?:a|al|para|el|en|de|del|y|por)\s+\|/gi, ' |').replace(/\s*\|\s*/g, ' ').replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ').trim();
  if(/^(?:el|la|los|las|un|una)$/i.test(s)) s = '';
  s = s.replace(/^(?:la|el|los|las|una?|mi)\s+(?=\S)/i, (m0) => /^mi/i.test(m0) ? m0 : '');
  if(/^me (?:despiertes|levantes)\b/i.test(s)) s = s.slice(3);
  const w = norm(s.split(' ')[0] || ''); if(IMP[w]) s = IMP[w] + s.slice(w.length);
  return s ? s[0].toUpperCase() + s.slice(1) : '';
}

/* ---------- separar varias tareas en una nota ---------- */
const NOUNS = /^(?:bar|lugar|mujer|ayer|taller|alquiler|celular|azucar|hogar|collar|par|mar|dolar|militar|familiar|particular|popular|escolar|super|cualquier|primer|tercer|poder|placer|control|altar|mister|lider|poster)$/;
const CMD = {done: /^(?:marca(?:r|me)? (?:como )?(?:hech[oa]|list[oa]|complet[oa]|terminad[oa])|(?:ya )?(?:termine|acabe|complete)|listo|ya (?!no\b|tengo|que\b|mero|me voy))(?: con)?/,
  move: /^(?:pasa|mueve|cambia|reagenda|reprograma|aplaza|pospon|posponer?|adelanta|atrasa|retrasa|recorre|mover|reagendar|reprogramar|posponer|aplazar)(?:me|lo|la)?\b/,
  del: /^(?:borra|elimina|cancela|quita|olvida|ya no (?:voy a|tengo que|quiero|necesito|hay|tengo|voy al?|es))(?:me|lo|la)?\b/,
  query: /^(?:(?:dime |leeme |ensename |muestrame )?(?:que|cuales?|cuantas?|cuantos?) (?:cosas |tareas |pendientes )?(?:es lo que )?(?:me )?(?:tengo|hay|falta|faltan|toca|sigue|debo|son|voy a hacer)|cuando (?:es|tengo|me toca|hay)|a que hora|tengo algo|estoy libre|(?:dime|leeme|muestrame|ensename) )/,
  undo: /^(?:deshaz|deshacer|regresa eso|no,? eso no|cancela eso|borra eso)\b/};
const lead0 = n => n.replace(/^(?:[\s,.¿¡]|(?:oye|bueno|ok|por favor|y|e|luego|tambien|despues(?! de\b)|ademas) )+/, '');
function starts(n){ n = lead0(n); if(/^(?:avisame|recuerdamelo|recuerdame) (?:un|una|unos|\d|media|dos|tres|cinco|diez|quince|veinte|treinta).{0,14} antes/.test(n)) return false;
  if(/^(?:recuerdame|recordarme|acuerdame|tengo|hay que|debo|necesito|agenda|anota|apunta|agrega|que no se me olvide|voy a)\b/.test(n)) return true;
  if(CMD.move.test(n) || CMD.del.test(n) || /^ya [a-z]+e\b/.test(n)) return true;
  const w = n.split(/[^a-z]/)[0]; return !NOUNS.test(w) && /^[a-z]{1,}(?:ar|er|ir)(?:me|te|lo|la|le|se|nos|les|los|las)?$/.test(w) && w.length > 1 || /^sacame\b/.test(n); }
function split(text, ctx){
  const n = norm(text), re = /\s*[,;]\s*(?:(?:y|e|tambien|luego|despues(?! de\b)|ademas)\s+)*|\.\s+|\s+(?:y|e)\s+(?:(?:luego|tambien|despues(?! de\b)|ademas)\s+)*|\s+(?:luego|ademas|tambien|despues(?! de\b))\s+|\s+(?=(?:lavar|tender|barrer|trapear|limpiar|comprar|llamar|pagar|recoger|mandar|enviar|sacar|llevar|hacer|terminar|estudiar|revisar|imprimir|regar|cocinar|planchar|doblar|ordenar|entregar|tirar|agendar|checar|contestar)(?:le|les|me|lo|la)?\s)/g, out = []; let from = 0, m;
  while((m = re.exec(n))){
    const L = text.slice(from, m.index), Rn = n.slice(m.index + m[0].length), R = text.slice(m.index + m[0].length);
    if(!m[0].trim() && !(/^(?:tengo que |hay que |debo |necesito )?[a-z]+(?:ar|er|ir)(?:le|me|lo|la)? \S/.test(lead0(norm(L))) && !/(?:^|\s)(?:a|al|de|del|para|por|que|sin|con|y|o|voy|ir|hasta|quiero|puedo|poder|mandar|dejar|ver|hacer|la|el|los|las|un|una|mi)$/.test(norm(L)))){ re.lastIndex = m.index + 1; continue; }
    if(!L.trim() || !Rn.trim()) continue;
    if(new RegExp(`^(?:media|cuarto|${NUM})\\b(?! de ${MO})`).test(Rn) && !/\./.test(m[0])) continue;
    const l = extract(L, ctx), cmd = Object.values(CMD).some(c => c.test(lead0(norm(L)))); if(!l.title && !cmd) continue;
    if(/^\.\s/.test(m[0]) && extract(R, ctx).title){ cut(); continue; }
    if(starts(Rn)){ if(l.title.split(' ').length > 1 || l.hasWhen || cmd || /,/.test(m[0])) cut(); continue; }
    if(l.hasWhen){ const nx = Rn.search(/\s(?:y|e)\s|[,;]/), r = extract(nx > 0 ? R.slice(0, nx) : R, ctx); if(r.title && r.hasWhen && !r.lead) cut(); }
  }
  out.push(text.slice(from)); return out.map(s => s.trim()).filter(Boolean);
  function cut(){ out.push(text.slice(from, m.index)); from = m.index + m[0].length; }
}

/* ---------- varias peticiones en una sola nota ----------
   El dictado casi no pone comas. Antes de interpretar se corta en peticiones completas: renglones, números, listas, alarmas, órdenes
   («borra…», «recuérdame…») y cadenas como «mañana a las 9 junta mañana a las 11 dentista». Cada una se resuelve por su cuenta. */
const HR = `(?:${NUM})(?::[0-5]\\d| y (?:media|cuarto|${NUM})(?: minutos)?)?(?: ?(?:am|pm|hrs|horas))?(?: (?:de|en|por) la (?:manana|tarde|noche|madrugada))?`;
const WHEN = new RegExp(`(^|[^a-z0-9])(?:((?:de|desde) las? ${HR} (?:a|hasta) (?:las? )?${HR}|(?:(?:como |tipo )?(?:a |para )?las? )${HR}|(?:al|a) medio ?dia|a (?:la )?medianoche|(?:en|dentro de) (?:unos |unas )?(?:${DUR}))|((?:pasado )?manana(?: (?:en|por) la (?:manana|tarde|noche))?|hoy(?: (?:en|por) la (?:manana|tarde|noche))?|(?:(?:todos los|cada|el|los|este) )?(?:proximo )?(?:${WD})(?:(?:,| y|, y)? (?:el |los )?(?:${WD}))*(?: que viene| proximo)?|el (?:dia )?(?:${NUM}|primero) de (?:${MO})|el (?:dia )?\\d{1,2}|todos los dias|cada dia|diario|entre semana|(?:en la|esta) (?:manana|tarde|noche)))(?![a-z0-9])`, 'g');
function moments(n){ const out = []; let m; WHEN.lastIndex = 0; while((m = WHEN.exec(n))){ const i = m.index + m[1].length; WHEN.lastIndex = Math.max(m.index + m[0].length, m.index + 1); if(/\bdel? $/.test(n.slice(0, i)) && m[3]) continue; out.push({i, e: m.index + m[0].length, clock: !!m[2]}); } return out; }
const GAP = /^[\s,]*(?:(?:y|e|a)\s+)?$/, SEP = /^(?:[\s,.;]|(?:y|e)\s)+/, trimSep = s => { let b; do { b = s; s = s.replace(/^[\s,.;]+/, '').replace(/^(?:y|e)\s+/i, '').replace(/[\s,;]+$/, '').replace(/\s+(?:y|e)$/i, ''); } while(s !== b); return s; };
const VERB = '(?:pon|crea|programa|activa|agrega|haz)(?:me)? ', ALW = new RegExp(`(^|[^a-z0-9])((?:${VERB})?(?:una |otra |la )?(?:nueva )?alarma)(?= (?:a|para|de|en|al|el|los|cada|todos|entre|manana|pasado|hoy|\\d|${WD})\\b)`, 'g');
/* «alarmas a las 6, 6:15 y 6:30 am», «alarmas de 6 a 7 cada 15 minutos», «alarma 5 30 am» → una alarma por hora */
function alarms(text){
  text = swap(text, new RegExp(`\\balarma (?:las )?(\\d{1,2})(?:[ :]([0-5]\\d))?(?= ?(?:am|pm)\\b| de la (?:manana|tarde|noche))`), m => `alarma a las ${m[1]}${m[2] ? ':' + m[2] : ''}`);
  let n = norm(text); const w = `(\\d{1,2}|${NUM})(?:(?::| )([0-5]\\d)| y (media|cuarto))?`, tail = '((?: ?(?:am|pm))|(?: (?:de|en|por) la (?:manana|tarde|noche|madrugada)))?', D = `((?: (?:hoy|manana|todos los dias|entre semana))?)`;
  let m = n.match(new RegExp(`(?:${VERB})?(?:unas |varias |${NUM} )?alarmas${D} (?:de|desde) (?:las? )?${w}${tail} (?:a|hasta) (?:las? )?${w}${tail},? cada (${NUM}) (?:minutos|mins?)${D}`));
  if(m){ const at = (h, mi, f) => num(h) * 60 + (mi ? +mi : f === 'media' ? 30 : f === 'cuarto' ? 15 : 0), a = at(m[2], m[3], m[4]), b = at(m[6], m[7], m[8]), st = num(m[10]), q = m[9] || m[5] || '', d = m[1] || m[11] || '', L = []; for(let t = a; t <= b && L.length < 12 && st > 0; t += st) L.push(`alarma${d.replace('manana', 'mañana')} a las ${Math.floor(t / 60)}:${p2(t % 60)}${q.replace('manana', 'mañana')}`); if(L.length) return text.slice(0, m.index) + L.join(SOH) + text.slice(m.index + m[0].length); }
  m = n.match(new RegExp(`(?:${VERB})?(?:unas |${NUM} )?alarmas${D} (?:a|para) (?:las? )?(${w}${tail}(?:(?:, y |, | y )(?:a |para )?(?:las? )?${w}${tail})+)${D}`));
  if(m){ const L = [...m[2].matchAll(new RegExp(`(?:^|, y |, | y )(?:a |para )?(?:las? )?${w}${tail}`, 'g'))].filter(x => num(x[1]) <= 24), q = (L[L.length - 1] || [])[4] || '', d = (m[1] || m[m.length - 1] || '').replace('manana', 'mañana'); if(L.length > 1) return text.slice(0, m.index) + L.map(x => `alarma${d} a las ${num(x[1])}${x[2] ? ':' + x[2] : x[3] ? ' y ' + x[3] : ''}${(x[4] || q).replace('manana', 'mañana')}`).join(SOH) + text.slice(m.index + m[0].length); }
  if(/\balarma\b/.test(n)) text = swap(text, /\botra (?=(?:a|para) las? )/, 'otra alarma ');
  return text; }
const SOH = '\u0001';
function pieces(raw, ctx, lists){
  let text = raw.replace(/\s*[\n\r]+\s*/g, SOH), n = norm(text);
  /* 1. … 2. … 3. … y «primero…, segundo…» */
  const mark = (re, ok) => { const L = [...norm(text).matchAll(re)].filter(ok); if(L.length < 2) return; for(const m of L.reverse()) text = text.slice(0, m.index) + SOH + text.slice(m.index + m[0].length); };
  let k = 1; mark(/(?:^|[\s\u0001])(\d{1,2})[.)]\s+(?=[a-z])/g, m => +m[1] === k && k++);
  const ORD = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'septimo', 'octavo', 'noveno', 'decimo']; k = 0; mark(/(?:^|[\s,.\u0001]+)(primero|segundo|tercero|cuarto|quinto|sexto|septimo|octavo|noveno|decimo)[,:]?\s+(?=[a-z])/g, m => m[1] === ORD[k] && ++k);
  text = swap(text, /[\s,.]+(?:y )?(?:por ultimo|finalmente|otra cosa|aparte(?! de\b)),?\s+/, SOH);
  let out = text.split(SOH).map(s => s.replace(/^[\s\-–•*]+/, '').trim()).filter(Boolean); if(out.length > 1) out = out.map(s => listCmd(s, lists) ? s : tidy(s) || s);
  out = out.flatMap(s => { const t = alarms(s); return t === s ? [s] : t.split(SOH); }).map(trimSep).filter(Boolean);
  if(out.length === 1 && raw.indexOf('\n') < 0 && (/^(?:(?:haz|hazme|crea|creame|arma|armame|nueva|quiero|necesito)(?: una)?(?: nueva)? )?(?:la )?lista (?:de|para)/.test(norm(out[0])) || /\?\s*$/.test(out[0]) || CMD.query.test(lead0(norm(out[0]))))) return out;
  return out.flatMap(s => listy(s, lists)).flatMap(p => p.list ? [p] : heads(p, ctx).flatMap(x => alarmTail(x, ctx)).flatMap(x => ALARM.test(norm(x)) ? [x] : halves(x, ctx).flatMap(y => chain(y, ctx)))).filter(p => p.list || p.trim()); }
/* «agrega leche y huevos a la lista del súper» completa, aunque haya otras cosas alrededor */
function listy(s, lists){ if(/^(?:la )?lista (?:del?|para) /.test(norm(s))){ const l = listCmd(s, lists); if(l) return [{list: l}]; }
  const n = norm(s), V = '(?:agrega|anade|pon|mete|apunta|anota|suma)(?:me)?', m = n.match(new RegExp(`(^|[\\s,.])(${V} (?:(?!\\b(?:${V}|alarma|recuerdame|agendame)\\b)[^\\u0001])+? (?:a|en) (?:la |mi |una )?lista(?: (?:del?|para)(?: (?:la|el|las|los))? [a-z]+)?)(?![a-z])`)); if(!m) return [s];
  const i = m.index + m[1].length, a = trimSep(s.slice(0, i)), b = trimSep(s.slice(i + m[2].length)); const l = listCmd(s.slice(i, i + m[2].length), lists); if(!l) return [s];
  return [...(a ? [a] : []), {list: l}, ...(b ? listy(b, lists) : [])]; }
const has = (s, ctx) => { const x = extract(s, ctx); return {t: !!x.title, w: x.hasWhen, c: x.times.length > 0, x}; };
/* una alarma o una orden que empieza a media frase abre otra petición */
function heads(s, ctx){ const n = norm(s), cuts = []; let m; ALW.lastIndex = 0;
  while((m = ALW.exec(n))){ const i = m.index + m[1].length, L = n.slice(0, i).trim(); if(L && !/(?:^|\s)(?:[a-z]+(?:ar|er|ir)(?:me|le)?|la|mi|el|una?|su|quita|borra|cancela|apaga|elimina|cambia|mueve|pasa|de|con|si|que|quiero|necesito|oye|hola|favor|porfa|puedes)$/.test(L)) cuts.push(i); }
  const C = /([\s,]+(?:y\s+|e\s+)?|\s+)((?:recuerdame|acuerdame|agendame|agenda|anota|anotame|apunta|apuntame|agrega|agregame|despiertame|borra|elimina|cancela|quita|pasa|mueve|cambia|reagenda|pon|ponme|ya [a-z]+e)\s)/g;
  while((m = C.exec(n))){ C.lastIndex = m.index + m[1].length; const i = m.index + m[1].length, L = s.slice(0, i), hard = /,|\b[ye]\s+$/.test(m[1]); if(!trimSep(L)) continue; const soft = /^(?:recuerd|acuerd|agend|despiert|anotame|apuntame|agregame|ponme)/.test(m[2]);
    if(/^(?:recuerdame|avisame) (?:un|una|unos|\d|media|dos|tres|cinco|diez|quince|veinte|treinta).{0,14} antes/.test(n.slice(i)) || (!hard && !soft)) continue; const h = has(L, ctx), cmd = [CMD.del, CMD.done, CMD.move].some(c => c.test(lead0(norm(L)))) || /\balarma\b/.test(norm(L)); if(cmd || (h.t && (hard || h.w))) cuts.push(i); }
  const out = []; let from = 0; for(const i of [...new Set(cuts)].sort((a, b) => a - b)){ out.push(s.slice(from, i)); from = i; } out.push(s.slice(from)); return out.map(trimSep).filter(Boolean); }
/* termina la alarma en su hora: lo que sigue es otra cosa, salvo «para…» o más días */
function alarmTail(s, ctx){ const n = norm(s); if(!ALARM.test(n)) return [s]; { const b = n.match(/\balarma\s*(?:,|\sy\s)\s*/); if(b && has(s.slice(b.index + b[0].length), ctx).t) return [s.slice(0, b.index + 6), ...again(trimSep(s.slice(b.index + b[0].length)), ctx)]; }
  const W = moments(n); if(!W.some(w => w.clock)) return [s]; let e = 0, c = false, st = 0;
  for(const w of W){ if(e && !GAP.test(n.slice(e, w.i))) break; const rest = n.slice(w.e), nx = W.find(z => z.i >= w.e && z.clock);
    if(c && w.clock && has(s.slice(w.e), ctx).t && !/^\s*(?:para|de) /.test(rest)) break;
    if(c && !w.clock && nx && GAP.test(n.slice(w.e, nx.i))) break;
    if(c && !w.clock && /[,]|\by\s+$/.test(n.slice(e, w.i)) && has(s.slice(w.e), ctx).t) break; if(!st && !w.clock && !e) st = w.i; e = w.e; c = c || w.clock; }
  if(!c) return [s]; const tail = s.slice(e), nt = norm(tail); if(!trimSep(tail)) return [s]; const body = trimSep(tail), nb = norm(body);
  if(/^\s*(?:para|que diga|que se llame|con el nombre)\b/.test(nt)){ const m = nt.match(/,\s*(?:y\s+)?|\s+y\s+(?=(?:manana|el |a las?|recuerd|agend|en \d))/); if(!m) return [s]; return [s.slice(0, e + m.index), ...again(trimSep(tail.slice(m.index)), ctx)]; }
  if(!/^\s*(?:,|y\b|e\b|luego|despues|tambien)/.test(nt) && nb.split(' ').length <= 3 && !moments(nb).length && !starts(nb)) return [s];
  return [s.slice(0, e), ...again(body, ctx)]; }
const again = (s, ctx) => heads(s, ctx).flatMap(x => alarmTail(x, ctx));
/* comas, «y» y «luego» entre dos peticiones completas */
function halves(s, ctx){ if([CMD.move, CMD.del, CMD.query].some(c => c.test(lead0(norm(s))))) return [s]; const n = norm(s), re = /\s*,\s*(?:(?:y|e)\s+)?|\s+(?:y|e)\s+|\s+(?=(?:luego|despues(?! de\b))\s)/g, out = []; let from = 0, m; const M = [...n.matchAll(re)];
  M.forEach((m, k) => { const L = s.slice(from, m.index), st = m.index + m[0].length, R = s.slice(st, M[k + 1] ? M[k + 1].index : s.length), a = has(L, ctx), b = has(R, ctx), W = moments(norm(R)); if(!a.t || !b.t) return;
    if((a.c && b.c && W.length) || (a.c && W[0] && W[0].i === 0) || (/,/.test(m[0]) && b.w && W.length && !/^(?:con|para|en|de|del|por) /.test(norm(R)))){ out.push(L); from = st; } });
  out.push(s.slice(from)); const vb = norm(out[0]).match(/^(?:.*\s)?([a-z]+(?:ar|er|ir)(?:le)?) a (?!las? )[a-z]/); return out.map((o, i) => i && vb && /^a (?!las? |medio)[a-z]/.test(norm(o)) ? `${vb[1]} ${o}` : o); }
/* sin comas: «a las 9 junta a las 11 dentista» o «junta a las 9 dentista a las 11» */
function chain(s, ctx){ const n = norm(s); if([CMD.move, CMD.del, CMD.query].some(c => c.test(lead0(n)))) return [s]; const G = [], Q = moments(n);
  const v = Q.find(w => trimSep(s.slice(0, w.i)) && /^\s+(?:lavar|comprar|llamar|pagar|recoger|mandar|enviar|sacar|llevar|hacer|terminar|estudiar|revisar|imprimir|limpiar|regar|entregar|checar|contestar|ir|pasar)(?:le|les|me|lo|la)?\s/.test(n.slice(w.e)) && has(s.slice(0, w.i), ctx).t); if(v) return [...chain(trimSep(s.slice(0, v.e)), ctx), ...chain(trimSep(s.slice(v.e)), ctx)];
  /* «el lunes ensayo el martes examen a las 9…»: cada día abre lo suyo */
  const Dd = Q.filter((w, i) => !w.clock && !(i && !Q[i - 1].clock && GAP.test(n.slice(Q[i - 1].e, w.i)))); if(Dd.length > 1 && !clean(s.slice(0, Dd[0].i)) && Dd.every((w, i) => clean(s.slice(Q.filter(z => z.i >= w.i && z.i < (Dd[i + 1] || {i: 1e9}).i).reduce((e, z) => GAP.test(n.slice(e, z.i)) ? z.e : e, w.e), Dd[i + 1] ? Dd[i + 1].i : s.length)))) return Dd.map((w, i) => trimSep(s.slice(i ? w.i : 0, Dd[i + 1] ? Dd[i + 1].i : s.length)));
  for(const w of Q){ const g = G[G.length - 1]; if(g && GAP.test(n.slice(g.e, w.i))){ if(g.clock && !w.clock) g.d = w.i; g.e = w.e; g.clock = g.clock || w.clock; } else G.push({...w}); }
  const K = G.filter(g => g.clock); if(K.length < 2) return [s]; const ttl = (a, b) => !!clean(s.slice(a, b)), out = []; let from = 0;
  const lead = G[0].clock ? 0 : G[0].e, first = !ttl(lead, K[0].i) || (!ttl(0, G[0].i) && G[0] === K[0]);
  for(let i = 0; i < K.length - 1; i++){ const mid = trimSep(s.slice(K[i].e, K[i + 1].i)); if(!clean(mid) || GAP.test(n.slice(K[i].e, K[i + 1].i))) continue;
    if(first){ const g = G.find(z => z.i > K[i].e && z.i <= K[i + 1].i && GAP.test(n.slice(z.e, K[i + 1].i))) || K[i + 1]; if(!clean(s.slice(K[i + 1].e, K[i + 2] ? K[i + 2].i : s.length))) continue; out.push(s.slice(from, g.i)); from = g.i; }
    else if(!/^(?:con|en|de|del|para|por|al?|que) /.test(norm(mid))){ const c = K[i].d && G.some(g => !g.clock && g.i >= from && g.i < K[i].i) ? K[i].d : K[i].e; out.push(s.slice(from, c)); from = c; } }
  out.push(s.slice(from)); return out.map(trimSep).filter(Boolean); }

/* ---------- encontrar una tarea por lo que digo ---------- */
const STOP = new Set('me se le te a al ante lo la el los las de del que mi mis un una y e en con por para ya es esta este eso tarea recordatorio cita cosa hice fui di hizo hecha hecho lista listo hoy manana'.split(' '));
const toks = s => norm(s).split(/[^a-z0-9]+/).filter(w => w && !STOP.has(w));
const stem = w => w.length <= 4 ? w.replace(/s$/, '') : w.slice(0, w.length > 7 ? 6 : w.length - 1).slice(0, 5);
const same = (a, b) => { a = stem(a); b = stem(b); return a.length > 1 && (a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)))); };
function find(ref, tasks, now, includeDone){
  const q = toks(ref); if(!q.length) return []; const today = ds(now);
  const sc = tasks.filter(t => includeDone || !(t.rep ? isDone(t, today) && !nextDate(t, today, true) : t.done)).map(t => { const w = toks(t.title); return {t, s: q.filter(a => w.some(b => same(a, b))).length / q.length}; }).filter(x => x.s >= (q.length > 2 ? .34 : .5));
  const top = Math.max(0, ...sc.map(x => x.s)); const best = sc.filter(x => x.s === top).map(x => x.t).sort((a, b) => (nextDate(a, today) || '9').localeCompare(nextDate(b, today) || '9') || (a.time || '99').localeCompare(b.time || '99'));
  return new Set(best.map(t => norm(t.title))).size <= 1 ? best.slice(0, 1) : best;
}

/* ---------- interpretar ---------- */
/* alarma sin «am» ni «pm»: hoy, la próxima vez que den esa hora; otro día o repetida, de 4 a 11 es de la mañana */
function alarmTime(t, x, now){ const n = norm(x.src); if(/\b(?:[ap]m|tarde|noche|madrugada|mediodia|medianoche)\b|\b(?:de|en|por) la manana\b|\blas? (?:0\d|1[3-9]|2[0-3])\b/.test(n)) return t;
  const h = mins(t) % 720, today = ds(now), nowM = now.getHours() * 60 + now.getMinutes();
  if(x.rep || (x.dates.length && x.dates[0] !== today)) return hm(h >= 240 ? h : h + 720);
  const left = m => (m - nowM + 1440) % 1440 || 1440; if(x.dates.length) return h > nowM ? hm(h) : hm(h + 720);
  return hm(left(h) < left(h + 720) ? h : h + 720); }
/* «alarma a las 7», «ponme una alarma…», «despiértame…»: suena a la hora exacta */
const ALARM = /^(?:(?:oye|hola|por favor|porfa(?:vor)?|quiero|necesito|me|puedes|podrias) )*(?:(?:(?:pon|crea|programa|activa|agrega|haz|agenda)(?:me|r|rme)? )(?:la |las )?)?(?:una? |unas |otra )?(?:nueva )?alarmas?\b|^(?:(?:oye|hola|por favor|porfa(?:vor)?|quiero|necesito|me|puedes|podrias) )*(?:que )?(?:me )?(?:despiertame|despertarme|levantame|despiertes|levantes)\b/;
function buildAdds(x, ctx){
  const now = ctx.now, today = ds(now), nowM = now.getHours() * 60 + now.getMinutes(), title = x.title, n = norm(title), cat = category(title);
  let rep = x.rep ? {...x.rep} : null, dates = x.dates.length ? [...new Set(x.dates)] : [null];
  if(!rep && dates[0] && /\b(cumple(?:anos)?|aniversario)\b/.test(n)) rep = {f: 'y', n: 1};
  if(rep) dates = [dates[0]];
  const out = [];
  for(const d0 of dates) for(const t0 of x.times.length ? x.times : [null]){
    let date = d0, time = t0, suggested = !!(t0 && x.guess); const dur = x.dur || (/^(?:llamar|mandar|pagar|sacar|enviar|avisar)/.test(n) ? 15 : DURS[cat]) || 30;
    if(rep){ if(rep.f === 'w' && !rep.days) rep.days = [dow(date || today)];
      if(!date){ date = nextDate({date: today, rep}, today) || today; if(time && date === today && mins(time) <= nowM) date = nextDate({date: today, rep}, addD(today, 1)) || date; } else date = nextDate({date, rep}, date) || date; }
    if(!date && !x.someday) date = time && mins(time) <= nowM ? addD(today, 1) : today;
    if(!time && date && !(rep && rep.f === 'y')){ const want = {manana: 9, tarde: 16, noche: 20, madrugada: 8}[x.period] || (rep && !x.period ? {salud: 8}[cat] : 0) || SLOT[cat];
      time = freeSlot(date, dur, want * 60, {...ctx, tasks: (ctx.tasks || []).concat(ctx.pending || [])}); suggested = !!time;
      if(!time && !d0 && !rep){ date = addD(today, 1); time = freeSlot(date, dur, want * 60, ctx); suggested = !!time; } }
    const lead = x.lead != null ? x.lead : (x.relative || (rep && rep.f === 'd')) ? 0 : null;
    out.push({title, date, time, dur, rep: rep ? {...rep} : null, cat, pri: x.pri != null ? x.pri : /\bexamen\b/.test(n) ? 2 : 1, lead, ...(x.alarm ? {alarm: true} : {}), ...(x.via && !x.alarm ? {via: x.via} : {}), ...(x.also ? {also: x.also} : {}), suggested}); }
  return out;
}
/* listas: «agrega leche y pan a la lista del súper», «qué falta en la lista», «ya compré la leche de la lista» */
const LN = '(?: (?:del?|para)(?: (?:la|el|las|los))? ([a-z0-9 ]{2,40}))?', KNOWN = /^(super|mandado|compras|despensa|farmacia|mercado|viaje|maleta|escuela|casa|fiesta|regalos|pendientes) (?!de |del |para )(.+)$/;
function listCmd(text, lists){ const s = text.replace(/[.!¡¿?]+/g, '').trim(), n = norm(s); if(!/\blistas?\b/.test(n)) return null; let m;
  const cut = (x, from = 0) => { const i = n.indexOf(x, from); return s.slice(i, i + x.length).trim(); }, items = x => cut(x).split(/\s*,\s*(?:y\s+)?|\s+[ye]\s+/).map(v => clean(v)).filter(Boolean).slice(0, 60), name = x => x ? cut(x.trim(), n.lastIndexOf('lista')) : '';
  if(/^(?:dime |leeme |muestrame |ensename |ver |abre |cuales son )?(?:todas )?mis listas$/.test(n)) return {type: 'list', op: 'all'};
  if((m = n.match(new RegExp(`^(?:borra|elimina)(?:me)? (?:la |mi )?lista${LN}$`)))) return {type: 'list', op: 'drop', name: name(m[1])};
  if((m = n.match(new RegExp(`^(quita|borra|elimina|tacha|ya (?:compre|tengo|agarre|puse|empaque|consegui)) (.+?) (?:de|en) (?:la |mi )?lista${LN}$`)))) return {type: 'list', op: /^(?:tacha|ya)/.test(m[1]) ? 'check' : 'remove', items: items(m[2]), name: name(m[3])};
  if((m = n.match(new RegExp(`^(?:agrega|anade|pon|mete|apunta|anota|suma|incluye)(?:me|le)? (.+?) (?:a|en) (?:la |mi |una )?lista${LN}$`)))) return {type: 'list', op: 'add', items: items(m[1]), name: name(m[2])};
  if((m = n.match(new RegExp(`^(?:que (?:falta|me falta|hay|tengo|llevo|queda)|lee(?:me)?|dime|muestra(?:me)?|ensename|abre|ver)(?: lo que (?:falta|hay))? (?:de |en )?(?:la |mi )?lista${LN}$`)))) return {type: 'list', op: 'show', name: name(m[1])};
  if((m = n.match(/^((?:haz|hazme|crea|creame|arma|armame|quiero|necesito|nueva)(?: una)?(?: nueva)? )?(?:la )?lista (?:del?|para)(?: (?:la|el|las|los))? (.+)$/))){
    let nm = m[2], rest = ''; const c = nm.match(/^(.{2,40}?)(?: ?: ?| ?, ?| con | que diga | lleva )(.+)$/), old = lists.map(l => norm(l.name)).sort((a, b) => b.length - a.length).find(x => nm === x || nm.startsWith(x + ' ')), k = nm.match(KNOWN);
    if(old && nm !== old){ rest = nm.slice(old.length).replace(/^[\s:,]+(?:con )?/, ''); nm = old; } else if(k){ nm = k[1]; rest = k[2].replace(/^[\s:,]*(?:con )?/, ''); } else if(c){ nm = c[1]; rest = c[2]; }
    if(new RegExp(`^(?:${WD}|manana|hoy|pasado)\\b`).test(nm) || (!m[1] && !rest && !old)) return null; return {type: 'list', op: rest || m[1] ? 'add' : 'show', items: rest ? items(rest) : [], name: cut(nm), fresh: !!m[1]}; }
  return null; }
/* «agrega huevos al súper», «faltan servilletas», «se acabó el café» */
const SUPER = /^(?:super|supermercado|mandado|despensa|compras)$/;
function quickList(text, ctx, lists){ const s = text.replace(/[.!¡¿?]+/g, '').trim(), n = norm(s); if(/\blistas?\b/.test(n)) return null; let m;
  const items = v => v.split(/\s*,\s*(?:y\s+)?|\s+[ye]\s+/).map(x => clean(x)).filter(Boolean).slice(0, 60), casa = () => (lists.find(l => SUPER.test(norm(l.name))) || {name: 'Súper'}).name;
  if((m = n.match(/^((?:agrega|anade|pon|mete|apunta|anota|suma|incluye)(?:me|le)? )(.+) (?:al?|en|para)(?: (?:el|la|los|las|mi))? ([a-z0-9 ]{2,40}?)$/))){ const l = lists.find(x => norm(x.name) === m[3]); if((l || SUPER.test(m[3])) && !extract(s.slice(m[1].length, m[1].length + m[2].length), ctx).hasWhen) return {type: 'list', op: 'add', items: items(s.slice(m[1].length, m[1].length + m[2].length)), name: l ? l.name : casa()}; }
  if((m = n.match(/^((?:(?:ya )?(?:hacen? falta|faltan?)|ya se (?:nos )?(?:acabo|acabaron|termino|terminaron)|se (?:me |nos )?(?:acabo|acabaron)) )(.+)$/)) && m[2].split(' ').length <= 12 && !/^(?:que|por|para|poco|mucho|un dia|una semana|\d|media|cuarto)\b|\b(?:dias?|semanas?|horas?|minutos?|mes|meses|tiempo|gasolina|gas|luz|clase|junta)\b|^[a-z]+(?:ar|er|ir)(?:le|me|lo|la)? /.test(m[2]) && !extract(s, ctx).hasWhen) return {type: 'list', op: 'add', items: items(s.slice(m[1].length)), name: casa()};
  return null; }
/* «temporizador de 10 minutos para la pasta», «avísame en 20 minutos» */
function timerCmd(text){ const s = text.replace(/[.!¡¿?]+/g, '').trim(), n = norm(s), TM = '(?:temporizador|timer|taimer|cronometro|cuenta regresiva)', PON = '(?:(?:pon|inicia|crea|activa|empieza|haz)(?:me)? )?(?:un |una |el )?'; let m;
  if(new RegExp(`^(?:quita|cancela|deten|para|apaga|borra|termina)(?:me)? (?:el |los |mi )?${TM}(?:es)?$`).test(n)) return {type: 'timer', op: 'stop'};
  if((m = n.match(new RegExp(`^${PON}${TM} (?:de |por |a |para )?(${DUR})(?: (?:para|de|del) (.+))?$`))) || (m = n.match(new RegExp(`^(?:pon|inicia|empieza)(?:me)? (${DUR}) (?:de|en el|en) (?:un )?${TM}(?: (?:para|de) (.+))?$`))) || (m = n.match(new RegExp(`^(?:avisame|dime|hablame|despiertame|suena) (?:en|dentro de) (${DUR})$`)))){ const min = durMin(m[1]); if(min > 0 && min <= 1440) return {type: 'timer', op: 'start', min, label: m[2] ? clean(s.slice(n.length - m[2].length)) : ''}; }
  return null; }
const GO = {calendario: 'calendario', ajustes: 'ajustes', configuracion: 'ajustes', diarias: 'diarias', notas: 'notas', listas: 'listas', todas: 'todas', hoy: 'hoy'};
function direct(text, ctx, lists){
  const limpio = tidy(text) || text, l = listCmd(limpio, lists) || quickList(limpio, ctx, lists) || timerCmd(limpio); if(l) return l;
  { const c = norm(text).replace(/[.,!¡¿?]+/g, '').trim();
    if(/^(?:(?:muchas |ok |va )?gracias|hola|buen(?:os|as) (?:dias|tardes|noches)|que tal|ok|listo|ya|adios|perfecto|va)$/.test(c)) return {type: 'hi', thanks: /gracias/.test(c)};
    if(/^(?:ayuda(?:me)?|que (?:puedo decir|sabes hacer|puedes hacer)|como (?:funciona|te uso|se usa)(?: esto)?)$/.test(c)) return {type: 'help'};
    if(/^(?:dime )?(?:que hora es|la hora|que (?:dia|fecha) es(?: hoy)?)$/.test(c)) return {type: 'query', kind: 'clock'};
    if(/^(?:dime )?(?:que (?:sigue|me toca(?: ahora)?)|cual es (?:la|lo) (?:que sigue|siguiente|proxim[ao])|lo siguiente|que tengo ahora)$/.test(c)) return {type: 'query', kind: 'next'};
    if(/^(?:(?:estoy|estare|voy a estar) (?:libre|ocupad[oa]|desocupad[oa])|(?:cuando|a que hora) (?:estoy libre|tengo (?:tiempo|libre|un hueco))|tengo (?:tiempo|libre|espacio|un hueco))\b/.test(c)){ const x = extract(text.replace(/[¿?]/g, ''), ctx); return {type: 'query', kind: 'free', date: x.dates[0] || ds(ctx.now), time: x.times[0] || null}; } } const n = norm(text).replace(/[.!¡¿?,]+/g, '').trim(); let m;
  if((m = n.match(/^(?:abre|ve a|ir a|llevame a|muestra(?:me)?) (?:el |la |las |los |mis )?(calendario|ajustes|configuracion|diarias|notas|listas|todas|hoy)(?: de voz| las tareas)?$/))) return {type: 'go', to: GO[m[1]]};
  if(/^(?:organiza|planea|planifica|acomoda|arma|ordena)(?:me)? (?:mi|el) dia(?: de hoy)?$/.test(n)) return {type: 'plan'};
  if((m = n.match(/^(?:busca(?:me)?|encuentra(?:me)?|que (?:dije|anote|guarde) (?:del?|sobre)) (?:la |el |lo de |lo del )?(.+)$/))) return {type: 'query', kind: 'find', ref: m[1]};
  /* solo si es pregunta: «ya me tomé la pastilla» sin signos la marca como hecha */
  if((m = n.match(/^(?:a que hora|cuando) (?:me |le |les |lo |la )?[a-z]{2,}(?:e|i) (.+)$/) || n.match(/^(?:no se |dime |revisa |checa )?si ya (?:me |le |les |lo |la )?[a-z]{2,}(?:e|i) (.+)$/) || (/\?/.test(text) && n.match(/^ya (?:me |le |les |lo |la )?[a-z]{2,}(?:e|i) (.+)$/)))){ const h = find(m[1], ctx.tasks, ctx.now, true); if(h.length) return {type: 'query', kind: 'took', ids: h.map(t => t.id)}; }
  return null; }

/* lo que se dice justo después de guardar: corrige, borra o repite la última tarea */
function follow(s, ctx){
  const L = (ctx.last || []).map(id => ctx.tasks.find(t => t.id === id)).filter(Boolean), t = L[L.length - 1]; if(!t) return null;
  const n = norm(s).replace(/[.!¡¿?]+$/, '').trim(), ed = o => [{type: 'move', id: t.id, date: null, time: null, rep: null, ...o}]; let m;
  if(/^(?:no,? )?(?:mejor )?(?:borra|quita|elimina|cancela)(?:me)?(?:la|lo)$|^(?:no,? )?(?:esa|ese|esta|este) no$/.test(n)) return [{type: 'delete', ids: [t.id]}];
  if(/^(?:no,? )?(?:mejor )?(?:borra|quita|elimina|cancela)(?:me)?(?:las|los)$/.test(n)) return [{type: 'delete', ids: L.map(x => x.id), confirm: L.length > 1}];
  if((m = n.match(/^(?:no,? )?(?:se llama|llamal[ao]|ponle de nombre|ponle(?= [a-z]+ (?:con|de) )|cambiale (?:el )?(?:nombre|titulo) (?:a|por)|(?:el )?(?:nombre|titulo) es)\s+/))) { const v = clean(s.trim().slice(m[0].length)); if(v) return ed({title: v}); }
  if(/^(?:y )?(?:(?:marcala|marcalo|ponla|ponlo|hazla|que sea|es)(?: como)? )?(?:muy |super )?(?:importante|urgente|prioritari[ao]|prioridad alta)$/.test(n)) return ed({pri: 2});
  if(L.length > 1 && (m = n.match(/^(?:no,? )?(?:mejor )?(?:pasa|cambia|mueve|pon)(?:las|los)(?: tod[ao]s)? (?=(?:a|al|para|el)\b)/))){ const x = extract(s.trim().slice(m[0].length), ctx); if(!clean(x.title) && (x.dates.length || x.times.length)) return L.map(z => ({type: 'move', id: z.id, date: x.dates[0] || null, time: x.times[0] || null, rep: null})); }
  const also = n.match(/^(?:y )?tambien\s+/), pre = n.match(/^(?:(?:no|perdon|digo|bueno|espera|ay|mejor|mas bien|que sea|que|sea|quise decir|pasal[ao]|cambial[ao]|muevel[ao]|ponl[ao]|ponle|dejal[ao]|avisame|con|entonces|y)(?![a-z0-9])[\s,]*)+/);
  if(!also && !(pre && (/(?:^|[\s,])(?:no|perdon|digo|mejor|mas bien|que sea|quise decir|pasal[ao]|cambial[ao]|muevel[ao]|ponl[ao]|ponle|dejal[ao])(?![a-z0-9])/.test(pre[0]) || /antes$/.test(n)))) return null;
  const x = extract(s.trim().slice((also || pre)[0].length), ctx), left = norm(x.title).replace(/\b(?:aviso|avisame|recordatorio|alarma|el|la|un|una|con|de|que|me|ponle|avise)\b/g, '').trim();
  if(left) return null; if(x.lead != null && !x.times.length && !x.dates.length) return ed({lead: x.lead, ...(x.also ? {also: x.also} : {})});
  if(!x.dates.length && !x.times.length && !x.rep && !x.sameTime) return null;
  let time = x.times[0] || null; if(time && t.time && !x.relative && !/\b(?:am|pm|manana|tarde|noche|madrugada|mediodia)\b/.test(n)){ const a = mins(time), b = (a + 720) % 1440, o = mins(t.time); if(Math.abs(b - o) < Math.abs(a - o)) time = hm(b); }
  if(also){ const c = {title: t.title, date: x.dates[0] || t.date, time: time || t.time, dur: t.dur, rep: x.rep || null, cat: t.cat, pri: t.pri, lead: t.lead, suggested: false}; return [{type: 'add', task: c}]; }
  return ed({date: x.dates[0] || null, time, rep: x.rep ? {...x.rep, ...(x.rep.f === 'w' && !x.rep.days ? {days: [dow(t.date || ds(ctx.now))]} : {})} : null}); }
function interpret(text, opt = {}){
  const ctx = {now: opt.now || new Date(), tasks: opt.tasks || [], last: opt.last || [], lists: opt.lists || [], pending: []}, actions = []; let low = false;
  text = String(text || '').normalize('NFC').replace(/[|\u0001]/g, ' ').replace(/(\d|\b(?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce))\s*([ap])\s?\.?\s?m\b\.?/gi, '$1 $2m').replace(/[^\S\n]+/g, ' ').trim();
  if(!text) return {actions, low: true};
  /* «una alarma y un recordatorio a las 5», «comprar pan a las 5 y ponme una alarma»: es una sola tarea con los dos avisos */
  text = text.replace(/\b(?:una )?alarma y (?:un )?recordatorio\b|\brecordatorio y (?:una )?alarma\b/gi, 'recordatorio con alarma').replace(/(\S.*?),? y (?:tambi[eé]n )?(?:(?:ponme|pon|con|hazme|crea|quiero) )?(?:una )?alarma$/i, (m, x) => /\balarma\b/i.test(x) ? m : `${x} con alarma`);
  /* «no, mejor a las 6» corrige lo último: es una sola cosa */
  const fix = ctx.last.length && /^(?:no\b|mejor\b|perdon\b|y? ?tambien (?:el|a|los|manana)\b)/.test(norm(text)) && moments(norm(text)).filter(w => w.clock).length < 2;
  const many = fix ? [text] : pieces(/\n/.test(text) ? text : tidy(text) || text, ctx, ctx.lists); text = text.replace(/\s+/g, ' ');
  if(many.length < 2 && !CMD.undo.test(norm(text))){ const d = direct(text, ctx, opt.lists || []); if(d) return {actions: [d], low: false}; const f = follow(text, ctx); if(f) return {actions: f, low: false}; }
  text = tidy(text) || text;
  { const n = norm(text).replace(/[.!¡¿?]+/g, '').trim(), m = n.match(/^(?:si,? )?(?:pasa|mueve|cambia|pon)(?:me)?(?:l[ao]s(?: tod[ao]s)?|(?: tod[ao]s?)?(?: l[ao]s?)? (?:atrasad|vencid)[ao]s?| (?:todo )?lo que se me (?:paso|olvido)) (?:a|para) (hoy|manana)$/);
    if(m){ const t0 = ds(ctx.now); return {actions: [{type: 'late', ids: overdue(ctx.tasks, t0).map(t => t.id), date: m[1] === 'hoy' ? t0 : addD(t0, 1)}], low: false}; }
    if(/^(?:que|cuales|cuantas?|tengo)(?: (?:cosas|tareas|pendientes|algo))?(?: (?:es lo que|tengo|hay|son las|estan?))? (?:se me (?:paso|pasaron|olvido|olvidaron)|(?:atrasad|vencid)[ao]s?)$/.test(n)) return {actions: [{type: 'query', kind: 'late'}], low: false};
    if(/^(?:dame |dime |quiero )?(?:el |un |mi )?resumen(?: (?:del|de mi) dia| de hoy)?$|^como (?:va|viene|esta) mi dia$/.test(n)) return {actions: [{type: 'query', kind: 'sum'}], low: false}; }
  const parts = (many.length > 1 ? many.flatMap(p => p.list || ALARM.test(norm(p)) ? [p] : split(p, ctx)) : many.length && !many[0].list && ALARM.test(norm(many[0])) ? many : split(text, ctx)).map(s => { if(s.list) return s; const n = lead0(norm(s)); return {s: s.slice(norm(s).length - n.length), n, seq: /^[\s,]*(?:luego|despues)\b/.test(norm(s))}; });
  const adds = [];
  for(const p of parts){
    if(p.list){ actions.push(p.list); continue; }
    { const m = p.n.match(/^(.+?),? (pasa|mueve|cambia|recorre|reagenda|pon|borra|cancela|quita|elimina)(?:me)?l[ao]s?(?= |$)/); if(m && !CMD.move.test(p.n) && !CMD.del.test(p.n) && find(clean(p.s.slice(0, m[1].length)), ctx.tasks, ctx.now).length){ const v = m[2] === 'pon' ? 'pasa' : m[2]; p.s = `${v} ${p.s.slice(0, m[1].length).replace(/ de hoy$/i, '')}${p.s.slice(m[0].length)}`; p.n = norm(p.s); } }
    if(many.length > 1){ const l = quickList(p.s, ctx, ctx.lists); if(l){ actions.push(l); continue; } }
    const {s, n} = p, rest = re => s.slice(n.match(re)[0].length).trim();
    if(CMD.undo.test(n)){ actions.push({type: 'undo'}); continue; }
    const cq = n.match(/^cuando (?:me |le )?[a-z]+o (.+)/), ch = cq && find(cq[1], ctx.tasks, ctx.now, true); if(ch && ch.length === 1){ actions.push({type: 'query', kind: 'when', ids: [ch[0].id], ref: cq[1]}); continue; }
    if(CMD.query.test(n) || /\?$/.test(s)){ actions.push(query(s, n, ctx)); continue; }
    if(CMD.del.test(n)){ const a = del(rest(CMD.del), ctx); if(a) { actions.push(a); continue; } }
    if(CMD.move.test(n)){ const a = move(rest(CMD.move), n, ctx); if(a){ actions.push(...[].concat(a)); continue; } }
    const dm = n.match(/^(?:el|la|los|las|lo del?) (.+?) ya (?:lo |la |los |las |le |me )?[a-z]+(?:e|i|ce|ice)$/); if(dm){ const h = find(dm[1], ctx.tasks, ctx.now); if(h.length === 1){ actions.push({type: 'done', id: h[0].id}); continue; } }
    if(CMD.done.test(n) && !/^ya no\b/.test(n)){
      const refs = rest(CMD.done).replace(/^(?:compr[eé]|agarr[eé]|consegu[ií]|tengo)\s+/i, '').split(/\s+y\s+|,\s*/), look = r => { const h = find(r, ctx.tasks, ctx.now), w = r.replace(/^(?:me|le|les|lo|la|se)\s+/i, '').split(' '); return h.length || w.length < 2 ? h : find(w.slice(1).join(' '), ctx.tasks, ctx.now); };
      const hit = refs.map(look).filter(h => h.length);
      if(hit.length){ for(const h of hit) actions.push(h.length === 1 ? {type: 'done', id: h[0].id} : {type: 'ask', q: '¿Cuál ya hiciste?', options: h.map(t => t.id), then: {type: 'done'}}); }
      else if(/^ya (?:compre|tengo|agarre|consegui)\b/.test(n) && ctx.lists.some(l => l.items.some(i => !i.done && refs.some(r => same2(clean(r), i.t))))){ const l = ctx.lists.find(l => l.items.some(i => !i.done && refs.some(r => same2(clean(r), i.t)))); actions.push({type: 'list', op: 'check', name: l.name, items: refs.map(clean).filter(Boolean)}); }
      else { actions.push({type: 'unknown', text: s, why: 'No encontré esa tarea para marcarla como hecha.'}); low = true; } continue; }
    const x = extract(s, ctx); x.src = s; x.seq = p.seq; dest(x); adds.push(x); actions.push({type: '_add', x});
  }
  /* «mañana ir al banco y comprar leche»: la fecha del inicio (o del final) vale para las dos */
  const own = new Set(adds.flatMap(x => x.dates)).size > 1;
  adds.forEach((x, i) => { if(x.dates.length || x.rep || x.someday || (own && many.length > 1 && x.times.length)) return; const prev = adds[i - 1], next = adds[i + 1];
    if(prev && prev.dates.length && !prev.rep && prev.first){ x.dates = prev.dates.slice(); x.first = true; } else if(!x.hasWhen && many.length < 2 && next && next.dates.length && !next.rep && !next.first && !next.relative) x.dates = next.dates.slice(0, 1); });
  adds.forEach((x, i) => { const p = adds[i - 1], t = ctx.tasks.find(z => z.id === ctx.last[ctx.last.length - 1]); if(x.sameTime && !x.times.length) x.times = p && p.times.length ? p.times.slice() : t && t.time ? [t.time] : []; if(x.sameDay && !x.dates.length) x.dates = p && p.dates.length ? p.dates.slice() : t && t.date ? [t.date] : []; });
  const out = []; let lastAdd = null, woke = false;
  for(const a of actions){ if(a.type !== '_add'){ out.push(a); continue; } const x = a.x;
    const bare = !x.title || /^(?:(?:una|otra|la|nueva) )*alarmas?$/.test(norm(x.title));
    if(ALARM.test(norm(x.src)) || (bare && /\balarmas?\b/.test(norm(x.src)))){ x.alarm = true; if(bare) x.title = 'Alarma'; if(x.lead == null) x.lead = 0;
      if(!x.times.length && !x.relative){ out.push({type: 'ask', q: '¿A qué hora la alarma?', resume: x.src}); continue; }
      if(!x.relative) x.times = x.times.map(t => alarmTime(t, x, ctx.now)); }
    if(!x.title){ if(x.hasWhen) out.push({type: 'ask', q: '¿Qué quieres recordar?', resume: x.src}); else { out.push({type: 'unknown', text: x.src}); low = true; } continue; }
    if(!/[a-z]{2}/.test(norm(x.title)) || /^(?:no|si|mejor|ok|eh|este)$/.test(norm(x.title))){ out.push({type: 'unknown', text: x.src}); low = true; continue; }
    if(x.title.split(' ').length > 9 || new RegExp(`\\b(?:${WD}|manana|semana)\\b`).test(norm(x.title))) low = true;
    /* «luego a las 8…», «después a las 12…»: sigue el mismo día y va más tarde que lo anterior */
    if(lastAdd && lastAdd.alarm && /^(?:Despertar|Levantarme)$/.test(lastAdd.title)) woke = true; const amb = !/\b(?:am|pm|tarde|noche)\b|la manana/.test(norm(x.src));
    if((x.seq || (woke && amb)) && !x.dates.length && !x.rep && !x.alarm && x.times.length && lastAdd && lastAdd.date && lastAdd.time){ const p0 = mins(lastAdd.time), h = mins(x.times[0]) % 720, o = [h, h + 720].filter(v => v > p0); if(o.length){ x.dates = [lastAdd.date]; x.times = [amb ? hm(o[0]) : x.times[0]]; } }
    for(const t of buildAdds(x, ctx)){ lastAdd = t; ctx.pending.push({...t, id: '_' + out.length}); out.push({type: 'add', task: t}); } }
  return {actions: out, low};
}
const same2 = (a, b) => { a = toks(a); b = toks(b); return a.length > 0 && a.some(x => b.some(y => same(x, y))); };
/* «agéndame en el calendario…», «ponme un recordatorio…»: el destino que se pidió */
function dest(x){ const n = norm(x.src), co = /\b(?:(?:un )?recordatorio )?con (?:una )?alarma\b(?: (?:de|para|que))?/; if(co.test(n) && !/^(?:oye |hola )*(?:una |ponme una |pon una )?alarma\b/.test(n)){ x.via = 'dos'; const h = norm(x.title).match(co), c = h && clean(x.title.slice(0, h.index) + ' ' + x.title.slice(h.index + h[0].length)); if(h) x.title = c || ''; return; } if(/\b(?:en|a) (?:el |mi )?calendario\b|\bal calendario\b/.test(n) && !/\b(?:comprar|colgar|imprimir) /.test(n)) x.via = 'cal'; else if(/\b(?:un |en |a |mis )recordatorios?\b/.test(n) && !/^(?:comprar|revisar)/.test(n)) x.via = 'rec';
  if(x.via){ const t = norm(x.title), m = x.via === 'cal' ? /\b(?:(?:en|a) (?:el |mi )?|al )?calendario\b(?: (?:de|para|que))?/ : /\b(?:(?:un|en|a|mis) )*recordatorios?\b(?: (?:de|para|que))?/, h = t.match(m); if(h){ const c = clean(x.title.slice(0, h.index) + ' ' + x.title.slice(h.index + h[0].length)); if(c) x.title = c; } } }
function del(ref, ctx){
  const n = norm(ref), all = /^(?:todo|todas?|todos)\b/.test(n), x = extract(ref, ctx), today = ds(ctx.now);
  if(all){ let list; if(x.dates.length) list = onDay(ctx.tasks, x.dates[0]).filter(t => !isDone(t, x.dates[0])); else { const h = clean(x.title.replace(/^(?:todos?|todas?)\s*(?:lo|las?|los)?\s*(?:de)?\s*/i, '')); list = h ? ctx.tasks.filter(t => toks(h).some(a => toks(t.title).some(b => same(a, b)))) : ctx.tasks.filter(t => t.rep || !t.done); }
    return list.length ? {type: 'delete', ids: list.map(t => t.id), date: x.dates[0] || null, confirm: list.length > 1} : {type: 'unknown', text: ref, why: 'No hay nada que borrar ahí.'}; }
  const h = find(x.title || ref, ctx.tasks, ctx.now); if(!h.length) return {type: 'unknown', text: ref, why: 'No encontré esa tarea para borrarla.'};
  if(h.length > 1){ const on = x.dates[0] && h.filter(t => occursOn(t, x.dates[0])); if(on && on.length === 1) return {type: 'delete', ids: [on[0].id]}; return {type: 'ask', q: '¿Cuál borro?', options: h.map(t => t.id), then: {type: 'delete'}}; }
  return {type: 'delete', ids: [h[0].id]};
}
function move(ref, n, ctx){
  const am = norm(ref).match(/^(?:todas?|todos?)(?: (?:lo|las?|los))?(?: (?:cosas|tareas|pendientes))?(?: de(?:l)?)? (.+?) (?=(?:para|a|al) )/);
  if(am){ const a = extract(ref.slice(norm(ref).indexOf(am[1]), norm(ref).indexOf(am[1]) + am[1].length), ctx), b = extract(ref.slice(am[0].length), ctx); if(a.dates.length && b.dates.length && !a.title){ const L = onDay(ctx.tasks, a.dates[0]).filter(t => !isDone(t, a.dates[0]) && !(t.rep && t.rep.f === 'd')); return L.length ? L.map(t => ({type: 'move', id: t.id, date: b.dates[0], time: null, rep: null})) : {type: 'unknown', text: ref, why: 'No hay nada pendiente ese día.'}; } }
  const wrap = a => h => h.length === 1 ? {...a, id: h[0].id} : {type: 'ask', q: '¿Cuál cambio?', options: h.map(t => t.id), then: a};
  const sh = new Tape(ref), d = sh.take(`(?:unos |otros |por )?(${DUR})(?: (?:mas|despues|mas tarde))?`);
  if(d && !/\b(?:en|dentro de) /.test(norm(ref)) && /^(?:pospon|aplaza|atrasa|retrasa|recorre|adelanta|mueve|pasa)/.test(n)){ const h = find(clean(sh.o), ctx.tasks, ctx.now); if(h.length) return wrap({type: 'shift', min: durMin(d[1]) * (/^adelanta/.test(n) ? -1 : 1)})(h); }
  const nr = norm(ref), re = /\s(?=(?:al|para|a las?|hasta|de las? \d+ a|en|dentro)\b)/g; let m, L = ref, R = null;
  while((m = re.exec(nr))) if(toks(nr.slice(0, m.index)).length){ L = ref.slice(0, m.index); R = ref.slice(m.index); break; }
  const l = extract(L, ctx), w = R ? extract(R, ctx) : l, h = find(`${l.title} ${R ? w.title : ''}`, ctx.tasks, ctx.now);
  if(!h.length) return {type: 'unknown', text: ref, why: 'No encontré esa tarea para cambiarla.'};
  if(!w.dates.length && !w.times.length && !w.rep) return {type: 'ask', q: '¿Para cuándo la paso?', edit: h[0].id};
  let time = w.times[0] || null; const old = h[0].time;
  if(time && old && !/\b(?:am|pm|la manana|tarde|noche|madrugada|mediodia)\b/.test(norm(R || '')) && mins(time) % 720 !== mins(time) === (mins(old) < 720) && mins(time) < 1440 && /\b(?:[1-9]|1[0-2]|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/.test(norm(R || ''))){ const alt = (mins(time) + 720) % 1440; if(alt >= 360) time = hm(alt); }
  return wrap({type: 'move', date: w.relative || w.dates.length ? w.dates[0] : null, time, rep: w.rep || null})(h);
}
function query(s, n, ctx){
  const today = ds(ctx.now);
  if(/^(?:cuando|a que hora|dime cuando)/.test(n)){ const ref = n.replace(/^(?:dime )?(?:cuando|a que hora) (?:es|tengo|me toca|hay|sera)?/, ''); const h = find(ref, ctx.tasks, ctx.now, true); return {type: 'query', kind: 'when', ids: h.map(t => t.id), ref: ref.trim()}; }
  if(/\bproxima semana|semana que (viene|entra)/.test(n) && !new RegExp(WD).test(n)){ const f = addD(monday(today), 7); return {type: 'query', kind: 'range', from: f, to: addD(f, 6), label: 'la próxima semana'}; }
  if(/\besta semana|\ben la semana/.test(n)) return {type: 'query', kind: 'range', from: today, to: addD(monday(today), 6), label: 'esta semana'};
  if(/\beste mes/.test(n)) return {type: 'query', kind: 'range', from: today, to: `${today.slice(0, 8)}${p2(lastDay(ctx.now.getFullYear(), ctx.now.getMonth()))}`, label: 'este mes'};
  const x = extract(s, ctx), fin = /\bfin(?:de)?(?: de semana)?\b/.test(n), d = x.dates[0] || (x.rep && x.rep.days ? nextDate({date: today, rep: x.rep}, today) : today);
  return {type: 'query', kind: 'range', from: d, to: fin ? addD(d, 1) : d, label: fin ? 'el fin de semana' : dayName(d, ctx.now).toLowerCase()};
}

/* ---------- textos para mostrar ---------- */
const WDL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], WDS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
function dayName(date, now){ const k = diffD(ds(now), date), d = pd(date); if(k === 0) return 'Hoy'; if(k === 1) return 'Mañana'; if(k === -1) return 'Ayer';
  const base = `${WDL[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}${d.getFullYear() !== now.getFullYear() ? ' de ' + d.getFullYear() : ''}`; return base[0].toUpperCase() + base.slice(1); }
const time12 = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${p2(m)} ${h < 12 ? 'a. m.' : 'p. m.'}`; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
function repText(t){ const r = t.rep; if(!r) return ''; const n = r.n || 1; let s;
  if(r.f === 'd') s = n === 1 ? 'Todos los días' : `Cada ${n} días`;
  else if(r.f === 'w'){ const d = (r.days || []).slice().sort((a, b) => (a + 6) % 7 - (b + 6) % 7), k = d.join(); s = k === '1,2,3,4,5' ? 'De lunes a viernes' : k === '6,0' ? 'Fines de semana' : `Cada ${list(d.map(x => WDL[x]))}`; if(n > 1) s += `, cada ${n} semanas`; }
  else if(r.f === 'm') s = `${n === 1 ? 'Cada mes' : `Cada ${n} meses`}, el día ${r.day || pd(t.date).getDate()}`;
  else s = `Cada año, el ${pd(t.date).getDate()} de ${MONTHS[pd(t.date).getMonth()]}`;
  return s + (r.until ? `, hasta el ${pd(r.until).getDate()} de ${MONTHS[pd(r.until).getMonth()]}` : ''); }
const leadText = m => !m ? 'a la hora exacta' : m % 1440 === 0 ? `${m / 1440} ${m === 1440 ? 'día' : 'días'} antes` : m % 60 === 0 ? `${m / 60} ${m === 60 ? 'hora' : 'horas'} antes` : `${m} min antes`;

return {interpret, plan, leads, ics, gcal, outbox, outlook, calSig, overdue, tidy, extract, split, find, category, CATS, occursOn, isDone, nextDate, onDay, reminders, streak, busyOn, freeSlot, gaps, conflict, dayName, time12, repText, leadText, norm, ds, pd, addD, addM, dow, diffD, monday, mins, hm, at, lastDay, MONTHS, WDL, WDS};
});
