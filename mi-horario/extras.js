/* Mi Horario Escolar 5: semestre, captura, importar, conexiones y plan de estudio.
   Se carga después del script principal y usa sus funciones (DB, P, showToast, openModal…). */

// ---------------------------------------------------------------
// Copias automáticas (en este navegador)
// ---------------------------------------------------------------
const COPIES_KEY = 'mihorario_copias';
function loadCopies() { const v = loadJSON(COPIES_KEY, []); return Array.isArray(v) ? v.filter(c => c && c.data && c.at) : []; }
function saveCopy(reason) {
    const data = collectData(), list = loadCopies();
    if (list[0] && JSON.stringify(list[0].data) === JSON.stringify(data)) return;
    let next = [{ at: new Date().toISOString(), reason, data }, ...list].slice(0, 3);
    // Si no hay espacio se guardan menos copias; nunca estorba a los datos reales
    while (next.length) { try { localStorage.setItem(COPIES_KEY, JSON.stringify(next)); return; } catch (e) { next = next.slice(0, -1); } }
}
function dailyCopy() { const c = loadCopies()[0]; if (!c || dateKey(new Date(c.at)) !== todayKey()) saveCopy('Copia del día'); }
function copiesHtml() {
    const l = loadCopies();
    return l.length ? `<div class="w-full space-y-1">${l.map((c, i) => `<div class="flex items-center justify-between gap-2 text-sm"><span class="text-gray-700">${fmtDay(new Date(c.at))}<span class="block text-xs text-gray-500">${esc(c.reason)}</span></span>
        <button onclick="restoreCopy(${i})" class="btn btn-ghost btn-sm">Restaurar</button></div>`).join('')}</div>` : '<p class="text-xs text-gray-500">Todavía no hay copias.</p>';
}
function restoreCopy(i) {
    const c = loadCopies()[i]; if (!c) return;
    confirmBox(`Se reemplazarán tus datos por la copia del ${fmtDay(new Date(c.at))}. Antes se guarda una copia de lo que tienes ahora.`, () => { applyData(c.data); showToast('Copia restaurada ✅', 'ok'); }, { yes: 'Restaurar', danger: false });
}
// Si cambias algo en otra pestaña, esta se pone al día (antes la última en guardar borraba lo de la otra)
let otherTab = null;
window.addEventListener('storage', e => {
    if (e.key && !e.key.startsWith('schedule_')) return;
    clearTimeout(otherTab);
    otherTab = setTimeout(() => {
        P = loadPrefs(); DB = loadDB(); PLAN = loadPlan();
        if (!$('modal-root').innerHTML && !['INPUT', 'TEXTAREA', 'SELECT'].includes((document.activeElement || {}).tagName)) refreshAll();
    }, 200);
});

// ---------------------------------------------------------------
// Semestre: vacaciones, cierre, historial y puesta en marcha
// ---------------------------------------------------------------
function openBreakEditor(id = null) {
    const b = id ? DB.breaks.find(x => x.id === id) : { label: 'Vacaciones', start: todayKey(), end: dateKey(addDays(new Date(), 14)) };
    if (!b) return;
    openModal(`${modalHead(id ? 'Editar vacaciones' : 'Agregar vacaciones', 'fa-umbrella-beach')}
        <p class="text-sm text-gray-500 mb-3">En esos días la app no muestra clases ni avisa de ellas.</p>
        <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2"><label class="lbl" for="bk-l">Nombre</label><input id="bk-l" maxlength="60" class="field w-full" value="${esc(b.label)}"></div>
            <div><label class="lbl" for="bk-s">Del</label><input id="bk-s" type="date" class="field w-full" value="${b.start}"></div>
            <div><label class="lbl" for="bk-e">Al</label><input id="bk-e" type="date" class="field w-full" value="${b.end}"></div>
        </div>
        <div class="flex items-center gap-2 mt-5">
            ${id ? `<button onclick="removeBreak('${id}')" class="btn btn-ghost text-red-600"><i class="fa-solid fa-trash"></i>Eliminar</button>` : ''}
            <span class="flex-grow"></span><button onclick="closeModal()" class="btn btn-ghost">Cancelar</button><button onclick="saveBreak('${id || ''}')" class="btn btn-brand">Guardar</button></div>`);
}
function saveBreak(id) {
    const start = val('bk-s'), end = val('bk-e');
    if (!DATE_RE.test(start) || !DATE_RE.test(end) || end < start) return showToast('Revisa las fechas: el final debe ser después del inicio.', 'warn');
    DB.breaks = DB.breaks.filter(b => b.id !== id);
    DB.breaks.push({ id: id || uid('br'), label: val('bk-l').trim().slice(0, 60) || 'Vacaciones', start, end });
    DB.breaks.sort((a, b) => a.start.localeCompare(b.start)); saveDB(); closeModal(); showToast('Vacaciones guardadas 🏖️', 'ok', 2500); refreshAll();
}
function removeBreak(id) { DB.breaks = DB.breaks.filter(b => b.id !== id); saveDB(); closeModal(); refreshAll(); }

