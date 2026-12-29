/* Coach: la inteligencia de la sesión (la usa Astra Hik's; motor de rutinas en engine.js).
   Funciones puras, sin DOM ni almacenamiento: reciben tus series y devuelven qué hacer y por qué.
   Serie = {reps, w, u: 'kg'|'lb'|'pl'|'indf', t?: 'c'|'d'|'f', rir?: '0'…'5'}.
   Los umbrales marcados «criterio» son reglas prácticas de la app, no cifras de un estudio. */
'use strict';
((root) => {
const LB = 0.45359237, DAY = 864e5;
const num = v => parseFloat(String(v ?? '').replace(',', '.'));
const r1 = n => Math.round(n * 10) / 10;
const avg = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN;
const toKg = st => st.u === 'kg' ? num(st.w) : st.u === 'lb' ? num(st.w) * LB : NaN;
const work = sets => (sets || []).filter(st => st && st.t !== 'c' && num(st.reps) > 0);
const rirOf = st => { if(st.t === 'f') return 0; const r = num(st.rir); return r >= 0 && r <= 5 ? r : NaN; };

/* 1RM estimado (Epley) sumando las reps que te sobraban; solo hasta 12 reps posibles, donde la estimación aguanta */
function e1rm(w, reps, rir){ const t = reps + (rir > 0 ? rir : 0); return w > 0 && reps >= 1 && t <= 12 ? (t === 1 ? w : w * (1 + t / 30)) : NaN; }
/* carga para hacer «reps» dejando «rir» en reserva */
const loadFor = (rm, reps, rir) => rm / (1 + (reps + (rir || 0)) / 30);
/* salto real más pequeño en un gimnasio normal (criterio) */
function step(w, u, t){ if(u === 'pl') return 1; if(u === 'lb') return w < 20 ? 2.5 : t === 'c' && w >= 225 ? 10 : 5; return w < 10 ? 1 : w < 20 ? 2 : t === 'c' && w >= 100 ? 5 : 2.5; }
const down = (w, u, t, f) => { const s = step(w, u, t); return Math.max(s, r1(w - Math.max(1, Math.round(w * (1 - f) / s)) * s)); };

/* «6–10 reps · RIR 1–2 · 2–3 min» → {lo: 6, hi: 10, rir: {lo: 1, hi: 2}}. Sin rango en la nota se usan las reps de la rutina */
function target(note, baseReps){
  const m = /(\d{1,2})\s*[–-]\s*(\d{1,2})\s*reps/i.exec(note || ''), q = /RIR\s*(\d)(?:\s*[–-]\s*(\d))?/i.exec(note || ''), b = Math.round(num(baseReps));
  const lo = m ? +m[1] : b, hi = m ? +m[2] : b;
  return {lo: lo > 0 ? lo : 0, hi: hi >= lo ? hi : lo || 0, rir: q ? {lo: +q[1], hi: +(q[2] || q[1])} : null};
}
const U = {kg: 'kg', lb: 'lb', pl: 'placas'};
const wt = (w, u) => u === 'pl' ? `${w} ${w === 1 ? 'placa' : 'placas'}` : `${w} ${U[u]}`;

/* ---- qué toca hoy en un ejercicio (doble progresión + RIR + pausa + estado del día) ----
   o: {sets: series de la vez pasada, target, t: tipo, gap: días sin hacerlo, deload, hold: no subir hoy}
   → {dir: 'sube'|'reps'|'repite'|'baja'|'pausa'|'descarga', w, u, delta, reps, why, ev} o null si no hay datos */
function next(o){
  const W = work(o.sets).filter(s => s.t !== 'd'), T = o.target || {}; if(!W.length || !(T.hi > 0)) return null;
  const u = W[W.length - 1].u, one = T.lo === T.hi, out = x => ({u, delta: x.w != null && top > 0 ? r1(x.w - top) : 0, ...x});
  const L = u === 'indf' ? W.filter(s => s.u === u) : W.filter(s => s.u === u && num(s.w) > 0); if(!L.length) return null;
  const top = u === 'indf' ? NaN : Math.max(...L.map(s => num(s.w))), A = u === 'indf' ? L : L.filter(s => num(s.w) === top), R = A.map(s => num(s.reps)), min = Math.min(...R);
  const rirs = A.map(rirOf).filter(x => !isNaN(x)), rir = avg(rirs), goal = Math.min(T.hi, min + 1);
  if(o.deload) return out({dir: 'descarga', w: top, reps: T.lo, why: 'Semana de descarga: misma carga, la mitad de series y 3–4 reps en reserva.', ev: 'descarga'});
  if(o.gap >= 14 && u !== 'indf'){ const f = o.gap >= 56 ? .8 : o.gap >= 28 ? .85 : .9, w = down(top, u, o.t, f); /* criterio */
    return out({dir: 'pausa', w, reps: T.lo, why: `Llevas ${o.gap} días sin hacerlo: empieza en ${wt(w, u)} y recupera tu marca en 2–4 sesiones.`, ev: 'pausa'}); }
  if(u === 'indf') return min >= T.hi && !o.hold ? out({dir: 'sube', w: null, reps: T.hi + 1, why: `Ya haces ${min} reps: agrega lastre o usa una variante más difícil.`, ev: 'progresion'})
    : out({dir: 'reps', w: null, reps: goal, why: `Busca ${goal} reps en cada serie.`, ev: 'progresion'});
  if(R[0] < T.lo - (one ? 2 : 0)){ const w = down(top, u, o.t, .95); if(w < top) return out({dir: 'baja', w, reps: T.lo, why: `Te quedaste en ${R[0]} reps y el mínimo es ${T.lo}: baja a ${wt(w, u)} y complétalas.`, ev: 'progresion'}); }
  const s = step(top, u, o.t), up = r1(top + s), full = min >= T.hi, floor = T.rir ? T.rir.lo : 0, easy = !isNaN(rir) && min >= T.lo && rir >= (T.rir ? T.rir.hi : 2) + 2;
  if(full || easy){
    if(o.hold) return out({dir: 'repite', w: top, reps: T.hi, why: 'Tocaba subir, pero hoy vienes cansado: repite el peso y sube la próxima.', ev: 'sueno'});
    if(full && !easy && !isNaN(rir) && rir < floor - .5) return out({dir: 'repite', w: top, reps: T.hi, why: `Llegaste a ${T.hi} reps, pero más cerca del fallo de lo planeado (RIR ${r1(rir)}): repite el peso con ${floor} en reserva.`, ev: 'rir'});
    if(!easy && u !== 'pl' && s / top > .1 && min < T.hi + 2) return out({dir: 'reps', w: top, reps: min + 1, why: `El siguiente peso es ${Math.round(s / top * 100)} % más: llega a ${T.hi + 2} reps antes de subir.`, ev: 'progresion'});
    return out({dir: 'sube', w: up, reps: T.lo, why: easy && !full ? `Te sobraban ~${r1(rir)} reps: sube a ${wt(up, u)}.` : `Completaste ${T.hi} reps en todas las series: sube a ${wt(up, u)}${one ? '' : ` y vuelve a ${T.lo}`}.`, ev: 'progresion'});
  }
  return out({dir: 'reps', w: top, reps: goal, why: `Mismo peso: busca ${goal} reps donde te quedaste en ${min}.`, ev: 'progresion'});
}
/* aplica la sugerencia a una serie de trabajo pendiente: respeta la diferencia entre series (top set y apoyo) */
function applyTo(st, sug, T){
  if(st.t === 'c' || st.t === 'd' || st.u !== sug.u) return st;
  const w = num(st.w), nw = sug.delta && w > 0 ? String(Math.max(0, r1(w + sug.delta))) : st.w;
  const reps = sug.dir === 'reps' ? String(Math.min(Math.max(sug.reps, T.hi), (num(st.reps) || sug.reps - 1) + 1)) : String(sug.reps);
  return {...st, w: nw, reps};
}
/* ajuste dentro de la sesión: después de una serie, qué hacer con las que faltan */
function live(st, T, t){
  const w = num(st.w), reps = num(st.reps), rir = rirOf(st); if(st.t === 'c' || st.t === 'd' || !(w > 0) || st.u === 'indf' || !(reps > 0) || !(T.hi > 0)) return null;
  if(!isNaN(rir) && rir >= (T.rir ? T.rir.hi : 2) + 2 && reps >= T.lo) return {w: r1(w + step(w, st.u, t)), why: `Te sobraban ${rir}: sube la siguiente`};
  if(reps < T.lo - (T.lo === T.hi ? 2 : 0)){ const d = down(w, st.u, t, .92); return d < w ? {w: d, why: `Bajo ${T.lo} reps: baja la siguiente`} : null; }
  return null;
}
/* segundos extra de descanso si perdiste muchas reps con el mismo peso (criterio) */
function extraRest(sets, i){
  const st = sets[i], p = sets.slice(0, i).reverse().find(x => x.t !== 'c' && x.ok); if(!st || !p || st.t === 'c' || st.t === 'd' || p.u !== st.u || num(p.w) !== num(st.w) && st.u !== 'indf') return 0;
  const lost = num(p.reps) - num(st.reps); return lost >= 5 ? 60 : lost >= 3 ? 30 : 0;
}

/* ---- estado del día: sueño (0 mal · 1 regular · 2 bien), agujetas (0 muchas · 1 algo · 2 nada), energía 1–5 ---- */
function readiness(c){
  const s = [[c.sleep, 2, 40], [c.sore, 2, 25], [c.energy ? c.energy - 1 : null, 4, 35]].filter(x => x[0] != null); if(!s.length) return null;
  const score = Math.round(s.reduce((a, [v, m, k]) => a + v / m * k, 0) / s.reduce((a, x) => a + x[2], 0) * 100), lv = score >= 65 ? 'verde' : score >= 40 ? 'amarillo' : 'rojo';
  return {score, lv, cut: lv === 'rojo' ? 1 : 0, hold: lv !== 'verde', text: {verde: 'Entrena como está planeado.', amarillo: 'Mismas series, sin subir cargas y con 1 rep más en reserva.', rojo: 'Una serie menos por ejercicio, sin subir cargas y con 2 reps más en reserva.'}[lv]};
}
/* ---- mesociclo: semanas de carga elegidas + 1 de descarga ---- */
function meso(start, weeks, today){
  const d = x => new Date(x + 'T12:00:00'), wk = Math.floor(Math.round((d(today) - d(start)) / DAY) / 7) + 1; if(!(wk >= 1)) return null;
  const len = Math.max(3, Math.min(8, Math.round(+weeks) || 6)) + 1, week = (wk - 1) % len + 1, deload = week === len;
  return {n: Math.floor((wk - 1) / len) + 1, week, len, deload, push: !deload && week > 2,
    note: deload ? 'Descarga: mitad de series, misma carga, RIR 3–4. Astra ya lo aplica al empezar.' : week <= 2 ? 'Aprende las cargas con el RIR del plan.' : week === len - 1 ? 'La semana más dura: la próxima es descarga.' : 'Sube carga o reps. Las series suben solo en lo que progresa.'};
}
/* ---- arma la sesión de hoy: list = [{sets, t, m, prio, up, ss}] → {n: series por ejercicio (0 = fuera hoy), min, notes} ---- */
const RS = {c: 150, s: 120, i: 90};
function minutes(l){ const E = root.SBLEngine, x = l.filter(e => e.sets > 0); if(E && E.dayMinutes) return E.dayMinutes(x); return Math.round((300 + x.reduce((a, e) => a + e.sets * (40 + (RS[e.t] || 90)) + 60, 0)) / 60); }
function fit(list, o = {}){
  const L = list.map(e => ({...e})), notes = [];
  if(o.deload){ L.forEach(e => { e.sets = Math.max(1, Math.ceil(e.sets / 2)); }); notes.push('Descarga: mitad de series'); }
  else if(o.push){ const c = L.filter(e => e.up && e.sets < 5).sort((a, b) => (b.prio ? 1 : 0) - (a.prio ? 1 : 0)).slice(0, 2); c.forEach(e => { e.sets++; }); if(c.length) notes.push(`+1 serie en ${c.length} que progresa${c.length > 1 ? 'n' : ''}`); }
  if(o.cut){ L.forEach(e => { if(e.sets > 1) e.sets -= o.cut; }); notes.push('−1 serie por ejercicio'); }
  if(o.minutes){ const rank = e => (e.prio ? 0 : e.t === 'c' ? 1 : e.t === 's' ? 2 : 3), before = minutes(L); let g = 0;
    while(minutes(L) > o.minutes && g++ < 200){
      const cut = L.filter(e => e.sets > 2).sort((a, b) => b.sets - a.sets || rank(b) - rank(a))[0]; if(cut){ cut.sets--; continue; }
      const on = L.filter(e => e.sets > 0), rep = e => on.filter(x => x.m && x.m === e.m).length > 1; if(on.length <= 3){ const c = on.filter(e => e.sets > 1).pop(); if(!c) break; c.sets--; continue; }
      on.slice().sort((a, b) => (rep(b) - rep(a)) || rank(b) - rank(a) || L.indexOf(b) - L.indexOf(a))[0].sets = 0;
    }
    const off = L.filter((e, i) => !e.sets && list[i].sets).length; if(minutes(L) < before) notes.push(`~${minutes(L)} min${off ? `, ${off} ejercicio${off > 1 ? 's' : ''} fuera hoy` : ''}`); }
  return {n: L.map(e => e.sets), min: minutes(L), notes};
}

/* ---- por qué se estancó: pts = últimas veces [{rir, sleep, energy, date}], w = {sets, min, max, phase, rir objetivo} ---- */
function plateau(pts, w = {}){
  const out = [], P = pts.slice(-4), rir = avg(P.map(p => p.rir).filter(x => x >= 0)), tired = P.filter(p => p.sleep === 0 || p.energy <= 2).length;
  const days = P.slice(1).map((p, i) => (new Date(p.date) - new Date(P[i].date)) / DAY), gap = avg(days);
  if(tired >= 2) out.push({k: 'recuperacion', t: 'Llegas cansado', fix: `${tired} de tus últimas ${P.length} sesiones fueron con poco sueño o energía baja. Arregla eso antes de cambiar la rutina.`, ev: 'sueno'});
  if(rir >= 3) out.push({k: 'esfuerzo', t: 'Te quedas lejos del fallo', fix: `Terminas con ~${r1(rir)} reps en reserva. Acércate a 1–2 en la última serie.`, ev: 'fallo'});
  if(gap > 9) out.push({k: 'frecuencia', t: 'Pasa mucho tiempo entre sesiones', fix: `Lo haces cada ~${Math.round(gap)} días. Repítelo al menos una vez por semana.`, ev: 'consenso'});
  if(w.sets != null && w.min && w.sets < w.min) out.push({k: 'volumen', t: 'Poco volumen', fix: `${r1(w.sets)} series por semana y tu mínimo es ${w.min}. Suma 1–2 series.`, ev: 'volumen'});
  if(w.sets != null && w.max && w.sets > w.max) out.push({k: 'exceso', t: 'Demasiado volumen', fix: `${r1(w.sets)} series por semana y tu máximo es ${w.max}. Quita 2–3 y mira si rindes más.`, ev: 'masnomejor'});
  if(w.phase === 'deficit') out.push({k: 'deficit', t: 'Estás en déficit', fix: 'En definición, mantener la fuerza ya es ganar. Cuida la proteína y no subas series.', ev: 'deficit'});
  if(!out.length) out.push({k: 'variante', t: 'Cambia el estímulo', fix: 'Sueño, esfuerzo y volumen se ven bien. Prueba otro rango de reps 4–6 semanas o el siguiente ejercicio de su cadena.', ev: 'progresion'});
  return out;
}

/* ---- lecturas del historial ---- */
/* recuperación por músculo: horas desde la última vez y estado orientativo (criterio: 24 h con pocas series, 48 h con 5 o más) */
function recovery(hits, now){ const o = {}; for(const {m, at, sets} of hits){ if(!o[m] || at > o[m].at) o[m] = {at, sets}; else if(at === o[m].at) o[m].sets += sets; }
  for(const x of Object.values(o)){ x.h = Math.max(0, Math.round((now - x.at) / 36e5)); const need = x.sets >= 5 ? 48 : 24; x.pct = Math.min(100, Math.round(x.h / need * 100)); x.st = x.pct >= 100 ? 'listo' : x.pct >= 50 ? 'casi' : 'reciente'; } return o; }
/* recta por mínimos cuadrados: [{x: días, y}] → pendiente por día y valor en x */
function line(pts){ const n = pts.length, mx = avg(pts.map(p => p.x)), my = avg(pts.map(p => p.y)), d = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0); if(n < 2 || !d) return null; const b = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / d; return {b, at: x => my + b * (x - mx)}; }
const dayN = d => Math.round(new Date(d + 'T12:00:00') / DAY);
/* tendencia del peso corporal en 28 días: necesita 4 registros que cubran 10 días */
function bodyTrend(body, today){ const t = dayN(today), P = body.map(b => ({x: dayN(b.date), y: +b.kg})).filter(p => t - p.x <= 28 && p.x <= t).sort((a, b) => a.x - b.x);
  if(P.length < 4 || P[P.length - 1].x - P[0].x < 10) return null; const l = line(P), now = l.at(t), week = l.b * 7; return {now, week, pct: week / now * 100}; }
/* cuándo llegas a una meta de 1RM al ritmo de las últimas 12 semanas */
function goalEta(pts, goal, today){ const t = dayN(today), P = pts.map(p => ({x: dayN(p.date), y: p.rm})).filter(p => p.y > 0 && t - p.x <= 84); const best = Math.max(0, ...pts.map(p => p.rm).filter(x => x > 0)), pct = Math.min(100, Math.round(best / goal * 100));
  if(best >= goal) return {pct: 100, done: true}; const l = P.length >= 4 && P[P.length - 1].x - P[0].x >= 14 ? line(P) : null; if(!l || l.b <= 0) return {pct, weeks: null}; const w = Math.ceil((goal - Math.max(l.at(t), P[P.length - 1].y)) / l.b / 7); return {pct, weeks: w <= 52 ? Math.max(1, w) : null}; }
/* peso raro: ¿confundiste kg y lb, o sobra un dígito? prev en kg */
function odd(prevKg, st){ const kg = toKg(st), w = num(st.w); if(!(prevKg > 0) || !(kg > 0) || st.t === 'c') return null; const q = kg / prevKg; if(q <= 1.4 && q >= .55) return null;
  const alt = st.u === 'kg' ? 'lb' : 'kg', ak = toKg({w, u: alt}); return Math.abs(ak / prevKg - 1) < .15 ? {unit: alt} : q > 1.4 ? {high: true} : null; }
/* mejor peso por rango de repeticiones: 1–3, 4–6, 7–10, 11–15, 16+ */
const BANDS = [[1, 3], [4, 6], [7, 10], [11, 15], [16, 99]];
function bands(list){ return BANDS.map(([a, b]) => { let best = null; for(const {date, sets} of list) for(const st of work(sets)){ const r = num(st.reps), kg = toKg(st); if(r >= a && r <= b && kg > 0 && (!best || kg > best.kg || kg === best.kg && r > best.reps)) best = {kg, reps: r, date}; } return {label: b === 99 ? `${a}+` : `${a}–${b}`, best}; }); }
/* calidad de una sesión: series que cuentan (RIR ≤ 4 o sin anotar), RIR medio y kg por minuto */
function quality(exs, min){ const W = exs.flatMap(e => work(e.sets)), k = W.map(rirOf).filter(x => !isNaN(x)), vol = W.reduce((a, s) => a + (toKg(s) > 0 ? toKg(s) * num(s.reps) : 0), 0);
  return {sets: W.length, eff: W.filter(s => !(rirOf(s) > 4)).length, rir: k.length ? r1(avg(k)) : null, rated: k.length, dens: min > 0 && vol ? Math.round(vol / min) : null}; }
/* calentamiento: aproximaciones en la unidad de la serie, con menos pasos si la carga es ligera o las reps son altas */
function warmup(st, t){ const w = num(st.w); if(!(w > 0) || st.u === 'indf') return []; const heavy = num(st.reps) <= 6, P = t === 'c' ? (heavy ? [[.4, 8], [.6, 5], [.75, 3], [.88, 1]] : [[.5, 8], [.7, 4], [.85, 2]]) : [[.6, 8]];
  const s = st.u === 'pl' ? 1 : st.u === 'lb' ? 5 : 2.5, out = []; for(const [f, r] of P){ const x = r1(Math.round(w * f / s) * s); if(x > 0 && x < w && !out.some(o => o.w === x)) out.push({w: x, r}); } return out; }
/* discos por lado con tu barra; rest = lo que no se puede cargar */
function plates(total, bar, u){ const P = u === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]; let side = (total - bar) / 2; const list = []; for(const p of P) while(side >= p - 1e-9){ list.push(p); side -= p; } return {list, rest: side > 1e-6 ? r1(side * 2) : 0}; }

