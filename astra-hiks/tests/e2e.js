// Pruebas de punta a punta de Astra Hik's (y su conexión con SBL~Tree).
// Requiere Playwright: `node astra-hiks/tests/e2e.js`. Sirve los archivos del repositorio sin servidor.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'};
const FIXTURE = {id: 'r-fullbody-x3', name: 'full Body x3', note: '~> FullBody <~ · RIR 2 · CUAU', ex: [
  ['Matt Lats','UNI',[[8,'6','pl']]], ['Sagi Row','UNI',[[8,'5','pl']]], ['Kelsos','',[[8,'143','lb']]],
  ['ZapEChest','',[[6,'51','lb'],[8,'37','lb']]], ['Sagi Pullover','',[[8,'7','pl']]], ['TNF extension','UNI · H12',[[8,'64','lb']]],
  ['OVH JM','H22',[[8,'77','lb']]], ['Reverse Curl','CUF · H30',[[8,'117','lb']]], ['Lateral Y rise','Front-B · H19',[[8,'37','lb']]],
  ['Lateral Bk rise','H19',[[8,'51','lb']]], ['SP','H30',[[8,'51','lb']]], ['Bicep Curl','UNI · H30',[[8,'51','lb'],[8,'37','lb']]],
  ['Supination Rot','H16',[[8,'11','lb'],[8,'11','lb']]], ['Wrist Flexión','',[[8,'5','pl']]], ['Wrist Extension','',[[8,'3','pl']]],
  ['Peckfly','H5 · UNI',[[8,'165','lb']]], ['OBL rotation','UNI · H5',[[8,'99','lb']]], ['OBL flex','UNI · H2',[[8,'110','lb']]],
  ['Tronco','H2',[[8,'132','lb']]], ['Extensión de Cuádriceps','UNI',[[8,'143','lb']]], ['HipExt','UNI',[[8,'103','lb']]],
  ['Abductor (Fuera)','',[[8,'77','lb']]], ['Aductor (Dentro)','LigNeg',[[8,'143','lb']]], ['Curl de Isquiotibial acostado','',[[8,'6','pl']]],
  ['LowerInstanceC','H4B1',[[8,'3','pl']]], ['Panto','',[[6,'40','kg']]], ['RDLP','',[[8,'143','lb']]],
]};
const SBLpat = n => /remo|shrug|kelso|encogimiento|p[aá]jaros|face pull/i.test(n);
let failed = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FALLA'} ${name}${extra ? ' · ' + extra : ''}`); if(!ok) failed++; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({...devices['iPhone 13'], serviceWorkers: 'block'});
  await ctx.route('http://app.test/**', r => {
    let f = new URL(r.request().url()).pathname; if(f.endsWith('/')) f += 'index.html';
    const fp = path.join(ROOT, f); if(!fs.existsSync(fp)) return r.fulfill({status: 404, body: ''});
    r.fulfill({status: 200, body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)]});
  });
  await ctx.route('https://www.tiktok.com/**', r => r.fulfill({status: 200, contentType: 'text/html', body: '<!doctype html><title>stub</title>'}));
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const U = 'http://app.test/astra-hiks/';
  await p.goto(U); await p.waitForTimeout(1500);
  // 0. una instalación nueva empieza sin rutinas, lista para crear la primera
  const r0 = await p.evaluate(() => [db.routines.length, !!document.querySelector('.routines [data-act="new-routine"]')]);
  check('sin rutina predeterminada', r0[0] === 0 && r0[1], r0.join(' / '));
  // 0b. la vieja rutina sembrada se quita si nunca se usó y se conserva si ya se usó
  const r0b = await p.evaluate(() => { const base = {id: 'r-fullbody-x3', name: 'full Body x3', note: '', exercises: [{id: 'a', name: 'Kelsos', note: '', sets: [{reps: '8', w: '143', u: 'lb'}]}]};
    const a = normalize({sessions: [], routines: [JSON.parse(JSON.stringify(base))]}).routines.length;
    const b = normalize({sessions: [{id: 's', date: '2026-12-01', title: 'full Body x3', routineId: 'r-fullbody-x3', finished: true, exercises: []}], routines: [JSON.parse(JSON.stringify(base))]}).routines.length;
    return [a, b]; });
  check('rutina vieja: se quita sin uso, se queda si se usó', r0b[0] === 0 && r0b[1] === 1, r0b.join(' / '));
  // rutina de prueba (la "full Body x3" que antes venía de fábrica)
  await p.evaluate(base => { db.routines.push({id: base.id, name: base.name, note: base.note,
      exercises: base.ex.map(([name, note, sets], i) => ({id: `${base.id}-${i}`, name, note, sets: sets.map(([reps, w, u]) => ({reps: String(reps), w, u}))}))});
    db.profile.name = 'Prueba'; db.seenVersion = APP_VERSION; saveNow(); render(); }, FIXTURE);

  // 1. orden y notas de la sesión se guardan en la rutina y sobreviven a recargar
  await p.evaluate(() => { newSession(db.routines[0], true); const s = activeS(); [s.exercises[0], s.exercises[1]] = [s.exercises[1], s.exercises[0]]; s.exercises[0].note = 'NOTA NUEVA'; s.exercises[0].sets[0].reps = '10'; saveNow(); finishSession(); closeSheets(); });
  await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(1500);
  const r1 = await p.evaluate(() => { newSession(db.routines.find(r => r.id === 'r-fullbody-x3'), true); const s = activeS(); const out = [s.exercises[0].name, s.exercises[0].note]; db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); return out; });
  check('orden y nota persisten', r1[0] === 'Sagi Row' && r1[1] === 'NOTA NUEVA', r1.join(' / '));

  // 2. una ventana vieja no pisa a la nueva
  const p2 = await ctx.newPage(); await p2.goto(U); await p2.waitForTimeout(1200);
  await p2.evaluate(() => { db.profile.name = 'DesdeOtra'; saveNow(); }); await p.waitForTimeout(300);
  await p.evaluate(() => saveNow());
  check('dos ventanas no se pisan', await p.evaluate(() => JSON.parse(localStorage.getItem('astra-hiks-v1')).profile.name) === 'DesdeOtra');
  await p2.close();

  // 3. al marcar hecho, el siguiente queda completo debajo de la barra
  await p.evaluate(() => { newSession(db.routines[0], true); });
  await p.waitForTimeout(300);
  let ok3 = true;
  for(let i = 0; i < 3; i++){ await p.evaluate(() => document.querySelector('.ex.next .done-btn').click()); await p.waitForTimeout(1000);
    const [top, bar] = await p.evaluate(() => [document.querySelector('.ex.next').getBoundingClientRect().top, document.querySelector('.jumps').getBoundingClientRect().bottom]);
    if(top < bar || top - bar > 20) ok3 = false; }
  check('desplazamiento al siguiente ejercicio', ok3);
  await p.evaluate(() => { const s = activeS(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); });

  // 4. SBL: crear rutinas y plantillas sin tocar la base
  await p.evaluate(() => { createSBL(sblClean({days: 4, level: 2}), false); createTemplate('semimax'); });
  await p.waitForTimeout(700);
  const r4 = await p.evaluate(() => [db.routines.filter(r => r.sbl).length, db.routines.find(r => r.id === 'r-fullbody-x3').exercises.length]);
  check('rutinas SBL creadas y base intacta', r4[0] === 5 && r4[1] === 27, r4.join(' / '));

  // 5. la caché por dibujado no cambia resultados y cumple el presupuesto de tiempo
  const r5 = await p.evaluate(() => { const rt = db.routines[0];
    for(let i = 156; i > 0; i--){ const d = new Date(); d.setDate(d.getDate() - Math.round(i * 2.33)); db.sessions.push({id: uid(), date: dstr(d), start: '18:00', end: '19:00', title: rt.name, routineId: rt.id, finished: true, note: '', exercises: rt.exercises.map(e => ({id: uid(), name: e.name, note: '', sets: e.sets.map(st => ({reps: String(6 + i % 5), w: String((+st.w || 10) + Math.floor((156 - i) / 10)), u: st.u}))}))}); }
    const a = sorted().map(s => JSON.stringify(retro(s))); RC = new Map(); const b = sorted().map(s => JSON.stringify(retro(s))); RC = null;
    const t0 = performance.now(); ui.view = 'historial'; ui.histTab = 'ses'; render(); const ms = performance.now() - t0;
    return [a.every((x, i) => x === b[i]), ms]; });
  check('caché idéntica a sin caché', r5[0]);
  check('Bitácora con 1 año en < 1 s (sin limitar CPU)', r5[1] < 1000, `${Math.round(r5[1])} ms`);

  // 6. "Ver ejecución" dibuja la figura animada de SBL~Tree
  const r6 = await p.evaluate(async () => { closeSheets(); newSession(db.routines[0], true); render(); const ex = activeS().exercises[0]; showExec(ex.id); await new Promise(r => setTimeout(r, 400));
    const box = document.querySelector('.figbox'); const out = [!!box?.querySelector('svg line, svg path'), box?.dataset.fig]; closeSheets(); db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); return out; });
  check('ver ejecución con figura', r6[0], r6[1]);
  // 7. Kelsos: la foto vieja (otra variante) se quitó; queda la figura y el video de TikTok, que solo carga al tocarlo
  const r7 = await p.evaluate(async () => { newSession(db.routines[0], true); const ex = activeS().exercises.find(e => e.name === 'Kelsos'); showExec(ex.id); await new Promise(r => setTimeout(r, 300));
    const btn = [...document.querySelectorAll('[data-ttk-play]')].pop(), before = document.querySelectorAll('iframe.ttk-frame').length;
    const out = [!!document.querySelector('.figbox'), !document.querySelector('img[src*="Middle_Back_Shrug"]'), !!btn, before];
    btn && btn.click(); await new Promise(r => setTimeout(r, 100)); const fr = document.querySelector('iframe.ttk-frame'); out.push(fr ? fr.getAttribute('src') : '');
    closeSheets(); db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); return out; });
  check('Kelsos: figura, sin foto equivocada y video al tocar', r7[0] && r7[1] && r7[2] && r7[3] === 0 && /^https:\/\/www\.tiktok\.com\/player\/v1\/\d+/.test(r7[4]), r7.join(' / '));

  // 7b. apodos llegan a su ejercicio SBL (Kelsos → Kelso shrug) con recomendación; músculos sin series en 7 días
  const r7b = await p.evaluate(async () => { closeSheets(); newSession(db.routines[0], true); const s = activeS(); s.date = today(); s.exercises = s.exercises.filter(e => e.name === 'Kelsos'); s.exercises[0].sets = [{w: '60', u: 'kg', reps: '10'}]; saveNow();
    const ex = s.exercises[0]; showExec(ex.id); await new Promise(r => setTimeout(r, 300)); const rec = [...document.querySelectorAll('.cue')].map(c => c.textContent).find(t => /Para hipertrofia/.test(t)) || '';
    const idle = idle7HTML(); closeSheets(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); return [SBLE.libOf('Kelsos')?.n, rec, idle]; });
  check('apodo → ejercicio SBL con recomendación y músculos sin trabajo', r7b[0] === 'Kelso shrug' && /8–15 reps/.test(r7b[1]) && /Sin series directas en 7 días/.test(r7b[2]) && !/Espalda media/.test(r7b[2].replace(/<[^>]+>/g, '')), r7b[0] + ' / ' + r7b[1].slice(0, 50));

  // 7c. descanso «según ejercicio»: compuesto 2:30, aislado 1:30; errores comunes en Ver ejecución
  const r7c = await p.evaluate(async () => { const old = db.profile.rest; db.profile.rest = -1; newSession(db.routines[0], true); go('hoy'); await new Promise(r => setTimeout(r, 200));
    const s = activeS(); const out = [restFor({name: 'Press de banca'}), restFor({name: 'Kelsos'}), restFor({name: 'Peso muerto rumano'})];
    const ex = s.exercises.find(e => e.name === 'Kelsos'); const inp = document.querySelector(`[data-ex="${ex.id}"][data-f="reps"]`); inp.value = '9'; inp.dispatchEvent(new Event('change', {bubbles: true}));
    const L = SBLE.libOf(ex.name); out.push(Math.round((rest.end - Date.now()) / 1000) === restFor(ex)); out.push(/Clave/.test(document.querySelector('.rest-cue')?.textContent || ''));
    showExec(ex.id); await new Promise(r => setTimeout(r, 200)); out.push(document.querySelectorAll('.cue.errs li').length);
    stopRest(); closeSheets(); db.profile.rest = old; db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); return out; });
  check('descanso según ejercicio, clave de técnica en el descanso y errores comunes', r7c[0] === 150 && r7c[1] === 90 && r7c[2] === 120 && r7c[3] === true && r7c[4] === true && r7c[5] === 3, r7c.join(' / '));

  // 7d. nota de técnica personal: se escribe en Ver ejecución, persiste y sale en la sesión siguiente
  const r7d = await p.evaluate(async () => { newSession(db.routines[0], true); go('hoy'); const s = activeS(); const ex = s.exercises.find(e => e.name === 'Kelsos'); showExec(ex.id); await new Promise(r => setTimeout(r, 200));
    const ta = document.querySelector('[data-technote]'); ta.value = 'Banco en 3, pausa arriba'; ta.dispatchEvent(new Event('input')); ta.dispatchEvent(new Event('change'));
    const dif = /dificultad técnica/.test(document.querySelector('.sheet')?.textContent || ''); closeSheets(); saveNow(); db.sessions = db.sessions.filter(x => x !== s); db.active = null;
    newSession(db.routines[0], true); render(); ui.view = 'hoy'; render(); const s2 = activeS(); const k2 = s2.exercises.find(e => e.name === 'Kelsos');
    document.querySelector(`[data-exid="${k2.id}"] [data-act="expand"]`)?.click(); await new Promise(r => setTimeout(r, 100));
    const html = document.querySelector('#app').innerHTML; const out = [JSON.parse(localStorage.getItem('astra-hiks-v1')).tech?.['kelso shrug'], dif, /Tu nota:<.b> Banco en 3/.test(html) || /Banco en 3/.test(exTools(s2, k2, true))];
    setTechNote('Kelsos', ''); db.sessions = db.sessions.filter(x => x !== s2); db.active = null; saveNow(); render(); return out; });
  check('nota de técnica personal guardada y visible en la sesión', r7d[0] === 'Banco en 3, pausa arriba' && r7d[1] && r7d[2], r7d.join(' / '));

  // 7e. barra de descanso: próxima serie (misma serie siguiente o el siguiente ejercicio)
  const r7e = await p.evaluate(async () => { newSession(db.routines[0], true); go('hoy'); await new Promise(r => setTimeout(r, 150)); const s = activeS(); const ex = s.exercises[0];
    const inp = document.querySelector(`[data-ex="${ex.id}"][data-f="reps"]`); inp.value = '8'; inp.dispatchEvent(new Event('change', {bubbles: true}));
    const a = document.querySelector('.rest-next')?.textContent || ''; restIdx = ex.sets.length - 1; renderLivebar(); const b = document.querySelector('.rest-next')?.textContent || '';
    stopRest(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); return [a, b, ex.name, s.exercises[1].name, ex.sets.length]; });
  check('descanso con la próxima serie', (r7e[4] < 2 || r7e[0].includes(r7e[2] + ' · serie 2')) && r7e[1].includes(r7e[3]), r7e.slice(0, 2).join(' / '));

  // 7f. aprende en 5 pasos dentro de Ver ejecución
  const r7f = await p.evaluate(async () => { newSession(db.routines[0], true); const s = activeS(); const ex = s.exercises[0]; ex.name = 'Jalón al pecho'; showExec(ex.id); await new Promise(r => setTimeout(r, 300));
    const out = [document.querySelectorAll('.sheet .learn-steps li').length, !!document.querySelector('.sheet .look')]; closeSheets(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); return out; });
  check('aprende en 5 pasos en Ver ejecución', r7f[0] === 5 && r7f[1], r7f.join(' / '));

  // 7g. ejercicio nuevo: sugiere ver el video y los 5 pasos
  const r7g = await p.evaluate(async () => { newSession(db.routines[0], true); go('hoy'); const s = activeS(); const ex = s.exercises[0]; ex.name = 'Curl de concentración';
    const html = exTools(s, ex, true); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); return /Primera vez con este ejercicio/.test(html); });
  check('ejercicio nuevo: sugiere video y 5 pasos', r7g);

  // 7h. aprendido compartido y segundo video en Ver ejecución
  const r7h = await p.evaluate(async () => { newSession(db.routines[0], true); const s = activeS(); const ex = s.exercises[0]; ex.name = 'Dominadas'; showExec(ex.id); await new Promise(r => setTimeout(r, 300));
    const out = [!!document.querySelector('.sheet [data-learn]'), /Otro video/.test(document.querySelector('.sheet').textContent)];
    const c = document.querySelector('.sheet [data-learn]'); c.click(); out.push(!!JSON.parse(localStorage.getItem('sbl-learned') || '{}')['Dominadas']); c.click();
    closeSheets(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); return out; });
  check('aprendido compartido y segundo video en Ver ejecución', r7h.every(Boolean), r7h.join(' / '));

  // 8. llegar desde SBL~Tree con ?add= agrega el ejercicio a la sesión
  const p3 = await ctx.newPage(); p3.on('pageerror', e => errs.push(e.message));
  await p3.goto(U + '?add=' + encodeURIComponent('Curl femoral sentado')); await p3.waitForTimeout(2200);
  const r8 = await p3.evaluate(() => { const s = activeS(); const ex = s && s.exercises.slice(-1)[0]; const out = [ex && ex.name, ex && ex.m, location.search, !!document.querySelector('a.xlink[href="../sbl-tree/"]')]; if(s){ db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); } return out; });
  check('?add= desde SBL~Tree y enlace de vuelta', r8[0] === 'Curl femoral sentado' && r8[1] === 'isquios' && r8[2] === '' && r8[3], r8.join(' / '));
  await p3.close();

  // 9. «No disponible»: cambia el ejercicio en la rutina y en las demás, se comparte con SBL~Tree y se puede deshacer
  const r9 = await p.evaluate(async () => { closeSheets(); if(activeS()){ db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; }
    const base = db.routines.find(r => r.id === 'r-fullbody-x3'), copy = JSON.parse(JSON.stringify(base)); copy.id = uid(); copy.name = 'Copia'; copy.exercises.forEach(e => e.id = uid()); db.routines.push(copy); saveNow();
    go('rutina', base.id); await new Promise(r => setTimeout(r, 150));
    const k = base.exercises.find(e => e.name === 'Kelsos'); const btn = document.querySelector(`[data-act="unavail-ex"][data-ex="${k.id}"]`); if(!btn) return ['sin botón'];
    btn.click(); await new Promise(r => setTimeout(r, 150));
    const n1 = base.exercises.find(e => e.id === k.id).name, n2 = copy.exercises.find(e => /en lugar de Kelsos/.test(e.note))?.name;
    const shared = JSON.parse(localStorage.getItem('sbl-unavail') || 'null');
    const alts = SBLE.alternatives('Jalón al pecho').filter(a => !isUnavail(a.n)).some(a => a.n === 'Kelso shrug');
    const card = (go('ajustes'), !!document.querySelector('[data-act="unavail-back"]'));
    // una rutina SBL nueva tampoco lo usa
    const sbl = SBLE.generate({days: 4, split: 'ul4', avoid: unavail()}).days.flatMap(d => d.ex.map(e => e.n)).includes('Kelso shrug');
    document.querySelector('.toast.undo button').click(); await new Promise(r => setTimeout(r, 100));
    const back = db.routines.find(r => r.id === base.id).exercises.some(e => e.name === 'Kelsos') && !unavail().length && JSON.parse(localStorage.getItem('sbl-unavail')).list.length === 0;
    db.routines = db.routines.filter(r => r.name !== 'Copia'); saveNow(); go('hoy');
    return [n1, n2, shared && shared.list.join(','), alts, card, sbl, back]; });
  check('no disponible: sustituye en todas las rutinas, se comparte y se deshace', r9[0] !== 'Kelsos' && r9[0] === r9[1] && SBLpat(r9[0]) && r9[2] === 'Kelsos' && !r9[3] && r9[4] && !r9[5] && r9[6], r9.join(' / '));
  // 9b. un cambio hecho en SBL~Tree (otra pestaña) llega a Astra y se aplica al empezar la rutina
  const r9b = await p.evaluate(async () => { localStorage.setItem('sbl-unavail', JSON.stringify({at: Date.now() + 1000, list: ['Peckfly']}));
    syncUnavail(); const base = db.routines.find(r => r.id === 'r-fullbody-x3');
    document.querySelector(`[data-act="start-routine"][data-id="${base.id}"]`)?.click() || (applyUnavail(base), newSession(base, true));
    const s = activeS(), has = s.exercises.some(e => e.name === 'Peckfly'), rt = base.exercises.some(e => e.name === 'Peckfly');
    db.sessions = db.sessions.filter(x => x !== s); db.active = null; setUnavail([]); saveNow(); go('hoy'); return [has, rt]; });
  check('no disponible desde SBL~Tree se aplica al empezar', !r9b[0] && !r9b[1], r9b.join(' / '));

  // 10. serie por serie: marcar una, completar todas, reabrir y guardar solo lo marcado
  const r10 = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); closeSheets(); await wait(250);
    const ex = n => ({id: uid(), name: n, note: '', sets: [1, 2, 3].map(() => ({reps: '10', w: '50', u: 'kg'}))});
    const rt = {id: 'rt-series', name: 'Series', note: '', exercises: [ex('Prueba A'), ex('Prueba B'), ex('Prueba C')]}; db.routines.push(rt); newSession(rt, true); await wait(150);
    const s = activeS(), [A, B] = s.exercises, tap = (e, i) => document.querySelector(`[data-act="set-ok"][data-ex="${e.id}"][data-i="${i}"]`).click(), out = [];
    tap(A, 0); out.push(A.sets[0].ok === 1 && !A.done && !!rest && restIdx === 0 && document.querySelectorAll('.set-row.ok').length === 1);
    tap(A, 0); out.push(!A.sets[0].ok && !rest);
    tap(A, 0); tap(A, 2); out.push(nextSet(s).ex === A && nextSet(s).i === 1); tap(A, 1); await wait(50); out.push(A.done === true && nextSet(s).ex === B);
    document.querySelector(`[data-act="done"][data-ex="${B.id}"]`).click(); await wait(50); document.querySelector(`[data-act="expand"][data-ex="${B.id}"]`).click(); await wait(50); out.push(!B.done && B.sets.every(x => !x.ok));
    tap(B, 0); tap(B, 1); out.push(unmarked(s) === 4);
    document.querySelector('[data-act="finish"]').click(); await wait(300); document.querySelector('.sheet [data-go="ok"]').click(); await wait(600);
    out.push(s.finished && s.exercises.map(e => e.sets.length).join() === '3,2' && !JSON.stringify(s).includes('"ok"') && rt.exercises.length === 3 && rt.exercises[1].sets.length === 3);
    closeSheets(); await wait(300); newSession(rt, true); out.push(activeS().exercises.map(e => e.sets.length).join() === '3,3,3');
    db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); go('hoy'); return out; });
  check('serie por serie: marcar, completar, reabrir y guardar solo lo marcado', r10.every(Boolean), r10.join(' / '));

  // 11. descanso a tu gusto: general libre, propio por ejercicio, ajustar en vivo y sobrevivir a recargar
  const r11 = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = []; newSession(getR('rt-series'), true); await wait(100); const [A, B] = activeS().exercises;
    const set = async (id, m, sec, go) => { const w = showRest(id); w.querySelector('#rs-m').value = m; w.querySelector('#rs-s').value = sec; w.querySelector(`[data-go="${go}"]`).click(); await wait(350); };
    await set(A.id, 2, 17, 'ex'); out.push(restFor(A) === 137 && restFor(B) !== 137); await set(null, 0, 40, 'all'); out.push(restFor(B) === 40 && restFor(A) === 137);
    await set(B.id, 0, 40, 'none'); out.push(restOff(B) && !restOff(A)); await set(B.id, 0, 40, 'reset'); out.push(!restOff(B) && restFor(B) === 40);
    await set(null, 1, 0, 'now'); addRest(-15); out.push(restLeft() === 45); addRest(15); out.push(restLeft() === 60); saveNow(); return out; });
  await p.reload(); await p.waitForTimeout(1300);
  r11.push(await p.evaluate(() => !!rest && restLeft() > 45 && restFor({name: 'Prueba A'}) === 137));
  r11.push(await p.evaluate(() => { addRest(-60); const ok = !rest && !localStorage.getItem('astra-rest'); db.restBy = {}; db.profile.rest = 90; db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); render(); return ok; }));
  check('descanso libre, por ejercicio, −15/+15 y sigue tras recargar', r11.every(Boolean), r11.join(' / '));

  // 12. ida y vuelta de .hiks sin perder nada, y .hiks de una versión anterior
  const r12 = await p.evaluate(() => { const out = [];
    const s = {id: 'ses-ida', date: '2026-10-05', start: '07:15', end: '08:20', title: 'Ida: y vuelta', note: 'línea 1\nlínea 2', finished: true, routineId: 'rt-series', routineNote: 'RIR 2', energy: 4, exercises: [
      {id: 'e1', name: 'Press #1 "raro"', note: 'UNI · H12', m: 'pecho', t: 'c', rx: 'x1', plan: 3, sets: [{reps: '8-10', w: '60.5', u: 'kg'}, {reps: '8', w: '', u: 'lb'}, {reps: '', w: '20+20', u: 'kg'}, {reps: '12', w: '', u: 'indf', t: 'f'}, {reps: '5', w: '7', u: 'pl', t: 'c'}]}]};
    const back = readImport(toHiks([s])); const x = back.sessions[0], strip = o => JSON.stringify(o, (k, v) => ['id', 'noId'].includes(k) ? undefined : v);
    const srt = o => JSON.stringify(Object.keys(o).filter(k => !['noId', 'exercises'].includes(k)).sort().map(k => [k, o[k]]));
    out.push(srt(x) === srt(s)); out.push(JSON.stringify(x.exercises[0].sets) === JSON.stringify(s.exercises[0].sets) && x.exercises[0].m === 'pecho' && x.exercises[0].plan === 3 && x.exercises[0].name === s.exercises[0].name && !back.bad.length);
    /* reimportar un archivo sin metadatos no borra la rutina ligada ni la energía */
    db.sessions.push(JSON.parse(JSON.stringify(s))); applyImport(readImport(toHiks([s], {meta: false}).replace('60.5 kg', '65 kg'))); const g = getS('ses-ida'); out.push(g.routineId === 'rt-series' && g.energy === 4 && g.exercises[0].sets[0].w === '65' && g.exercises[0].m === 'pecho' && g.exercises[0].id === 'e1');
    /* otra persona a la misma hora no pisa la mía */
    const n = db.sessions.length; applyImport(readImport(toHiks([{...s, id: 'de-otra', title: 'Ajena'}]))); out.push(db.sessions.length === n + 1 && getS('ses-ida').title === 'Ida: y vuelta');
    const o = readImport('#ASTRA-HIKS 1\r\nfecha: 11/11/2026\r\ninicio: 18:30\r\n\r\n## Sentadilla\r\n> prof\r\n1. 10 x 40 kg [c]\r\n2. 8 x 70 kg\r\nlínea rara\r\n—\r\nfecha: 2026-13-45\r\n## X\r\n1. 8 x indf'); out.push(o.sessions.length === 1 && o.sessions[0].date === '2026-11-11' && o.sessions[0].exercises.length === 1 && o.sessions[0].exercises[0].sets.length === 2 && o.bad.length === 2 && o.lost === 1);
    const f = readImport('~> FullBody <~ RIR2\n\n• Matt Lats UNI\n6PLb x 8\n\n• Kelsos\n143Lb x 8\n\n• Remo\n3x10 60 kg\n4 x 8 @ 135 lb\n10 x 60 kg').routines[0]; out.push(f && f.exercises.map(e => e.sets.length).join() === '1,1,8' && f.exercises[2].sets[3].u === 'lb' && f.exercises[2].sets[7].w === '60' && f.exercises[0].note === 'UNI');
    const evil = readImport(JSON.stringify({profile: {}, sessions: [{id: '"><img src=x>', date: '2026-01-02', start: '"><b>', exercises: [{id: '" onx="', name: 'a', m: '"><i>', sets: [{reps: 1, w: 2, u: '<i>'}]}]}, {date: 'nunca', exercises: []}], routines: [], body: [{date: '"', kg: 3}]})); out.push(!/[<>"]/.test(evil.sessions[0].id + evil.sessions[0].start + evil.sessions[0].exercises[0].id) && !evil.sessions[0].exercises[0].m && evil.lost === 1 && !evil.extra.body.length);
    db.sessions = db.sessions.filter(q => !['ses-ida', 'de-otra'].includes(q.id)); saveNow(); return out; });
  check('.hiks ida y vuelta, fusión, texto libre y datos maliciosos', r12.every(Boolean), r12.join(' / '));

  // 13. compartir: extensión que Android acepta, caída a descarga, enlace y vista previa
  const r13 = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], sent = [], saved = []; const dl = download, r = getR('rt-series'); download = (n) => saved.push(n);
    navigator.canShare = d => !!d.files && d.files.every(f => /\.(txt|csv|pdf)$/.test(f.name)); let fail = false; navigator.share = async d => { if(fail) throw new DOMException('x', 'NotAllowedError'); sent.push(d); };
    let w = exportRoutine(r) || [...document.querySelectorAll('.sheet-wrap')].pop(); await wait(200); w.querySelector('[data-x="share"]').click(); await wait(400);
    out.push(sent[0].files[0].name === 'astra-hiks_rutina_series.hiks.txt' && /^#ASTRA-HIKS/.test(await sent[0].files[0].text()));
    fail = true; db.lastBackup = 0; exportAll(); await wait(200); w = [...document.querySelectorAll('.sheet-wrap')].pop(); out.push(db.lastBackup === 0); w.querySelector('[data-x="share"]').click(); await wait(400); out.push(/respaldo.*\.hiks$/.test(saved[0]) && db.lastBackup > 0);
    const link = await makeLink(toHiks([{...r, isRoutine: true}], {meta: false})), back = readImport(await readLink(link)); out.push(back.routines[0].name === 'Series' && link.length < 600, link.length);
    /* rutina ajena con el mismo nombre: entra como copia, la mía queda */
    const n = db.routines.length; await handleImportText(toHiks([{...r, id: 'ajena', isRoutine: true, exercises: r.exercises.slice(0, 1)}])); await wait(200); out.push(document.querySelector('.sheet [data-mode="keep"]').getAttribute('aria-pressed') === 'true' && db.routines.length === n);
    document.querySelector('.sheet [data-go="merge"]').click(); await wait(600); out.push(db.routines.length === n + 1 && getR('rt-series').exercises.length === 3 && db.routines.some(x => x.name === 'Series (2)'));
    download = dl; delete navigator.share; delete navigator.canShare; db.routines = db.routines.filter(x => x.name !== 'Series (2)'); saveNow(); go('hoy'); return out; });
  check('compartir en Android, caída a descarga, enlace y copia de rutina ajena', r13.every(Boolean), r13.join(' / '));

  // 14. los dos respaldos restauran todo en un teléfono vacío
  const r14 = await p.evaluate(() => { const snap = JSON.stringify(db), out = []; db.sessions = db.sessions.filter(s => s.finished); /* el .hiks solo lleva sesiones terminadas */
    db.body = [{date: '2026-12-01', kg: 70}]; db.measures = [{date: '2026-12-01', k: 'cintura', v: 80}]; db.tech = {x: 'nota'}; db.restBy = {'prueba a': 75}; db.profile.goal = 5; db.profile.theme = 'jade';
    let text = ''; const dl = deliver; const txt = []; deliver = (n, b) => txt.push(b); exportAll(); exportJSON(); deliver = dl;
    return Promise.all(txt.map(b => b.text())).then(ts => { const ses = db.sessions.length, rts = db.routines.length;
      for(const t of ts) for(const how of ['merge', 'replace']){ db = blankDB(); if(how === 'merge') applyImport(readImport(t)); else { db.sessions.push({id: 'sobra', date: '2026-01-01', exercises: []}); replaceAll(readImport(t)); }
        out.push(db.sessions.length === ses && db.routines.length === rts && db.body.length === 1 && db.measures.length === 1 && db.tech.x === 'nota' && db.restBy['prueba a'] === 75 && db.profile.goal === 5 && db.profile.theme === 'jade' && db.sessions.some(s => s.routineId) || `${how} ${db.sessions.length}/${ses} ${db.routines.length}/${rts} ${db.body.length} ${db.measures.length} ${db.tech.x} ${JSON.stringify(db.restBy)} ${db.profile.goal} ${db.profile.theme}`); }
      db = normalize(JSON.parse(snap)); saveNow(); applyTheme(); render(); return out; }); });
  check('respaldo .hiks y .json restauran todo', r14.length === 4 && r14.every(x => x === true), r14.join(' / '));

  // 15. 30 temas, cada uno en una familia y con texto legible (WCAG 4.5:1)
  const r15 = await p.evaluate(() => { const ks = Object.keys(THEMES), g = THEME_SETS.flatMap(x => x[2]), low = [];
    for(const k of ks){ const t = THEMES[k]; for(const [n, a, b] of [['fg', t.fg, t.bg], ['muted', t.muted, t.surface], ['muted2', t.muted, t.surface2], ['ink', t.ink, t.accent], ['link', readable(t.accent, t.surface, t.fg), t.surface]]) if(contrast(a, b) < 4.5) low.push(`${k}.${n} ${contrast(a, b).toFixed(2)}`); }
    return [ks.length, new Set(g).size === 30 && g.every(k => THEMES[k]), low]; });
  check('30 temas con textos legibles', r15[0] === 30 && r15[1] && !r15[2].length, r15[0] + ' ' + r15[2].join(', '));
  const r15b = []; for(const w of [320, 390]){ await p.setViewportSize({width: w, height: 780}); r15b.push(...await p.evaluate(() => ['hoy', 'historial', 'calendario', 'ajustes'].map(v => { go(v); return document.documentElement.scrollWidth - innerWidth; }))); }
  check('sin desbordes a 320 y 390 px', r15b.every(x => x <= 0), r15b.join(' '));

  // 16. lo extra de cada ejercicio va minimizado, se abre con un toque y sigue abierto al redibujar
  const r16 = await p.evaluate(async () => { closeSheets(); newSession(getR('rt-series'), true); await new Promise(r => setTimeout(r, 200)); const ex = activeS().exercises[0], out = [];
    const vis = q => { const e = document.querySelector(`[data-exid="${ex.id}"] ${q}`); return !!e && e.offsetHeight > 0; };
    out.push(!vis('[data-f="note"]') && !vis('.ex-links') && !vis('.hint') && vis('.set-ok') && document.querySelectorAll('.ex-extra:not([hidden])').length === 0);
    document.querySelector(`[data-act="ex-more"][data-ex="${ex.id}"]`).click(); out.push(vis('[data-f="note"]') && vis('.ex-links') && vis('.hint')); render(); out.push(vis('.ex-links'));
    const i = document.querySelector(`[data-f="note"][data-ex="${ex.id}"]`); i.value = 'H9'; i.dispatchEvent(new Event('input', {bubbles: true})); out.push(/H9/.test(document.querySelector(`[data-sum="${ex.id}"]`).textContent));
    document.querySelector(`[data-act="ex-more"][data-ex="${ex.id}"]`).click(); out.push(!vis('.ex-links')); db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); go('hoy'); return out; });
  check('lo extra del ejercicio minimizado y se abre con un toque', r16.every(Boolean), r16.join(' / '));

  check('sin errores de JavaScript', errs.length === 0, errs.join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} prueba(s) fallaron` : '\nTodo bien');
  process.exit(failed ? 1 : 0);
})();