// ¿Parece que ya terminó el semestre? Todo venció hace más de 2 semanas y no hay nada por venir
function lastActivityKey() { return [...DB.tasks.map(t => (t.finalDue || t.due).slice(0, 10)), ...DB.exams.map(e => e.date)].sort().pop() || ''; }
function termLooksOver() {
    if (!DB.classes.length || holidayFor(new Date()) || P.semesterEnd >= todayKey()) return false;
    const last = lastActivityKey();
    return !!last && last < dateKey(addDays(new Date(), -14)) && P.termAsk !== last;
}
function termOverHtml() {
    return `<div class="surface-card rounded-xl p-4 shadow-sm mb-5 text-left"><p class="font-bold text-gray-900">¿Ya terminó tu semestre?</p>
        <p class="text-sm text-gray-500 mt-0.5">Tu última entrega fue ${relDay(fromKey(lastActivityKey()))} y no hay nada por venir.</p>
        <div class="flex flex-wrap gap-2 mt-3"><button onclick="openNewTerm()" class="btn btn-brand btn-sm">Empezar semestre nuevo</button><button onclick="openBreakEditor()" class="btn btn-ghost btn-sm">Estoy de vacaciones</button>
        <button onclick="P.termAsk = lastActivityKey(); savePrefs(); refreshAll()" class="btn btn-ghost btn-sm">Sigo en clases</button></div></div>`;
}
function openNewTerm() {
    const n = DB.classes.length + DB.tasks.length + DB.exams.length, y = new Date();
    const label = y.getMonth() >= 6 ? `Agosto – diciembre ${y.getFullYear()}` : `Enero – junio ${y.getFullYear()}`;
    const cal = todayKey() <= UCA_CAL.prefillUntil ? UCA_CAL : { start: '', end: '' };
    openModal(`${modalHead('Empezar semestre nuevo', 'fa-box-archive')}
        ${n ? `<p class="text-sm text-gray-600 mb-3">Se guardan en Historial ${plural(DB.classes.length, 'clase', 'clases')}, ${plural(DB.tasks.length, 'tarea', 'tareas')} y ${plural(DB.exams.length, 'examen', 'exámenes')}, con tus calificaciones, faltas y notas. Las secciones quedan en blanco. Puedes restaurarlo después.</p>
        <label class="lbl" for="nt-l">Nombre del semestre que termina</label><input id="nt-l" maxlength="60" class="field w-full mb-3" value="${esc(label)}">` : ''}
        <div class="grid grid-cols-2 gap-3">
            <div class="col-span-2"><label class="lbl" for="nt-g">Tu grupo nuevo (opcional)</label><input id="nt-g" maxlength="30" class="field w-full" placeholder="6A INF" value="${n ? '' : esc(P.group)}"></div>
            <div><label class="lbl" for="nt-s">Empieza</label><input id="nt-s" type="date" class="field w-full" value="${n ? cal.start : P.semesterStart}"></div>
            <div><label class="lbl" for="nt-e">Termina</label><input id="nt-e" type="date" class="field w-full" value="${n ? cal.end : P.semesterEnd}"></div>
        </div>
        <p class="text-xs text-gray-500 mt-2">Si aún no sabes las fechas, déjalas vacías y ponlas después en Ajustes.</p>
        <div class="flex justify-end gap-2 mt-5"><button onclick="closeModal()" class="btn btn-ghost">Cancelar</button><button onclick="startNewTerm()" class="btn btn-brand">${n ? 'Guardar y empezar' : 'Guardar'}</button></div>`);
}
function startNewTerm() {
    const s = val('nt-s'), e = val('nt-e'), g = val('nt-g').trim().slice(0, 30);
    if (s && e && e <= s) return showToast('La fecha de término debe ser después de la de inicio.', 'warn');
    if ($('nt-l')) {
        saveCopy('Antes de cerrar el semestre');
        const next = closeTerm(DB, val('nt-l').trim().slice(0, 60) || 'Semestre anterior', false);
        if (!next) return showToast('No hay espacio para guardar el historial. Descarga un respaldo y vuelve a intentarlo.', 'danger');
        DB = next; saveDB();
        if (todayKey() <= UCA_CAL.prefillUntil) addSchoolDates(); // cerrar el semestre borra los periodos de exámenes
    }
    P.group = g; P.semesterStart = s; P.semesterEnd = e; savePrefs(); PLAN = loadPlan();
    if (g || s) markSetup('dates');
    applyStudentName(loadSetting(STORAGE_KEYS.name, '')); closeModal(); changeView('today');
    showToast('Listo. Ahora agrega tu horario 👇', 'ok', 4000);
}
// Lista de arranque: se quita sola al completarla
function setupState() {
    const m = loadJSON(STORAGE_KEYS.setup, {}), mdl = loadMoodle();
    return { ...m, dates: !!(P.semesterStart && P.semesterEnd) || m.dates, classes: DB.classes.length > 0, moodle: !!mdl.token || m.moodle || DB.tasks.some(t => t.kind === 'moodle'), others: m.others || DB.tasks.some(t => t.kind === 'aleks') };
}
function markSetup(k) { const m = loadJSON(STORAGE_KEYS.setup, {}); m[k] = true; saveJSON(STORAGE_KEYS.setup, m); }
function setupPending() { const s = setupState(); return !s.hide && !(s.dates && s.classes && s.moodle && s.others); }
function setupHtml() {
    const s = setupState();
    const steps = [['dates', 'Fechas y grupo', 'Cuándo empieza y termina. Así la app sabe cuándo hay clases.', 'openNewTerm()', 'Poner fechas'],
        ['classes', 'Tu horario', 'Pégalo desde UConline, Excel o un mensaje, o agrégalo clase por clase.', "openImport('schedule')", 'Pegar horario'],
        ['moodle', 'Moodle (Aulas Virtuales)', 'Entra con tu cuenta y tus entregas llegan solas.', 'openMoodleLogin()', 'Conectar'],
        ['others', 'ALEKS', 'Copia tus tareas de ALEKS y pégalas aquí.', "openImport('list', '', 'aleks')", 'Agregar']];
    return `<section class="surface-card rounded-xl p-5 shadow-sm mb-5 text-left"><div class="flex items-start justify-between gap-3"><div><p class="font-bold text-gray-900 text-lg">Prepara tu semestre</p>
        <p class="text-sm text-gray-500">Las secciones están limpias. Haz los pasos en el orden que quieras.</p></div>
        <button onclick="markSetup('hide'); refreshAll()" class="icon-act" aria-label="Ocultar la lista"><i class="fa-solid fa-xmark"></i></button></div>
        <ol class="mt-4 space-y-3">${steps.map(([k, t, d, fn, b], i) => `<li class="flex items-center gap-3"><span class="step-n ${s[k] ? 'ok' : ''}">${s[k] ? '<i class="fa-solid fa-check"></i>' : i + 1}</span>
            <span class="flex-grow min-w-0"><span class="block text-sm font-semibold text-gray-900 ${s[k] ? 'line-through opacity-60' : ''}">${t}</span>${s[k] ? '' : `<span class="block text-xs text-gray-500">${d}</span>`}</span>
            ${s[k] ? '' : `<button onclick="${fn}" class="btn ${steps.find(x => !s[x[0]])[0] === k ? 'btn-brand' : 'btn-ghost'} btn-sm">${b}</button>`}</li>`).join('')}</ol></section>`;
}
function emptyTasksHtml() {
    return `<div class="surface-card rounded-xl p-8 text-center mb-6"><i class="fa-solid fa-list-check text-4xl text-gray-300 mb-3"></i><p class="font-bold text-gray-900">Aún no hay tareas este semestre</p>
        <p class="text-sm text-gray-500 mt-1">Conecta Moodle para que lleguen solas, pega una lista o escribe una arriba.</p>
        <div class="flex flex-wrap justify-center gap-2 mt-4"><button onclick="openMoodleLogin()" class="btn btn-brand"><i class="fa-solid fa-plug"></i>Conectar Moodle</button><button onclick="openImport('list')" class="btn btn-ghost"><i class="fa-solid fa-paste"></i>Pegar tareas</button></div></div>`;
}
function archiveStats(a) {
    const done = new Set(Array.isArray(a.completed) ? a.completed : []), names = [...new Set([...a.db.classes, ...a.db.exams, ...a.db.tasks].map(x => x.subject).filter(Boolean))];
    const subs = names.map(s => {
        const row = Array.isArray(a.grades[s]) ? a.grades[s] : [], w = a.weights.length ? a.weights : [1, 1, 1]; let sum = 0, ws = 0;
        w.forEach((x, i) => { const v = parseFloat(row[i]); if (!isNaN(v)) { sum += v * x; ws += x; } });
        return { s, avg: ws ? sum / ws : null, abs: parseInt(a.absences[s]) || 0 };
    });
    const g = subs.filter(x => x.avg !== null);
    return { subs, avg: g.length ? g.reduce((t, x) => t + x.avg, 0) / g.length : null, done: a.db.tasks.filter(t => done.has(t.id)).length };
}
function renderHistory(b) {
    const list = loadArchive().reverse();
    b.innerHTML = list.length ? `<div class="space-y-4">${list.map(a => {
        const st = archiveStats(a);
        return `<section class="surface-card rounded-xl p-5 shadow-sm"><div class="flex items-start justify-between gap-3 flex-wrap"><div><p class="font-bold text-gray-900">${esc(a.label)}</p>
            <p class="text-xs text-gray-500">${a.group ? esc(a.group) + ' · ' : ''}${plural(a.db.classes.length, 'clase', 'clases')} · ${st.done} de ${plural(a.db.tasks.length, 'tarea completada', 'tareas completadas')} · ${plural(a.db.exams.length, 'examen', 'exámenes')}</p></div>
            ${st.avg !== null ? `<div class="text-right"><p class="stat-big">${st.avg.toFixed(1)}</p><p class="text-[11px] text-gray-500">promedio</p></div>` : ''}</div>
            <details class="mt-3"><summary class="cursor-pointer text-sm font-semibold brand-text">Ver materias</summary><div class="divide-y divide-gray-100 mt-2">${st.subs.map(x => `<div class="flex justify-between gap-3 py-1.5 text-sm"><span class="text-gray-700">${esc(x.s)}</span><span class="text-gray-500 whitespace-nowrap tabular-nums">${x.avg === null ? 'sin calificación' : x.avg.toFixed(1)}${x.abs ? ` · ${plural(x.abs, 'falta', 'faltas')}` : ''}</span></div>`).join('')}</div></details>
            <div class="flex flex-wrap gap-2 mt-4"><button onclick="reuseClasses('${a.id}')" class="btn btn-ghost btn-sm">Usar otra vez este horario</button><button onclick="restoreTerm('${a.id}')" class="btn btn-ghost btn-sm">Restaurar semestre</button>
            <button onclick="deleteTerm('${a.id}')" class="btn btn-ghost btn-sm text-red-600">Borrar</button></div></section>`;
    }).join('')}</div>` : '<div class="surface-card rounded-xl p-8 text-center"><i class="fa-solid fa-box-archive text-4xl text-gray-300 mb-3"></i><p class="font-bold text-gray-900">Sin semestres guardados</p><p class="text-sm text-gray-500 mt-1">Cuando empieces un semestre nuevo, el anterior aparece aquí.</p></div>';
}
function reuseClasses(id) {
    const a = loadArchive().find(x => x.id === id); if (!a) return;
    const go = () => { DB.classes = a.db.classes.map(c => ({ ...c, id: uid('c'), _seed: null })); DB.subjects = { ...a.db.subjects, ...DB.subjects }; saveDB(); changeView('week'); showToast('Horario copiado ✅', 'ok'); };
    if (DB.classes.length) confirmBox('Se reemplazan las clases que tienes ahora por las de ese semestre.', go, { yes: 'Reemplazar' }); else go();
}
function restoreTerm(id) {
    const list = loadArchive(), a = list.find(x => x.id === id); if (!a) return;
    confirmBox(`Vuelves a «${esc(a.label)}» como semestre actual. Lo que tienes ahora se guarda en Historial.`, () => {
        saveCopy('Antes de restaurar un semestre');
        const next = closeTerm(DB, 'Semestre en curso (guardado al restaurar)', false);
        if (!next) return showToast('No hay espacio para guardar lo actual, así que no se cambió nada.', 'danger');
        DB = { ...clone(a.db), breaks: DB.breaks }; ['classes', 'exams', 'tasks', 'examPeriods'].forEach(c => DB[c].forEach(x => { x._seed = null; })); saveDB();
        TERM_KEYS.forEach(k => { if (Object.keys(a[k] || {}).length) saveJSON(STORAGE_KEYS[k], a[k]); });
        P.group = a.group; savePrefs(); PLAN = loadPlan();
        saveJSON(STORAGE_KEYS.archive, loadArchive().filter(x => x.id !== id)); applyStudentName(loadSetting(STORAGE_KEYS.name, '')); refreshAll(); showToast('Semestre restaurado ✅', 'ok');
    }, { yes: 'Restaurar', danger: false });
}
function deleteTerm(id) { confirmBox('Se borra este semestre del historial.', () => { saveCopy('Antes de borrar un semestre'); saveJSON(STORAGE_KEYS.archive, loadArchive().filter(x => x.id !== id)); refreshAll(); }, { yes: 'Borrar' }); }
function cleanOverdue() {
    const ids = getPendingDeadlines().filter(d => d.due <= new Date()).map(d => d.id);
    openModal(`${modalHead('Limpiar vencidas', 'fa-broom')}<p class="text-sm text-gray-600 mb-4">Hay ${plural(ids.length, 'tarea vencida', 'tareas vencidas')} sin marcar. ¿Qué pasó con ellas?</p>
        <div class="grid gap-2"><button onclick="overdueAs('done')" class="btn btn-brand">Ya las entregué: marcar completadas</button><button onclick="overdueAs('drop')" class="btn btn-ghost">No cuentan: quitarlas de la lista</button><button onclick="closeModal()" class="btn btn-ghost">Cancelar</button></div>`, { sheet: false });
}
function overdueAs(how) {
    const ids = getPendingDeadlines().filter(d => d.due <= new Date()).map(d => d.id), done = loadCompletedTasks(), db = clone(DB);
    if (how === 'done') saveCompletedTasks([...done, ...ids]);
    else { DB.tasks = DB.tasks.filter(t => !ids.includes(t.id)); DB.deleted = [...new Set([...DB.deleted, ...ids])]; saveDB(); }
    closeModal(); refreshAll();
    showToast(how === 'done' ? `${plural(ids.length, 'tarea completada', 'tareas completadas')} ✅` : `${plural(ids.length, 'tarea quitada', 'tareas quitadas')}.`, 'ok', 8000, { label: 'Deshacer', fn: () => { if (how === 'done') saveCompletedTasks(loadCompletedTasks().filter(x => !ids.includes(x))); else { DB.tasks.push(...db.tasks.filter(t => ids.includes(t.id))); DB.deleted = DB.deleted.filter(x => !ids.includes(x)); saveDB(); } refreshAll(); } });
}

