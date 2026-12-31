/* Crear tu rutina: siete pasos (cuatro esenciales y tres opcionales), escala de especificidad, inventario de máquinas con fotos
   y cambio de ejercicios. Cada respuesta cambia el perfil P y el motor (engine.js) recalcula: aquí no hay reglas de entrenamiento.
   Usa las utilidades de index.html ($, esc, store, toast, paint, tune, P) cuando ya existen. */
(() => {
'use strict';
const E = window.SBLEngine, M = window.SBLMaquinas, MU = E.MUSCLES, PICK = Object.fromEntries(E.PICK.map(x => [x[0], x]));
const STEPS = [
  ['Objetivo', 'Qué buscas y cuánto tiempo llevas entrenando.'],
  ['Especificidad', 'Qué tan detallada es la selección de ejercicios.'],
  ['Semana', 'Días, duración y división muscular.'],
  ['Equipo', 'Dónde entrenas y qué máquinas tienes.'],
  ['Volumen e intensidad', 'Series, esfuerzo, repeticiones y progresión.'],
  ['Énfasis por músculo', 'Más, menos o ninguna serie para cada músculo.'],
  ['Recuperación', 'Lo que cambia cuánto volumen toleras.'],
];
const MAIN = 4, low = s => s.charAt(0).toLowerCase() + s.slice(1), plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const stepOf = () => Math.max(1, Math.min(STEPS.length, +(location.hash.split('/')[1] || 1) || 1));
const here = () => location.hash.slice(1).split('/')[0];
const redraw = () => { const v = here(); if(V[v]) paint(V[v]()); };

/* ---- plan memoizado: varias piezas de la misma pantalla lo piden ---- */
let PK = '', PV = null;
const plan = () => { const k = JSON.stringify(P); if(k !== PK){ PK = k; PV = E.generate(P); } return PV; };
const names = g => new Set(g.days.flatMap(d => d.ex.map(e => e.n)));

/* ---- deslizador: una bolita sobre una línea con paradas. El input nativo queda debajo para teclado y lector de pantalla ---- */
const RAIL = {};
function rail(id, label, stops, i, o = {}){
  RAIL[id] = {stops, o}; const n = stops.length, max = o.max == null ? n - 1 : o.max, s = stops[i];
  return `<div class="rail${o.bars ? ' rail-b' : ''}" data-rail="${id}" style="--n:${n};--i:${i}">
    ${o.hide ? '' : `<div class="rail-t"><label for="rl-${id}">${label}</label><output for="rl-${id}">${esc(s.l)}</output></div>`}
    <div class="rail-g">${o.bars ? `<div class="rail-h" aria-hidden="true">${stops.map((x, k) => `<i class="${k <= i ? 'on' : ''}${k > max ? ' off' : ''}" style="--h:${o.bars[k] == null ? 12 : o.bars[k]}%"></i>`).join('')}</div>` : ''}
      <input type="range" id="rl-${id}" min="0" max="${n - 1}" step="1" value="${i}" aria-label="${esc(label)}" aria-valuetext="${esc(s.l)}">
      <span class="rail-l" aria-hidden="true"><b></b></span><span class="rail-p" aria-hidden="true">${stops.map((x, k) => `<i class="${k > max ? 'off' : ''}"></i>`).join('')}</span><span class="rail-d" aria-hidden="true"></span></div>
    ${o.ends ? `<div class="rail-e" aria-hidden="true"><span>${o.ends[0]}</span><span>${o.ends[1]}</span></div>` : ''}</div>`;
}
function railShow(el, i){ const {stops, o} = RAIL[el.dataset.rail], s = stops[i], inp = el.querySelector('input'), out = el.querySelector('output');
  el.style.setProperty('--i', i); inp.value = i; inp.setAttribute('aria-valuetext', s.l); if(out) out.textContent = s.l;
  el.querySelectorAll('.rail-h i').forEach((b, k) => b.classList.toggle('on', k <= i)); if(o.show) o.show(i); }
function railSet(el, i){ const {stops, o} = RAIL[el.dataset.rail]; if(o.max != null && i > o.max){ i = o.max; toast(o.lock); } railShow(el, i); if(i !== el._from) o.set ? o.set(i) : tune(stops[i].set); }
let drag = null;
const at = ev => { const r = drag.g.getBoundingClientRect(), n = RAIL[drag.el.dataset.rail].stops.length; return Math.max(0, Math.min(n - 1, Math.floor((ev.clientX - r.left) / r.width * n))); };
document.addEventListener('pointerdown', ev => { const g = ev.target.closest && ev.target.closest('.rail-g'); if(!g || ev.button) return; const el = g.closest('.rail');
  drag = {g, el, id: ev.pointerId, x: ev.clientX, was: +el.querySelector('input').value, on: ev.pointerType === 'mouse'}; el._from = drag.was;
  if(drag.on){ ev.preventDefault(); g.querySelector('input').focus({preventScroll: true}); el.classList.add('drag'); railShow(el, at(ev)); } });
document.addEventListener('pointermove', ev => { if(!drag || ev.pointerId !== drag.id) return; if(!drag.on && Math.abs(ev.clientX - drag.x) < 5) return; if(!drag.on){ drag.on = true; drag.el.classList.add('drag'); } railShow(drag.el, at(ev)); });
document.addEventListener('pointerup', ev => { if(!drag || ev.pointerId !== drag.id) return; const i = at(ev), el = drag.el; drag = null; el.classList.remove('drag'); if(el.isConnected) railSet(el, i); });
/* si el dedo iba a desplazar la página, la bolita vuelve a su lugar */
document.addEventListener('pointercancel', ev => { if(!drag || ev.pointerId !== drag.id) return; const {el, was} = drag; drag = null; el.classList.remove('drag'); if(el.isConnected) railShow(el, was); });
document.addEventListener('change', ev => { const el = ev.target.type === 'range' && ev.target.closest('.rail'); if(!el) return; el._from = null; railSet(el, +ev.target.value); });

/* ---- opciones visibles: nada se esconde en un menú ---- */
const opts = (k, legend, list, help) => `<fieldset class="op"><legend>${legend}</legend>${help ? `<p>${help}</p>` : ''}<div>${list.map(([v, l]) => `<label class="op-i"><input type="radio" name="op-${k}" id="op-${k}-${v}" data-p="${k}" value="${v}" ${String(P[k] ?? '') === String(v) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`;
const cards = (k, legend, list, on = String(P[k] ?? '')) => `<fieldset class="oc"><legend class="${legend.startsWith('~') ? 'sr-only' : ''}">${legend.replace('~', '')}</legend><div>${list.map(([v, t, d, tag]) => `<label class="oc-i"><input type="radio" name="oc-${k}" id="oc-${k}-${v}" data-p="${k}" value="${v}" ${on === String(v) ? 'checked' : ''}><span><b>${esc(t)}${tag ? ` <i>${esc(tag)}</i>` : ''}</b><small>${esc(d)}</small></span></label>`).join('')}</div></fieldset>`;
const pick = k => { const [, , label, list, help] = PICK[k]; return opts(k, label, list, help); };
const togg = (attr, list, on) => `<div class="tg">${list.map(([v, l]) => `<button type="button" class="chip" data-${attr}="${v}" aria-pressed="${on(v)}">${esc(l)}</button>`).join('')}</div>`;
const more = (t, sub, body, open) => `<details class="card cr-more" ${open ? 'open' : ''}><summary><b>${t}</b><span class="muted"> (${sub})</span></summary><div class="cr-in">${body}</div></details>`;
const changed = ks => { const n = ks.filter(k => String(P[k] ?? '') !== String(E.DEFAULT_PROFILE[k] ?? '')).length; return n ? plural(n, 'ajustado', 'ajustados') : 'en automático'; };

/* ---- 1. objetivo ---- */
const EXP = [['Menos de 6 meses', 'Todo está en aprender los movimientos: pocos ejercicios, repetidos.'], ['6 meses a 2 años', 'Ya dominas lo básico. Toca volumen suficiente y sobrecarga progresiva.'], ['2 a 5 años', 'Toleras más series y conviene repartirlas mejor.'], ['Más de 5 años', 'El progreso es lento: cuenta el detalle y la recuperación.']];
const expNote = i => { const L = E.LEVELS[i]; return `${EXP[i][1]} Base: ${L.base} series por semana en un músculo grande, dejando ${L.rir[0]} a ${L.rir[1]} repeticiones en reserva.`; };
function s1(){
  const pr = [P.prio, P.prio2].filter(Boolean);
  return `<section class="card">${cards('goal', 'Objetivo', [['hipertrofia', 'Hipertrofia', 'Ganar masa muscular. Repeticiones medias y volumen alto.'], ['mixto', 'Hipertrofia y fuerza', 'Un levantamiento pesado al inicio y el resto para masa muscular.'], ['fuerza', 'Fuerza máxima', 'Cargas altas, pocas repeticiones y menos volumen.']])}</section>
  <section class="card">${rail('level', 'Experiencia entrenando', EXP.map((x, i) => ({l: x[0], set: {level: i}})), +P.level, {show: i => { $('#lv-n').textContent = expNote(i); }})}<p class="muted" id="lv-n">${expNote(+P.level)}</p></section>
  <section class="card"><h2>Músculos prioritarios</h2><p class="muted">Elige hasta dos. El primero recibe 35 % más series; el segundo, 20 % más.</p>${togg('crprio', Object.entries(MU), m => pr.includes(m))}</section>
  <section class="card"><h2>Molestias</h2><p class="muted">Se evitan los ejercicios que más cargan esa zona. Si el dolor persiste, consulta a un profesional.</p>${togg('crpain', Object.entries(E.PAIN).map(([k, z]) => [k, z.name]), k => String(P.pain || '').includes(k))}</section>`;
}

/* ---- 2. especificidad ---- */
let SK = '', SV = [], sT = 0;
const SPEC_K = ['lens', 'rare', 'dif', 'swaps', 'swapsLive', 'planVersion'];
/* cifras reales de cada nivel con el resto de tu perfil. Se calculan una por una para no trabar el teléfono */
function specStats(){
  const base = Object.fromEntries(Object.entries(P).filter(([k]) => !SPEC_K.includes(k))), k = JSON.stringify(base); if(k === SK && SV.length === E.SPEC.length) return; if(k !== SK){ SK = k; SV = []; }
  clearTimeout(sT); const next = () => { if(SK !== k || SV.length >= E.SPEC.length || here() !== 'crear') return; const i = SV.length, g = E.generate({...base, ...E.SPEC[i].set, swaps: {}}), all = g.days.flatMap(d => d.ex), f = E.functionMap(g.days, {lens: 'nicho', level: 3});
    SV.push({ex: names(g).size, fn: f.done, of: f.total, sp: Math.round(all.filter(e => { const L = E.libOf(e.n); return L.z || L.x; }).length / all.length * 100)}); specPaint(); sT = setTimeout(next, 0); }; sT = setTimeout(next, 30);
}
/* escalera fija: representa el grado de especificidad; las cifras medidas van debajo */
const BARS = [20, 34, 49, 65, 82, 100];
const specPaint = () => { const el = $('[data-rail="spec"]'); if(!el) return; specInfo(+el.querySelector('input').value); };
const specHTML = i => { const x = E.SPEC[i], v = SV[i], lock = i > E.specMax(P); return `<p class="sp-n num">Nivel ${i + 1} de ${E.SPEC.length}</p><h2>${esc(x.name)}</h2><p>${esc(x.desc)}</p>
  <dl class="sp-d"><div><dt>Ejercicios distintos</dt><dd>${v ? v.ex : '…'}</dd></div><div><dt>Funciones musculares</dt><dd>${v ? `${v.fn} de ${v.of}` : '…'}</dd></div><div><dt>Especializados</dt><dd>${v ? v.sp + ' %' : '…'}</dd></div></dl>
  <p class="muted fine"><b>Evidencia:</b> ${esc(low(x.ev))}.${lock ? ' Se activa después de tus primeros 6 meses.' : ''}</p>`; };
const specInfo = i => { const o = $('#sp-info'); if(o) o.innerHTML = specHTML(i); };
function s2(){
  const i = Math.min(E.specOf(P), E.specMax(P)), extra = ['curve', 'uni', 'iso', 'lift', 'mount']; specStats();
  return `<section class="card sp">${rail('spec', 'Especificidad de la rutina', E.SPEC.map(x => ({l: x.name, set: x.set})), i, {hide: true, bars: BARS, ends: ['Convencional', 'Máxima especificidad'], max: E.specMax(P), lock: 'En tus primeros 6 meses la escala llega al nivel 3: repetir pocos movimientos te enseña más', show: specInfo})}
    <div id="sp-info" aria-live="polite">${specHTML(i)}</div></section>
  <p class="muted fine">Las cifras se calculan con tus días, tu tiempo y tu equipo. Un nivel más alto no garantiza mejores resultados: ningún ensayo muestra que gane más músculo que lo convencional con las mismas series. Sube cuando ya domines la técnica y quieras precisión. <a href="#miradas">Comparar los criterios</a></p>
  ${more('Criterios de selección', changed(extra), extra.map(pick).join(''))}
  ${more('Ejercicios fijos', (P.fav || []).length ? plural(P.fav.length, 'elegido', 'elegidos') : 'ninguno', favHTML())}`;
}

/* ---- 3. semana ---- */
const MINS = [20, 30, 40, 45, 50, 60, 75, 90, 105, 120, 150, 180];
const near = (l, v) => l.reduce((b, x, i) => Math.abs(x - v) < Math.abs(l[b] - v) ? i : b, 0);
const daysNote = d => ['', 'Una sesión alcanza para mantener; con dos creces más.', 'Suficiente para progresar si cada sesión es completa.', 'Buen punto de partida: cada músculo recibe trabajo 2 o 3 veces.', 'El equilibrio más usado entre volumen y descanso.', 'Sesiones más enfocadas. Pide dormir bien.', 'Volumen alto. Para quien se recupera bien.', 'Solo con sesiones cortas: un día libre suele rendir más.'][d];
/* con división propia, más o menos días agrega o quita del final sin borrar lo armado */
function setDays(i){ const d = i + 1, own = P.mysplit === 'own' && (P.cs || []).length; tune(own ? {days: d, cs: Array.from({length: d}, (_, k) => P.cs[k] || {name: `Día ${k + 1}`, m: ['pecho']})} : {days: d, split: '', mysplit: '', cs: null}); }
function s3(){
  const g = plan(), list = E.splitsFor(P.days), own = P.mysplit === 'own', ex = ['', ...PICK.exn[3].slice(1).map(x => x[0])];
  return `<section class="card">${rail('days', 'Días por semana', [1, 2, 3, 4, 5, 6, 7].map(d => ({l: plural(d, 'día', 'días'), set: {days: d, split: '', mysplit: '', cs: null}})), P.days - 1, {set: setDays, show: i => { $('#dy-n').textContent = daysNote(i + 1); }})}<p class="muted" id="dy-n">${daysNote(P.days)}</p>
    ${rail('min', 'Duración máxima de la sesión', MINS.map(m => ({l: `${m} min`, set: {minutes: m}})), near(MINS, P.minutes))}<p class="muted">Es un tope. Tu plan actual toma unos ${g.summary.minutes} min con calentamiento y descansos.</p></section>
  <section class="card">${cards('mysplit', 'División muscular', [['', 'Automática', P.mysplit ? 'La elige el motor según tus días y tu método.' : `Ahora: ${g.split.name}.`, 'Recomendada'], ...list.map(x => [x.id, x.name.replace(/Full body/g, 'Cuerpo completo'), x.why]), ['own', 'Personalizada', 'Tú decides qué músculos van cada día.']], P.mysplit || '')}${own ? ownSplitHTML(MU) : ''}</section>
  ${more('Uso del tiempo', changed(['exn', 'fill', 'ss']), rail('exn', 'Ejercicios por sesión', ex.map(v => ({l: v ? `${v} ejercicios` : 'Automático', set: {exn: v}})), Math.max(0, ex.indexOf(String(P.exn || '')))) + pick('fill') + opts('ss', 'Superseries de músculos opuestos', [['', 'Solo si no cabe en tu tiempo'], ['1', 'Siempre'], ['0', 'Nunca']], 'Alternas dos ejercicios de músculos opuestos. Ahorra cerca de 35 % del tiempo.'))}`;
}

/* ---- 4. equipo ---- */
const PLACES = [
  ['full', 'Gimnasio completo', 'Máquinas, poleas, barras y mancuernas.', {equip: 'gym', gear: ''}],
  ['basic', 'Gimnasio pequeño', 'Poleas, prensa, extensión y curl femoral, barras y mancuernas.', {equip: 'gym', gear: 'pefcmqbk'}],
  ['home', 'Casa con barra', 'Barra, discos, mancuernas y barra de dominadas.', {equip: 'casa', gear: ''}],
  ['db', 'Casa con mancuernas', 'Mancuernas y un banco.', {equip: 'casa', gear: 'xk'}],
  ['body', 'Peso corporal', 'Sin pesas, con barra de dominadas.', {equip: 'casa', gear: 'xq', prefer: 'corporal'}],
];
const same = (a, b) => [...a].sort().join() === [...b].sort().join();
const place = () => { const g = P.gear || ''; return (PLACES.find(x => x[3].equip === P.equip && (P.equip === 'casa' && !g.includes('x') ? x[0] === 'home' : same(x[3].gear, g))) || [, ])[0] || ''; };
const placeName = () => { const x = PLACES.find(y => y[0] === place()); return x ? x[1] : P.equip === 'casa' ? 'Casa, equipo a medida' : 'Gimnasio, equipo a medida'; };
const HOME = 'bkq', gearOn = k => P.equip === 'casa' ? !(P.gear || '').includes('x') || P.gear.includes(k) : !P.gear || P.gear.includes(k);
const gym = () => window.SBLVistas.gym();
/* foto de la máquina; si no hay una de dominio público, se dice y se enlaza a fotos reales */
function pic(t, big){ const v = M.TYPES[t], ph = M.photo(t); return `<figure class="mp${big ? ' mp-b' : ''}">${ph ? `<img src="img/ex/${ph.id}-0.webp" alt="${esc(v.name)}" loading="lazy" width="480" height="320">${ph.near ? '<figcaption>Foto de una máquina parecida</figcaption>' : ''}` : `<a class="mp-x" href="${M.images(t)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="9" cy="10.500" r="1.600"/><path d="M4 17l5-4 3.500 2.500L16 12l4 4"/></svg><span>Ver fotos en Google</span></a>`}</figure>`; }
const yn = t => { const g = gym(); return `<div class="yn no-print"><button class="chip" data-mq="yes" data-t="${t}" aria-pressed="${g.yes.includes(t)}">La tengo</button><button class="chip" data-mq="no" data-t="${t}" aria-pressed="${g.no.includes(t)}">No la tengo</button></div>`; };
const machine = t => { const v = M.TYPES[t]; return `<article class="mq">${pic(t)}<h3>${esc(v.name)}</h3><p>${esc(v.look)}</p>${v.ex.length ? `<p class="muted">Sirve para: ${v.ex.slice(0, 2).map(n => esc(low(n))).join(', ')}</p>` : ''}${yn(t)}</article>`; };
let AREA = 'pecho';
const inventory = () => { const a = M.AREAS.find(x => x[0] === AREA) || M.AREAS[0], g = gym(); return `${togg('crarea', M.AREAS.map(x => { const n = x[2].filter(t => g.yes.includes(t) || g.no.includes(t)).length; return [x[0], n ? `${x[1]} ${n}/${x[2].length}` : x[1]]; }), k => k === a[0])}<div class="mq-g">${a[2].map(machine).join('')}</div>`; };
/* «¿Tienes esta máquina?»: solo pregunta por lo que tu plan usa hoy */
const LATER = new Set();
function ask(){
  if(P.equip === 'casa') return '';
  const g = plan(), G = gym(), all = M.pending(g.days, G), q = all.filter(x => !LATER.has(x.t)), done = G.yes.length + G.no.length; 
  if(!q.length) return done || all.length ? `<section class="card ask" id="ask-m"><h2>${all.length ? 'Preguntas pendientes' : 'Tu equipo está confirmado'}</h2><p>${all.length ? `Dejaste ${plural(all.length, 'máquina', 'máquinas')} sin responder.` : 'Tienes todas las máquinas que usa tu rutina.'}</p><div class="row no-print">${all.length ? '<button class="btn" data-crask="again">Responder ahora</button>' : ''}<a class="btn" href="#maquinas">Ver mi inventario</a></div></section>` : '';
  const {t, ex} = q[0], v = M.TYPES[t];
  return `<section class="card ask no-print" id="ask-m"><p class="ask-k">Astra pregunta <span class="num">${plural(q.length, 'máquina', 'máquinas')} por confirmar</span></p><h2>¿Tienes esta máquina?</h2>
    <div class="ask-b">${pic(t, 1)}<div><h3>${esc(v.name)}</h3><p>${esc(v.look)}</p><p class="muted">Tu rutina la usa en: ${ex.slice(0, 3).map(n => esc(low(n))).join(', ')}${ex.length > 3 ? ` y ${ex.length - 3} más` : ''}.</p>
      <div class="ask-r"><button class="btn primary" data-crask="yes" data-t="${t}">Sí, la tengo</button><button class="btn" data-crask="no" data-t="${t}">No la tengo</button></div>
      <p class="ask-l"><button class="lk" data-crask="later" data-t="${t}">Responder después</button>${M.photo(t) ? `<a href="${M.images(t)}" target="_blank" rel="noopener">Ver más fotos</a>` : ''}</p></div></div></section>`;
}
function s4(){
  const on = place(), G = gym(), un = unavailState().list, auto = G.auto || [], mine = un.filter(n => !auto.includes(n)), letters = P.equip === 'casa' ? E.GEAR.filter(x => HOME.includes(x[0])) : E.GEAR;
  return `<section class="card"><fieldset class="oc"><legend>Dónde entrenas</legend><div>${PLACES.map(([k, t, d]) => `<label class="oc-i"><input type="radio" name="place" id="place-${k}" data-crplace="${k}" ${on === k ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset></section>
  ${more('Equipo disponible', letters.every(x => gearOn(x[0])) ? 'todo' : `${letters.filter(x => gearOn(x[0])).length} de ${letters.length}`, `<p class="muted">Apaga lo que no hay. La rutina solo usa lo encendido.</p>${togg('crgear', letters.map(([k, l]) => [k, l]), gearOn)}`)}
  ${ask()}
  <section class="card">${opts('prefer', 'Tipo de carga preferido', [['maquinas', 'Máquinas y poleas'], ['poleas', 'Sobre todo poleas'], ['libre', 'Peso libre'], ['corporal', 'Peso corporal'], ['todo', 'Sin preferencia']], 'La hipertrofia es similar con cualquiera. Las máquinas dan estabilidad y permiten llegar al fallo con menos riesgo.')}</section>
  ${mine.length ? `<section class="card"><h2>Ejercicios que descartaste</h2><p class="muted">Toca uno para que vuelva a estar disponible.</p><div class="chips">${mine.map(n => `<button class="chip" data-act="unavail-back" data-n="${esc(n)}">${esc(n)} ✕</button>`).join('')}</div></section>` : ''}
  ${P.equip === 'casa' ? '' : more('Inventario de máquinas', G.yes.length + G.no.length ? `${G.yes.length} sí, ${G.no.length} no` : 'con fotos, por zona', `<p class="muted">Lo que marques como «No la tengo» deja de aparecer en tus rutinas, aquí y en Astra.</p>${inventory()}<p><a href="#maquinas">Identificar una máquina con una foto o buscar por marca</a></p>`)}`;
}

/* ---- 5. volumen e intensidad ---- */
const RIRM = [['cons', 'Conservadora', '1 repetición más en reserva que lo habitual para tu nivel.'], ['std', 'Según tu nivel', 'La recomendada.'], ['fallo', 'Al fallo en monoarticulares', 'Multiarticulares a 1 repetición del fallo; monoarticulares a 0 o 1.']];
function s5(){
  const I = plan().ind, vol = ['mev', 'mav', 'mrv'], spe = ['', '1', '2', '3', '4', '5'], ms = [4, 5, 6, 8], exact = /^[0-4]$/.test(P.rirm);
  return `<section class="card">${cards('school', 'Método de programación', Object.entries(E.SCHOOLS).map(([k, v]) => [k, v.name, v.why, v.tag]))}
    <details class="more" data-lazy="schools"><summary>Comparar los métodos con tus días y minutos</summary><div class="lz"></div></details></section>
  <section class="card">${rail('vol', 'Volumen semanal', [['Mínimo efectivo (MEV)', '25 % menos series. Suficiente para progresar con poco tiempo.'], ['Adaptativo (MAV)', 'El rango recomendado para tu nivel.'], ['Alto, cerca del máximo recuperable (MRV)', '20 % más series. Da más, con rendimientos decrecientes.']].map((x, i) => ({l: x[0], d: x[1], set: {vol: vol[i]}})), Math.max(0, vol.indexOf(P.vol)), {show: i => { $('#vo-n').textContent = RAIL.vol.stops[i].d; }})}<p class="muted" id="vo-n">${['25 % menos series. Suficiente para progresar con poco tiempo.', 'El rango recomendado para tu nivel.', '20 % más series. Da más, con rendimientos decrecientes.'][Math.max(0, vol.indexOf(P.vol))]}</p>
    ${rail('spe', 'Series por ejercicio', spe.map(v => ({l: v ? plural(+v, 'serie', 'series') : 'Automático', set: {spe: v}})), Math.max(0, spe.indexOf(String(P.spe || ''))))}</section>
  <section class="card">${cards('rirm', 'Cercanía al fallo', RIRM)}
    ${rail('rir', 'O fija las repeticiones en reserva (RIR) de todas las series', [{l: 'Sin fijar', set: {rirm: 'std'}}, ...[4, 3, 2, 1, 0].map(n => ({l: `RIR ${n}${n ? '' : ', al fallo'}`, set: {rirm: String(n)}}))], exact ? 5 - +P.rirm : 0)}
    <p class="muted">Tu plan: multiarticulares a RIR ${I.rir[0]}–${I.rir[1]}, monoarticulares a RIR ${I.rirIso[0]}–${I.rirIso[1]}. RIR 2 significa parar cuando aún podrías hacer 2 repeticiones más.</p></section>
  <section class="card">${opts('rep', 'Rango de repeticiones', [['sbl', 'Según el tipo de ejercicio'], ['bajo', '5 a 10'], ['medio', '8 a 15'], ['alto', '12 a 25'], ['propio', 'Escribir el mío']], 'Todos producen hipertrofia si terminas cerca del fallo.')}
    ${P.rep === 'propio' ? `<div class="form">${[['c', 'Multiarticulares'], ['s', 'Monoarticulares en estiramiento'], ['i', 'Monoarticulares en acortamiento']].map(([k, l]) => `<div class="field"><label for="rx-${k}">${l}</label><input class="inp" id="rx-${k}" data-rx="${k}" value="${esc((P.repx || {})[k] || '')}" placeholder="Ej. 6-10" inputmode="text" maxlength="9"></div>`).join('')}</div>` : ''}
    ${pick('rest')}</section>
  ${more('Ejecución y orden', changed(['tmp', 'ord', 'tech']), pick('tmp') + pick('ord') + opts('tech', 'Técnica de intensidad', [['', 'Ninguna'], ['parciales', 'Parciales en estiramiento'], ['myo', 'Myo-reps'], ['drop', 'Drop set']], 'Solo en la última serie de monoarticulares en máquina o polea. No se usa en principiantes.'))}
  ${more('Mesociclo y calentamiento', changed(['meso', 'warm']), rail('meso', 'Semanas antes de la descarga', ms.map(n => ({l: `${n} semanas`, set: {meso: n}})), near(ms, +P.meso || 6)) + opts('warm', 'Calentamiento', [['1', 'Incluir general y series de aproximación'], ['', 'No incluir']]))}`;
}

/* ---- 6. énfasis por músculo ---- */
const LV = [['no', 'Sin trabajo directo'], ['mant', 'Mantenimiento'], ['menos', 'Volumen reducido'], ['', 'Normal'], ['mas', 'Énfasis'], ['max', 'Énfasis alto']], LVX = [['no', 'No incluir'], ['', 'Automático'], ['mant', 'Mínimo'], ['mas', 'Incluir'], ['max', 'Énfasis']];
function setMus(m, o){ const u = {...((P.mus || {})[m] || {}), ...o}, all = {...P.mus}; if(u.lv || u.n || u.f) all[m] = u; else delete all[m]; tune({mus: all}); }
function s6(){
  const g = plan(), row = ([m, n]) => { const x = E.EXTRA_MUSCLES.includes(m), u = (P.mus || {})[m] || {}, c = g.coverage[m], L = x ? LVX : LV, A = (P.fn || []).filter(id => E.ACTIONS.some(a => a.id === id && a.m === m)).length, acts = E.ACTIONS.filter(a => a.m === m);
    return `<li class="em">${rail('m-' + m, n, L.map(([v, l]) => ({l, set: {}})), L.findIndex(y => y[0] === (u.lv || '')), {set: i => setMus(m, {lv: L[i][0]})})}
      <details class="more"><summary>${c && c.own ? `${plural(c.own, 'serie directa', 'series directas')} por semana en ${esc(low(n))}` : `Sin trabajo directo de ${esc(low(n))}`}${u.n || u.f || A ? ' <b>(a medida)</b>' : ''}</summary>
        <div class="em-x"><div class="field"><label for="mn-${m}">Series exactas por semana</label><input class="inp" id="mn-${m}" type="number" min="1" max="40" inputmode="numeric" data-mus="${m}" data-mk="n" value="${u.n || ''}" placeholder="Automático"></div>
        <fieldset class="op"><legend>Días por semana</legend><div>${['', 1, 2, 3, 4, 5, 6, 7].filter(d => d === '' || d <= P.days).map(d => `<label class="op-i"><input type="radio" name="mf-${m}" id="mf-${m}-${d}" data-mus="${m}" data-mk="f" value="${d}" ${String(u.f || '') === String(d) ? 'checked' : ''}><span>${d || 'Automático'}</span></label>`).join('')}</div></fieldset>
        ${acts.length ? `<fieldset class="fnp"><legend>Funciones que quieres incluir</legend>${acts.map(a => `<label class="gear-ck"><input type="checkbox" id="fn-${a.id}" data-fnp="${a.id}" ${(P.fn || []).includes(a.id) ? 'checked' : ''}> <span>${esc(a.name)} <small class="muted">${esc(a.region)}</small></span></label>`).join('')}</fieldset>` : ''}</div></details></li>`; };
  const all = Object.entries(MU), n = Object.keys(P.mus || {}).length + (P.fn || []).length;
  return `<section class="card"><p class="muted">Desliza a la derecha para dar más series a un músculo y a la izquierda para quitarle. Abre cada uno para fijar series, días o funciones.</p>${n ? '<div class="row"><button class="btn sm" data-cr="mus0">Volver todo a normal</button></div>' : ''}<ul class="ems">${all.filter(([m]) => !E.EXTRA_MUSCLES.includes(m)).map(row).join('')}</ul></section>
  <section class="card"><h2>Músculos accesorios</h2><p class="muted">Suelen trabajar de forma indirecta. Inclúyelos si quieres series propias.</p><ul class="ems">${all.filter(([m]) => E.EXTRA_MUSCLES.includes(m)).map(row).join('')}</ul></section>`;
}

/* ---- 7. recuperación ---- */
function s7(){
  const I = plan().ind;
  return `<section class="card">${opts('age', 'Edad', [[18, 'Menos de 30'], [35, '30 a 49'], [55, '50 a 64'], [70, '65 o más']].map(x => x))}
    ${opts('sleep', 'Sueño por noche', [[8, '7 a 9 h'], [6.5, '6 a 7 h'], [5.5, 'Menos de 6 h']])}
    ${opts('stress', 'Estrés', [[1, 'Bajo'], [2, 'Medio'], [3, 'Alto']])}
    ${opts('phase', 'Fase de alimentación', [['mantener', 'Mantenimiento'], ['superavit', 'Superávit calórico'], ['deficit', 'Déficit calórico']])}
    ${opts('sore', '¿Llegas con dolor muscular a la siguiente sesión?', [['no', 'No'], ['si', 'Sí, seguido']])}</section>
  <section class="card"><h2>Efecto en tu volumen</h2>${I.factors.length ? `<ul class="cr-fx">${I.factors.map(([t, x]) => `<li><span>${esc(t)}</span><b class="num">${x > 1 ? '+' : '−'}${Math.round(Math.abs(1 - x) * 100)} %</b></li>`).join('')}</ul><p>Entrenas con el <b>${Math.round(I.mult * 100)} %</b> del volumen base de tu nivel.</p>` : '<p>Sin ajustes: entrenas con el volumen base de tu nivel.</p>'}</section>`;
}
/* los perfiles guardados pueden traer edad 25 o sueño 7: se marca la opción que les corresponde */
const snap = () => { const o = {}; if(![18, 35, 55, 70].includes(+P.age)) o.age = +P.age >= 65 ? 70 : +P.age >= 50 ? 55 : +P.age >= 30 ? 35 : 18; if(![8, 6.5, 5.5].includes(+P.sleep)) o.sleep = +P.sleep >= 7 ? 8 : +P.sleep >= 6 ? 6.5 : 5.5; Object.assign(P, o); };

/* ---- resumen y vista previa ---- */
const DO = [s1, s2, s3, s4, s5, s6, s7];
const preview = g => `<div class="pv">${g.days.map((d, i) => `<section><h3><span class="num">${i + 1}</span> ${esc(d.name)} <small>${d.min} min</small></h3><ul>${d.ex.map(e => `<li><span>${esc(e.n)}</span><b class="num">${e.sets}×${esc(e.reps)}</b></li>`).join('')}</ul></section>`).join('')}</div>`;
const steps = n => { const it = (i, cls = '') => `<li class="${cls}"><a href="#crear/${i}" ${i === n ? 'aria-current="step"' : ''}><span class="num">${i}</span>${STEPS[i - 1][0]}</a></li>`; return `<nav class="cr-s" aria-label="Pasos"><ol>${STEPS.map((_, i) => it(i + 1, i + 1 < n && i < MAIN ? 'ok' : i >= MAIN ? 'opt' : '')).join('')}</ol></nav>`; };
function crear(){
  snap(); const n = stepOf(), g = plan(), S = g.summary, last = n === MAIN, opt = n > MAIN;
  return `<div class="cr-h"><p class="muted num">${opt ? 'Ajuste opcional' : `Paso ${n} de ${MAIN}`}</p><h1>${STEPS[n - 1][0]}</h1><p class="lead">${STEPS[n - 1][1]}</p></div>
  ${steps(n)}
  <div class="two cr"><div class="col">${DO[n - 1]()}
    ${last ? `<section class="card cr-end"><h2>Tu rutina ya está lista</h2><p class="muted">Puedes verla ahora o afinarla. Todo se guarda al momento y se puede cambiar después.</p><div class="row"><a class="btn primary" href="#programa" data-cr="done">Ver mi rutina</a></div><nav class="cf">${STEPS.slice(MAIN).map((s, i) => `<a href="#crear/${MAIN + 1 + i}"><span><b>${s[0]}</b><small>${s[1]}</small></span></a>`).join('')}</nav></section>` : ''}
  </div><aside class="col side5" aria-label="Vista previa"><section class="card"><h2>Vista previa</h2>${preview(g)}</section></aside></div>
  <div class="cr-bar no-print" id="cr-bar"><button class="cr-sum" data-cr="preview" aria-label="Ver la vista previa de la rutina"><b class="num">${S.sets} series, ${S.minutes} min</b><small>Ver vista previa</small></button>
    ${n > 1 ? `<a class="btn" href="#crear/${n - 1}" aria-label="Paso anterior">Atrás</a>` : ''}${opt || last ? '<a class="btn primary" href="#programa" data-cr="done">Ver mi rutina</a>' : `<a class="btn primary" href="#crear/${n + 1}">Siguiente</a>`}</div>`;
}

/* ---- configuración visible en «Tu rutina» ---- */
const setup = () => { const G = gym(), i = Math.min(E.specOf(P), E.specMax(P)), nm = Object.keys(P.mus || {}).length + (P.fn || []).length, pr = [P.prio, P.prio2].filter(Boolean).map(m => MU[m]), g = plan();
  const rows = [
    `${({hipertrofia: 'Hipertrofia', mixto: 'Hipertrofia y fuerza', fuerza: 'Fuerza máxima'})[P.goal]}, ${low(EXP[+P.level][0])}${pr.length ? `. Prioridad: ${pr.join(' y ').toLowerCase()}` : ''}`,
    `Nivel ${i + 1} de ${E.SPEC.length}: ${low(E.SPEC[i].name)}<span class="pips" aria-hidden="true">${E.SPEC.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span>`,
    `${plural(+P.days, 'día', 'días')}, hasta ${P.minutes} min. ${esc(g.split.name.replace(/Full body/g, 'Cuerpo completo'))}`,
    `${placeName()}${G.yes.length + G.no.length ? `. ${plural(G.yes.length, 'máquina confirmada', 'máquinas confirmadas')}, ${G.no.length} sin acceso` : ''}`,
    `${esc(E.SCHOOLS[P.school] ? E.SCHOOLS[P.school].name : E.SCHOOLS.sbl.name)}`,
    nm ? plural(nm, 'ajuste', 'ajustes') : 'Sin ajustes',
    g.ind.factors.length ? `${Math.round(g.ind.mult * 100)} % del volumen base` : 'Sin ajustes'];
  return `<section class="card no-print" id="config"><h2>Configuración</h2><nav class="cf">${STEPS.map((s, k) => `<a href="#crear/${k + 1}"><span><b>${s[0]}</b><small>${rows[k]}</small></span></a>`).join('')}</nav>
    <div class="row"><button class="btn sm" data-act="seed">Generar otra versión</button>${P.seed ? '<button class="btn ghost sm" data-act="seed0">Volver a la original</button>' : ''}${tuned() ? '<button class="btn ghost sm" data-act="untune">Quitar ajustes finos</button>' : ''}</div></section>`; };

/* ---- cambiar un ejercicio o avisar que falta su máquina ---- */
const dlg = document.createElement('dialog'); dlg.className = 'sw'; dlg.setAttribute('aria-labelledby', 'sw-t'); document.body.appendChild(dlg);
let W = null;
dlg.addEventListener('close', () => { dlg.innerHTML = ''; W = null; });
const snapAll = () => JSON.stringify({gym: gym(), un: unavailState().list, profile: P}), undoAll = s => { const o = JSON.parse(s); store.set('gym', o.gym); setUnavail(o.un); setProfile(o.profile); redraw(); };
/* alternativas ordenadas por lo que comparten con el ejercicio: función, patrón y tipo; después, su puntaje */
function options(n, key){ const g = plan(), day = g.days[+key.split('-')[0]], used = new Set(day.ex.map(e => e.n)), L = E.libOf(n), ok = E.allowedFor(P), acts = new Set(E.actionsOf(n).map(a => a.id || a)), pat = E.patternOf(n), G = gym();
  return E.LIB.filter(e => e.m === L.m && e.n !== n && !used.has(e.n) && ok(e)).map(e => { const sh = E.actionsOf(e.n).filter(a => acts.has(a.id || a)).length, gr = M.requirements(e).groups; return {e, sh, own: gr.length && gr.every(x => x.some(t => G.yes.includes(t))), k: (sh ? 100 : 0) + (pat && E.patternOf(e.n) === pat ? 60 : 0) + (e.t === L.t ? 30 : 0) + E.score(e).score / 5 - (e.z || e.x ? 15 : 0)}; }).sort((a, b) => b.k - a.k); }
const thumb = n => { const ph = window.SBLPhotos && SBLPhotos.photoOf(n); return ph ? `<img src="img/ex/${ph}-0.webp" alt="" loading="lazy" width="96" height="64">` : '<span class="sw-x" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10"/></svg></span>'; };
/* qué hace falta, con el nombre de la máquina en vez de la categoría general */
const needs = e => { const g = P.equip === 'casa' ? [] : M.requirements(e).groups; return g.length ? g.map(x => { const l = M.clear(x), y = gym(); return M.TYPES[l.find(t => y.yes.includes(t)) || l.find(t => !y.no.includes(t)) || l[0]].name; }).join(' y ') : E.requirements(e).label; };
function dlgHTML(){
  const {n, key, all, gone, now} = W, L = E.libOf(n), list = options(now || n, key), show = all ? list : list.slice(0, 6), ar = M.AREAS.filter(a => a[2].some(t => M.TYPES[t].m.includes(L.m) && !M.VAGUE.has(t))), G = gym();
  const near = [...new Set(ar.flatMap(a => a[2]))].filter(t => M.TYPES[t].m[0] === L.m && !(gone || []).includes(t));
  return `<div class="dlg-h"><h2 id="sw-t">${gone ? 'Sin esa máquina' : `Cambiar ${esc(low(n))}`}</h2><button class="x" data-dlg-x aria-label="Cerrar">✕</button></div><div class="sw-b">
    ${gone ? `<p>${gone.length ? `Quedó anotado que no tienes: ${gone.map(t => `<button class="chip" data-sw="have" data-t="${t}">${esc(M.TYPES[t].name)} ✕</button>`).join(' ')}` : `<b>${esc(n)}</b> no volverá a aparecer en tus rutinas.`}${gone.length > 1 ? ' Toca la que sí tengas.' : ''}</p>
      ${now ? `<div class="sw-n">${thumb(now)}<div><small>En su lugar quedó</small><b>${esc(now)}</b><small>${esc(needs(E.libOf(now)))}</small></div></div>` : `<p>No queda otro ejercicio de ${esc(MU[L.m].toLowerCase())} con tu equipo actual.</p>`}` : `<p class="muted">${esc(MU[L.m])}. Primero salen los que trabajan la misma función.</p>`}
    ${list.length ? `<h3>${gone ? 'O elige otra opción' : 'Alternativas'}</h3><ul class="sw-l">${show.map(({e, sh, own}) => `<li>${thumb(e.n)}<div><b>${esc(e.n)}</b><small>${esc(needs(e))}</small>${sh || own ? `<small class="ok">${[sh ? 'Misma función' : '', own ? 'Máquina confirmada' : ''].filter(Boolean).join('. ')}</small>` : ''}</div><button class="btn sm" data-sw="use" data-n="${esc(e.n)}" aria-label="Usar ${esc(e.n)}">Usar</button></li>`).join('')}</ul>${list.length > show.length ? `<button class="btn" data-sw="all">Ver ${list.length - show.length} más</button>` : ''}` : ''}
    ${P.equip !== 'casa' && near.length ? `<h3>Máquinas para ${esc(MU[L.m].toLowerCase())}: ¿cuáles tienes?</h3><div class="mq-g">${near.map(machine).join('')}</div>` : ''}
    ${gone ? '' : `<p><button class="lk" data-sw="never">No volver a proponer ${esc(low(n))}</button></p>`}</div>
    <div class="sw-f">${gone ? '<button class="btn" data-sw="undo">Deshacer</button>' : ''}<button class="btn primary" data-dlg-x>${gone ? 'Listo' : 'Dejar como está'}</button></div>`;
}
const dlgDraw = () => { const b = dlg.querySelector('.sw-b'), y = b ? dlg.scrollTop : 0; dlg.innerHTML = dlgHTML(); dlg.scrollTop = y; };
const open = () => { dlgDraw(); if(!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const after = (before, key, m) => { const g = plan(), add = [...names(g)].filter(x => !before.has(x)), [d, e] = key.split('-').map(Number), here5 = g.days[d] && g.days[d].ex[e]; return here5 && add.includes(here5.n) && here5.m === m ? here5.n : add.find(x => E.libOf(x).m === m) || (here5 && here5.m === m ? here5.n : ''); };
/* un cambio hecho a mano que ya no se puede hacer se quita; los demás se conservan */
const cleanSwaps = () => { const ok = E.allowedFor(P), s = Object.fromEntries(Object.entries(P.swaps || {}).filter(([, n]) => ok(E.libOf(n)))); if(Object.keys(s).length !== Object.keys(P.swaps || {}).length) setProfile({...P, swaps: s}); };
function swap(n, key){ W = {n, key, before: snapAll()}; open(); }
function missing(n, key){
  const L = E.libOf(n), had = names(plan()), G = gym(), grp = P.equip === 'casa' ? null : M.requirements(L).groups[0]; W = {n, key, before: snapAll(), gone: []};
  if(grp){ W.gone = M.clear(grp).filter(t => !G.no.includes(t)); G.yes = G.yes.filter(t => !grp.includes(t)); G.no = [...new Set([...G.no, ...grp])]; window.SBLVistas.setGym(G); }
  if(E.allowedFor(P)(L)){ W.gone = []; setUnavail([...unavailState().list, n]); }
  cleanSwaps(); W.now = after(had, key, L.m); redraw(); open();
}
/* inventario: guarda, dice qué cambió en la rutina y permite deshacer */
function mark(t, v){ const was = snapAll(), had = names(plan()), G = gym(), o = v === 'yes' ? 'no' : 'yes', on = G[v].includes(t); G[v] = G[v].filter(x => x !== t).concat(on ? [] : t); G[o] = G[o].filter(x => x !== t); window.SBLVistas.setGym(G); cleanSwaps();
  const now = names(plan()), out = [...had].filter(x => !now.has(x)), add = [...now].filter(x => !had.has(x));
  if(v === 'no' && !on) toastUndo(out.length ? `Sale ${low(out[0])}${add.length ? ` y entra ${low(add[0])}` : ''}${out.length > 1 ? `. ${out.length} cambios` : ''}` : 'Anotado. Tu rutina no cambia', () => undoAll(was)); }

document.addEventListener('click', ev => {
  const b = ev.target.closest('button, a[data-cr]'); if(!b) return; const d = b.dataset;
  if(d.crprio){ let l = [P.prio, P.prio2].filter(Boolean); if(l.includes(d.crprio)) l = l.filter(x => x !== d.crprio); else if(l.length > 1) return toast('Elige hasta dos. Quita uno para cambiarlo'); else l.push(d.crprio); tune({prio: l[0] || '', prio2: l[1] || ''}); }
  else if(d.crpain){ const s = String(P.pain || ''); tune({pain: s.includes(d.crpain) ? s.replace(d.crpain, '') : s + d.crpain}); }
  else if(d.crgear){ const k = d.crgear, home = P.equip === 'casa', set = (home ? E.GEAR.filter(x => HOME.includes(x[0])) : E.GEAR).map(x => x[0]).filter(x => gearOn(x) !== (x === k)); tune({gear: home ? (set.length === HOME.length ? '' : 'x' + set.join('')) : set.length === E.GEAR.length ? '' : set.join('') || 'x'}); }
  else if(d.crarea){ AREA = d.crarea; redraw(); }
  else if(d.crask){ if(d.crask === 'again') LATER.clear(); else if(d.crask === 'later') LATER.add(d.t); else mark(d.t, d.crask); redraw(); }
  else if(d.crswap) swap(d.n, d.crswap); else if(d.crno) missing(d.n, d.crno);
  else if(d.cr === 'mus0'){ const was = {mus: P.mus, fn: P.fn}; tune({mus: {}, fn: []}); toastUndo('Énfasis en normal', () => tune(was)); }
  else if(d.cr === 'done') store.set('profile', P);
  else if(d.cr === 'preview'){ dlg.innerHTML = `<div class="dlg-h"><h2 id="sw-t">Vista previa</h2><button class="x" data-dlg-x aria-label="Cerrar">✕</button></div><div class="sw-b">${preview(plan())}</div>`; dlg.showModal(); dlg.scrollTop = 0; }
  else if(d.sw){
    if(d.sw === 'all'){ W.all = true; dlgDraw(); }
    else if(d.sw === 'undo'){ undoAll(W.before); dlg.close(); toast('Se deshizo el cambio'); }
    else if(d.sw === 'never'){ missingOnly(W.n, W.key); }
    else if(d.sw === 'have'){ const G = gym(); G.no = G.no.filter(t => t !== d.t); G.yes = [...new Set([...G.yes, d.t])]; window.SBLVistas.setGym(G); W.gone = W.gone.filter(t => t !== d.t); const g = plan(), [i, j] = W.key.split('-').map(Number), e = g.days[i] && g.days[i].ex[j]; W.now = e ? e.n : ''; redraw(); if(W.gone.length) dlgDraw(); else { dlg.close(); toast('Anotado: sí la tienes'); } }
    else if(d.sw === 'use'){ const n = d.n, [i, j] = W.key.split('-').map(Number), m = E.libOf(n).m; let key = W.key; const g0 = plan(), e0 = g0.days[i].ex[j];
      if(!e0 || e0.m !== m){ const k = g0.days[i].ex.find(e => e.m === m); if(k) key = k.swapKey; } /* la posición pudo moverse al cambiar el equipo */
      const was = W.before; setProfile({...P, swaps: {...P.swaps, [key]: n}}); if(names(plan()).has(n)){ dlg.close(); redraw(); toastUndo(`Ahora usas ${low(n)}`, () => undoAll(was)); } else { const s = {...P.swaps}; delete s[key]; setProfile({...P, swaps: s}); toast('No cabe en ese día. Elige otro'); } } }
});
function missingOnly(n, key){ const had = names(plan()), m = E.libOf(n).m; W.gone = []; setUnavail([...unavailState().list, n]); cleanSwaps(); W.now = after(had, key, m); redraw(); open(); }
document.addEventListener('change', ev => { const k = ev.target.dataset.crplace; if(!k) return; const s = PLACES.find(x => x[0] === k)[3]; tune({prefer: P.prefer === 'corporal' ? 'maquinas' : P.prefer, ...s}); });

window.SBLCrear = {STEPS, view: crear, setup, ask, rail, plan, redraw, pic, machine, mark, inventory, specHTML, place, dlg, dlgDraw, isOpen: () => dlg.open && !!W};
})();
