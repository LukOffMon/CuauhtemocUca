// Pruebas de punta a punta de Astra Hik's (y su conexión con AstraTree).
// Requiere Playwright: `node astra-hiks/tests/e2e.js`. Sirve los archivos del repositorio sin servidor.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = {'.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'};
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

  // 4. AstraTree: crear rutinas y plantillas sin tocar la base
  await p.evaluate(() => { createSBL(sblClean({days: 4, level: 2}), false); createTemplate('semimax'); });
  await p.waitForTimeout(700);
  const r4 = await p.evaluate(() => [db.routines.filter(r => r.sbl).length, db.routines.find(r => r.id === 'r-fullbody-x3').exercises.length]);
  check('rutinas generadas creadas y base intacta', r4[0] === 5 && r4[1] === 27, r4.join(' / '));

  // 5. la caché por dibujado no cambia resultados y cumple el presupuesto de tiempo
  const r5 = await p.evaluate(() => { const rt = db.routines[0];
    for(let i = 156; i > 0; i--){ const d = new Date(); d.setDate(d.getDate() - Math.round(i * 2.33)); db.sessions.push({id: uid(), date: dstr(d), start: '18:00', end: '19:00', title: rt.name, routineId: rt.id, finished: true, note: '', exercises: rt.exercises.map(e => ({id: uid(), name: e.name, note: '', sets: e.sets.map(st => ({reps: String(6 + i % 5), w: String((+st.w || 10) + Math.floor((156 - i) / 10)), u: st.u}))}))}); }
    const a = sorted().map(s => JSON.stringify(retro(s))); RC = new Map(); const b = sorted().map(s => JSON.stringify(retro(s))); RC = null;
    const t0 = performance.now(); ui.view = 'historial'; ui.histTab = 'ses'; render(); const ms = performance.now() - t0;
    return [a.every((x, i) => x === b[i]), ms]; });
  check('caché idéntica a sin caché', r5[0]);
  check('Bitácora con 1 año en < 1 s (sin limitar CPU)', r5[1] < 1000, `${Math.round(r5[1])} ms`);

  // 6. "Ver ejecución" muestra el video de TikTok, sin dibujos ni fotos
  const r6 = await p.evaluate(async () => { closeSheets(); newSession(db.routines[0], true); render(); const ex = activeS().exercises[0]; showExec(ex.id); await new Promise(r => setTimeout(r, 400));
    const out = [!!document.querySelector('.ttk.cover [data-ttk-play], a[href*="tiktok.com/search"]'), document.querySelectorAll('.figbox,.photos').length]; closeSheets(); db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); return out; });
  check('ver ejecución con video', r6[0] && r6[1] === 0, r6.join(' / '));
  // 7. Kelsos: el video de TikTok solo carga al tocarlo
  const r7 = await p.evaluate(async () => { newSession(db.routines[0], true); const ex = activeS().exercises.find(e => e.name === 'Kelsos'); showExec(ex.id); await new Promise(r => setTimeout(r, 300));
    const btn = [...document.querySelectorAll('[data-ttk-play]')].pop(), before = document.querySelectorAll('iframe.ttk-frame').length;
    const out = [!!btn, before];
    btn && btn.click(); await new Promise(r => setTimeout(r, 100)); const fr = document.querySelector('iframe.ttk-frame'); out.push(fr ? fr.getAttribute('src') : '');
    closeSheets(); db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); return out; });
  check('Kelsos: video al tocar', r7[0] && r7[1] === 0 && /^https:\/\/www\.tiktok\.com\/player\/v1\/\d+/.test(r7[2]), r7.join(' / '));

  // 7b. apodos llegan a su ejercicio reconocido (Kelsos → Kelso shrug) con recomendación; músculos sin series en 7 días
  const r7b = await p.evaluate(async () => { closeSheets(); newSession(db.routines[0], true); const s = activeS(); s.date = today(); s.exercises = s.exercises.filter(e => e.name === 'Kelsos'); s.exercises[0].sets = [{w: '60', u: 'kg', reps: '10'}]; saveNow();
    const ex = s.exercises[0]; showExec(ex.id); await new Promise(r => setTimeout(r, 300)); const rec = [...document.querySelectorAll('.cue')].map(c => c.textContent).find(t => /Para hipertrofia/.test(t)) || '';
    const idle = idle7HTML(); closeSheets(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); return [SBLE.libOf('Kelsos')?.n, rec, idle]; });
  check('apodo → ejercicio reconocido con recomendación y músculos sin trabajo', r7b[0] === 'Kelso shrug' && /8–15 reps/.test(r7b[1]) && /Sin series directas en 7 días/.test(r7b[2]) && !/Espalda media/.test(r7b[2].replace(/<[^>]+>/g, '')), r7b[0] + ' / ' + r7b[1].slice(0, 50));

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
    const out = [!!document.querySelector('.sheet [data-learn]'), /Más ejecuciones/.test(document.querySelector('.sheet').textContent)];
    const c = document.querySelector('.sheet [data-learn]'); c.click(); out.push(!!JSON.parse(localStorage.getItem('sbl-learned') || '{}')['Dominadas']); c.click();
    closeSheets(); db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); render(); return out; });
  check('aprendido compartido y segundo video en Ver ejecución', r7h.every(Boolean), r7h.join(' / '));

  // 8. llegar desde AstraTree con ?add= agrega el ejercicio a la sesión
  const p3 = await ctx.newPage(); p3.on('pageerror', e => errs.push(e.message));
  await p3.goto(U + '?add=' + encodeURIComponent('Curl femoral sentado')); await p3.waitForTimeout(2200);
  const r8 = await p3.evaluate(() => { const s = activeS(); const ex = s && s.exercises.slice(-1)[0]; const out = [ex && ex.name, ex && ex.m, location.search, !!document.querySelector('a.xlink[href="../sbl-tree/"]')]; if(s){ db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); } return out; });
  check('?add= desde AstraTree y enlace de vuelta', r8[0] === 'Curl femoral sentado' && r8[1] === 'isquios' && r8[2] === '' && r8[3], r8.join(' / '));
  await p3.close();

  // 9. «No disponible»: cambia el ejercicio en la rutina y en las demás, se comparte con AstraTree y se puede deshacer
  const r9 = await p.evaluate(async () => { closeSheets(); if(activeS()){ db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; }
    const base = db.routines.find(r => r.id === 'r-fullbody-x3'), copy = JSON.parse(JSON.stringify(base)); copy.id = uid(); copy.name = 'Copia'; copy.exercises.forEach(e => e.id = uid()); db.routines.push(copy); saveNow();
    go('rutina', base.id); await new Promise(r => setTimeout(r, 150));
    const k = base.exercises.find(e => e.name === 'Kelsos'); const btn = document.querySelector(`[data-act="unavail-ex"][data-ex="${k.id}"]`); if(!btn) return ['sin botón'];
    btn.click(); await new Promise(r => setTimeout(r, 150));
    const changed = base.exercises.find(e => e.id === k.id), n1 = changed.name; if(!/RIR/.test(changed.note) || !changed.previous || changed.previous.name !== 'Kelsos') return ['sin prescripción']; const n2 = copy.exercises.find(e => /en lugar de Kelsos/.test(e.note))?.name;
    const shared = JSON.parse(localStorage.getItem('sbl-unavail') || 'null');
    const alts = SBLE.alternatives('Jalón al pecho').filter(a => !isUnavail(a.n)).some(a => a.n === 'Kelso shrug');
    const card = (go('ajustes'), !!document.querySelector('[data-act="unavail-back"]'));
    // una rutina nueva tampoco lo usa
    const sbl = SBLE.generate({days: 4, split: 'ul4', avoid: unavail()}).days.flatMap(d => d.ex.map(e => e.n)).includes('Kelso shrug');
    document.querySelector('.toast.undo button').click(); await new Promise(r => setTimeout(r, 100));
    const back = db.routines.find(r => r.id === base.id).exercises.some(e => e.name === 'Kelsos') && !unavail().length && JSON.parse(localStorage.getItem('sbl-unavail')).list.length === 0;
    db.routines = db.routines.filter(r => r.name !== 'Copia'); saveNow(); go('hoy');
    return [n1, n2, shared && shared.list.join(','), alts, card, sbl, back]; });
  check('no disponible: sustituye en todas las rutinas, se comparte y se deshace', r9[0] !== 'Kelsos' && r9[0] === r9[1] && SBLpat(r9[0]) && r9[2] === 'Kelsos' && !r9[3] && r9[4] && !r9[5] && r9[6], r9.join(' / '));
  // 9b. un cambio hecho en AstraTree (otra pestaña) llega a Astra y se aplica al empezar la rutina
  const r9b = await p.evaluate(async () => { localStorage.setItem('sbl-unavail', JSON.stringify({at: Date.now() + 1000, list: ['Peckfly']}));
    syncUnavail(); const base = db.routines.find(r => r.id === 'r-fullbody-x3');
    document.querySelector(`[data-act="start-routine"][data-id="${base.id}"]`)?.click() || (applyUnavail(base), newSession(base, true));
    const s = activeS(), has = s.exercises.some(e => e.name === 'Peckfly'), rt = base.exercises.some(e => e.name === 'Peckfly');
    db.sessions = db.sessions.filter(x => x !== s); db.active = null; setUnavail([]); saveNow(); go('hoy'); return [has, rt]; });
  check('no disponible desde AstraTree se aplica al empezar', !r9b[0] && !r9b[1], r9b.join(' / '));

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

  // 17. las 10 súper mejoras de la 4.0
  const names = o => { const bad = Object.entries(o).filter(([, v]) => v !== true); return [!bad.length, bad.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(' / ') || `${Object.keys(o).length} bien`]; };
  const s17 = await p.evaluate(async () => {
    const wait = (ms = 60) => new Promise(r => setTimeout(r, ms)), $q = q => document.querySelector(q), tap = async q => { const e = $q(q); if(!e) throw new Error('falta ' + q); e.click(); await wait(); }, ago = n => dstr(addDays(new Date(), -n)), out = {};
    const clean = () => { closeSheets(); if(rest) stopRest(); db.sessions = []; db.active = null; db.routines = []; delete db.profile.sbl; delete db.deloadFrom; db.profile.askRir = true; db.restBy = {}; };
    const ses = (d, exs, x = {}) => { const s = {id: uid(), title: 'P', date: ago(d), start: '10:00', end: '11:00', finished: true, note: '', exercises: exs.map(([name, sets]) => ({id: uid(), name, note: '', sets: sets.map(([reps, w, rir, u]) => ({reps: String(reps), w: String(w), u: u || 'kg', ...(rir != null ? {rir: String(rir)} : {})}))})), ...x}; db.sessions.push(s); return s; };
    const rt = (exs, x = {}) => { const r = {id: uid(), name: 'P', note: '', ...x, exercises: exs.map(([name, n, note, y]) => ({id: uid(), name, note: note || '6–10 reps · RIR 1–2 · 2 min', n, sets: Array.from({length: n}, () => ({reps: '6', w: '', u: 'kg'})), ...y}))}; db.routines.push(r); return r; };
    window.T17 = {wait, tap, ago, clean, ses, rt}; const snap = window.SNAP17 = JSON.stringify(db);
    try{
      // S1 carga exacta
      clean(); let r = rt([['Press banca con barra', 3], ['Curl femoral sentado', 3]]); ses(3, [['Press banca con barra', [[10, 60, 1], [10, 60, 1], [10, 60, 1]]], ['Curl femoral sentado', [[8, 40], [7, 40], [7, 40]]]], {routineId: r.id});
      let s = newSession(r, true); await wait(150); s = activeS(); let g = sugOf(s, s.exercises[0]); out.S1_carga = g.dir === 'sube' && g.w === 62.5 && g.reps === 6 && sugOf(s, s.exercises[1]).dir === 'reps' || g;
      await tap('[data-act="sug-all"]'); out.S1_aplica = s.exercises[0].sets.every(x => x.w === '62.5' && x.reps === '6') && s.exercises[1].sets[0].w === '40' || s.exercises[0].sets;
      // S2 RIR por serie
      const A = s.exercises[0]; await tap(`[data-act="set-ok"][data-ex="${A.id}"][data-i="0"]`); out.S2_pregunta = document.querySelectorAll('.livebar [data-act="rir-set"]').length === 5; await tap('[data-act="rir-set"][data-v="2"]');
      out.S2_guarda = A.sets[0].rir === '2' && !$q('.ask') && $q(`[data-exid="${A.id}"] .set-row .set-x`).textContent === 'R2'; await tap(`[data-act="rir"][data-ex="${A.id}"][data-i="0"]`); out.S2_celda = A.sets[0].rir === '3';
      // S3 mesociclo y descarga automática; las series vuelven después
      clean(); db.profile.sbl = {...sblProfile(), start: ago(42), meso: 6}; r = rt([['Press banca con barra', 4], ['Curl femoral sentado', 3]], {sbl: 'fb3'}); s = newSession(r, true); await wait(); s = activeS();
      out.S3_descarga = s.dl === 1 && s.exercises.map(workN).join() === '2,2' || s.exercises.map(workN); s.finished = true; db.active = null; db.profile.sbl.start = ago(0); s.exercises.forEach(e => e.sets.forEach(x => { x.w = '50'; })); newSession(r, true); await wait(); out.S3_vuelven = !activeS().dl && activeS().exercises.map(workN).join() === '4,3' || activeS().exercises.map(workN);
      // S4 check-in y S5 minutos
      out.S4_visible = !!$q('details.ck'); $q('details.ck').open = true; await tap('[data-act="ck"][data-k="sleep"][data-v="0"]'); await tap('[data-act="ck"][data-k="sore"][data-v="0"]'); await tap('[data-act="ck"][data-k="pain"][data-v="h"]'); const nb = activeS().exercises.map(workN).join(); await tap('[data-act="ck-go"]');
      s = activeS(); out.S4_ajusta = s.check.score < 40 && s.exercises.map(workN).join() === '3,2' && s.check.pain === 'h' || [nb, s.exercises.map(workN), s.check]; $q('.toast.undo button').click(); await wait(); out.S4_deshacer = activeS().exercises.map(workN).join() === nb && !activeS().check;
      clean(); r = rt([['Sentadilla hack o péndulo', 4], ['Press banca con barra', 4], ['Jalón al pecho', 4], ['Curl femoral sentado', 4], ['Elevación lateral con cable', 4], ['Aducción en máquina', 4]]); newSession(r, true); await wait(); ui.ckOpen = true; render(); await tap('[data-act="ck"][data-k="min"][data-v="30"]'); await tap('[data-act="ck-go"]'); s = activeS();
      out.S5_minutos = COACH.minutes(s.exercises.filter(e => !e.skip).map(e => ({sets: workN(e), t: typeOf(e)}))) <= 30 && r.exercises.every(e => e.n === 4) || s.exercises.map(e => [e.skip, workN(e)]);
      // S6 regreso tras pausa
      clean(); r = rt([['Press banca con barra', 3]]); ses(35, [['Press banca con barra', [[8, 100], [8, 100], [8, 100]]]], {routineId: r.id}); go('hoy'); out.S6_aviso = /35 días sin entrenar/.test($q('#app, main, body').textContent); newSession(r, true); await wait(); s = activeS(); g = sugOf(s, s.exercises[0]); out.S6_carga = g.dir === 'pausa' && g.w === 85 && workN(s.exercises[0]) === 2 || g;
      // S7 rutina viva
      clean(); db.profile.sbl = {...sblProfile(), start: ago(28), meso: 6}; r = rt([['Press banca con barra', 3], ['Curl femoral sentado', 3]], {sbl: 'fb3'}); for(let i = 0; i < 8; i++) ses(27 - i * 3, [['Press banca con barra', [[8, 60 + i * 2.5], [8, 60 + i * 2.5], [8, 60 + i * 2.5]]], ['Curl femoral sentado', [[8, 40], [8, 40], [8, 40]]]], {routineId: r.id});
      const a = blockData(); out.S7_lee = a.sessions === 8 && a.muscles.some(m => m.m === 'pecho' && m.status === 'progresa') || a; const b4 = r.exercises.map(e => e.n); applyBlock({adj: {pecho: 1}, swaps: a.swaps, muscles: a.muscles}); r = db.routines[0]; out.S7_aplica = r.exercises[0].n === b4[0] + 1 && workN(r.exercises[0]) === b4[0] + 1 && db.profile.sbl.start === today() && db.profile.sbl.adj.pecho === 1 || r.exercises;
      $q('.toast.undo button').click(); await wait(); out.S7_deshacer = db.routines[0].exercises[0].n === b4[0]; showBlock(); await wait(200); out.S7_hoja = /Siguiente bloque/.test($q('.sheet').textContent) && $q('.sheet').scrollWidth <= $q('.sheet').clientWidth + 1;
      // S8 superseries
      clean(); r = rt([['Curl con barra', 2], ['Extensión de tríceps con cuerda', 2], ['Jalón al pecho', 2]]); newSession(r, true); await wait(); s = activeS(); await tap(`[data-act="ss"][data-ex="${s.exercises[0].id}"]`); s = activeS(); out.S8_par = s.exercises.map(e => e.ss || '').join() === 'A1,A2,'; const [x1, x2] = s.exercises;
      await tap(`[data-act="set-ok"][data-ex="${x1.id}"][data-i="0"]`); out.S8_sin_descanso = !rest && nextSet(s).ex === x2 || [!!rest, nextSet(s).ex.name]; await tap(`[data-act="set-ok"][data-ex="${x2.id}"][data-i="0"]`); out.S8_descanso = !!rest && nextSet(s).ex === x1 && nextSet(s).i === 1 || [!!rest, nextSet(s).ex.name];
      const back = readImport(toHiks([{...s, finished: true}])).sessions[0]; out.S8_archivo = back.exercises.map(e => e.ss || '').join() === 'A1,A2,';
      // S9 estancamiento con causa
      clean(); for(const d of [16, 12, 8, 4]) ses(d, [['Press banca con barra', [[8, 60, 4], [8, 60, 4], [8, 60, 4]]]], {energy: 1}); const pl = plateauOf({id: '', date: '9999-12-31', start: ''}, 'Press banca con barra').map(c => c.k); out.S9_causa = pl.includes('recuperacion') && pl.includes('esfuerzo') || pl;
      // S10 evidencia
      for(const k of Object.keys(COACH.EVID)){ showEv(k); const t = $q('.sheet').textContent; if(!t.includes(COACH.EVID[k].t) || !/Evidencia/.test(t)) out['S10_' + k] = false; closeSheets(); await wait(10); document.querySelectorAll('.sheet-wrap').forEach(w => w.remove()); } go('hoy'); out.S10_dia = /Dato del día/.test(document.body.textContent);
    }catch(e){ out.error = e.message; }
    return out; });
  check('4.0 · 10 súper mejoras', ...names(s17));

  // 18. las 40 mejoras de la 4.0, una comprobación por cada una
  const s18 = await p.evaluate(async () => {
    const {wait, tap, ago, clean, ses, rt} = window.T17, $q = q => document.querySelector(q), txt = q => ($q(q) || {textContent: ''}).textContent, out = {}; document.querySelectorAll('.sheet-wrap').forEach(w => w.remove());
    const PB = 'Press banca con barra', dl = deliver, blobs = []; let r, s, e;
    try{
      clean(); s = ses(2, [[PB, [[8, 60, 2], [8, 60], [7, 60, 0]]]]); const back = readImport(toHiks([s])).sessions[0]; deliver = (n, b) => blobs.push(b); exportCSV(); deliver = dl; const csv = await blobs[0].text();
      out.m01 = back.exercises[0].sets.map(x => x.rir || '').join() === '2,,0' && /rir/.test(csv) && /1rm_kg/.test(csv) && /Pecho/i.test(csv) || [back.exercises[0].sets, csv.slice(0, 300)];
      out.m02 = SBLE.helpersOf('Lat Pulldown').length > 0 && SBLE.helpersOf('Lat Pulldown').join() === SBLE.helpersOf(SBLE.libOf('Lat Pulldown').n).join() || [SBLE.helpersOf('Lat Pulldown')];
      const est = (u, a, b) => SBLE.adapt({...sblProfile()}, [21, 17, 13, 9, 5, 1].map((d, i) => ({date: ago(d), finished: true, exercises: [{name: 'Matt Lats', m: 'dorsales', sets: [{reps: String(6 + (u === 'indf' ? i : 0)), w: u === 'indf' ? '' : String(a + i * b), u}, {reps: '6', w: u === 'indf' ? '' : String(a + i * b), u}]}]})), today()).muscles.find(m => m.m === 'dorsales');
      out.m03 = est('pl', 5, 1).status === 'progresa' && est('indf').status === 'progresa' || [est('pl', 5, 1), est('indf')]; out.m04 = est('pl', 5, 1).done > 0;
      clean(); r = rt([[PB, 4]]); ses(3, [[PB, [[8, 60], [8, 60]]]], {routineId: r.id}); newSession(r, true); await wait(); s = activeS(); e = s.exercises[0]; out.m05 = workN(e) === 4; await tap(`[data-act="add-set"][data-ex="${e.id}"]`); out.m05b = r.exercises[0].n === 5;
      e.sets[0].reps = '10'; e.sets[1].reps = '5'; render(); await tap(`[data-act="set-ok"][data-ex="${e.id}"][data-i="0"]`); const base = restLeft(); await tap(`[data-act="set-ok"][data-ex="${e.id}"][data-i="1"]`); out.m06 = restLeft() - restFor(e) > 45 || [base, restLeft()];
      out.m07 = !!$q('[data-act="tip-use"]') && ui.tip.w < 60; await tap('[data-act="tip-use"]'); out.m07b = +activeS().exercises[0].sets[2].w < 60 && activeS().exercises[0].sets[0].w === '60';
      e = activeS().exercises[0]; const w0 = +e.sets[2].w; await tap(`[data-act="bump"][data-ex="${e.id}"]:last-of-type`).catch(() => {}); const ups = [...document.querySelectorAll('[data-act="bump"]')]; out.m08 = ups.length === 2 && +e.sets[2].w === w0 + 2.5 || [ups.length, w0, e.sets[2].w];
      renderLivebar(); out.m09 = /fin ~\d\d:\d\d/.test(txt('.livebar')); out.m10 = COACH.warmup({reps: '6', w: '100', u: 'lb'}, 'c').length === 4 && COACH.warmup({reps: '12', w: '10', u: 'pl'}, 's').length === 1;
      db.profile.barKg = 15; showPlates && (e.sets[0].w = '66', typeof showPlates); const pt = COACH.plates(66, 15, 'kg'); out.m11 = pt.list.join() === '25' && pt.rest === 1; db.profile.barKg = 20;
      await tap(`[data-act="hurt"][data-ex="${e.id}"]`); out.m12 = activeS().exercises[0].hurt === 1; activeS().exercises[0].sets.forEach(x => { x.reps = '10'; }); { const c = activeS(); c.finished = true; db.active = null; newSession(r, true); await wait(); const q = sugOf(activeS(), activeS().exercises[0]); out.m12b = q.dir !== 'sube' && /te molestó/.test(document.body.textContent) || q; }
      out.m13 = COACH.odd(60, {w: '132', u: 'kg'}).unit === 'lb'; { const f = $q('[data-f="w"]'); f.value = '132'; f.dispatchEvent(new Event('input', {bubbles: true})); f.dispatchEvent(new Event('change', {bubbles: true})); await wait(); out.m13b = /¿Eran lb\?/.test(txt('.toast')) || txt('.toast'); }
      clean(); r = rt([[PB, 2], ['Curl femoral sentado', 2]]); ses(3, [[PB, [[10, 60], [10, 60]]], ['Curl femoral sentado', [[10, 40], [10, 40]]]], {routineId: r.id}); newSession(r, true); await wait(); await tap('[data-act="sug-all"]'); out.m14 = activeS().exercises.every(x => x.sg);
      clean(); db.profile.sbl = {...sblProfile(), start: ago(0), meso: 6}; r = rt([[PB, 4]], {sbl: 'fb3'}); coachAct('deload-now', {dataset: {}}); newSession(r, true); await wait(); out.m15 = activeS().dl === 1 && workN(activeS().exercises[0]) === 2 && mesoNow() === null; coachAct('deload-end', {dataset: {}}); out.m15b = mesoNow().week === 1 && !freeDeload();
      showMeso(); await wait(); await tap('.sheet [data-w="4"]'); out.m16 = mesoNow().week === 4; await wait(400);
      clean(); const P = {...sblProfile(), school: 'minimal', ss: '1', warm: '1', days: 3, split: 'fb3'}; createSBL(P); await wait(300); const all = db.routines.flatMap(x => x.exercises); out.m17 = db.routines.every(x => /min de/i.test(x.note)) && all.every(x => x.n > 0) || db.routines.map(x => x.note); out.m20 = all.some(x => x.ss === 'A1') || 'sin pares'; document.querySelectorAll('.sheet-wrap').forEach(w => w.remove());
      showSBL(); await wait(200); out.m18 = !!$q('.sheet [data-sbl-gear]') && /Especificidad/.test(txt('.sheet')) && /Método/.test(txt('.sheet')); await tap('.sheet [data-sbl-pain="h"]'); out.m19 = $q('.sheet [data-sbl-pain="h"]').getAttribute('aria-pressed') === 'true'; await tap('.sheet [data-sbl-gear]'); out.m18b = $q('.sheet [data-sbl-gear]').getAttribute('aria-pressed') === 'false'; document.querySelectorAll('.sheet-wrap').forEach(w => w.remove());
      for(const [k, m, lim] of [['min', 'm21', 20], ['hotel', 'm22', 30]]){ clean(); quickSession(k); await wait(); const L = activeS().exercises, t = COACH.minutes(L.map(x => ({sets: workN(x), t: x.t}))); out[m] = L.length >= 3 && t <= lim && (k === 'min' || L.every(x => ['k', ''].includes(SBLE.gearOf(SBLE.libOf(x.name))))) || [L.map(x => x.name), t]; }
      clean(); for(let i = 0; i < 12; i++) ses(i * 9, [[PB, [[3, 80 - i], [8, 70 - i], [12, 60 - i], [8, 70 - i]]], ['Curl femoral sentado', [[8, 40]]], ['Matt Lats', [[8, 5, null, 'pl']]]], {energy: i % 2 ? 5 : 1}); db.profile.sbl = {...sblProfile(), start: ago(3)};
      go('hoy'); out.m23 = /Recuperación por músculo/.test(document.body.textContent); out.m25 = !!$q('.vrow.z-lo, .vrow.z-ok, .vrow.z-hi') && !!$q('.vrow .bar u') || (sblVolumeHTML ? 'sin zonas' : '');
      ui.histTab = 'ex'; go('historial'); await wait(); const H = document.body.textContent; out.m24 = /Días\/sem/.test(H); out.m26 = /Equilibrio/.test(H); out.m37 = /Tu energía y tu rendimiento/.test(H);
      out.m27 = !!$q('[data-act="prog-m"][data-v="pecho"]') && (await tap('[data-act="prog-m"][data-v="pecho"]'), ![...document.querySelectorAll('.hist b, .hist .t')].some(x => /Curl femoral/.test(x.textContent))); ui.pm = '';
      db.body = [20, 14, 8, 2].map((d, i) => ({date: ago(d), kg: 80 - i})); showExDetail(norm(PB)); await wait(200); const D = txt('.sheet'); out.m28 = /Récords por repeticiones/.test(D); out.m29 = /Qué peso usar/.test(D); out.m30 = /Contra hace 3 meses/.test(D); out.m32 = /Fuerza relativa/.test(D);
      $q('#goal-v').value = '120'; await tap('[data-act="goal-save"]'); await wait(400); out.m31 = db.goals[norm(PB)] === 120 && /Vas al \d+ %/.test(txt('.sheet')) || txt('.sheet').slice(0, 200); document.querySelectorAll('.sheet-wrap').forEach(w => w.remove());
      go('ajustes'); out.m33 = /Tendencia:/.test(document.body.textContent) && /Bajas rápido/.test(document.body.textContent); go('calendario'); out.m34 = /Resumen de /.test(document.body.textContent); s = sorted().pop(); out.m35 = /Series que cuentan/.test(closingHTML(s)); s.exercises[0].note = '6–8 reps'; out.m36 = /Para la próxima vez/.test(closingHTML(s));
      go('sesion', s.id); await wait(); db.mus = {}; newSession({title: 'x', exercises: [{name: 'Zzz raro', note: '', sets: [{reps: '8', w: '10', u: 'kg'}]}]}); await wait(); const sel = $q('[data-mus]'); sel.value = 'biceps'; sel.dispatchEvent(new Event('change', {bubbles: true})); out.m38 = muscleOf('Zzz raro') === 'biceps';
      clean(); ses(5, [['Lat Pulldown', [[8, 40]]]]); ses(3, [[SBLE.libOf('Lat Pulldown').n, [[8, 42]]]]); ses(2, []); go('ajustes'); await wait(); out.m39a = dupNames().length === 1; await tap('[data-act="tidy-empty"]'); out.m40 = db.sessions.length === 2 && db.trash.some(x => x.kind === 's'); await tap('[data-act="tidy-dup"]'); await wait(200); const ok = $q('.sheet [data-go="ok"]'); if(ok){ ok.click(); await wait(400); } out.m39 = dupNames().length === 0;
    }catch(e){ out.error = e.message + ' ' + (e.stack || '').split('\n')[1]; }
    deliver = dl; return out; });
  check('4.0 · 40 mejoras', ...names(s18));
  // 19. sin desbordes con todo lo nuevo a la vista, y todo vuelve a como estaba
  const r19 = []; for(const w of [320, 390]){ await p.setViewportSize({width: w, height: 780}); r19.push(...await p.evaluate(async () => { const {wait, clean, ses, rt} = window.T17, o = [], m = () => o.push(document.documentElement.scrollWidth - innerWidth); document.querySelectorAll('.sheet-wrap').forEach(x => x.remove()); clean();
    const r = rt([['Press inclinado con mancuernas en banco a 30 grados', 4], ['Curl femoral sentado', 3]]); for(let i = 0; i < 9; i++) ses(1 + i * 4, r.exercises.map(e => [e.name, [[8, 60 + i, 2], [8, 60, 1], [8, 60, 3]]]), {routineId: r.id, energy: i % 2 ? 5 : 1}); go('hoy'); m(); ui.histTab = 'ex'; go('historial'); m(); go('calendario'); m(); newSession(r, true); await wait(); ui.ckOpen = true; activeS().exercises.forEach(e => ui.more.add(e.id)); render(); m();
    const e = activeS().exercises[0]; document.querySelector(`[data-act="set-ok"][data-ex="${e.id}"][data-i="0"]`).click(); await wait(); m(); const a = document.querySelector('.livebar'); o.push(a.scrollWidth - a.clientWidth); showQuick(); await wait(); m(); document.querySelectorAll('.sheet-wrap').forEach(x => x.remove()); return o; })); }
  check('4.0 sin desbordes a 320 y 390 px', r19.every(x => x <= 0), r19.join(' '));
  await p.evaluate(() => { document.querySelectorAll('.sheet-wrap').forEach(x => x.remove()); if(rest) stopRest(); db = normalize(JSON.parse(window.SNAP17)); saveNow(); ui.histTab = 'ses'; go('hoy'); });

  // 20. rutina diseñada en AstraTree (?rt=): llega con sus días y sus superseries
  const code = await p.evaluate(() => { const d = SBLE.toDays(SBLE.generate({days: 3, level: 1})).slice(0, 1); return SBLE.encode({name: 'Prueba', days: SBLE.edit(d, {type: 'ss', d: 0, e: 0})}); });
  await p.goto(U + '?rt=' + encodeURIComponent(code)); await p.waitForTimeout(2600);
  const r20 = await p.evaluate(() => { const r = db.routines.filter(x => x.sbl === 'propia'); return [r.length, r[0]?.exercises.length > 2, r[0]?.exercises.filter(e => e.ss).length, location.search]; });
  check('importa la rutina diseñada con superseries', r20[0] === 1 && r20[1] && r20[2] === 2 && r20[3] === '', r20.join(' / '));

  // 21. el cielo de la portada: una estrella por día entrenado en 28 días, y tocarla abre esa sesión
  const r21 = await p.evaluate(() => { const e = n => [{name: 'Press de banca', sets: Array.from({length: n}, () => ({w: '60', reps: '8', done: true}))}];
    const fin = [[30, 3], [5, 2], [1, 6]].map(([d, n], i) => ({id: 'cielo' + i, title: 'C' + i, date: dstr(addDays(pdate(today()), -d)), finished: 1, exercises: e(n)}));
    const t = document.createElement('div'); t.innerHTML = cieloHTML(fin); const g = [...t.querySelectorAll('g[data-act="open"]')], k = x => +x.querySelector('.e').getAttribute('transform').match(/scale\(([\d.]+)/)[1];
    return [g.map(x => x.dataset.id).join(), k(g[0]) < k(g[1]), t.querySelectorAll('.p').length]; });
  check('cielo: cada estrella es una sesión y crece con el volumen', r21[0] === 'cielo1,cielo2' && r21[1] && r21[2] === 25, r21.join(' / '));

  check('sin errores de JavaScript', errs.length === 0, errs.join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} prueba(s) fallaron` : '\nTodo bien');
  process.exit(failed ? 1 : 0);
})();
