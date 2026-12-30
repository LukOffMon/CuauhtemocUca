// Pruebas de punta a punta de Mi Horario Escolar. Requiere Playwright: `node mi-horario/tests/e2e.js`.
// Moodle se simula con un servidor local: no se usa ninguna cuenta real.
const { chromium } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..'), SHOTS = process.env.SHOTS;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
let failed = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'ok  ' : 'FALLA'} ${n}${!ok && x !== '' ? ' · ' + JSON.stringify(x) : ''}`); if (!ok) failed++; };
const sec = s => Math.floor(new Date(s).getTime() / 1000);
const mdl = { due: sec('2027-02-15T04:59:00Z'), submitted: false, cors: true, dead: false, posts: [] };
const moodle = http.createServer((q, r) => {
    let body = ''; q.on('data', d => { body += d; }); q.on('end', () => {
        const p = new URLSearchParams(body), fn = p.get('wsfunction'); mdl.posts.push({ url: q.url, body });
        r.writeHead(200, { 'Content-Type': 'application/json', ...(mdl.cors ? { 'Access-Control-Allow-Origin': '*' } : {}) });
        const out = o => r.end(JSON.stringify(o));
        if (q.url === '/login/token.php') return out(p.get('password') === 'secreta-123' ? { token: 'abc123' } : { error: 'Acceso inválido', errorcode: 'invalidlogin' });
        if (mdl.dead) return out({ exception: 'x', errorcode: 'invalidtoken', message: 'Token inválido' });
        if (fn === 'core_webservice_get_site_info') return out({ userid: 7, fullname: 'Ana <b>Prueba</b>' });
        if (fn === 'core_enrol_get_users_courses') return out([{ id: 3, fullname: 'FILO-601 Filosofía II (6A INF)', enddate: 0 }, { id: 4, fullname: 'Curso viejo', enddate: 1000 }]);
        if (fn === 'core_calendar_get_action_events_by_timesort') return out({ lastid: 11, events: mdl.submitted ? [] : [{ id: 11, instance: 55, modulename: 'assign', activityname: 'Ensayo <img src=x onerror=window.__xss=1>&amp; debate', timesort: mdl.due, course: { id: 3, fullname: 'x' }, action: { url: 'http://moodle.localhost/mod/assign/view.php?id=9' } }] });
        if (fn === 'mod_assign_get_assignments') return out({ courses: [{ id: 3, assignments: [{ id: 55, allowsubmissionsfromdate: sec('2027-02-01T12:00:00Z') }] }] });
        if (fn === 'mod_assign_get_submission_status') return out({ lastattempt: { submission: { status: 'submitted', timemodified: sec('2027-02-09T12:00:00Z') } } });
        out({ exception: 'x', errorcode: 'invalidrecord' });
    });
});
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
const V4 = {
    schedule_seenVersion: '4.0.0', schedule_studentName: 'Ana', schedule_onboarded: '1', schedule_completedTasks: '["aleks-5"]', schedule_grades: '{"Filosofía":["90","80"]}', schedule_absences: '{"Filosofía":2}',
    schedule_prefs: '{"group":"5A INF"}',
    schedule_db: JSON.stringify({ classes: [{ id: 'c1a', _seed: 'x', day: 1, start: '07:00', end: '09:00', subject: 'Filosofía', room: '411B', color: '#0f766e' }], exams: [{ id: 'ex-1-0', _seed: 'x', date: '2026-10-19', start: '07:00', end: '09:00', subject: 'Filosofía', color: '#0f766e' }],
        tasks: [{ id: 'aleks-5', _seed: 'x', kind: 'aleks', subject: 'Cálculo Diferencial', title: 'Tarea 5', opens: '2026-09-28T00:00', due: '2026-10-11T23:59' }, { id: 'p3-filo-1', _seed: null, kind: 'moodle', subject: 'Filosofía', title: '3.1 Mapa', opens: '2026-10-26T06:00', due: '2026-11-01T22:59' }, { id: 'mia', _seed: null, kind: 'otra', subject: 'Filosofía', title: 'Propedéutico', opens: '2026-12-01T06:00', due: '2027-01-20T22:59' }], examPeriods: [], holidays: [], subjects: {}, deleted: [] })
};
const HORARIO = 'Hora\tLunes\tMartes\tMiércoles\tJueves\tViernes\n7:00-8:00\tFilosofía II 411B\tFísica 410\tFilosofía II 411B\t\tFísica 410\n8:00-9:00\tFilosofía II 411B\tFísica 410\tHistoria\tHistoria\t';
(async () => {
    await Promise.all([new Promise(ok => srv.listen(0, '127.0.0.1', ok)), new Promise(ok => moodle.listen(0, '127.0.0.1', ok))]);
    const U = `http://localhost:${srv.address().port}/Mi%20Horario%20Escolar.html`, MU = `http://moodle.localhost:${moodle.address().port}`;
    const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), errs = [], out = [];
    const open = async ({ time = '2027-02-08T16:00:00-06:00', data = {}, w = 390, h = 800, hash = '', dark = false, sw = false } = {}) => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, timezoneId: 'America/Mexico_City', locale: 'es-MX', colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', serviceWorkers: sw ? 'allow' : 'block' });
        await ctx.route(/open-meteo/, r => r.fulfill({ json: {} }));
        ctx.on('request', q => { if (!/^(http:\/\/(moodle\.)?localhost|data:|blob:|https:\/\/api\.open-meteo)/.test(q.url())) out.push(q.url()); });
        await ctx.addInitScript(d => { if (!localStorage.getItem('__t')) { localStorage.setItem('__t', '1'); Object.entries(d).forEach(([k, v]) => localStorage.setItem(k, v)); } }, data);
        const p = await ctx.newPage(); p.setDefaultTimeout(6000); if (!sw) await p.clock.install({ time: new Date(time) });
        p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/CORS|Failed to load/.test(m.text())) errs.push(m.text()); });
        await p.goto(U + hash); await p.waitForFunction(() => typeof PLAN !== 'undefined'); if (!sw) await p.clock.runFor(700); else await p.waitForTimeout(700);
        return { ctx, p, db: () => p.evaluate(() => JSON.parse(JSON.stringify(DB))), txt: s => p.textContent(s || '#content-container'), shot: async n => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
    };
    const SEEN = { schedule_seenVersion: '5.1.0', schedule_onboarded: '1', schedule_lastDay: '2027-02-08', schedule_term: '2027-1' };

    const cierre = async () => {
        const { p, ctx, db, txt, shot } = await open({ time: '2026-12-23T10:00:00-06:00', data: V4 });
        check('v4 → v5: novedades al abrir', /Semestre nuevo, todo limpio/.test(await txt('#modal-root'))); await shot('1-novedades');
        await p.click('text=¡Entendido, vamos!'); let d = await db();
        check('las clases, tareas y exámenes viejos salen; lo que aún no vence se queda', d.classes.length === 0 && d.exams.length === 0 && d.tasks.map(t => t.id).join() === 'mia', d.tasks);
        check('faltas y calificaciones en blanco', await p.evaluate(() => !localStorage.schedule_grades && !localStorage.schedule_absences));
        await shot('2-inicio'); await p.click('text=Preparar mi semestre'); check('Hoy: lista de arranque', /Prepara tu semestre/.test(await txt())); await shot('3-arranque');
        await p.reload(); await p.waitForFunction(() => typeof PLAN !== 'undefined'); check('al recargar no vuelve a archivar', await p.evaluate(() => loadArchive().length) === 1);
        await p.evaluate(() => { toolsTab = 'history'; changeView('tools'); }); check('Historial: promedio, grupo y completadas', /85\.0/.test(await txt()) && /5A INF/.test(await txt()) && /1 de 3 tareas/.test(await txt()), await txt()); await shot('4-historial');
        await p.click('text=Restaurar semestre'); await p.click('#modal-root .btn-brand'); d = await db();
        check('restaurar semestre devuelve todo', d.classes.length === 1 && d.tasks.length === 3 && await p.evaluate(() => gradeStats('Filosofía').avg) === 85 && await p.evaluate(() => P.group) === '5A INF');
        await p.reload(); await p.waitForFunction(() => typeof PLAN !== 'undefined'); check('lo restaurado sobrevive a recargar', (await db()).classes.length === 1);
        await p.evaluate(() => { closeModal(); changeView('settings'); openNewTerm(); }); await p.fill('#nt-g', '6A INF'); await p.fill('#nt-s', '2027-01-25'); await p.fill('#nt-e', '2027-06-11'); await p.click('text=Guardar y empezar'); d = await db();
        check('semestre nuevo: en blanco con fechas', d.classes.length + d.tasks.length === 0 && await p.evaluate(() => P.group + P.semesterStart) === '6A INF2027-01-25');
        check('antes de empezar dice vacaciones', /el semestre empieza/.test(await txt()), (await txt()).slice(0, 200)); await ctx.close();
    };
    const importar = async () => {
        const { p, ctx, db, txt, shot } = await open({ data: SEEN, hash: '#semana' });
        await p.click('text=Pegar horario >> nth=0'); await p.fill('#imp-t', HORARIO); await p.click('text=Revisar'); await shot('5-revisar');
        check('revisar horario: junta horas seguidas', await p.locator('.imp-row').count() === 6, await p.locator('.imp-row').count());
        await p.click('#modal-root .btn-brand:has-text("Agregar")'); let d = await db(); const col = s => new Set(d.classes.filter(c => c.subject === s).map(c => c.color));
        check('se guarda con un color por materia', d.classes.length === 6 && col('Filosofía II').size === 1 && new Set(d.classes.map(c => c.color)).size === 3, d.classes); await shot('6-semana');
        await p.evaluate(() => changeView('today')); await p.fill('#cap-in', 'ensayo de filosofía viernes 10 pm'); await p.press('#cap-in', 'Enter'); d = await db();
        check('captura en una línea', d.tasks[0].subject === 'Filosofía II' && d.tasks[0].due === '2027-02-12T22:00' && d.tasks[0].title === 'Ensayo de filosofía', d.tasks[0]);
        await p.fill('#cap-in', 'examen de física martes'); await p.press('#cap-in', 'Enter'); d = await db(); check('examen toma la hora y aula de la clase', d.exams[0].date === '2027-02-09' && d.exams[0].start === '07:00' && d.exams[0].room === '410', d.exams[0]);
        await p.fill('#cap-in', '<img src=x onerror=window.__xss=1> mañana'); await p.press('#cap-in', 'Enter'); await p.clock.runFor(300); check('el texto capturado no se ejecuta', !(await p.evaluate(() => window.__xss)));
        await p.evaluate(() => openImport('list', 'Tarea 1 — 14 de febrero 23:59\nTarea 2 — 21 de febrero 23:59\nTarea 3', 'aleks')); check('sin fecha no se inventa nada: avisa y queda sin palomita', /No encontré su fecha/.test(await txt('#modal-root')) && await p.locator('.imp-row input:checked').count() === 2);
        await p.evaluate(() => { closeModal(); DB.tasks = DB.tasks.filter(t => t.kind !== 'aleks'); saveDB(); openImport('list', 'Tarea 1 — 14 de febrero 23:59\nTarea 2 — 21 de febrero 23:59', 'aleks'); }); await p.click('#modal-root .btn-brand:has-text("Agregar")'); check('tareas de ALEKS', (await db()).tasks.filter(t => t.kind === 'aleks').length === 2);
        await p.evaluate(() => { openImport('list', 'Tarea 1 — 16 de febrero 23:59\nTarea 2 — 21 de febrero 23:59', 'aleks'); }); check('volver a pegar: detecta repetidas y cambio de fecha', /se actualiza/.test(await txt('#modal-root')) && /Ya la tienes\./.test(await txt('#modal-root'))); await p.click('#modal-root .btn-brand:has-text("Agregar")'); d = await db();
        check('actualiza sin duplicar', d.tasks.filter(t => t.kind === 'aleks').length === 2 && d.tasks.some(t => t.due === '2027-02-16T23:59')); await p.click('text=Deshacer >> nth=-1'); check('deshacer la importación', (await db()).tasks.some(t => t.due === '2027-02-14T23:59'));
        // plan
        await p.evaluate(() => changeView('today')); check('dice por dónde empezar', /Empieza por esto/.test(await txt())); await shot('7-hoy'); await p.click('text=Planear 14 días'); check('plan por días', await p.locator('#modal-root input[type=checkbox]').count() > 3); await shot('8-plan');
        const ov = await p.evaluate(() => PLAN.blocks.every(b => toMin(b.start) >= 600 && toMin(b.start) + b.min <= 21 * 60)); check('el plan respeta tus horas', ov);
        await p.keyboard.press('Escape'); check('el plan de hoy aparece en Hoy', /Plan de hoy/.test(await txt()));
        // faltas
        await p.click('[title="Registrar faltas de este día"]'); await p.check('#abs-list input >> nth=0'); await p.click('#modal-root .btn-brand'); check('registrar falta de hoy', await p.evaluate(() => loadJSON('schedule_absences', {})['Filosofía II']) === 1);
        // botón Atrás
        await p.evaluate(() => { changeView('tasks'); openTaskEditor(); }); await p.goBack(); check('Atrás cierra la ventana sin salirse', await p.evaluate(() => !$('modal-root').innerHTML && currentView) === 'tasks'); await p.goBack(); check('Atrás de nuevo regresa a la sección anterior', await p.evaluate(() => currentView) === 'today', await p.evaluate(() => currentView));
        // cada sección a 390 px
        for (const v of ['today', 'week', 'calendar', 'tasks', 'exams', 'subjects', 'study', 'tools', 'settings']) { await p.evaluate(v => changeView(v), v); const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(`${v}: sin desborde a 390 px`, w <= 0 && !/Algo salió mal/.test(await txt()), w); }
        for (const t of ['connect', 'grades', 'absences', 'notes', 'links', 'stats', 'history', 'achievements', 'data']) { await p.evaluate(t => { toolsTab = t; changeView('tools'); renderView('tools'); }, t); const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(`herramientas/${t}`, w <= 0 && !/Algo salió mal/.test(await txt()), w); }
        // otra pestaña
        const p2 = await ctx.newPage(); await p2.goto(U + '#tareas'); await p2.waitForFunction(() => typeof PLAN !== 'undefined'); await p2.evaluate(() => { DB.tasks.push({ ...DB.tasks[0], id: 'otra-pest' }); saveDB(); }); await p.waitForTimeout(150); await p.clock.runFor(400); check('dos pestañas no se pisan', (await db()).tasks.some(t => t.id === 'otra-pest')); await ctx.close();
        // vencidas
        const o = await open({ time: '2027-03-20T10:00:00-06:00', data: { ...SEEN, schedule_lastDay: '2027-03-20', schedule_db: JSON.stringify(d) }, hash: '#tareas' }); await o.p.click('text=Limpiar vencidas'); await o.p.click('text=Ya las entregué'); check('limpiar vencidas', !/Vencidas sin completar/.test(await o.txt())); await o.p.click('text=Deshacer'); check('y deshacer', /Vencidas sin completar/.test(await o.txt()));
        await o.p.evaluate(() => { P.semesterStart = P.semesterEnd = ''; savePrefs(); changeView('today'); }); check('pregunta si ya terminó el semestre', /¿Ya terminó tu semestre\?/.test(await o.txt())); await o.ctx.close();
    };
    const conectar = async () => {
        const { p, ctx, db, txt, shot } = await open({ data: SEEN, hash: '#tareas' });
        await p.click('text=Conectar Moodle'); await p.fill('#md-u', MU + '/my/courses.php'); await p.fill('#md-n', 'ana'); await p.fill('#md-p', 'mala'); await p.click('#md-go'); await p.waitForSelector('#md-err:not(.hidden)'); check('contraseña mala: lo dice', /incorrectos/.test(await txt('#md-err'))); await shot('9-moodle');
        await p.fill('#md-p', 'secreta-123'); await p.click('#md-go'); await p.waitForFunction(() => DB.tasks.length > 0); let t = (await db()).tasks[0];
        check('trae la entrega con materia, fecha, apertura y enlace', t.id === 'mdl-assign-55' && t.subject === 'Filosofía II' && t.due === '2027-02-14T22:59' && t.opens === '2027-02-01T06:00' && /view\.php/.test(t.link), t);
        check('la contraseña no queda guardada ni la llave sale en respaldos', await p.evaluate(() => !JSON.stringify(localStorage).includes('secreta-123') && !JSON.stringify(collectData()).includes('abc123')) && mdl.posts.filter(x => x.body.includes('secreta-123')).length === 1 && mdl.posts.every(x => !/token=|secreta/.test(x.url)));
        await p.clock.runFor(300); check('títulos de Moodle no se ejecutan', !(await p.evaluate(() => window.__xss)) && !/<img/.test(t.title));
        await p.evaluate(() => { findItem('tasks', 'mdl-assign-55').notes = 'mi nota'; saveDB(); }); mdl.due += 86400; await p.evaluate(() => syncMoodle(true)); t = (await db()).tasks[0]; check('cambio de fecha: se actualiza y conserva tus notas', t.due === '2027-02-15T22:59' && t.notes === 'mi nota' && (await db()).tasks.length === 1);
        mdl.submitted = true; await p.evaluate(() => syncMoodle(true)); check('lo entregado en Moodle queda completado', await p.evaluate(() => loadCompletedTasks().includes('mdl-assign-55')));
        await p.evaluate(() => { toolsTab = 'connect'; changeView('tools'); }); check('Conexiones: conectado y con sus cursos', /Conectado como Ana Prueba/.test(await txt()) && /Filosofía II/.test(await txt()) && !/Curso viejo/.test(await txt())); await shot('10-conexiones');
        mdl.dead = true; await p.evaluate(() => syncMoodle(true)); check('llave vencida: pide entrar otra vez', /caducó/.test(await txt()) || /caducó/.test(await txt('#toast-wrap'))); mdl.dead = false;
        mdl.cors = false; await p.evaluate(() => openMoodleLogin()); await p.fill('#md-u', MU); await p.fill('#md-n', 'ana'); await p.fill('#md-p', 'x'); await p.click('#md-go'); await p.waitForSelector('#md-err:not(.hidden)'); check('Moodle cerrado al navegador: ofrece el calendario', /opción del calendario/.test(await txt('#md-err')) && await p.isVisible('text=Abrir archivo .ics'));
        await ctx.close();
        const o = await open({ data: SEEN, hash: '#pegar=' + encodeURIComponent(HORARIO) }); check('lo que manda el botón de la compu abre la revisión', /Revisa antes de guardar/.test(await o.txt('#modal-root')) && (await o.db()).classes.length === 0); await o.ctx.close();
    };
    const calendario = async () => {
        const mine = { classes: [{ id: 'k1', day: 1, start: '07:00', end: '08:00', subject: 'Física', room: '1', color: '#2563eb' }], examPeriods: [{ id: 'mio', label: 'Mi parcial', start: '2027-02-23', end: '2027-02-25', note: '' }], holidays: [{ date: '2027-02-01', label: 'Puente' }] };
        const { p, ctx, db, txt, shot } = await open({ time: '2027-03-04T10:00:00-06:00', data: { ...SEEN, schedule_db: JSON.stringify(mine) }, hash: '#hoy' }); let d = await db();
        check('calendario UCA: agrega lo que falta sin pisar lo tuyo', d.examPeriods.map(x => x.label).join() === 'Mi parcial,Segundo parcial,Tercer parcial,Exámenes finales' && d.holidays.find(h => h.date === '2027-02-01').label === 'Puente' && d.holidays.length === 5 && d.breaks.length === 1, d);
        check('pone inicio y fin de curso', await p.evaluate(() => P.semesterStart + P.semesterEnd) === '2027-01-252027-06-18');
        const n = k => p.evaluate(k => itemsForDate(fromKey(k)).length, k);
        check('clases: sí en día normal y proyectos; no en descanso, vacaciones, parciales ni fuera de curso', (await Promise.all(['2027-03-08', '2027-06-07', '2027-03-15', '2027-04-19', '2027-04-05', '2027-01-18', '2027-06-21'].map(n))).join('') === '1100000');
        check('ningún evento con fechas volteadas', await p.evaluate(() => UCA_CAL.events.every(e => e.end >= e.start && UCA_KINDS[e.kind])));
        check('Hoy muestra el pago en curso', /Pago de colegiatura/.test(await txt('#school-card')) && /Hasta mañana/.test(await txt('#school-card')), await txt('#school-card'));
        await p.clock.runFor(1500); check('el resumen del día avisa que se acaba el pago', /Mañana es el último día: Pago de colegiatura/.test(await txt('#toast-wrap')), await txt('#toast-wrap')); await shot('uca-hoy');
        await p.evaluate(() => { calMonth = '2027-04'; calSel = '2027-04-05'; changeView('calendar'); }); check('Calendario: dos cosas el mismo día', await p.locator('.cal-day.sel .cal-school i').count() === 2 && /Viaje académico/.test(await txt('#school-month'))); await shot('uca-calendario');
        await p.evaluate(() => openSchoolCalendar()); check('lista completa', await p.locator('#modal-root .divide-y > div').count() === 30); await shot('uca-lista');
        const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Agregar a mi calendario')]); const ics = fs.readFileSync(await dl.path(), 'utf8');
        check('.ics de día completo, sin lo que ya pasó', /DTSTART;VALUE=DATE:20270419\r\nDTEND;VALUE=DATE:20270501/.test(ics) && !/20270125/.test(ics));
        await p.evaluate(() => { closeModal(); removeBreak(DB.breaks[0].id); }); await p.reload(); await p.waitForFunction(() => typeof PLAN !== 'undefined'); check('lo que borras no vuelve solo', (await db()).breaks.length === 0);
        await p.evaluate(() => { changeView('settings'); useSchoolCalendar(); }); check('Ajustes: volver a poner el calendario', (await db()).breaks.length === 1); await ctx.close();
        const c = await open({ time: '2026-12-30T10:00:00-06:00', data: { ...SEEN, schedule_db: JSON.stringify({ classes: mine.classes }) }, hash: '#hoy' });
        await c.p.evaluate(() => openNewTerm()); check('semestre nuevo: fechas ya puestas', await c.p.inputValue('#nt-s') === '2027-01-25'); await c.p.click('text=Guardar y empezar'); d = await c.db();
        check('cerrar semestre conserva los exámenes del nuevo', d.classes.length === 0 && d.examPeriods.length === 4, d.examPeriods); await c.ctx.close();
    };
    const offline = async () => {
        const { p, ctx, shot } = await open({ sw: true, data: { ...SEEN }, w: 1366, h: 900, dark: true });
        await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller); await ctx.setOffline(true); await p.reload(); await p.waitForFunction(() => typeof PLAN !== 'undefined');
        check('abre sin internet con estilos, letra e íconos', await p.evaluate(async () => { await document.fonts.ready; return getComputedStyle(document.querySelector('.entry-bg.min-h-screen')).display === 'flex' && document.fonts.check('16px Inter'); })); await shot('11-sin-internet'); await ctx.close();
    };
    for (const r of await Promise.allSettled([cierre(), importar(), conectar(), calendario(), offline()])) if (r.status === 'rejected') check('carril completo', false, String(r.reason).slice(0, 600));
    check('sin errores de JavaScript', !errs.length, errs); check('no pide nada a otros servidores (salvo el clima)', !out.length, out);
    await browser.close(); srv.close(); moodle.close(); console.log(failed ? `\n${failed} fallas` : '\nTodo bien'); process.exit(failed ? 1 : 0);
})();