// ---------------------------------------------------------------
// Detalle de clase y faltas
// ---------------------------------------------------------------
function hasAbsence(s, k) { return (loadJSON(STORAGE_KEYS.absLog, {})[s] || []).includes(k); }
function setAbsence(s, k, on) {
    const ab = loadJSON(STORAGE_KEYS.absences, {}), log = loadJSON(STORAGE_KEYS.absLog, {}), l = log[s] = log[s] || [], i = l.indexOf(k);
    if (on === i >= 0) return;
    if (on) l.push(k); else l.splice(i, 1);
    ab[s] = Math.max(0, (ab[s] || 0) + (on ? 1 : -1));
    saveJSON(STORAGE_KEYS.absences, ab); saveJSON(STORAGE_KEYS.absLog, log);
}
const absLimit = () => parseInt(loadSetting(STORAGE_KEYS.absLimit, '6')) || 6;
function openAbsences(k = todayKey()) {
    const subs = [...new Set(itemsForDate(fromKey(k)).filter(i => !i.isExam).map(i => i.subject))];
    if (!subs.length) return showToast('Ese día no tuviste clases.', 'info');
    const ab = loadJSON(STORAGE_KEYS.absences, {});
    openModal(`${modalHead('Faltas del ' + fmtShort(fromKey(k)), 'fa-user-xmark')}<p class="text-sm text-gray-500 mb-2">Marca las clases a las que no fuiste.</p>
        <div class="divide-y divide-gray-100" id="abs-list">${subs.map((s, i) => `<label class="flex items-center gap-3 py-2.5 text-sm cursor-pointer"><input type="checkbox" class="w-5 h-5" data-i="${i}" ${hasAbsence(s, k) ? 'checked' : ''}><span class="flex-grow font-medium text-gray-800">${esc(s)}</span><span class="text-xs text-gray-500">${ab[s] || 0} de ${absLimit()}</span></label>`).join('')}</div>
        <div class="flex gap-2 mt-5"><button onclick="document.querySelectorAll('#abs-list input').forEach(x => { x.checked = true; })" class="btn btn-ghost">Falté todo el día</button><span class="flex-grow"></span><button onclick="saveAbsences('${k}')" class="btn btn-brand">Guardar</button></div>`);
    window.__absSubs = subs;
}
function saveAbsences(k) {
    document.querySelectorAll('#abs-list input').forEach(x => setAbsence(window.__absSubs[+x.dataset.i], k, x.checked));
    const ab = loadJSON(STORAGE_KEYS.absences, {}), risk = window.__absSubs.filter(s => (ab[s] || 0) >= absLimit() - 1);
    closeModal(); refreshAll();
    showToast(risk.length ? `Guardado. Cuidado con las faltas en ${esc(risk.join(', '))}.` : 'Faltas guardadas ✅', risk.length ? 'warn' : 'ok', 4000);
}
function openClassDetail(id, k = '') {
    const c = findItem('classes', id); if (!c) return;
    const x = subjectSummary(c.subject), info = subjectInfo(c.subject), day = k && fromKey(k).getDay() === c.day ? k : '';
    const row = (ic, t) => t ? `<p class="text-sm text-gray-700"><i class="fa-solid ${ic} w-5 muted"></i>${t}</p>` : '';
    openModal(`${modalHead(esc(c.subject), 'fa-chalkboard-user')}
        <div class="space-y-1.5">${row('fa-clock', `${daysOfWeek[c.day]} de ${c.start} a ${c.end}`)}${row('fa-door-open', c.room && 'Aula ' + esc(c.room))}${row('fa-user-tie', esc(info.teacher))}${row('fa-user-xmark', `${x.ab} de ${absLimit()} faltas`)}
            ${x.nextExam ? row('fa-file-signature', `Examen ${relDay(x.nextExam.day)} a las ${x.nextExam.e.start}`) : ''}</div>
        <p class="sec-title mt-5 mb-1">Pendientes (${x.pending.length})</p>
        ${x.pending.length ? `<div class="divide-y divide-gray-100">${x.pending.sort((a, b) => a.due - b.due).slice(0, 4).map(miniTaskRow).join('')}</div>` : '<p class="text-sm text-gray-500">Nada pendiente en esta materia.</p>'}
        <div class="flex flex-wrap gap-2 mt-5">
            <button onclick="closeModal(); openTaskEditor(null, { subject: '${jsq(c.subject)}' })" class="btn btn-brand"><i class="fa-solid fa-plus"></i>Tarea</button>
            ${day && day <= todayKey() ? `<button onclick="openAbsences('${day}')" class="btn btn-ghost"><i class="fa-solid fa-user-xmark"></i>Falté</button>` : ''}
            ${info.link ? `<a href="${esc(info.link)}" target="_blank" rel="noopener" class="btn btn-ghost"><i class="fa-solid fa-arrow-up-right-from-square"></i>Abrir curso</a>` : ''}
            <button onclick="closeModal(); changeView('subject', '${jsq(c.subject)}')" class="btn btn-ghost"><i class="fa-solid fa-book"></i>Materia</button>
            <button onclick="closeModal(); openClassEditor('${id}')" class="btn btn-ghost"><i class="fa-solid fa-pen"></i>Editar</button></div>`);
}

// ---------------------------------------------------------------
// Captura en una línea
// ---------------------------------------------------------------
function newSubjectColor(s, used) {
    const known = [...DB.classes, ...DB.exams, ...DB.tasks].find(x => x.subject === s); if (known) return known.color;
    if (used[s]) return used[s];
    const taken = new Set([...Object.values(used), ...DB.classes.map(c => c.color)]), order = [0, 5, 13, 1, 16, 8, 10, 4, 7, 18, 2, 9, 12, 15, 6, 11, 3, 17, 14, 19].map(i => PALETTE[i]);
    return used[s] = order.find(c => !taken.has(c)) || order[Object.keys(used).length % order.length];
}
function aleksSubject() { const t = DB.tasks.find(x => x.kind === 'aleks' && x.subject); return t ? t.subject : allSubjects().find(s => /calculo|algebra|matem|estadist|trigonom|geometr/.test(Motor.norm(s))) || ''; }
function captureHtml() {
    return `<form onsubmit="event.preventDefault(); quickAdd()" class="flex gap-2 mb-4 no-print"><label class="sr-only" for="cap-in">Agregar tarea o examen</label>
        <input id="cap-in" class="field flex-grow" style="font-size:1rem" maxlength="300" autocomplete="off" enterkeyhint="done" placeholder="Ensayo de filosofía viernes 10 pm"><button class="btn btn-brand" aria-label="Agregar"><i class="fa-solid fa-plus"></i><span class="hidden sm:inline">Agregar</span></button></form>`;
}
function itemToTask(q, color) {
    const due = `${q.date}T${q.time}`, now = toLocalInput(new Date()), open = q.opens && q.opens < due ? q.opens : (now < due ? now : `${q.date}T00:00`);
    return { id: uid('t'), kind: q.kind, subject: q.subject || (q.kind === 'aleks' ? aleksSubject() : '') || 'General', title: q.title, opens: open, due, finalDue: null, color, link: sanitizeUrl(q.link || ''), notes: '', priority: q.priority || 0, est: 0, myDay: null, subtasks: [] };
}
function itemToExam(q, color) {
    const day = fromKey(q.date).getDay(), c = DB.classes.find(x => x.day === day && x.subject === q.subject), start = q.hasTime ? q.time : c ? c.start : '07:00';
    const end = q.end && toMin(q.end) > toMin(start) ? q.end : c && !q.hasTime ? c.end : minToHHMM(Math.min(1439, toMin(start) + 120));
    return { id: uid('ex'), date: q.date, start, end, subject: q.subject || q.title.replace(/^examen(?:\s+(?:de|del))?\s+/i, '') || 'Examen', room: c ? c.room : '', color, notes: '', topics: [], ready: 0 };
}
function quickAdd() {
    const q = Motor.parseQuick(val('cap-in'), new Date(), allSubjects());
    if (!q || !q.title) return showToast('Escribe qué tienes que entregar y cuándo.', 'warn', 3000);
    const exam = q.type === 'exam', color = q.kind === 'aleks' ? '#059669' : newSubjectColor(q.subject || 'General', {});
    const it = exam ? itemToExam(q, color) : itemToTask(q, color), col = exam ? 'exams' : 'tasks';
    upsertItem(col, it); $('cap-in').value = ''; refreshAll();
    const edit = () => exam ? openExamEditor(it.id) : openTaskEditor(it.id);
    if (!q.hasDate && !q.hasTime) { edit(); showToast('No vi la fecha: le puse una semana. Cámbiala aquí.', 'info', 5000); return; }
    showToast(`<b>${esc(exam ? 'Examen: ' + it.subject : it.title)}</b><br>${esc(it.subject)} · ${fmtDay(exam ? atTime(fromKey(it.date), it.start) : parseLocal(it.due))}`, 'ok', 7000, { label: 'Editar', fn: edit });
}

