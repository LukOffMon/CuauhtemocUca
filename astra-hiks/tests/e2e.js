// Pruebas de punta a punta de Astra Hik's (y su conexión con SBL~Tree).
// Requiere Playwright: `node astra-hiks/tests/e2e.js`. Sirve los archivos del repositorio sin servidor.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'};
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
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const U = 'http://app.test/astra-hiks/';
  await p.goto(U); await p.waitForTimeout(1500);
  await p.evaluate(() => { db.profile.name = 'Prueba'; db.seenVersion = APP_VERSION; saveNow(); render(); });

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
  const r7 = await p.evaluate(async () => { newSession(db.routines[0], true); const ex = activeS().exercises.find(e => e.name === 'Kelsos'); showExec(ex.id); await new Promise(r => setTimeout(r, 300));
    const img = [...document.querySelectorAll('.photos img')].pop(), sh = img && img.closest('[role=dialog], .sheet'); const out = [img?.getAttribute('src'), !!(sh && sh.querySelector('.figbox'))]; closeSheets(); db.sessions = db.sessions.filter(x => x !== activeS()); db.active = null; saveNow(); return out; });
  check('Kelsos con foto real (sin figura)', /Middle_Back_Shrug-[01]\.webp$/.test(r7[0] || '') && !r7[1], r7[0]);

  // 8. llegar desde SBL~Tree con ?add= agrega el ejercicio a la sesión
  const p3 = await ctx.newPage(); p3.on('pageerror', e => errs.push(e.message));
  await p3.goto(U + '?add=' + encodeURIComponent('Curl femoral sentado')); await p3.waitForTimeout(2200);
  const r8 = await p3.evaluate(() => { const s = activeS(); const ex = s && s.exercises.slice(-1)[0]; const out = [ex && ex.name, ex && ex.m, location.search, !!document.querySelector('a.xlink[href="../sbl-tree/"]')]; if(s){ db.sessions = db.sessions.filter(x => x !== s); db.active = null; saveNow(); } return out; });
  check('?add= desde SBL~Tree y enlace de vuelta', r8[0] === 'Curl femoral sentado' && r8[1] === 'isquios' && r8[2] === '' && r8[3], r8.join(' / '));
  await p3.close();

  check('sin errores de JavaScript', errs.length === 0, errs.join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} prueba(s) fallaron` : '\nTodo bien');
  process.exit(failed ? 1 : 0);
})();
