/* Diseña tu rutina: editor visual sobre el motor (engine.js: custom, edit, suggest, autofix, ideas, express, encode).
   Usa las utilidades de index.html ($, esc, store, toast, copy, download, paint, P) cuando ya existen: aquí solo se definen funciones. */
(() => {
'use strict';
const E = window.SBLEngine, MU = E.MUSCLES, CORE = Object.keys(MU).filter(m => !E.EXTRA_MUSCLES.includes(m));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let undo = [], redo = [], pick = null, cut = null;
const all = () => { const a = store.get('own', null); return a && Array.isArray(a.list) ? a : {cur: '', list: []}; };
const current = () => { const a = all(); return a.list.find(r => r.id === a.cur) || a.list[0] || null; };
const slugOf = n => slug(n);
function save(r){ const a = all(), i = a.list.findIndex(x => x.id === r.id); r.at = Date.now(); if(i < 0) a.list.unshift(r); else a.list[i] = r; a.cur = r.id; return store.set('own', a); }
function create(name, days){ const r = {id: uid(), name, days: E.cleanDays(days)}; undo = []; redo = []; return save(r) ? r : null; }
function apply(op, msg){ const r = current(); if(!r) return; undo.push(JSON.stringify(r.days)); if(undo.length > 60) undo.shift(); redo = []; r.days = Array.isArray(op) ? op : E.edit(r.days, op, prof(r)); if(!save(r)) return; draw(); if(msg) toast(msg); }
const draw = () => { if(location.hash.startsWith('#disena')) paint(view()); };
const back = (from, to) => { const r = current(); if(!r || !from.length) return; to.push(JSON.stringify(r.days)); r.days = JSON.parse(from.pop()); save(r); draw(); };

/* ---- piezas compartidas con «Tu rutina» ---- */
const ST = {'en rango': ['ok', 'En rango'], bajo: ['low', 'Bajo'], alto: ['high', 'Alto'], indirecto: ['ind', 'Indirecto'], falta: ['low', 'Falta'], fuera: ['ind', 'Lo quitaste']};
/* anillos de crecimiento: cada anillo es un músculo y se cierra al llegar a tu volumen de inicio */
function rings(plan, score){
  const step = 5.6, out = CORE.map((m, i) => { const c = plan.coverage[m], v = plan.ind.vol[m], r = 95 - i * step, share = Math.max(0, Math.min(1, c.sets / v.start)) * 100;
    return `<g data-mv="${m}"><title>${esc(MU[m])}: ${c.sets} de ${v.start} series</title><circle cx="100" cy="100" r="${r}" class="rt"/>${share ? `<circle cx="100" cy="100" r="${r}" class="ra ${ST[c.status][0]}" pathLength="100" stroke-dasharray="${share.toFixed(1)} 100" transform="rotate(-90 100 100)"/>` : ''}</g>`; }).join('');
  return `<svg class="rings" viewBox="0 0 200 200" role="img" aria-label="Nota ${score} de 100. ${plan.summary.inRange} de ${plan.summary.muscles} músculos en rango.">${out}<text x="100" y="109" text-anchor="middle">${score}</text></svg>`;
}
function volume(plan){
  const ms = CORE.concat(E.EXTRA_MUSCLES.filter(m => plan.coverage[m]));
  return `<ul class="vol5">${ms.map(m => { const c = plan.coverage[m], top = Math.max(c.max * 1.2, c.sets), pc = x => (x / top * 100).toFixed(1) + '%', [cl, lb] = E.EXTRA_MUSCLES.includes(m) && c.status === 'bajo' ? ['ind', 'Extra'] : ST[c.status];
    return `<li data-mv="${m}"><span>${esc(MU[m])}${m === plan.profile.prio ? ' <i class="pr">prioridad</i>' : ''}</span><span class="vb" role="img" aria-label="${c.own} directas, ${c.indirect} indirectas, ${c.sets} fraccionales, rango ${c.min} a ${c.max}"><i class="band" style="left:${pc(c.min)};width:${pc(c.max - c.min)}"></i><i class="fill ${cl}" style="width:${pc(c.sets)}"></i></span><b class="num">${c.sets}</b><small class="st5 ${cl}">${lb}</small></li>`; }).join('')}</ul><details class="more"><summary>Directas e indirectas</summary><p>${esc(E.volumeText(plan)).split('\n').join('<br>')}</p>${ms.some(m => plan.coverage[m].peak > plan.ind.sessionCap) ? '<p>Hay más de 11 series fraccionales para un músculo en una sesión. Si baja la calidad, considera repartirlas. Todas cuentan.</p>' : ''}</details>`;
}
const checks = q => `<ul class="ck5">${q.checks.map(x => `<li class="${x.ok ? '' : 'no'}"><b>${esc(x.name)}</b><span class="num">${x.pts} de ${x.max}</span><small>${esc(x.why)}${x.fix ? ` ${esc(x.fix)}` : ''}</small></li>`).join('')}</ul>`;
const week = (plan, link) => { const c = E.calendar(plan); return `<div class="wk">${c.week.map(w => w.session == null ? `<div class="off"><b>${w.day}</b>Descanso</div>` : `<a class="on" href="#${link}/dia-${w.session + 1}"><b>${w.day}</b>${esc(plan.days[w.session].name)}</a>`).join('')}</div>`; };
const modes = on => `<div class="seg no-print" role="group" aria-label="Forma de armar la rutina"><a href="#programa" ${on === 'programa' ? 'aria-current="true"' : ''}>Automática</a><a href="#disena" ${on === 'disena' ? 'aria-current="true"' : ''}>Hecha por ti</a><a href="#enfoque" ${on === 'enfoque' ? 'aria-current="true"' : ''}>Un solo músculo</a></div>`;

/* ---- editor ---- */
const prof = r => Object.assign({}, P, {days: r.days.length, split: '', school: 'sbl', avoid: unavail()});
const thumb = n => { const ph = window.SBLPhotos && SBLPhotos.photoOf(n); return ph ? `<img class="ex5-img" src="img/ex/${ph}-0.webp" alt="" loading="lazy" width="64" height="43">` : `<span class="ex5-img ph">${ic('lift', 22)}</span>`; };
const ic = (k, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true">${{plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', undo: '<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -3)"/>', redo: '<path d="M15 7l5 5-5 5M20 12H10a6 6 0 0 0 0 12h2" transform="translate(0 -3)"/>', lift: '<path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10"/>', grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>'}[k]}</svg>`;
const btn = (op, d, e, label, x = '') => `<button data-dz="${op}" data-d="${d}"${e == null ? '' : ` data-e="${e}"`} ${x}>${label}</button>`;
function rowHTML(r, d, di, e, ei){
  const n = d.ex.length, raw = r.days[di].ex[ei], id = `${di}-${ei}`;
  return `<li class="dz-ex${e.ss ? ' ss' : ''}" draggable="true" data-row="${id}"><span class="grip" aria-hidden="true">${ic('grip', 18)}</span>${thumb(e.n)}
    <div class="dz-n"><a href="#biblioteca/ex-${slugOf(e.n)}">${esc(e.n)}</a><small>${esc(MU[e.m])}${e.ss ? `, superserie ${e.ss}` : ''}</small></div>
    <div class="step5" role="group" aria-label="Series de ${esc(e.n)}">${btn('less', di, ei, ic('minus', 18), `aria-label="Quitar una serie" ${e.sets <= 1 ? 'disabled' : ''}`)}<b class="num">${e.sets}</b>${btn('more5', di, ei, ic('plus', 18), 'aria-label="Agregar una serie"')}</div>
    <label class="reps"><span class="sr-only">Repeticiones de ${esc(e.n)}</span><input class="inp num" data-dzreps="${id}" value="${esc(e.reps)}" inputmode="numeric" autocomplete="off"><span aria-hidden="true">reps</span></label>
    <details class="menu"><summary aria-label="Más opciones de ${esc(e.n)}">${ic('dots')}</summary><div>${btn('swap', di, ei, 'Cambiar por otro')}${ei ? btn('up', di, ei, 'Subir') : ''}${ei < n - 1 ? btn('down', di, ei, 'Bajar') : ''}${ei < n - 1 || raw.ss ? btn('ss', di, ei, raw.ss ? 'Separar superserie' : 'Superserie con el siguiente') : ''}${r.days.map((q, k) => k === di ? '' : btn('to', di, ei, `Mover a ${esc(q.name)}`, `data-to="${k}"`)).join('')}${btn('del', di, ei, 'Quitar', 'class="danger"')}</div></details></li>`;
}
const dayHTML = (r, d, di, n) => `<section class="card dz-day" id="dia-${di + 1}" data-day="${di}"><div class="dz-h"><input class="dz-name" data-dzname="${di}" value="${esc(d.name)}" aria-label="Nombre del día ${di + 1}" maxlength="40"><span class="muted num">${d.ex.length ? `${d.ex.reduce((a, e) => a + e.sets, 0)} series, ~${d.min} min` : 'vacío'}</span>
    <details class="menu"><summary aria-label="Opciones de ${esc(d.name)}">${ic('dots')}</summary><div>${btn('sort', di, null, 'Ordenar: pesados primero')}${btn('pair', di, null, 'Unir opuestos en superseries')}${btn('short', di, null, 'Versión corta para hoy')}${di ? btn('dayup', di, null, 'Mover antes') : ''}${di < n - 1 ? btn('daydown', di, null, 'Mover después') : ''}${n < 7 ? btn('dup', di, null, 'Duplicar día') : ''}${n > 1 ? btn('delday', di, null, 'Quitar día', 'class="danger"') : ''}</div></details></div>
    <ol class="dz-l">${d.ex.map((e, ei) => rowHTML(r, d, di, e, ei)).join('')}</ol>
    ${d.ex.length ? '' : '<p class="muted">Agrega el primer ejercicio: empieza por el músculo que más te importa.</p>'}
    <button class="btn add no-print" data-dz="add" data-d="${di}">${ic('plus')} Agregar ejercicio</button></section>`;
function startHTML(list){
  const opts = [['auto', 'Partir de mi rutina automática', 'Ya viene con tus días y tu equipo. Cambia lo que quieras.'], ['blank', 'Empezar en blanco', 'Tres días vacíos y el motor te sugiere qué falta.'], ['paste', 'Pegar una rutina', 'De una nota, un video o tu entrenador. Un ejercicio por línea.']];
  return `<div class="starts">${opts.map(([k, t, d]) => `<button data-dz="new-${k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
    <details class="more"><summary>O elige un reparto ya hecho</summary><div class="chips">${E.SPLITS.map(s => `<button class="chip" data-dz="new-split" data-s="${s.id}">${esc(s.name)}</button>`).join('')}</div></details>`;
}
function sharedHTML(){ const c = /^#disena\/r-([\w-]+)/.exec(location.hash), r = c && E.decode(c[1]); if(!c) return '';
  return r ? `<section class="card shared"><h2>Te compartieron: ${esc(r.name)}</h2><p class="muted">${r.days.map(d => `${esc(d.name)}: ${d.ex.length} ejercicios`).join('. ')}.</p><div class="row"><button class="btn primary" data-dz="take">Guardar en mis rutinas</button><a class="btn" href="#disena">Ahora no</a></div></section>` : '<section class="card"><h2>Este enlace no se pudo leer</h2><p>Puede estar cortado. Pide que te lo manden otra vez completo.</p></section>'; }
function view(){
  const r = current(), a = all();
  if(!r) return `<h1>Diseña tu rutina</h1>${modes('disena')}${sharedHTML()}<p class="lead">Tú eliges los ejercicios. El motor cuenta el volumen de cada músculo y te dice qué falta, qué sobra y por qué.</p>${startHTML()}`;
  const p = prof(r), plan = E.custom(p, r.days, r.name), q = E.quality(plan), empty = !plan.summary.sets, sg = E.suggest(p, r.days), bal = E.balance(plan), auto = empty ? 0 : E.quality(E.generate(p)).score;
  if(plan.blocked.length) return `<h1>${esc(r.name)}</h1>${modes('disena')}${sharedHTML()}<section class="card"><p>${esc(plan.warn[0])}. Conservamos tu original. Revisa tu equipo y molestias o crea una copia sin esos ejercicios.</p><button class="btn" data-dz="compatible">Crear copia compatible</button></section>
    <div class="row">${a.list.map(x => `<button class="btn" data-dz="open" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>${startHTML()}`;
  return `<h1 class="sr-only">Diseña tu rutina</h1>${modes('disena')}${sharedHTML()}
  <div class="dz-top"><input class="dz-title" data-dztitle value="${esc(r.name)}" aria-label="Nombre de la rutina" maxlength="60">
    <div class="row no-print"><button class="icon-btn" data-dz="undo" aria-label="Deshacer" ${undo.length ? '' : 'disabled'}>${ic('undo')}</button><button class="icon-btn" data-dz="redo" aria-label="Rehacer" ${redo.length ? '' : 'disabled'}>${ic('redo')}</button>
    <details class="menu"><summary class="btn">Mis rutinas (${a.list.length})</summary><div>${a.list.map(x => `<button data-dz="open" data-id="${x.id}" ${x.id === r.id ? 'aria-current="true"' : ''}>${esc(x.name)}</button>`).join('')}<button data-dz="new">Crear otra</button><button data-dz="copy-r">Duplicar esta</button><button data-dz="remove" class="danger">Borrar esta</button></div></details></div></div>
  <div class="two"><div class="col">
    ${plan.days.map((d, di) => dayHTML(r, d, di, plan.days.length)).join('')}
    ${r.days.length < 7 ? '<button class="btn no-print" data-dz="addday">Agregar día</button>' : ''}
    ${empty ? '' : `<section class="card"><h2>Tu semana</h2>${week(plan, 'disena')}</section><details class="card" data-weeks><summary><b>Semana por semana</b> <span class="muted">Series y cercanía al fallo hasta la descarga</span></summary>${weeksHTML(plan)}</details>`}
  </div>
  <aside class="col side5" aria-label="Análisis de la rutina">
    <section class="card score5">${rings(plan, empty ? 0 : q.score)}<div><h2>Nota editorial ${empty ? 0 : q.score} de 100</h2><p class="muted">${empty ? 'Agrega ejercicios para ver tu nota.' : `${plan.summary.sets} series por semana, ~${plan.summary.minutes} min por sesión. La rutina automática con tu perfil saca ${auto}. ${esc(E.preference)}`}</p></div></section>
    ${sg.length ? `<section class="card no-print"><h2>Qué mejorar</h2><ul class="sug">${sg.map((s, i) => `<li><div><b>${esc(s.text)}</b><small>${esc(s.why)}</small></div><button class="btn" data-dz="sug" data-i="${i}" aria-label="Aplicar: ${esc(s.text)}">Aplicar, +${s.gain}</button></li>`).join('')}</ul><button class="btn primary" data-dz="fix">Aplicar todo lo que mejora</button></section>` : empty ? '' : '<section class="card"><h2>Sin mejoras pendientes</h2><p class="muted">Ningún cambio simple sube la nota. Entrénala 4 semanas antes de tocarla.</p></section>'}
    <section class="card"><h2>Volumen por músculo</h2>${volume(plan)}<p class="muted fine">Series por semana. La franja clara es tu rango; los músculos que ayudan cuentan media serie.</p></section>
    ${empty ? '' : `<section class="card"><h2>Equilibrio</h2>${bal.pairs.map(b => `<div class="bal"><div><span>${b.an} <b class="num">${b.a}</b></span><span><b class="num">${Math.round(b.b * 2) / 2}</b> ${b.bn}</span></div><span class="balb" aria-hidden="true"><i style="width:${(b.share * 100).toFixed(0)}%"></i></span>${b.tip ? `<small>${esc(b.tip)}</small>` : ''}</div>`).join('')}<p class="muted fine">${bal.stretch} % de tus series cargan el músculo estirado. El equilibrio es una guía de entrenadores (nivel D).</p></section>
    <details class="card"><summary><b>De dónde sale la nota</b></summary>${checks(q)}</details>
    <section class="card no-print"><h2>Usar y compartir</h2><a class="btn primary" href="../astra-hiks/?rt=${E.encode(r)}">Llevar a Astra</a><div class="acts"><button class="btn" data-dz="share">Compartir enlace</button><button class="btn" data-dz="text">Copiar texto</button><button class="btn" data-dz="hiks">Descargar .hiks</button><button class="btn" data-act="print">Imprimir</button><button class="btn" data-dz="half">Semana de descarga</button></div></section>`}
  </aside></div>`;
}

/* ---- diálogos: elegir ejercicio, pegar texto y versión corta ---- */
const dlg = document.createElement('dialog'); dlg.setAttribute('aria-labelledby', 'dz-t'); document.body.appendChild(dlg);
const open = (title, body) => { dlg.innerHTML = `<div class="dlg-h"><h2 id="dz-t">${esc(title)}</h2><button class="x" data-dlg-x aria-label="Cerrar">✕</button></div><div class="dz-d">${body}</div>`; if(!dlg.open) dlg.showModal(); };
dlg.addEventListener('close', () => { dlg.innerHTML = ''; pick = null; });
function pickList(){ const r = current(), q = norm(pick.q), p = prof(r);
  const list = q ? E.LIB.filter(E.allowedFor(p)).filter(e => (window.SBLExInfo ? SBLExInfo.matches(e.n, pick.q) : norm(e.n).includes(q))).slice(0, 40).map(e => ({n: e.n, t: e.t, score: E.score(e).score, dup: ''})) : E.ideas(p, r.days, pick.d, pick.m, 40);
  return `<ul class="pk">${list.map(x => `<li><button data-dz="choose" data-n="${esc(x.n)}">${thumb(x.n)}<span><b>${esc(x.n)}</b><small>${esc(MU[E.libOf(x.n).m])} · ${esc(E.requirements(E.libOf(x.n)).label)}${x.dup ? `. Se parece a ${esc(x.dup)}, que ya está en el día` : ''}</small></span><span class="num" title="Preferencia editorial del motor">${x.score}</span></button></li>`).join('') || '<li>Ningún ejercicio con esa búsqueda y tu equipo. Prueba con otra palabra.</li>'}</ul>`; }
function openPick(d, e){ const r = current(), plan = E.custom(prof(r), r.days), need = {falta: 0, bajo: 1, indirecto: 2, 'en rango': 3, alto: 4}, ms = Object.keys(MU).sort((a, b) => (need[(plan.coverage[a] || {}).status] ?? 5) - (need[(plan.coverage[b] || {}).status] ?? 5));
  pick = {d, e, q: '', m: e == null ? ms[0] : E.guessMuscle(r.days[d].ex[e].n)};
  open(e == null ? `Agregar a ${r.days[d].name}` : `Cambiar ${r.days[d].ex[e].n}`, `<input class="inp" type="search" data-dzq placeholder="Buscar ejercicio" aria-label="Buscar ejercicio"><div class="mus-p" role="group" aria-label="Músculo">${ms.map(m => { const s = (plan.coverage[m] || {}).status; return `<button class="chip" data-dz="mus" data-m="${m}" aria-pressed="${m === pick.m}">${esc(MU[m])}${s === 'falta' || s === 'bajo' ? '<i class="need" title="Le falta volumen"></i>' : ''}</button>`; }).join('')}</div><p class="muted fine">Ordenados de mejor a peor para este día. El punto marca los músculos a los que les falta volumen.</p><div id="pk-out">${pickList()}</div>`); }
function openShort(d, min){ const r = current(), x = E.express(prof(r), r.days[d], min); cut = {d, day: x.day};
  open(`${r.days[d].name}, versión corta`, `<div class="chips" role="group" aria-label="Minutos disponibles">${[20, 30, 45, 60].map(m => `<button class="chip" data-dz="short" data-d="${d}" data-min="${m}" aria-pressed="${m === min}">${m} min</button>`).join('')}</div><ol class="plainl">${E.custom(prof(r), [x.day]).days[0].ex.map(e => `<li><b>${esc(e.n)}</b> <span class="num">${e.sets} × ${e.reps}</span>${e.ss ? `, superserie ${e.ss}` : ''}</li>`).join('')}</ol><p class="muted">Dura ~${x.min} min.${x.cut.length ? ` Quedan fuera: ${x.cut.map(esc).join(', ')}.` : ' No hace falta quitar ejercicios.'}</p><div class="row"><button class="btn primary" data-dz="short-ok">Usarla en la rutina</button><button class="btn" data-dz="short-copy">Copiar solo para hoy</button></div>`); }
const textOf = plan => `${plan.split.name}\n${plan.summary.sets} series por semana, ~${plan.summary.minutes} min por sesión\n\n` + plan.days.map((d, i) => `Día ${i + 1}: ${d.name}\n` + d.ex.map((e, k) => `${k + 1}. ${e.ss ? `[${e.ss}] ` : ''}${e.n} ${e.sets}x${e.reps.replace('–', '-')}, ${e.rir}, descanso ${e.rest}`).join('\n')).join('\n\n') + '\n\n' + E.volumeText(plan) + '\n\nHecho con AstraTree.';

document.addEventListener('click', ev => {
  document.querySelectorAll('.menu[open]').forEach(m => { if(!m.contains(ev.target)) m.open = false; });
  const b = ev.target.closest('[data-dz]'); if(!b) return;
  const k = b.dataset.dz, d = +b.dataset.d, e = +b.dataset.e, r = current(), p = r && prof(r);
  const A = {
    less: () => apply({type: 'sets', d, e, by: -1}), more5: () => apply({type: 'sets', d, e, by: 1}), up: () => apply({type: 'move', d, e, to: e - 1}), down: () => apply({type: 'move', d, e, to: e + 1}), ss: () => apply({type: 'ss', d, e}),
    to: () => apply({type: 'move', d, e, toDay: +b.dataset.to}, 'Ejercicio movido'), del: () => { apply({type: 'del', d, e}); toastUndo('Ejercicio quitado', () => back(undo, redo)); },
    sort: () => apply({type: 'sort', d}), pair: () => apply({type: 'pair', d}), dayup: () => apply({type: 'moveDay', d, to: d - 1}), daydown: () => apply({type: 'moveDay', d, to: d + 1}), dup: () => apply({type: 'dupDay', d}), addday: () => apply({type: 'addDay'}),
    delday: () => { apply({type: 'delDay', d}); toastUndo('Día quitado', () => back(undo, redo)); }, half: () => { create(plain(r.name) + ', descarga', E.edit(r.days, {type: 'half'})); draw(); scrollTo(0, 0); toast('Copia con la mitad de series'); },
    undo: () => back(undo, redo), redo: () => back(redo, undo), sug: () => { const s = E.suggest(p, r.days)[+b.dataset.i]; if(s) apply(s.op, 'Aplicado: ' + s.text); },
    fix: () => { const x = E.autofix(p, r.days); apply(x.days); toastUndo(`${x.log.length} ${x.log.length === 1 ? 'cambio aplicado' : 'cambios aplicados'}`, () => back(undo, redo)); },
    add: () => openPick(d, null), swap: () => openPick(d, e), mus: () => { pick.m = b.dataset.m; pick.q = ''; dlg.querySelector('[data-dzq]').value = ''; dlg.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#pk-out').innerHTML = pickList(); },
    choose: () => { if(!E.allowedFor(p)(E.libOf(b.dataset.n))) return toast('Ejercicio incompatible con tu equipo o restricciones.'); const op = pick.e == null ? {type: 'add', d: pick.d, n: b.dataset.n} : {type: 'swap', d: pick.d, e: pick.e, n: b.dataset.n}; dlg.close(); apply(op, op.type === 'add' ? 'Ejercicio agregado' : 'Ejercicio cambiado'); },
    short: () => openShort(d, +b.dataset.min || 30), 'short-ok': () => { const D = r.days.slice(); D[cut.d] = cut.day; dlg.close(); apply(D, 'Versión corta aplicada'); }, 'short-copy': () => copy(textOf(E.custom(p, [cut.day], r.name)), 'Entrenamiento'),
    new: () => open('Crear otra rutina', startHTML()), 'new-auto': () => begin('Mi rutina', E.toDays(E.generate(P))), 'new-blank': () => begin('Mi rutina', [{name: 'Día 1', ex: []}, {name: 'Día 2', ex: []}, {name: 'Día 3', ex: []}]),
    'new-split': () => { const s = E.SPLITS.find(x => x.id === b.dataset.s); begin(s.name, E.toDays(E.generate(Object.assign({}, P, {days: s.days, mysplit: s.id, school: 'sbl', swaps: null})))); },
    'new-paste': () => open('Pegar una rutina', `<label for="dz-p">Un ejercicio por línea. Una línea con «Día 1» o «Torso» abre un día.</label><textarea class="inp" id="dz-p" rows="10" placeholder="Torso&#10;Jalón al pecho 3x8-12&#10;Press inclinado en máquina 3x8-12&#10;Pierna&#10;Prensa de pierna 3x10"></textarea><p id="dz-pm" role="status"></p><button class="btn primary" data-dz="paste-ok">Crear rutina</button>`),
    'paste-ok': () => { const x = E.fromText($('#dz-p').value); if(!x.days.length){ $('#dz-pm').textContent = 'No reconocí ningún ejercicio. Escribe uno por línea, por ejemplo: Jalón al pecho 3x8-12.'; return; } if(!begin('Rutina pegada', x.days)) return; if(x.unknown.length) toast(`No reconocí: ${x.unknown.slice(0, 3).join(', ')}${x.unknown.length > 3 ? ` y ${x.unknown.length - 3} más` : ''}`); },
    open: () => { const a = all(); a.cur = b.dataset.id; store.set('own', a); undo = []; redo = []; draw(); scrollTo(0, 0); }, 'copy-r': () => { create(r.name + ' (copia)', r.days); draw(); toast('Rutina duplicada'); },
    remove: () => { const a = all(), before = JSON.stringify(a); a.list = a.list.filter(x => x.id !== r.id); a.cur = ''; store.set('own', a); undo = []; redo = []; draw(); toastUndo('Rutina borrada', () => { store.set('own', JSON.parse(before)); draw(); }); },
    take: () => { const x = E.decode(location.hash.split('/r-')[1]); if(x && begin(x.name, x.days)) toast('Guardada en tus rutinas'); },
    compatible: () => begin(r.name + ' (copia)', E.toDays(E.custom(p, r.days))),
    share: () => { const url = `${location.origin}${location.pathname}#disena/r-${E.encode(r)}`; navigator.share && matchMedia('(pointer:coarse)').matches ? navigator.share({title: r.name, url}).catch(() => {}) : copy(url, 'Enlace'); },
    text: () => copy(textOf(E.custom(p, r.days, r.name)), 'Rutina'), hiks: () => { download(slugOf(r.name) + '.hiks', E.toHiks(E.custom(p, r.days, r.name), r.name), 'text/plain'); toast('Archivo .hiks descargado'); },
    edit: () => { begin('Mi rutina', E.toDays(E.generate(P))); },
  };
  if(A[k]) A[k]();
});
const plain = s => String(s).slice(0, 45);
const begin = (name, days) => { const blocked = E.conflicts(days, P);
  if(blocked.length){ const msg = 'No se agregó la rutina. Revisa equipo, molestias y vetos para ' + blocked.join(', '), out = $('#dz-pm'); if(out) out.textContent = msg; else toast(msg); return false; }
  if(!create(name, days)) return false; if(dlg.open) dlg.close(); if(location.hash === '#disena'){ draw(); scrollTo(0, 0); } else location.hash = '#disena'; return true; };
document.addEventListener('input', ev => { if('dzq' in ev.target.dataset){ pick.q = ev.target.value.trim(); $('#pk-out').innerHTML = pickList(); } });
document.addEventListener('change', ev => { const t = ev.target.dataset, r = current(); if(!r) return;
  if(t.dzreps){ const [d, e] = t.dzreps.split('-').map(Number); apply({type: 'reps', d, e, reps: ev.target.value}); }
  if(t.dzname != null) apply({type: 'name', d: +t.dzname, name: ev.target.value});
  if('dztitle' in t){ r.name = ev.target.value.trim().slice(0, 60) || r.name; save(r); draw(); } });
/* arrastrar con ratón; en el teléfono y con teclado, las mismas acciones están en el menú de cada ejercicio */
let drag = null;
document.addEventListener('dragstart', ev => { const li = ev.target.closest && ev.target.closest('[data-row]'); if(!li) return; drag = li.dataset.row.split('-').map(Number); ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', ''); li.classList.add('drag'); });
document.addEventListener('dragover', ev => { if(!drag) return; const li = ev.target.closest('[data-row]'), day = ev.target.closest('[data-day]'); document.querySelectorAll('.over').forEach(x => x.classList.remove('over')); if(!day) return; ev.preventDefault(); (li || day).classList.add('over'); });
document.addEventListener('drop', ev => { if(!drag) return; const li = ev.target.closest('[data-row]'), day = ev.target.closest('[data-day]'); if(!day) return; ev.preventDefault(); const [d, e] = drag, td = +day.dataset.day, r = current(), last = r.days[td].ex.length; drag = null;
  const to = li ? +li.dataset.row.split('-')[1] : td === d ? last - 1 : last; if(td === d){ if(to !== e) apply({type: 'move', d, e, to}); return; }
  const D = E.edit(r.days, {type: 'move', d, e, toDay: td}); apply(E.edit(D, {type: 'move', d: td, e: D[td].ex.length - 1, to})); });
document.addEventListener('dragend', () => { drag = null; document.querySelectorAll('.over,.drag').forEach(x => x.classList.remove('over', 'drag')); });
document.addEventListener('keydown', ev => { if((ev.ctrlKey || ev.metaKey) && /^[zy]$/i.test(ev.key) && location.hash.startsWith('#disena') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ ev.preventDefault(); ev.key.toLowerCase() === 'y' || ev.shiftKey ? back(redo, undo) : back(undo, redo); } });
/* al pasar por un músculo se resalta su anillo y su renglón */
const mark = m => document.querySelectorAll('[data-mv]').forEach(x => x.classList.toggle('hl', !!m && x.dataset.mv === m));
document.addEventListener('pointerover', ev => { const x = ev.target.closest && ev.target.closest('[data-mv]'); mark(x && x.dataset.mv); });
window.SBLDesigner = {view, rings, volume, checks, week, modes, begin};
})();