// ---------------------------------------------------------------
// Pegar o importar (texto, tablas y .ics)
// ---------------------------------------------------------------
const AI_PROMPT = 'Convierte este horario a texto, una clase por renglón, con este formato exacto: «Lunes 07:00-09:00 Materia aula 411B». Escribe solo los renglones, sin explicación.';
let imp = { mode: 'auto', kind: '', classes: [], items: [], text: '' };
function openImport(mode = 'auto', text = '', kind = '') {
    imp = { mode, kind, classes: [], items: [], text };
    const hint = mode === 'schedule' ? 'Lunes 07:00-09:00 Filosofía aula 411B\nLunes 09:00-10:00 Redes Computacionales\n…o pega la tabla completa' : kind === 'aleks' ? 'Tarea 1 — 14 de febrero 23:59\nTarea 2 — 21 de febrero 23:59' : 'Mapa conceptual, Filosofía, 14 de febrero 22:59\nExamen de Ecología 3 de marzo 9:00';
    openModal(`${modalHead(mode === 'schedule' ? 'Pegar horario' : kind === 'aleks' ? 'Agregar tareas de ALEKS' : 'Pegar o importar', 'fa-paste')}
        <p class="text-sm text-gray-600 mb-3">Abre la página${kind === 'aleks' ? ' de ALEKS' : ''}, selecciona ${mode === 'schedule' ? 'tu horario' : 'la lista'}, cópialo y pégalo aquí. Antes de guardar revisas lo que se entendió.</p>
        <label class="sr-only" for="imp-t">Texto</label><textarea id="imp-t" rows="8" class="field w-full" style="font-size:1rem" placeholder="${esc(hint)}">${esc(text)}</textarea>
        <div class="flex flex-wrap gap-2 mt-3"><label class="btn btn-ghost cursor-pointer"><i class="fa-regular fa-calendar-plus"></i>Abrir archivo<input type="file" accept=".ics,.txt,.csv,.tsv,.md,text/calendar,text/plain" class="hidden" onchange="importFile(this)"></label>
        <span class="flex-grow"></span><button onclick="reviewImport()" class="btn btn-brand">Revisar</button></div>
        ${mode === 'schedule' ? `<details class="mt-4"><summary class="cursor-pointer text-sm font-semibold brand-text">Mi horario es una foto o un PDF</summary><p class="text-sm text-gray-600 mt-2">Manda la foto a Claude, ChatGPT o Gemini con esta instrucción y pega aquí la respuesta:</p><p class="surface-2 rounded-lg p-3 text-xs mt-2 border hairline">${esc(AI_PROMPT)}</p><button onclick="copyText(AI_PROMPT, 'Instrucción copiada 📋')" class="btn btn-ghost btn-sm mt-2"><i class="fa-regular fa-copy"></i>Copiar instrucción</button></details>` : ''}`, { wide: true });
    if (text) reviewImport();
}
function importFile(input) {
    const f = input.files && input.files[0]; if (!f) return;
    if (f.size > 5e6) return showToast('Ese archivo es demasiado grande.', 'warn');
    f.text().then(t => {
        if (/BEGIN:VCALENDAR/.test(t)) { const r = Motor.icsToItems(Motor.parseICS(t), allSubjects()); imp.classes = r.classes; imp.items = r.items; showImport(); }
        else { $('imp-t').value = /\.csv$/i.test(f.name) && !/\t/.test(t) ? t.replace(/,/g, '\t') : t; reviewImport(); }
    }).catch(() => showToast('No se pudo leer el archivo.', 'danger'));
}
function reviewImport() {
    const text = val('imp-t').slice(0, 200000); imp.text = text;
    if (!text.trim()) return showToast('Pega primero el texto.', 'warn', 3000);
    if (/BEGIN:VCALENDAR/.test(text)) { const r = Motor.icsToItems(Motor.parseICS(text), allSubjects()); imp.classes = r.classes; imp.items = r.items; return showImport(); }
    const classes = imp.mode === 'list' ? [] : Motor.parseSchedule(text), items = imp.mode === 'schedule' ? [] : Motor.parseList(text, new Date(), allSubjects());
    if (imp.mode === 'auto' && classes.length >= Math.max(2, items.filter(i => i.hasDate).length)) { imp.classes = classes; imp.items = []; }
    else { imp.classes = imp.mode === 'schedule' ? classes : []; imp.items = items; }
    showImport();
}
const sameTitle = (a, b) => Motor.norm(a).replace(/[^a-z0-9ñ]+/g, '') === Motor.norm(b).replace(/[^a-z0-9ñ]+/g, '');
function showImport() {
    if (imp.kind) imp.items.forEach(i => { if (i.type === 'task') { i.kind = imp.kind; if (!i.subject) i.subject = aleksSubject(); } });
    imp.classes.forEach(c => { c.dup = DB.classes.some(x => x.day === c.day && x.start === c.start && sameTitle(x.subject, c.subject)); c.on = !c.dup; });
    imp.items.forEach(i => {
        const old = i.type === 'task' ? DB.tasks.find(t => sameTitle(t.title, i.title) && (!i.subject || !t.subject || t.subject === i.subject)) : DB.exams.find(e => e.subject === i.subject && e.date === i.date);
        i.old = old ? old.id : ''; i.dup = !!old && (i.type === 'exam' || old.due === `${i.date}T${i.time}`); i.on = !i.dup && i.hasDate;
    });
    if (!imp.classes.length && !imp.items.length) return showToast(imp.mode === 'schedule' ? 'No encontré clases. Cada renglón necesita día, horas y materia; por ejemplo: Lunes 7:00-9:00 Filosofía.' : 'No encontré tareas en ese texto. Pon una por renglón, con su fecha.', 'warn', 8000);
    drawImport();
}
function impSet(l, i, k, v) { imp[l][i][k] = v; if (k === 'on') { const n = $('imp-n'); if (n) n.textContent = impCount(); } else if (k === 'date' || k === 'time') imp[l][i]['has' + (k === 'date' ? 'Date' : 'Time')] = true; }
const impCount = () => [...imp.classes, ...imp.items].filter(x => x.on).length;
function drawImport() {
    const inp = (l, i, k, v, type = 'text', extra = '') => `<input type="${type}" class="field w-full" value="${esc(v)}" ${extra} oninput="impSet('${l}',${i},'${k}',this.value)">`;
    openModal(`${modalHead('Revisa antes de guardar', 'fa-list-check')}
        <p class="text-sm text-gray-500 mb-2">Corrige lo que haga falta y quita la palomita a lo que no quieras.</p><div class="max-h-[60vh] overflow-y-auto -mx-1 px-1">
        ${imp.classes.map((c, i) => `<div class="imp-row"><input type="checkbox" class="w-5 h-5 mt-1.5" aria-label="Incluir" ${c.on ? 'checked' : ''} onchange="impSet('classes',${i},'on',this.checked)"><div class="grid grid-cols-6 gap-2">
            <div class="col-span-4">${inp('classes', i, 'subject', c.subject, 'text', 'maxlength="80" aria-label="Materia"')}</div><div class="col-span-2">${inp('classes', i, 'room', c.room, 'text', 'maxlength="30" placeholder="Aula" aria-label="Aula"')}</div>
            <select class="field col-span-2" aria-label="Día" onchange="impSet('classes',${i},'day',+this.value)">${[1, 2, 3, 4, 5, 6, 0].map(d => `<option value="${d}" ${d === c.day ? 'selected' : ''}>${daysShort[d]}</option>`).join('')}</select>
            <div class="col-span-2">${inp('classes', i, 'start', c.start, 'time', 'aria-label="Empieza"')}</div><div class="col-span-2">${inp('classes', i, 'end', c.end, 'time', 'aria-label="Termina"')}</div>
            ${c.dup ? '<p class="col-span-6 text-xs text-gray-500">Ya está en tu horario.</p>' : ''}</div></div>`).join('')}
        ${imp.items.map((t, i) => `<div class="imp-row"><input type="checkbox" class="w-5 h-5 mt-1.5" aria-label="Incluir" ${t.on ? 'checked' : ''} onchange="impSet('items',${i},'on',this.checked)"><div class="grid grid-cols-6 gap-2">
            <div class="col-span-6">${inp('items', i, 'title', t.title, 'text', 'maxlength="200" aria-label="Título"')}</div>
            <div class="col-span-4">${inp('items', i, 'subject', t.subject, 'text', 'maxlength="80" list="subject-list" placeholder="Materia" aria-label="Materia"')}</div>
            <select class="field col-span-2" aria-label="Tipo" onchange="const v=this.value; impSet('items',${i},'type',v==='exam'?'exam':'task'); if(v!=='exam')impSet('items',${i},'kind',v)">${[['moodle', 'Moodle'], ['aleks', 'ALEKS'], ['otra', 'Tarea'], ['exam', 'Examen']].map(([v, l]) => `<option value="${v}" ${(t.type === 'exam' ? 'exam' : t.kind) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
            <div class="col-span-3">${inp('items', i, 'date', t.date, 'date', 'aria-label="Fecha"')}</div><div class="col-span-3">${inp('items', i, 'time', t.time, 'time', 'aria-label="Hora"')}</div>
            ${t.dup ? '<p class="col-span-6 text-xs text-gray-500">Ya la tienes.</p>' : t.old ? '<p class="col-span-6 text-xs text-amber-700">Ya la tienes con otra fecha: se actualiza.</p>' : !t.hasDate ? '<p class="col-span-6 text-xs text-amber-700">No encontré su fecha. Ponla antes de incluirla.</p>' : ''}</div></div>`).join('')}
        </div>${subjectDatalist()}
        <div class="flex gap-2 mt-4"><button onclick="openImport(imp.mode, '', imp.kind); $('imp-t').value = imp.text" class="btn btn-ghost">Volver</button><span class="flex-grow"></span><button onclick="saveImport()" class="btn btn-brand">Agregar <span id="imp-n">${impCount()}</span></button></div>`, { wide: true });
}
function saveImport() {
    const used = {}, cls = imp.classes.filter(c => c.on), its = imp.items.filter(i => i.on);
    if (!cls.length && !its.length) return showToast('No hay nada seleccionado.', 'warn', 3000);
    if (cls.some(c => !c.subject.trim() || !TIME_RE.test(c.start) || !TIME_RE.test(c.end) || toMin(c.end) <= toMin(c.start))) return showToast('Revisa las clases: falta la materia o la hora de término es antes de la de inicio.', 'warn');
    if (its.some(i => !i.title.trim() || !DATE_RE.test(i.date) || !TIME_RE.test(i.time))) return showToast('Revisa que cada tarea tenga título, fecha y hora.', 'warn');
    const before = clone(DB);
    cls.forEach(c => { const s = c.subject.trim().slice(0, 80); DB.classes.push({ id: uid('c'), _seed: null, day: c.day, start: c.start, end: c.end, subject: s, room: c.room.trim().slice(0, 30), color: newSubjectColor(s, used) }); });
    its.forEach(i => {
        i.title = i.title.trim(); i.subject = i.subject.trim();
        const old = i.old && i.type === 'task' && findItem('tasks', i.old);
        if (old) { old.due = `${i.date}T${i.time}`; old._seed = null; if (old.opens >= old.due) old.opens = `${i.date}T00:00`; return; }
        const col = i.type === 'exam' ? 'exams' : 'tasks', color = i.kind === 'aleks' ? '#059669' : newSubjectColor(i.subject || 'General', used);
        DB[col].push({ ...(col === 'exams' ? itemToExam(i, color) : itemToTask(i, color)), _seed: null });
    });
    saveDB(); if (imp.kind === 'aleks') markSetup('others');
    closeModal(); if (isInApp()) changeView(cls.length ? 'week' : its.every(i => i.type === 'exam') ? 'exams' : 'tasks'); else refreshAll();
    showToast([cls.length && plural(cls.length, 'clase', 'clases'), its.length && plural(its.length, 'pendiente', 'pendientes')].filter(Boolean).join(' y ') + ' en tu horario ✅', 'ok', 8000, { label: 'Deshacer', fn: () => { DB = before; saveDB(); refreshAll(); } });
}
// Texto que llega con «Compartir» (Android) o con el botón «Mandar a Mi Horario» (compu)
function readShared() {
    let t = '';
    try {
        const q = new URLSearchParams(location.search);
        if (q.has('texto') || q.has('titulo')) t = [q.get('titulo'), q.get('texto')].filter(Boolean).join('\n');
        const m = location.hash.match(/^#pegar=(.*)$/); if (m) t = decodeURIComponent(m[1]);
    } catch (e) { /* enlace dañado */ }
    if (t) history.replaceState(null, '', location.pathname);
    return t.slice(0, 200000);
}
window.addEventListener('hashchange', () => { if (location.hash.startsWith('#pegar=')) { const t = readShared(); if (t) openImport('auto', t); } });

// ---------------------------------------------------------------
// Moodle: usa la API oficial de la app móvil de Moodle.
// La contraseña viaja solo de este navegador a tu Moodle y no se guarda;
// lo que queda es la llave (token), fuera de los respaldos y enlaces.
// ---------------------------------------------------------------
const MOODLE_KEY = 'mihorario_moodle';
function loadMoodle() { const v = loadJSON(MOODLE_KEY, {}); return v && typeof v === 'object' ? v : {}; }
function moodleBase(u) {
    const s = sanitizeUrl(u); if (!s) return '';
    const p = new URL(s), local = p.hostname.endsWith('.localhost');
    return (p.protocol === 'https:' || local ? p.origin : 'https://' + p.host) + p.pathname.replace(/\/(?:my|login|course|calendar|user|mod|grade|admin)(?:\/.*)?$/, '').replace(/\/index\.php$/, '').replace(/\/+$/, '');
}
const plain = h => { const d = new DOMParser().parseFromString(String(h ?? ''), 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim(); };
class MoodleError extends Error { constructor(code, msg) { super(msg || code); this.code = code; } }
async function moodlePost(url, params) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
    let res;
    try { res = await fetch(url, { method: 'POST', body: new URLSearchParams(params), signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); }
    catch (e) { throw new MoodleError('network'); } finally { clearTimeout(to); }
    let j; try { j = await res.json(); } catch (e) { throw new MoodleError('format'); }
    if (j && (j.errorcode || j.error || j.exception)) throw new MoodleError(j.errorcode || 'error', plain(j.error || j.message));
    return j;
}
function moodleCall(m, fn, args = {}) {
    const p = { wstoken: m.token, wsfunction: fn, moodlewsrestformat: 'json' };
    Object.entries(args).forEach(([k, v]) => { if (Array.isArray(v)) v.forEach((x, i) => { p[`${k}[${i}]`] = x; }); else p[k] = v; });
    return moodlePost(m.base + '/webservice/rest/server.php', p);
}
function moodleErrorText(e) {
    if (e.code === 'network') return navigator.onLine ? 'Tu Moodle no dejó que la app se conecte directo desde el navegador. Usa la opción del calendario, aquí abajo.' : 'No hay internet. Inténtalo cuando te conectes.';
    if (e.code === 'invalidlogin') return 'Usuario o contraseña incorrectos.';
    if (['enablewsdescription', 'servicenotavailable', 'accessexception', 'sitemaintenance', 'cannotcreatetoken'].includes(e.code)) return 'Tu escuela no tiene activada la conexión para apps en Moodle. Usa la opción del calendario, aquí abajo.';
    if (['invalidtoken', 'accesstokenexpired'].includes(e.code)) return 'Tu sesión de Moodle caducó. Vuelve a entrar.';
    return e.message && e.message !== e.code ? 'Moodle respondió: ' + e.message : 'Moodle no respondió como se esperaba. Inténtalo más tarde o usa la opción del calendario.';
}
function openMoodleLogin() {
    const m = loadMoodle(), url = m.base || loadSetting(STORAGE_KEYS.moodleUrl, DEFAULT_MOODLE_URL);
    openModal(`${modalHead('Conectar Moodle', 'fa-plug')}
        <form onsubmit="event.preventDefault(); connectMoodle()">
        <label class="lbl" for="md-u">Dirección de tu Moodle</label><input id="md-u" type="url" class="field w-full mb-3" style="font-size:1rem" value="${esc(url)}">
        <label class="lbl" for="md-n">Usuario</label><input id="md-n" class="field w-full mb-3" style="font-size:1rem" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(m.user || '')}">
        <label class="lbl" for="md-p">Contraseña</label><input id="md-p" type="password" class="field w-full" style="font-size:1rem" autocomplete="current-password">
        <p class="text-xs text-gray-500 mt-2">Va directo de tu navegador a tu Moodle y no se guarda. Queda una llave en este dispositivo para leer tus materias y entregas; no se incluye en respaldos ni enlaces. No la uses en una compu prestada.</p>
        <p id="md-err" class="hidden text-sm font-semibold text-red-700 bg-red-50 rounded-lg p-3 mt-3" role="alert"></p>
        <button id="md-go" class="btn btn-brand w-full mt-4" style="padding:.7rem">Conectar</button></form>
        <details class="mt-4" id="md-alt"><summary class="cursor-pointer text-sm font-semibold brand-text">Si no funciona o entras con Google o Microsoft</summary>
            <p class="text-sm text-gray-600 mt-2">Trae tus entregas con el calendario de Moodle:</p><ol class="list-decimal pl-5 text-sm text-gray-600 mt-1 space-y-1"><li>En Moodle abre Calendario → Importar o exportar calendarios → Exportar calendario.</li><li>Elige «Todos los eventos» y el rango más largo, y toca Exportar.</li><li>Abre aquí el archivo que se descargó.</li></ol>
            <label class="btn btn-ghost cursor-pointer mt-3"><i class="fa-regular fa-calendar-plus"></i>Abrir archivo .ics<input type="file" accept=".ics,text/calendar" class="hidden" onchange="importFile(this)"></label></details>`);
}
let syncing = false;
async function connectMoodle() {
    const base = moodleBase(val('md-u')), user = val('md-n').trim(), pass = val('md-p');
    const fail = t => { const e = $('md-err'); if (e) { e.textContent = t; e.classList.remove('hidden'); $('md-alt').open = true; } else showToast(esc(t), 'warn'); };
    if (!base) return fail('Revisa la dirección de tu Moodle.');
    if (!user || !pass) return fail('Escribe tu usuario y tu contraseña.');
    const b = $('md-go'); b.disabled = true; b.textContent = 'Conectando…';
    try {
        const t = await moodlePost(base + '/login/token.php', { username: user, password: pass, service: 'moodle_mobile_app' });
        if (!t || !t.token) throw new MoodleError('format');
        const m = { base, token: String(t.token), user };
        const info = await moodleCall(m, 'core_webservice_get_site_info');
        m.userid = info.userid; m.name = plain(info.fullname);
        saveJSON(MOODLE_KEY, m); saveSetting(STORAGE_KEYS.moodleUrl, base + '/my/courses.php');
        closeModal(); await syncMoodle(true);
    } catch (e) { fail(moodleErrorText(e)); }
    if ($('md-go')) { $('md-go').disabled = false; $('md-go').textContent = 'Conectar'; if ($('md-p')) $('md-p').value = ''; }
}
function disconnectMoodle() {
    confirmBox('Se borra la llave de este dispositivo. Tus tareas se quedan.', () => { removeSetting(MOODLE_KEY); refreshAll(); showToast('Moodle desconectado. Si quieres anular la llave también en tu cuenta, cambia tu contraseña en Moodle.', 'ok', 8000); }, { yes: 'Desconectar', danger: false });
}
// Nombre corto de la materia: el que ya usas, o el del curso sin claves ni grupo
function courseSubject(c, map) {
    const name = plain(c.fullname || c.displayname || c.shortname);
    if (map[c.id]) return map[c.id];
    const clean = name.replace(/^[A-Z0-9]{2,}[-_][A-Z0-9_-]+\s*[-:·|]?\s*/, '').replace(/\s*[([][^)\]]*[)\]]\s*$/, '').trim() || name;
    return Motor.matchSubject(name, getSubjects()) || clean.slice(0, 80);
}
async function syncMoodle(loud = false) {
    const m = loadMoodle(); if (!m.token || syncing) return;
    syncing = true; if (loud) refreshAll();
    try {
        const now = Math.floor(Date.now() / 1000), list = await moodleCall(m, 'core_enrol_get_users_courses', { userid: m.userid }), courses = {}, map = {};
        (Array.isArray(list) ? list : []).forEach(c => { courses[c.id] = { id: c.id, name: courseSubject(c, map), over: !!c.enddate && c.enddate < now }; });
        // Pendientes con fecha: tareas, cuestionarios, foros… (Moodle quita las que ya entregaste)
        const events = []; let after = 0;
        for (let i = 0; i < 10; i++) {
            const r = await moodleCall(m, 'core_calendar_get_action_events_by_timesort', { timesortfrom: now, limitnum: 50, ...(after ? { aftereventid: after } : {}) });
            events.push(...(r.events || [])); if (!r.events || r.events.length < 50) break; after = r.lastid;
        }
        // Fecha de apertura y tareas ya entregadas (si la escuela lo permite)
        const assigns = {}, live = Object.values(courses).filter(c => !c.over).map(c => c.id);
        if (live.length) try { const a = await moodleCall(m, 'mod_assign_get_assignments', { courseids: live }); (a.courses || []).forEach(c => (c.assignments || []).forEach(x => { assigns[x.id] = { ...x, course: c.id }; })); } catch (e) { if (e.code === 'invalidtoken') throw e; }
        const used = {}, seen = new Set(), done = new Set(loadCompletedTasks()), res = { add: 0, move: 0, done: 0 };
        const put = (id, subject, title, dueS, openS, link) => {
            seen.add(id); if (DB.deleted.includes(id)) return;
            const due = toLocalInput(new Date(dueS * 1000)), cur = findItem('tasks', id); let opens = toLocalInput(new Date((openS || Math.min(now, dueS - 3600)) * 1000));
            if (opens >= due) opens = `${due.slice(0, 10)}T00:00`;
            if (cur) { if (cur.due !== due) { cur.due = due; res.move++; if (done.has(id)) done.delete(id); } if (openS) cur.opens = opens; cur.title = title; if (link) cur.link = link; return; }
            const twin = DB.tasks.find(t => !t.id.startsWith('mdl-') && t.kind === 'moodle' && sameTitle(t.title, title) && t.subject === subject);
            if (twin) { if (twin.due !== due) { twin.due = due; res.move++; } return; }
            DB.tasks.push({ id, _seed: null, kind: 'moodle', subject, title, opens, due, finalDue: null, color: newSubjectColor(subject, used), link, notes: '', priority: 0, est: 0, myDay: null, subtasks: [] }); res.add++;
        };
        events.forEach(e => {
            const cid = e.course && e.course.id, subject = (courses[cid] && courses[cid].name) || (e.course ? courseSubject(e.course, map) : 'General');
            const title = plain(e.activityname || e.name).replace(/\s+(?:est[aá] en fecha de entrega|vence|cierra|is due|closes)$/i, '').slice(0, 200), mod = String(e.modulename || 'ev').replace(/\W/g, ''), a = mod === 'assign' ? assigns[e.instance] : null;
            if (!title || !e.timesort) return;
            put(`mdl-${mod}-${parseInt(e.instance) || parseInt(e.id)}`, subject, title, e.timesort, a && a.allowsubmissionsfromdate, sanitizeUrl((e.action && e.action.url) || e.url || ''));
        });
        // Las que ya no aparecen como pendientes: se pregunta a Moodle si ya se entregaron
        const missing = DB.tasks.filter(t => t.id.startsWith('mdl-assign-') && !seen.has(t.id) && !done.has(t.id) && assigns[+t.id.slice(11)]).slice(0, 25);
        for (const t of missing) {
            try { const s = await moodleCall(m, 'mod_assign_get_submission_status', { assignid: +t.id.slice(11) }), sub = s.lastattempt && (s.lastattempt.submission || s.lastattempt.teamsubmission); if (sub && sub.status === 'submitted') { done.add(t.id); res.done++; const at = loadJSON(STORAGE_KEYS.completedAt, {}); at[t.id] = new Date((sub.timemodified || now) * 1000).toISOString(); saveJSON(STORAGE_KEYS.completedAt, at); } } catch (e) { if (e.code === 'invalidtoken') throw e; break; }
        }
        Object.values(courses).filter(c => !c.over).forEach(c => { const i = DB.subjects[c.name] || { teacher: '', email: '', link: '', credits: '' }; if (!i.link) DB.subjects[c.name] = { ...i, link: `${m.base}/course/view.php?id=${c.id}` }; });
        saveCompletedTasks([...done]); saveDB();
        saveJSON(MOODLE_KEY, { ...m, last: Date.now(), error: '', courses: Object.values(courses).filter(c => !c.over).map(c => c.name) });
        const parts = [res.add && plural(res.add, 'tarea nueva', 'tareas nuevas'), res.move && plural(res.move, 'cambió de fecha', 'cambiaron de fecha'), res.done && plural(res.done, 'ya entregada', 'ya entregadas')].filter(Boolean);
        if (parts.length) showToast(`<b>Moodle</b><br>${parts.join(', ')}.`, 'ok', 7000); else if (loud) showToast('Moodle conectado. No hay entregas nuevas.', 'ok', 4000);
    } catch (e) {
        const text = e instanceof MoodleError ? moodleErrorText(e) : 'No se pudo leer la respuesta de Moodle.';
        if (!(e instanceof MoodleError)) console.error(e);
        const expired = ['invalidtoken', 'accesstokenexpired'].includes(e.code), cur = loadMoodle();
        if (cur.token) saveJSON(MOODLE_KEY, { ...cur, error: text, ...(expired ? { token: '' } : {}) });
        if (loud || expired) showToast(esc(text), 'warn', 8000);
    }
    syncing = false; refreshAll();
}
function autoSync() { const m = loadMoodle(); if (m.token && navigator.onLine && Date.now() - (m.last || 0) > HOUR) syncMoodle(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('lock-screen').classList.contains('hidden')) autoSync(); });
const agoText = t => { const n = Math.round((Date.now() - t) / MIN); return n < 1 ? 'ahora mismo' : `hace ${formatMinutes(n)}`; };
function syncBarHtml() {
    const m = loadMoodle(); if (!m.token && !m.error) return '';
    return `<div class="flex items-center gap-2 mb-4 text-sm text-gray-600"><i class="fa-solid ${m.error ? 'fa-triangle-exclamation text-amber-500' : 'fa-circle-check text-emerald-500'}"></i><span class="flex-grow">${syncing ? 'Actualizando Moodle…' : m.error ? esc(m.error) : `Moodle al día, ${agoText(m.last || Date.now())}`}</span>
        <button onclick="${m.token ? 'syncMoodle(true)' : 'openMoodleLogin()'}" class="btn btn-ghost btn-sm" ${syncing ? 'disabled' : ''}><i class="fa-solid fa-arrows-rotate"></i>${m.token ? 'Actualizar' : 'Entrar'}</button></div>`;
}
// Botón para la barra de marcadores: copia el texto de la página abierta y lo trae aquí
function bookmarklet() { return `javascript:(()=>{const t=(getSelection()+'').trim()||document.body.innerText;open('${location.origin}${location.pathname}#pegar='+encodeURIComponent(t.slice(0,60000)))})()`; }
function renderConnect(b) {
    const m = loadMoodle(), head = (ic, c, t, s) => `<div class="flex items-center gap-3 mb-3"><span class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white" style="background:${c}"><i class="fa-solid ${ic}"></i></span><div><p class="font-bold text-gray-900 leading-tight">${t}</p><p class="text-xs text-gray-500">${s}</p></div></div>`;
    b.innerHTML = `<div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section class="surface-card rounded-xl p-5 shadow-sm">${head('fa-graduation-cap', '#7c3aed', 'Moodle · Aulas Virtuales', m.token ? 'Conectado' + (m.name ? ' como ' + esc(m.name) : '') : 'Automático, con tu cuenta')}
            ${m.token ? `${syncBarHtml()}${m.courses && m.courses.length ? `<p class="sec-title mb-1">Tus cursos</p><ul class="text-sm text-gray-700 space-y-0.5 mb-4">${m.courses.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}<div class="flex flex-wrap gap-2"><button onclick="openMoodle()" class="btn btn-ghost btn-sm">Abrir Moodle</button><button onclick="disconnectMoodle()" class="btn btn-ghost btn-sm">Desconectar</button></div>`
            : `<p class="text-sm text-gray-600 mb-4">Trae tus materias y entregas, avisa si cambia una fecha y marca lo que ya entregaste.</p><div class="flex flex-wrap gap-2"><button onclick="openMoodleLogin()" class="btn btn-brand">Conectar</button><button onclick="openMoodle()" class="btn btn-ghost">Abrir Moodle</button></div>`}</section>
        <section class="surface-card rounded-xl p-5 shadow-sm">${head('fa-school', '#1e40af', 'UConline', 'Horario, copiar y pegar')}
            <p class="text-sm text-gray-600 mb-4">Abre tu horario en UConline, selecciónalo, cópialo y pégalo aquí.</p>
            <div class="flex flex-wrap gap-2"><a href="${esc(sanitizeUrl(P.uconlineUrl) || UCONLINE_URL)}" target="_blank" rel="noopener" class="btn btn-ghost">Abrir UConline</a><button onclick="openImport('schedule')" class="btn btn-brand">Pegar horario</button></div></section>
        <section class="surface-card rounded-xl p-5 shadow-sm">${head('fa-laptop-code', '#059669', 'ALEKS', 'Tareas, copiar y pegar')}
            <p class="text-sm text-gray-600 mb-4">Abre tus tareas en ALEKS, cópialas con su fecha y pégalas aquí. El plazo extra se agrega al editar cada una.</p>
            <div class="flex flex-wrap gap-2"><a href="${esc(getAleksUrl())}" target="_blank" rel="noopener" class="btn btn-ghost">Abrir ALEKS</a><button onclick="openImport('list', '', 'aleks')" class="btn btn-brand">Pegar tareas</button></div></section></div>
        <section class="surface-card rounded-xl p-5 shadow-sm mt-4"><p class="font-bold text-gray-900">Un botón para tu compu</p><p class="text-sm text-gray-600 mt-1 mb-3">Arrastra este botón a la barra de marcadores. Cuando estés en UConline, ALEKS o Moodle, tócalo: manda el texto de esa página a Mi Horario para que lo revises. No lee contraseñas.</p>
            <a id="bmk" href="#" onclick="event.preventDefault(); showToast('Arrástralo a tu barra de marcadores.', 'info', 4000)" class="btn btn-ghost"><i class="fa-solid fa-bookmark"></i>Mandar a Mi Horario</a></section>`;
    $('bmk').setAttribute('href', bookmarklet());
}

// ---------------------------------------------------------------
// Plan de estudio
// ---------------------------------------------------------------
function loadPlan() {
    const v = loadJSON(STORAGE_KEYS.plan, null), l = v && Array.isArray(v.blocks) ? v.blocks : [];
    return { made: (v && +v.made) || 0, blocks: l.filter(b => b && ID_RE.test(String(b.id)) && ID_RE.test(String(b.ref)) && DATE_RE.test(b.date) && TIME_RE.test(b.start)).map(b => ({ id: String(b.id), ref: String(b.ref), type: b.type === 'exam' ? 'exam' : 'task', date: b.date, start: b.start, min: clamp(parseInt(b.min) || 45, 5, 600), done: !!b.done })) };
}
let PLAN = loadPlan();
function savePlan() { saveJSON(STORAGE_KEYS.plan, PLAN); }
const planned = id => PLAN.blocks.filter(b => b.ref === id && b.done).reduce((a, b) => a + b.min, 0);
function workLeft(d) { const n = d.subtasks.length, f = n ? d.subtasks.filter(s => s.done).length / n : 0; return Math.max(15, Math.round((d.est || 60) * (1 - f)) - planned(d.id)); }
function planItems() {
    const now = Date.now(), end = now + 14 * DAY;
    const tasks = getPendingDeadlines().filter(d => d.due > now && d.opens < end).map(d => ({ id: d.id, type: 'task', min: workLeft(d), due: +d.due, opens: +d.opens, priority: d.priority }));
    const exams = DB.exams.map(e => ({ e, ...examTimes(e) })).filter(x => x.start > now && x.start < end && (x.e.ready || 0) < 100).map(x => ({ id: x.e.id, type: 'exam', due: +x.start, opens: 0, min: Math.max(0, Math.ceil(5 * (1 - (x.e.ready || 0) / 100)) * P.study.session - planned(x.e.id)) })).filter(x => x.min > 0);
    return [...tasks, ...exams];
}
function makePlan() {
    const items = planItems();
    if (!items.length) return showToast('No hay tareas ni exámenes por venir para planear.', 'info', 4000);
    const S2 = P.study, keep = PLAN.blocks.filter(b => b.done), now = new Date();
    const r = Motor.buildPlan(items, { now, session: S2.session, max: S2.max,
        window: d => { const we = d.getDay() === 0 || d.getDay() === 6; if (we && !S2.weekend) return null; const w = we ? [S2.wfrom, S2.wto] : [S2.from, S2.to]; return toMin(w[1]) > toMin(w[0]) ? w.map(toMin) : null; },
        busy: d => [...itemsForDate(d).map(i => [i.startMin, i.endMin]), ...keep.filter(b => b.date === dateKey(d)).map(b => [toMin(b.start), toMin(b.start) + b.min])] });
    PLAN = { made: Date.now(), blocks: [...keep, ...r.blocks.map(b => ({ ...b, id: uid('pb'), done: false }))] }; savePlan();
    if (isInApp()) refreshAll();
    openPlan(r.missing);
}
function planRef(b) {
    if (b.type === 'exam') { const e = findItem('exams', b.ref); return e && { title: 'Repasar para el examen', subject: e.subject, color: e.color, open: `openExamDetail('${e.id}')`, over: false }; }
    const t = findItem('tasks', b.ref); return t && { title: t.title, subject: t.kind === 'aleks' ? 'ALEKS' : t.subject, color: t.color, open: `openTaskDetail('${t.id}')`, over: loadCompletedTasks().includes(t.id) };
}
function planRow(b) {
    const r = planRef(b); if (!r || (r.over && !b.done)) return '';
    return `<div class="flex items-start gap-2.5 py-2"><input type="checkbox" class="mt-1 w-4 h-4 flex-shrink-0" ${b.done ? 'checked' : ''} aria-label="Bloque hecho" onchange="togglePlan('${b.id}', this.checked)">
        <button onclick="${r.open}" class="text-left min-w-0 flex-grow"><span class="block text-xs font-semibold text-gray-500 tabular-nums">${b.start}, ${formatMinutes(b.min)} · ${esc(r.subject)}</span><span class="block text-sm font-semibold text-gray-900 leading-snug ${b.done ? 'line-through opacity-60' : ''}">${esc(r.title)}</span></button></div>`;
}
function togglePlan(id, on) { const b = PLAN.blocks.find(x => x.id === id); if (!b) return; b.done = on; savePlan(); if (on) { logActivity(); checkAchievements(); } if (isInApp() && !$('modal-root').innerHTML) refreshAll(); }
const planBlocks = k => PLAN.blocks.filter(b => b.date === k).sort((a, b) => a.start.localeCompare(b.start));
function planDayHtml(k, isToday) {
    const rows = planBlocks(k).map(planRow).join(''), late = isToday && PLAN.blocks.some(b => !b.done && b.date < k && planRow(b));
    if (!rows && !late) return '';
    return `<div class="surface-card rounded-xl p-4 shadow-sm"><div class="flex items-center justify-between mb-1"><p class="font-bold text-gray-900"><i class="fa-solid fa-wand-magic-sparkles brand-text mr-2"></i>Plan de ${isToday ? 'hoy' : 'este día'}</p><button onclick="openPlan()" class="text-xs font-semibold brand-text hover:underline">Ver todo</button></div>
        <div class="divide-y divide-gray-100">${rows}</div>${late ? '<div class="flex items-center gap-2 mt-2 text-xs text-gray-500"><span class="flex-grow">Quedaron bloques sin hacer.</span><button onclick="makePlan()" class="btn btn-ghost btn-sm">Reacomodar</button></div>' : ''}</div>`;
}
function nextStepHtml() {
    const top = Motor.rankTasks(getPendingDeadlines().map(d => ({ id: d.id, d, due: +d.due, opens: +d.opens, priority: d.priority, min: workLeft(d) })))[0];
    const exam = DB.exams.map(e => ({ e, ...examTimes(e) })).filter(x => x.start > Date.now() && x.start - Date.now() < 7 * DAY && (x.e.ready || 0) < 80).sort((a, b) => a.start - b.start)[0];
    if (!top && !exam) return '';
    const ex = exam && (!top || (exam.start - Date.now() < 2 * DAY && top.due > exam.start)), has = PLAN.blocks.some(b => !b.done && b.date >= todayKey());
    const s = ex ? { subject: exam.e.subject, title: `Repasa para el examen de ${exam.e.subject}`, why: `Es ${relDay(exam.day)} a las ${exam.e.start}`, open: `openExamDetail('${exam.e.id}')` }
        : { subject: top.d.subject, title: top.d.title, why: `${top.d.kind === 'aleks' ? 'ALEKS' : top.d.subject}, vence ${relDay(top.d.due)}. Te falta cerca de ${formatMinutes(top.min)}`, open: `openTaskDetail('${top.d.id}')` };
    return `<section class="surface-card rounded-xl p-4 shadow-sm mb-5 flex flex-col sm:flex-row sm:items-center gap-3 no-print"><button onclick="${s.open}" class="text-left flex-grow min-w-0"><span class="block text-xs font-semibold text-gray-500">Empieza por esto</span>
        <span class="block font-bold text-gray-900 leading-snug">${esc(s.title)}</span><span class="block text-sm text-gray-500">${esc(s.why)}.</span></button>
        <div class="flex gap-2 flex-shrink-0"><button onclick="startPomoFor('${jsq(s.subject)}')" class="btn btn-brand"><i class="fa-solid fa-play"></i>Empezar</button><button onclick="${has ? 'openPlan()' : 'makePlan()'}" class="btn btn-ghost">${has ? 'Ver mi plan' : 'Planear 14 días'}</button></div></section>`;
}
function openPlan(missing = []) {
    const days = [...new Set(PLAN.blocks.filter(b => b.date >= todayKey()).map(b => b.date))].sort().map(k => [k, planBlocks(k).map(planRow).join('')]).filter(x => x[1]);
    const miss = missing.map(m => ({ r: planRef({ ref: m.id, type: findItem('exams', m.id) ? 'exam' : 'task' }), min: m.min })).filter(x => x.r);
    openModal(`${modalHead('Plan de estudio', 'fa-wand-magic-sparkles')}
        ${miss.length ? `<div class="bg-amber-50 rounded-lg p-3 text-sm text-amber-800 mb-3"><b>No cupo todo.</b> Falta tiempo para ${miss.map(x => `${esc(x.r.title)} (${esc(x.r.subject)}, ${formatMinutes(x.min)})`).join('; ')}. Da más horas en Ajustes o empieza antes.</div>` : ''}
        ${days.length ? `<div class="max-h-[55vh] overflow-y-auto">${days.map(([k, h]) => `<p class="sec-title mt-3">${esc(fmtDate(fromKey(k)))}</p><div class="divide-y divide-gray-100">${h}</div>`).join('')}</div>` : '<p class="text-sm text-gray-500">No hay bloques por venir.</p>'}
        <p class="text-xs text-gray-500 mt-3">Usa tus horas libres (${P.study.from} a ${P.study.to}), hasta ${formatMinutes(P.study.max)} al día. Las tareas sin tiempo estimado cuentan como 1 hora.</p>
        <div class="flex flex-wrap gap-2 mt-4"><button onclick="makePlan()" class="btn btn-brand">Volver a planear</button><button onclick="exportPlanICS()" class="btn btn-ghost"><i class="fa-regular fa-calendar-plus"></i>Al calendario</button><button onclick="closeModal(); changeView('settings')" class="btn btn-ghost">Cambiar horas</button></div>`, { wide: true, onClose: () => { if (isInApp()) refreshAll(); } });
}
function exportPlanICS() {
    const stamp = icsStamp(), l = PLAN.blocks.filter(b => !b.done && b.date >= todayKey()).map(b => ({ b, r: planRef(b) })).filter(x => x.r && !x.r.over);
    if (!l.length) return showToast('No hay bloques por exportar.', 'warn');
    downloadFile('plan-de-estudio.ics', icsWrap(l.map(({ b, r }) => { const s = atTime(fromKey(b.date), b.start); return ['BEGIN:VEVENT', `UID:${b.id}@mi-horario`, `DTSTAMP:${stamp}`, `DTSTART:${icsLocal(s)}`, `DTEND:${icsLocal(new Date(+s + b.min * MIN))}`, `SUMMARY:${icsEscape('Estudiar: ' + r.subject)}`, `DESCRIPTION:${icsEscape(r.title)}`, ...icsAlarm('-PT5M', 'Toca estudiar: ' + r.subject), 'END:VEVENT']; }), 'Plan de estudio'), 'text/calendar');
    showToast('Archivo descargado. Ábrelo para agregarlo a tu calendario.', 'ok');
}
function setStudy(k, v) { P.study[k] = v; savePrefs(); P = loadPrefs(); }
function studySettingsHtml() {
    const t = (k, l) => `<label class="sr-only" for="sty-${k}">${l}</label><input id="sty-${k}" type="time" value="${P.study[k]}" onchange="setStudy('${k}', this.value)" class="field py-1">`;
    return `<p class="text-sm text-gray-600 mb-3">Cuándo puedes estudiar. El plan respeta tus clases.</p>
        <p class="lbl">Entre semana</p><div class="flex items-center gap-2 mb-3 text-sm">${t('from', 'Desde')} a ${t('to', 'Hasta')}</div>
        <label class="flex items-center gap-2 text-sm mb-2"><input type="checkbox" class="w-4 h-4" ${P.study.weekend ? 'checked' : ''} onchange="setStudy('weekend', this.checked)">También en fin de semana</label>
        <div class="flex items-center gap-2 mb-3 text-sm">${t('wfrom', 'Desde')} a ${t('wto', 'Hasta')}</div>
        <div class="flex flex-wrap gap-3"><label class="text-xs font-semibold text-gray-500">Máximo al día<select class="field block mt-1" onchange="setStudy('max', +this.value)">${[45, 60, 90, 120, 180, 240].map(n => `<option value="${n}" ${P.study.max === n ? 'selected' : ''}>${formatMinutes(n)}</option>`).join('')}</select></label>
        <label class="text-xs font-semibold text-gray-500">Cada bloque<select class="field block mt-1" onchange="setStudy('session', +this.value)">${[25, 30, 45, 60, 90].map(n => `<option value="${n}" ${P.study.session === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></label></div>`;
}

// ---------------------------------------------------------------
// Calendario académico oficial de Prepa UCA, enero – julio 2027
// Copiado del calendario impreso. Para otro semestre: cambia UCA_CAL y su id.
// ---------------------------------------------------------------
const UCA_KINDS = {
    curso: { label: 'Curso', icon: 'fa-flag', color: '#1d4ed8' },
    parcial: { label: 'Exámenes parciales', icon: 'fa-file-signature', color: '#ef4444' },
    final: { label: 'Exámenes finales', icon: 'fa-file-signature', color: '#b91c1c' },
    proyecto: { label: 'Proyectos integradores', icon: 'fa-layer-group', color: '#ea580c' },
    descanso: { label: 'Suspensión de labores', icon: 'fa-umbrella-beach', color: '#0284c7' },
    vacaciones: { label: 'Vacaciones', icon: 'fa-umbrella-beach', color: '#15803d' },
    pago: { label: 'Pago de colegiatura', icon: 'fa-calendar-check', color: '#0891b2' },
    inscripcion: { label: 'Reinscripción', icon: 'fa-id-card', color: '#4f46e5' },
    libros: { label: 'Venta de libros', icon: 'fa-book', color: '#a21caf' },
    viaje: { label: 'Viaje académico', icon: 'fa-location-arrow', color: '#db2777' },
    junta: { label: 'Reunión', icon: 'fa-user-tie', color: '#475569' },
    extra: { label: 'Extraordinarios', icon: 'fa-clipboard-list', color: '#b45309' }
};
const UCA_CAL = {
    id: 'uca-2027-1', start: '2027-01-25', end: '2027-06-18', prefillUntil: '2027-02-28',
    events: [
        ['extra', '2026-12-28', '', 'Extraordinarios: último día para pagar'],
        ['descanso', '2027-01-01', '', 'Suspensión de labores: Año Nuevo'],
        ['extra', '2027-01-04', '2027-01-05', 'Extraordinarios: aplicación'],
        ['inscripcion', '2027-01-11', '2027-01-15', 'Reinscripción'],
        ['libros', '2027-01-18', '2027-01-22', 'Venta de libros'],
        ['curso', '2027-01-25', '', 'Inicio de curso'],
        ['descanso', '2027-02-01', '', 'Suspensión de labores: Día de la Constitución'],
        ['junta', '2027-02-04', '', 'Reunión de padres de familia'],
        ['extra', '2027-02-09', '2027-02-10', 'Extraordinarios: solicitud'],
        ['extra', '2027-02-11', '', 'Extraordinarios: último día para pagar'],
        ['parcial', '2027-02-22', '2027-02-26', 'Primer parcial'],
        ['pago', '2027-03-01', '2027-03-05', 'Pago de colegiatura'],
        ['extra', '2027-03-10', '2027-03-11', 'Extraordinarios: aplicación'],
        ['descanso', '2027-03-15', '', 'Suspensión de labores: Natalicio de Benito Juárez'],
        ['descanso', '2027-03-25', '2027-03-26', 'Suspensión de labores: Jueves y Viernes Santo'],
        ['pago', '2027-04-01', '2027-04-05', 'Pago de colegiatura'],
        ['parcial', '2027-04-05', '2027-04-09', 'Segundo parcial'],
        ['viaje', '2027-04-15', '2027-04-18', 'Viaje académico'],
        ['vacaciones', '2027-04-19', '2027-04-30', 'Vacaciones'],
        ['pago', '2027-05-01', '2027-05-05', 'Pago de colegiatura'],
        ['junta', '2027-05-07', '', 'Reunión académica'],
        ['parcial', '2027-05-17', '2027-05-21', 'Tercer parcial'],
        ['pago', '2027-06-01', '2027-06-05', 'Pago de colegiatura'],
        ['proyecto', '2027-06-07', '2027-06-11', 'Proyectos integradores'],
        ['final', '2027-06-14', '2027-06-18', 'Exámenes finales'],
        ['curso', '2027-06-18', '', 'Fin de curso'],
        ['extra', '2027-06-23', '2027-06-24', 'Extraordinarios: solicitud'],
        ['extra', '2027-06-25', '', 'Extraordinarios: último día para pagar'],
        ['extra', '2027-07-08', '2027-07-09', 'Extraordinarios: aplicación'],
        ['inscripcion', '2027-07-12', '2027-07-16', 'Reinscripción']
    ].map(([kind, start, end, label]) => ({ kind, start, end: end || start, label }))
};
// Pone en el horario lo que cambia las clases. Solo agrega lo que falta: nunca borra ni mueve lo tuyo
function addSchoolDates() {
    let n = 0;
    const free = (list, e) => !list.some(x => x.start <= e.end && x.end >= e.start);
    UCA_CAL.events.forEach(e => {
        if (e.kind === 'descanso') {
            for (let d = fromKey(e.start); dateKey(d) <= e.end; d = addDays(d, 1)) if (!DB.holidays.some(h => h.date === dateKey(d))) { DB.holidays.push({ date: dateKey(d), label: e.label }); n++; }
        } else if (e.kind === 'vacaciones') {
            if (free(DB.breaks, e)) { DB.breaks.push({ id: uid('br'), label: e.label, start: e.start, end: e.end }); n++; }
        } else if (e.kind === 'parcial' || e.kind === 'final') {
            if (free(DB.examPeriods, e)) { DB.examPeriods.push({ id: uid('ep'), _seed: null, label: e.label, start: e.start, end: e.end, note: '' }); n++; }
        }
    });
    DB.holidays.sort((a, b) => a.date.localeCompare(b.date));
    ['breaks', 'examPeriods'].forEach(c => DB[c].sort((a, b) => a.start.localeCompare(b.start)));
    saveDB(); return n;
}
// Una sola vez por semestre; si después borras algo, no vuelve
function autoSchoolCalendar() {
    if (loadSetting(STORAGE_KEYS.schoolCal, '') === UCA_CAL.id || todayKey() > UCA_CAL.end) return;
    if (P.semesterEnd && P.semesterEnd < UCA_CAL.start) { P.semesterStart = ''; P.semesterEnd = ''; }
    if (!P.semesterStart && !P.semesterEnd) { P.semesterStart = UCA_CAL.start; P.semesterEnd = UCA_CAL.end; savePrefs(); }
    addSchoolDates(); saveSetting(STORAGE_KEYS.schoolCal, UCA_CAL.id);
}
function useSchoolCalendar() {
    P.semesterStart = UCA_CAL.start; P.semesterEnd = UCA_CAL.end; savePrefs();
    const n = addSchoolDates(); saveSetting(STORAGE_KEYS.schoolCal, UCA_CAL.id);
    showToast(n ? `Fechas del semestre puestas y ${plural(n, 'fecha agregada', 'fechas agregadas')} ✅` : 'Fechas del semestre puestas. Lo demás ya lo tenías ✅', 'ok', 4000); refreshAll();
}
const schoolEventsOn = k => UCA_CAL.events.filter(e => k >= e.start && k <= e.end);
function schoolRange(e) {
    if (e.start === e.end) return fmtShort(fromKey(e.start));
    return e.start.slice(0, 7) === e.end.slice(0, 7) ? `${fromKey(e.start).getDate()} – ${fmtShort(fromKey(e.end))}` : `${fmtShort(fromKey(e.start))} – ${fmtShort(fromKey(e.end))}`;
}
function schoolWhen(e) {
    const t = todayKey();
    if (e.end < t) return 'Ya pasó';
    if (e.start > t) { const n = Math.round((fromKey(e.start) - fromKey(t)) / DAY); return n === 1 ? 'Mañana' : `En ${n} días`; }
    if (e.start === e.end) return 'Hoy';
    return e.end === t ? 'Último día' : `Hasta ${relDay(fromKey(e.end))}`;
}
function schoolRow(e) {
    const k = UCA_KINDS[e.kind], past = e.end < todayKey();
    return `<div class="flex items-center gap-3 py-2 ${past ? 'opacity-60' : ''}"><i class="fa-solid ${k.icon} flex-shrink-0 text-center" style="color:${k.color};width:1.25rem"></i>
        <span class="flex-grow min-w-0"><span class="block text-sm font-semibold text-gray-800">${esc(e.label)}</span><span class="block text-xs text-gray-500">${schoolRange(e)}</span></span>
        <span class="text-xs font-semibold text-gray-500 whitespace-nowrap">${schoolWhen(e)}</span></div>`;
}
const schoolRows = l => `<div class="divide-y divide-gray-100">${l.map(schoolRow).join('')}</div>`;
// Tarjeta de Hoy: lo que está pasando y lo que sigue
function schoolCardHtml() {
    const l = UCA_CAL.events.filter(e => e.end >= todayKey()).slice(0, 4);
    return l.length ? `<div class="surface-card rounded-xl p-4 shadow-sm" id="school-card"><p class="font-bold text-gray-900 mb-1"><i class="fa-solid fa-school brand-text mr-2"></i>Fechas de la escuela</p>${schoolRows(l)}
        <button onclick="openSchoolCalendar()" class="text-xs font-semibold brand-text mt-2 hover:underline">Ver todo el semestre →</button></div>` : '';
}
// Debajo del calendario mensual
function schoolMonthHtml(ym) {
    const l = UCA_CAL.events.filter(e => e.start.slice(0, 7) <= ym && e.end.slice(0, 7) >= ym);
    if (!l.length) return '';
    return `<div class="surface-card rounded-xl p-4 shadow-sm lg:col-span-2 self-start" id="school-month"><div class="flex items-center justify-between gap-2 mb-1"><p class="font-bold text-gray-900"><i class="fa-solid fa-school brand-text mr-2"></i>Fechas de la escuela</p>
        <button onclick="openSchoolCalendar()" class="btn btn-ghost btn-sm">Ver semestre</button></div>${schoolRows(l)}</div>`;
}
const schoolBarHtml = k => { const l = schoolEventsOn(k); return l.length ? `<span class="cal-school" title="${esc(l.map(e => e.label).join(' · '))}">${l.map(e => `<i style="background:${UCA_KINDS[e.kind].color}"></i>`).join('')}</span>` : ''; };
function openSchoolCalendar() {
    const months = [...new Set(UCA_CAL.events.map(e => e.start.slice(0, 7)))];
    openModal(`${modalHead('Calendario escolar UCA', 'fa-school')}
        <p class="text-sm text-gray-500 mb-3">Preparatoria, enero – julio 2027. Clases del ${fmtShort(fromKey(UCA_CAL.start))} al ${fmtShort(fromKey(UCA_CAL.end))}. Las fechas de extraordinarios son solo si debes presentar alguno.</p>
        ${months.map(m => `<p class="sec-title mt-4 mb-1">${fromKey(m + '-01').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</p>${schoolRows(UCA_CAL.events.filter(e => e.start.startsWith(m)))}`).join('')}
        <p class="text-xs text-gray-500 mt-4">Tomado del calendario oficial. Si la escuela cambia una fecha, vale lo que diga Coordinación.</p>
        <div class="flex flex-wrap justify-end gap-2 mt-4"><button onclick="exportSchoolICS()" class="btn btn-brand"><i class="fa-solid fa-calendar-plus"></i>Agregar a mi calendario (.ics)</button></div>`);
}
// Avisos del resumen del día: lo que empieza o se acaba hoy o mañana
function schoolSummary() {
    const t = todayKey(), tm = dateKey(addDays(new Date(), 1));
    return UCA_CAL.events.map(e => {
        const day = e.start === t ? 'Hoy' : e.start === tm ? 'Mañana' : '';
        if (e.start === e.end) return day && `${day}: ${e.label}`;
        if (e.end === t || e.end === tm) return `${e.end === t ? 'Hoy' : 'Mañana'} es el último día: ${e.label}`;
        return day && `${day} empieza: ${e.label}`;
    }).filter(Boolean).map(x => `<br>🏫 ${esc(x)}`).join('');
}
function exportSchoolICS() {
    const stamp = icsStamp(), l = UCA_CAL.events.filter(e => e.end >= todayKey());
    if (!l.length) return showToast('Todas las fechas de este calendario ya pasaron.', 'warn');
    const day = k => k.replace(/-/g, '');
    downloadFile('calendario-uca.ics', icsWrap(l.map(e => ['BEGIN:VEVENT', `UID:${UCA_CAL.id}-${e.kind}-${e.start}@mi-horario`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(e.start)}`,
        `DTEND;VALUE=DATE:${day(dateKey(addDays(fromKey(e.end), 1)))}`, `SUMMARY:${icsEscape(e.label)}`, 'TRANSP:TRANSPARENT', ...icsAlarm('-PT6H', 'Mañana: ' + e.label), 'END:VEVENT']), 'Calendario UCA'), 'text/calendar');
    showToast('Archivo descargado. Ábrelo para agregarlo a tu calendario 📅', 'ok');
}
