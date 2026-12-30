/* Vistas nuevas: rutina enfocada, etapas, guías de nicho y máquinas. Usan las utilidades de index.html cuando ya existen. */
(() => {
'use strict';
const E = window.SBLEngine, MU = E.MUSCLES, X = window.SBLEtapas, N = window.SBLNicho, M = window.SBLMaquinas;
const $1 = s => document.querySelector(s), ex = n => `<a href="#biblioteca/ex-${slug(n)}">${esc(n)}</a>`;
const chips = (attr, list, on) => `<div class="chips">${list.map(([v, l]) => `<button class="chip" ${attr}="${esc(v)}" aria-pressed="${on(v)}">${esc(l)}</button>`).join('')}</div>`;

/* ---- etapa ---- */
const stage = () => X.of((store.get('etapa', null) || {}).id);
function etapas(){
  const s = store.get('etapa', null), cur = stage(), a = Object.assign({}, X.DEFAULTS, {t: X.timeFrom(astraSessions().map(z => z.date || z.at || z.start))}, QA || (s && s.a) || {}), prev = X.place(a);
  const card = e => `<article class="card et ${cur && cur.id === e.id ? 'et-on' : ''}" id="etapa-${e.id}"><div class="row"><span class="et-n num">${e.id}</span><div style="flex:1;min-width:0"><h3>${esc(e.name)}</h3><p class="muted">${esc(e.when)}</p></div></div>
    <ul class="apply">${e.aims.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p><b>Todavía no:</b> ${esc(e.avoid.charAt(0).toLowerCase() + e.avoid.slice(1))}</p><p><b>Pasas a la siguiente cuando:</b> ${esc(e.next.charAt(0).toLowerCase() + e.next.slice(1))}</p>
    <div class="row no-print">${e.links.map(l => `<a class="btn" href="#${l}">${esc(linkName(l))}</a>`).join('')}${cur && cur.id === e.id ? '' : `<button class="btn" data-et="${e.id}">Esta es la mía</button>`}</div></article>`;
  return `<h1>Tu etapa</h1><p class="muted">Quince etapas, del primer día al atleta que pone a prueba ideas. Elegir una etapa cambia el orden de lectura. Para cambiar tu rutina, revisa y acepta la propuesta por separado.</p>
  <section class="card" id="et-q">${X.QUESTIONS.map(([k, q, o]) => `<fieldset class="pick"><legend>${esc(q)}</legend>${chips('data-etq', o.map((l, i) => [k + i, l]), v => v === k + a[k])}</fieldset>`).join('')}
    <div class="et-res"><div><span class="muted">Te toca la etapa ${prev.id} de 15</span><b>${esc(prev.name)}</b></div><button class="btn primary" data-et="${prev.id}" data-q>Usar para leer</button></div></section>
  ${cur ? `<h2>Tu etapa de lectura</h2>${card(cur)}${stagePlan(cur)}` : ''}<h2>Las quince</h2><div class="crgrid">${X.STAGES.filter(e => !cur || e.id !== cur.id).map(card).join('')}</div>
  <p class="muted">Los límites entre etapas son criterio de entrenador. Ningún estudio los define.</p>`;
}
let QA = null;
const linkName = l => { const [k, a] = l.split('/'); return a === 'cuello' ? 'Rutina de cuello' : a === 'no-verificadas' ? 'Guías no verificadas' : a === 'volumen' ? 'Volumen' : (SECTIONS.find(s => s[0] === k) || [, k])[1]; };
function stagePlan(e){
  const ST = window.SBLStart, before = E.generate(P), next = E.generate(ST.proposal(P, e)), prev = store.get('plan-prev', null);
  const summary = g => `${esc(ST.active(g.profile).short)}, mirada ${esc(E.LENSES[g.lens].name)}, ${g.summary.sets} series semanales y unos ${g.summary.minutes} min por sesión`;
  return `<section class="card"><h2>Plan activo · versión ${P.planVersion}</h2><p>${summary(before)}.</p>
    ${+P.level === e.level && P.lens === e.lens ? '' : `<p>Si aplicas la propuesta de esta etapa, quedaría así. ${summary(next)}. Pueden cambiar ejercicios y esfuerzo. Conservamos tus sustituciones y solo aplicamos las compatibles con la nueva posición y tus restricciones.</p>
    <button class="btn primary" data-et-apply="${e.id}">Aplicar al entrenamiento</button>`}
    ${prev && prev.version === P.planVersion ? '<button class="btn" data-et-undo>Deshacer cambio de plan</button>' : ''}</section>`;
}
function setStage(id, answers){ const e = X.of(+id); if(!e) return;
  if(store.set('etapa', {id: e.id, a: answers || (store.get('etapa', null) || {}).a || null})) QA = null;
}


/* ---- rutina enfocada ---- */
const GROUP = [['Torso', ['pecho', 'dorsales', 'espalda-media', 'deltoides', 'biceps', 'triceps', 'antebrazo']], ['Pierna y abdomen', ['cuadriceps', 'isquios', 'gluteos', 'aductores', 'pantorrillas', 'abdomen']], ['Lo que casi nadie entrena', ['cuello', 'manguito', 'serrato', 'cadera', 'erectores']]];
let F = null;
const fState = () => F || (F = Object.assign({ms: [], days: 3, min: 30}, store.get('foco', null) || {}));
/* «rutina de cuello 3 días 20 min» → músculos, días y minutos */
const ALIAS = {cuello: /cuello|neck/, pecho: /pecho|pectoral/, dorsales: /dorsal|\blats?\b/, 'espalda-media': /espalda|trapecio|romboide/, deltoides: /hombro|deltoide/, biceps: /b[ií]ceps|\bbrazos?\b/, triceps: /tr[ií]ceps|\bbrazos?\b/, antebrazo: /antebrazo|agarre|mu[ñn]eca/, cuadriceps: /cu[aá]driceps|cuads?/, isquios: /isquio|femoral/, gluteos: /gl[uú]teo/, aductores: /aductor/, pantorrillas: /pantorrilla|gemelo|s[oó]leo|tibial/, abdomen: /abdomen|\babs?\b|oblicuo/, manguito: /manguito|rotador(es)? del hombro/, serrato: /serrato/, cadera: /rotadores de (la )?cadera|psoas/, erectores: /erector|lumbar|espalda baja/};
function parse(t){ t = String(t || '').toLowerCase(); let ms = Object.keys(ALIAS).filter(m => ALIAS[m].test(t)); if(/espalda baja/.test(t)) ms = ms.filter(m => m !== 'espalda-media'); if(!ms.length) return null;
  const d = /(\d)\s*(d[ií]as?|veces|x\s*semana)/.exec(t), n = /(\d{2,3})\s*(m\b|min)/.exec(t); return {ms: ms.slice(0, 4), days: d ? +d[1] : 0, min: n ? +n[1] : 0}; }
function enfoque(){
  const f = fState(), r = f.ms.length ? E.focus(P, f.ms, {days: f.days, minutes: f.min}) : null, plan = r && r.days ? E.custom(P, r.days, r.name) : null, q = String(f.q || '');
  return `<h1>Rutina por músculo</h1>${window.SBLDesigner.modes('enfoque')}<p class="lead">Elige de uno a cuatro. La rutina sale al instante.</p>
  <section class="card no-print"><form data-foco-form class="row"><input class="inp" name="q" value="${esc(q)}" placeholder="Escríbelo: cuello 3 días 20 min" aria-label="Escribe qué quieres entrenar" style="flex:1;min-width:200px"><button class="btn">Armar</button></form>
    <details class="foco-m" ${!f.ms.length || f.open ? 'open' : ''}><summary>${f.ms.length ? `${esc(f.ms.map(m => MU[m]).join(', '))}. <span>Cambiar o sumar otro</span>` : 'Elige el músculo'}</summary>${GROUP.map(([g, l]) => `<fieldset class="pick"><legend>${g}</legend>${chips('data-foco', l.map(m => [m, MU[m]]), m => f.ms.includes(m))}</fieldset>`).join('')}</details>
    <div class="foco-2"><fieldset class="pick"><legend>Días por semana</legend>${chips('data-focod', [1, 2, 3, 4, 5, 6].map(d => [d, d]), d => d === f.days)}</fieldset><fieldset class="pick"><legend>Minutos por sesión</legend>${chips('data-focot', [10, 15, 20, 30, 45, 60].map(d => [d, d]), d => d === f.min)}</fieldset></div></section>
  <div id="foco-out" aria-live="polite">${!r ? '<p class="muted">Toca un músculo para ver la rutina.</p>' : r.error ? `<section class="card"><h2>No se pudo armar</h2><p>${esc(r.error)} Cambia el equipo o las molestias en <a href="#programa">Tu rutina</a>.</p></section>` : `<section class="card"><div class="row"><h2 style="flex:1 1 200px;margin:0">${esc(r.name)}</h2><span class="muted num">${Object.values(r.sets).reduce((a, b) => a + b, 0)} series por semana, unos ${r.minutes} min</span></div>
    <div class="foco-d">${plan.days.map(d => `<div><h3>${esc(d.name)}</h3><ol>${d.ex.map(e => `<li>${ex(e.n)}<small>${e.sets} × ${esc(e.reps)}${/isom[eé]tric/i.test(e.n) ? ' s' : ''}, ${esc(e.rir)}, descansa ${esc(e.rest)}</small></li>`).join('')}</ol></div>`).join('')}</div>
    <div class="row no-print"><button class="btn primary" data-foco-do="save">Guardar y editar</button><a class="btn" href="../astra-hiks/?rt=${E.encode({name: r.name, days: r.days})}">Registrar en Astra</a><button class="btn" data-foco-do="mix">Sumarla a mi rutina</button></div>
    ${r.notes.map(n => `<p class="foco-n">${esc(n)}</p>`).join('')}
    <details class="more"><summary>Qué funciones cubre</summary><ul class="foco-c">${r.covers.map(c => `<li class="${c.ok ? 'ok' : ''}">${esc(c.name)} <span class="muted">${c.ok ? 'cubierta' : 'sin cubrir'}, evidencia ${c.ev}</span></li>`).join('')}</ul></details></section>`}</div>`;
}
const setF = o => { Object.assign(fState(), o); store.set('foco', {ms: F.ms, days: F.days, min: F.min}); if(location.hash.startsWith('#enfoque/')) history.replaceState(history.state, '', '#enfoque'); };
/* suma los días enfocados a la rutina actual: un día enfocado por cada día de la semana, al final de la sesión */
function mix(){ const f = fState(), r = E.focus(P, f.ms, {days: f.days, minutes: f.min}); if(!r.days) return; const own = store.get('own', null), cur = own && own.list && (own.list.find(x => x.id === own.cur) || own.list[0]);
  const base = JSON.parse(JSON.stringify(cur ? cur.days : E.toDays(E.generate(P)))), B = base.length || 1, R = r.days.length; if(!base.length) base.push({name: 'Día 1', ex: []});
  r.days.forEach((f5, j) => { const d = base[R <= B ? Math.floor(j * B / R) : j % B]; f5.ex.forEach(e => { const z = d.ex.find(y => y.n === e.n); if(z) z.sets = (+z.sets || 0) + e.sets; else d.ex.push(e); }); });
  if(base.some(d => d.ex.length > 16 || d.ex.some(e => e.sets > 10))){ toast('No cabe: un día pasaría de 16 ejercicios o de 10 series en uno. Baja los días o los minutos'); return; }
  if(window.SBLDesigner.begin(`${cur ? cur.name : 'Mi rutina'} + ${f.ms.map(m => MU[m].toLowerCase()).join(' y ')}`.slice(0, 60), base)) toast('Se creó una copia. Tu rutina anterior sigue guardada'); }

/* ---- guías de nicho ---- */
let NT = '';
const badge = k => `<span class="nk nk-${k}">${N.STATE[k]}</span>`;
function nicho(){
  if(/\/g-\d/.test(location.hash) && !N.OPEN.some(g => g.th === NT && location.hash.endsWith(g.id))) NT = ''; /* un enlace directo gana al filtro */
  const open = N.OPEN.filter(g => !NT || g.th === NT);
  return `<h1>Guías de nicho</h1><p class="lead">Lo fino, con lo que se midió y lo que no se sabe.</p>
  ${N.ART.map(a => `<article class="card" id="n-${a.id}"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><h2 style="flex:1;min-width:0">${esc(a.q)}</h2>${evBadge(a.ev)}</div><p>${esc(a.found)}</p>${keyBox(a.use)}<p class="muted"><b>Límite.</b> ${esc(a.limit)}</p>
    ${a.ex.length ? `<p>${a.ex.map(ex).join(', ')}</p>` : ''}<div class="row">${a.m ? `<a class="btn no-print" href="#enfoque/${a.m}">Rutina de ${esc(MU[a.m].toLowerCase())}</a>` : ''}${a.src.map(([t, u]) => `<a class="lk" href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div></article>`).join('')}
  <section id="no-verificadas" class="nv"><h2>Guías no verificadas</h2>
    <p><b>AstraTree no respalda estas guías.</b> Son ${N.OPEN.length} guías completas para leer aquí. No cambian tu rutina ni cuentan como evidencia. La etiqueta dice qué tan cerca está la idea original de lo que se sabe.</p>
    ${chips('data-nt', [['', 'Todas'], ...Object.entries(N.TOP)], v => v === NT)}
    <div class="nv-l">${open.map(g => `<details class="more" id="g-${g.id}"><summary><b>${esc(g.t)}</b> ${badge(g.k)}</summary><div class="nv-b"><p>${esc(g.why)}</p>${g.note ? `<p class="nv-c">Precaución: ${esc(g.note)}</p>` : ''}<h3>Cómo hacerlo</h3><ol>${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><h3>Error común</h3><p>${esc(g.err)}</p><h3>Qué se sabe</h3><p>${esc(g.know)}</p></div></details>`).join('')}</div>
    <p class="muted fine">Temas tomados de <a href="https://www.tiktok.com/@justingomode" target="_blank" rel="noopener">@justingomode</a>. El texto es de AstraTree.</p></section>`;
}

/* ---- máquinas ---- */
let Q = '', QT = '', PIC = null, DBV = null, PICU = '';
const gym = () => Object.assign({yes: [], no: [], mine: []}, store.get('gym', null) || {});
/* g.auto = lo que quitaron las máquinas; lo que la persona excluyó a mano nunca se toca */
function setGym(g){ const old = g.auto || [], keep = unavailState().list.filter(n => !old.includes(n)); g.auto = M.gone(g.no).filter(n => !keep.includes(n)); if(!store.set('gym', g)) return; setUnavail([...keep, ...g.auto]); const c = $1('#mq-n'); if(c) c.textContent = count(g); }
const count = g => `${g.yes.length} marcadas que sí, ${g.no.length} que no.`;
const have = t => { const g = gym(), y = g.yes.includes(t), n = g.no.includes(t); return `<span class="row no-print mq-h"><button class="chip" data-mq="yes" data-t="${t}" aria-pressed="${y}">La tengo</button><button class="chip" data-mq="no" data-t="${t}" aria-pressed="${n}">No la tengo</button></span>`; };
const typeCard = t => { const v = M.TYPES[t]; return `<article class="mq"><h3>${esc(v.name)}</h3><p>${esc(v.look)}</p><p class="muted">${v.m.length ? v.m.map(m => esc(MU[m])).join(', ') : 'Cardio'}</p>${v.ex.length ? `<p>${v.ex.slice(0, 3).map(ex).join(', ')}</p>` : ''}${have(t)}</article>`; };
function results(){ if(!DBV) return '<p class="muted">Cargando el catálogo…</p>'; if(!Q.trim() && !QT) return '';
  const r = M.search(DBV, Q, QT); if(!r.total) return `<div class="mq-no"><h3>«${esc(Q)}» no está en la lista</h3><p>No la voy a adivinar. Prueba con la marca o el movimiento, tómale una foto o agrégala abajo.</p></div>`;
  return `<p class="muted">${r.total.toLocaleString('es-MX')} ${r.total === 1 ? 'ficha' : 'fichas'}${r.total > r.rows.length ? `. Se muestran ${r.rows.length}; escribe más para afinar` : ''}.</p><ul class="mq-l">${r.rows.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener nofollow"><b>${esc(x.brand ? x.brand + ' ' : '')}${esc(x.name)}</b></a><small>${esc(M.TYPES[x.type].name)}. ${x.brand ? '' : 'Marca sin identificar. '}Ficha en ${esc(x.site)}</small></li>`).join('')}</ul>`; }
function picHTML(){ if(!PIC) return ''; if(PIC.msg) return `<p>${esc(PIC.msg)}</p>`; const r = PIC.r;
  if(!r.known) return '<div class="mq-no"><h3>No la reconozco</h3><p>La foto no se parece a ninguna de las máquinas que conozco. Puede faltar en la lista o no verse completa. Tómala de lado, con toda la máquina en el cuadro, o agrégala abajo.</p></div>';
  return `<h3>${r.sure ? 'Lo más probable' : 'Podría ser una de estas'}</h3><p class="muted">Es una sugerencia: con marcas que no conocía, la correcta salió primera 58 de cada 100 veces y dentro de estos cinco grupos 82 de cada 100. Esa medida usó fotos de catálogo; con fotos de gimnasio puede fallar más. Sugiere el tipo de máquina, no el modelo. Compara la descripción antes de marcarla.</p>${r.top.map((x, i) => `<details class="mq-c" ${i ? '' : 'open'}><summary>Grupo ${i + 1}: ${esc(M.typesOf(x.cls).map(t => M.TYPES[t].name).join(', '))}</summary><div class="mq-g">${M.typesOf(x.cls).map(typeCard).join('')}</div></details>`).join('')}<p class="muted">¿Ninguna? Entonces la tuya no está identificada. Agrégala abajo.</p>`; }
function maquinas(){
  const g = gym(), n = DBV ? DBV.r.length : 12788; if(!DBV) M.load().then(d => { DBV = d; if(location.hash.startsWith('#maquinas')) out(); }).catch(() => { const o = $1('#mq-out'); if(o) o.innerHTML = '<p>No se pudo cargar el catálogo. Revisa tu conexión y vuelve a intentar.</p>'; });
  return `<h1>Máquinas</h1><p class="lead">Averigua qué máquina es y marca las que hay en tu gimnasio.</p>
  <section class="card no-print"><div class="mq-top"><label class="btn primary mq-pic">Tomar o elegir foto<input type="file" accept="image/*" data-mqpic class="sr-only"></label><p class="muted">La foto se analiza en tu dispositivo y no se envía. La primera vez descarga unos 29 MB.</p></div>
    ${PICU ? `<img class="mq-img" src="${PICU}" alt="Tu foto">` : ''}<div id="mq-pic" aria-live="polite">${picHTML()}</div></section>
  <section class="card"><h2>Buscar en ${n.toLocaleString('es-MX')} fichas</h2><div class="row no-print"><input class="inp" type="search" data-mqq value="${esc(Q)}" placeholder="Marca o movimiento: hammer remo, neck" aria-label="Buscar máquina" style="flex:1;min-width:200px"><select class="inp" data-mqt aria-label="Tipo de máquina"><option value="">Todos los tipos</option>${Object.entries(M.TYPES).map(([k, v]) => `<option value="${k}" ${QT === k ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></div><div id="mq-out" aria-live="polite">${results()}</div>
    <p class="muted">Son fichas publicadas por 72 fabricantes y tiendas. Un mismo modelo puede salir más de una vez y no están todas las del mundo.</p></section>
  <h2 id="tipos">¿Cuáles hay en tu gimnasio?</h2><p class="muted">«La tengo» es un registro parcial. Puedes usar otras máquinas salvo que las descartes. Al marcar «No la tengo», tu rutina deja de proponer lo que solo se hace ahí. <span id="mq-n" aria-live="polite">${count(g)}</span></p><div class="mq-g">${Object.keys(M.TYPES).map(typeCard).join('')}</div>
  <section class="card" id="falta"><h2>¿Falta la tuya?</h2><p>Queda guardada solo para ti, como no identificada. No se usa para recomendarte ejercicios.</p><form data-mqform class="row no-print"><input class="inp" name="n" required maxlength="60" placeholder="Marca y nombre de la placa" aria-label="Marca y nombre" style="flex:1;min-width:200px"><button class="btn">Agregar</button></form>
    ${g.mine.length ? `<ul class="mq-l">${g.mine.map((x, i) => `<li><b>${esc(x)}</b><small>Sin identificar <button class="lk no-print" data-mqdel="${i}">Quitar</button></small></li>`).join('')}</ul>` : ''}</section>`;
}
const out = () => { const o = $1('#mq-out'); if(o) o.innerHTML = results(); }, pic = () => { const o = $1('#mq-pic'); if(o) o.innerHTML = picHTML(); };

document.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if(!t) return; const d = t.dataset;
  if(d.etq){ const s = store.get('etapa', null); QA = Object.assign({}, X.DEFAULTS, {t: X.timeFrom(astraSessions().map(z => z.date || z.at || z.start))}, s && s.a, QA, {[d.etq[0]]: +d.etq.slice(1)}); paint(etapas()); const b = $1(`[data-etq="${d.etq}"]`); if(b) b.focus({preventScroll: true}); }
  else if(d.et){ setStage(d.et, 'q' in d ? QA : null); paint(etapas()); toast('Etapa de lectura actualizada. Tu plan sigue igual.'); }
  else if(d.etApply){ const e = X.of(+d.etApply); if(!e || e !== stage()) return;
    if(store.set('plan-prev', {profile: P, version: P.planVersion + 1}) && setProfile(window.SBLStart.proposal(P, e))){ paint(etapas()); toast('Plan actualizado. Puedes deshacer el cambio aquí.'); } }
  else if('etUndo' in d){ const prev = store.get('plan-prev', null); if(prev && prev.version === P.planVersion && setProfile(prev.profile)) paint(etapas()); }
  else if(d.foco){ const f = fState(), on = f.ms.includes(d.foco); if(!on && f.ms.length > 3){ toast('Máximo cuatro músculos'); return; } setF({ms: on ? f.ms.filter(m => m !== d.foco) : [...f.ms, d.foco], q: ''}); paint(enfoque()); const b = f.open ? $1(`[data-foco="${d.foco}"]`) : $1('.foco-m summary'); if(b) b.focus({preventScroll: true}); if(!f.open) scrollTo(0, 0); }
  else if(d.focod){ setF({days: +d.focod}); paint(enfoque()); } else if(d.focot){ setF({min: +d.focot}); paint(enfoque()); }
  else if(d.focoDo === 'save'){ const f = fState(), r = E.focus(P, f.ms, {days: f.days, minutes: f.min}); window.SBLDesigner.begin(r.name, r.days); }
  else if(d.focoDo === 'mix') mix();
  else if('nt' in d){ NT = d.nt; paint(nicho()); }
  else if(d.mq){ const g = gym(), o = d.mq === 'yes' ? 'no' : 'yes', on = g[d.mq].includes(d.t); g[d.mq] = g[d.mq].filter(x => x !== d.t).concat(on ? [] : d.t); g[o] = g[o].filter(x => x !== d.t); setGym(g);
    document.querySelectorAll(`[data-mq][data-t="${d.t}"]`).forEach(b => b.setAttribute('aria-pressed', g[b.dataset.mq].includes(d.t))); if(d.mq === 'no' && !on) toast(M.gone(g.no).length ? 'Tu rutina ya no usará lo que solo se hace ahí' : 'Anotado'); }
  else if(d.mqdel != null){ const g = gym(); g.mine.splice(+d.mqdel, 1); store.set('gym', g); paint(maquinas()); }
});
document.addEventListener('submit', ev => { const f = ev.target;
  if('focoForm' in f.dataset){ ev.preventDefault(); const q = f.q.value, r = parse(q); if(!r){ toast('No reconocí el músculo. Tócalo abajo'); return; } setF({ms: r.ms, days: Math.min(6, r.days || fState().days), min: Math.max(10, Math.min(120, r.min || fState().min)), q}); paint(enfoque()); }
  if('mqform' in f.dataset){ ev.preventDefault(); const v = f.n.value.trim(); if(!v) return; const g = gym(); if(g.mine.length >= 60 && !g.mine.includes(v)){ toast('Ya tienes 60 guardadas. Quita una para agregar otra'); return; } g.mine = [v, ...g.mine.filter(x => x !== v)]; store.set('gym', g); paint(maquinas()); toast('Agregada como no identificada'); } });
/* el selector se pliega al elegir para que la rutina quede a la vista; si se vuelve a abrir, se queda abierto */
document.addEventListener('toggle', ev => { if(ev.target.classList && ev.target.classList.contains('foco-m') && fState().ms.length) fState().open = ev.target.open; }, true);
let qt;
document.addEventListener('input', ev => { if('mqq' in ev.target.dataset){ Q = ev.target.value; clearTimeout(qt); qt = setTimeout(out, 150); } });
document.addEventListener('change', async ev => { const d = ev.target.dataset; if('mqt' in d){ QT = ev.target.value; out(); }
  if('mqpic' in d){ const f = ev.target.files[0]; if(!f) return; if(PICU) URL.revokeObjectURL(PICU); PICU = URL.createObjectURL(f); PIC = {msg: 'Preparando…'}; paint(maquinas()); const mine = PIC;
    try{ const r = await M.recognize(f, m => { if(PIC === mine){ PIC.msg = m; pic(); } }); if(PIC !== mine) return; PIC = {r}; }catch(e){ if(PIC !== mine) return; PIC = {msg: 'No se pudo analizar la foto. Revisa tu conexión o prueba con JPG o PNG. Mientras, busca la máquina por marca.'}; } pic(); } });
const fromHash = () => { const m = /^#enfoque\/([\w+-]+)(?:\/(\d)\/(\d+))?/.exec(location.hash); if(m){ const ms = m[1].split('+').filter(x => MU[x]); if(ms.length) Object.assign(fState(), {ms: ms.slice(0, 4), q: ''}, +m[2] ? {days: Math.min(6, +m[2])} : {}, +m[3] ? {min: Math.max(10, Math.min(120, +m[3]))} : {}); } };
window.SBLVistas = {etapas, enfoque: () => { fromHash(); return enfoque(); }, nicho, maquinas, stage, parse};
})();