/* ---- evidencia detrás de cada consejo: qué dice, qué tan sólida es y de dónde sale ----
   src apunta a SBL.SOURCES (AstraTree); s y url van aquí para que Astra la muestre sin internet. ev: A fuerte · B moderada · C emergente */
const pmid = id => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
const EVID = {
  progresion: {t: 'Subir peso o subir reps', ev: 'B', d: 'Progresar con más carga o con más repeticiones dio la misma fuerza y el mismo tamaño muscular. Por eso primero sumas reps y luego kilos.', src: 'chaves2024', s: 'Chaves et al. 2024 · 39 personas, 10 semanas', url: pmid(38286426)},
  rir: {t: 'Tu RIR es confiable', ev: 'C', d: 'En press de banca, personas entrenadas fallaron por menos de 1 repetición al calcular cuántas les sobraban.', src: 'refalo2024rir', s: 'Refalo et al. 2024 · 24 personas', url: pmid(37967832)},
  fallo: {t: 'Qué tan cerca del fallo', ev: 'B', d: 'Terminar más cerca del fallo se asocia con más crecimiento; la fuerza depende menos de eso.', src: 'robinson2024', s: 'Robinson et al. 2024 · metarregresión'},
  sueno: {t: 'Dormir poco baja el rendimiento', ev: 'B', d: 'Dormir 6 h o menos bajó el rendimiento cerca de 7.6 % en promedio, con mucha variación entre estudios.', src: 'craven2022', s: 'Craven et al. 2022 · 69 publicaciones', url: pmid(35708888)},
  pausa: {t: 'Una pausa no borra tu progreso', ev: 'C', d: 'Tras 10 semanas sin entrenar, la fuerza y el tamaño volvieron rápido y el resultado final fue igual al de entrenar sin parar.', src: 'periodic2024', s: 'Halonen et al. 2024 · 42 personas', url: pmid(39364857)},
  mantener: {t: 'Mantener cuesta poco', ev: 'B', d: 'Con un tercio del volumen, los jóvenes conservaron el músculo 32 semanas; los mayores de 60 necesitaron más.', src: 'bickel2011', s: 'Bickel et al. 2011 · 70 personas', url: pmid(21131862)},
  masnomejor: {t: 'Más series no siempre es mejor', ev: 'C', d: 'Subir 30 o 60 % las series semanales no dio más músculo que mantenerlas en 8 semanas. Por eso Astra solo suma series a lo que progresa.', src: 'barsuhn2025', s: 'Barsuhn et al. 2025 · 29 hombres entrenados', url: pmid(39665246)},
  individual: {t: 'Parte de tu propio volumen', ev: 'C', d: 'Subir 20 % sobre las series que ya hacías hizo crecer más el cuádriceps que poner a todos 22 series.', src: 'scarpelli2022', s: 'Scarpelli et al. 2022 · 16 personas', url: pmid(32108724)},
  volumen: {t: 'Cuántas series por semana', ev: 'A', d: 'Más series dan más músculo, pero cada una suma menos que la anterior.', src: 'pelland2025', s: 'Pelland et al. 2025 · metarregresión'},
  consenso: {t: 'Lo que recomienda el ACSM', ev: 'A', d: 'Para fuerza: cargas de 80 % o más, 2–3 series y al menos 2 sesiones por semana. Para músculo: 10 series semanales o más. Llegar al fallo no fue decisivo.', src: 'acsm2026', s: 'ACSM 2026 · 137 revisiones', url: pmid(41843416)},
  reps: {t: 'Cuántas reps salen con cada peso', ev: 'A', d: 'La relación entre reps y porcentaje del 1RM cambia por ejercicio y por persona. Toma la tabla como punto de partida.', src: 'nuzzo2024', s: 'Nuzzo et al. 2024 · 269 estudios', url: pmid(37792272)},
  descarga: {t: 'La descarga es para recuperar', ev: 'C', d: 'Una semana sin entrenar a mitad del programa no dio más músculo y la fuerza subió un poco menos. Aquí la descarga baja series, no las elimina.', src: 'coleman2024', s: 'Coleman et al. 2024 · 9 semanas'},
  superserie: {t: 'Superseries: mismo trabajo, menos tiempo', ev: 'B', d: 'Alternar dos ejercicios ahorra tiempo sin perder adaptaciones claras; se sienten más pesadas.', src: 'zhang2025', s: 'Zhang et al. 2025 · metaanálisis'},
  tiempo: {t: 'Si tienes poco tiempo', ev: 'B', d: 'Prioriza ejercicios compuestos, pocas series duras y superseries.', src: 'iversen2021', s: 'Iversen et al. 2021 · revisión'},
  descanso: {t: 'Descansa lo suficiente', ev: 'B', d: 'Descansar más de 60 segundos dio una ventaja pequeña de músculo; pasar de 90 casi no cambió nada. Para cargas pesadas, 2–3 minutos te dejan rendir más.', src: 'singer2024', s: 'Singer et al. 2024 · metaanálisis'},
  deficit: {t: 'Bajar de peso sin perder músculo', ev: 'C', d: 'Bajar cerca de 0.7 % del peso por semana conservó mejor el músculo que bajar 1.4 %.', src: 'garthe2011', s: 'Garthe et al. 2011 · atletas'},
};
root.SBLCoach = {num, work, rirOf, toKg, e1rm, loadFor, step, target, next, applyTo, live, extraRest, readiness, meso, minutes, fit, plateau, recovery, bodyTrend, goalEta, odd, bands, quality, warmup, plates, EVID, version: '1.0'};
})(typeof window !== 'undefined' ? window : globalThis);
