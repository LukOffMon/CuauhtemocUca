// Pruebas de punta a punta de AnySign. Requiere Playwright: `node anysign/tests/e2e.js`. La voz se simula; el reloj se fija al lunes 21 de diciembre de 2026, 10:00.
const { chromium, devices } = require('playwright');
const http = require('http'), path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..'), SHOTS = process.env.SHOTS;
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2'};
let failed = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'ok  ' : 'FALLA'} ${n}${x ? ' · ' + x : ''}`); if(!ok) failed++; };
(async () => {
  /* dos carriles a la vez, cada uno con su servidor: el primero corta la conexión para probar sin internet */
  const serve = async () => { const srv = http.createServer((q, r) => { let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if(f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f); if(!fp.startsWith(ROOT) || !fs.existsSync(fp)){ r.writeHead(404); return r.end(); } r.writeHead(200, {'Content-Type': TYPES[path.extname(fp)] || 'application/octet-stream'}); r.end(fs.readFileSync(fp)); });
    await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); return srv; };
  const srv = await serve(), srv2 = await serve(), url = s => `http://localhost:${s.address().port}/anysign/`;
  const browser = await chromium.launch(process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {}), errs = [], out = [];
  const open = async (opt = {}, init) => { const ctx = await browser.newContext({...devices['iPhone 13'], viewport: {width: 375, height: 760}, timezoneId: 'America/Mexico_City', locale: 'es-MX', ...opt});
    ctx.on('request', q => { if(!/^(http:\/\/localhost|data:|blob:)/.test(q.url()) || q.method() !== 'GET' || /\/cuenta\//.test(q.url())) out.push(q.method() + ' ' + q.url()); });
    await ctx.addInitScript(() => { window.__say = ''; window.SpeechRecognition = window.webkitSpeechRecognition = class { start(){ const t = window.__say; this.t = setTimeout(() => { if(window.__err){ this.onerror({error: window.__err}); return this.onend(); } if(!t) return; const res = [[{transcript: t}]]; res[0].isFinal = true; this.onresult({results: res}); }, 60); } stop(){ clearTimeout(this.t); setTimeout(() => this.onend(), 10); } abort(){ this.stop(); } }; });
    if(init) await ctx.addInitScript(init); const p = await ctx.newPage(); await p.clock.install({time: new Date('2026-12-21T10:00:00-06:00')}); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if(m.type() === 'error' && !/503|Failed to load/.test(m.text())) errs.push(m.text()); }); return {ctx, p}; };
  const principal = async () => { const U = url(srv);
  const {ctx, p} = await open();
  const shot = async n => { if(SHOTS) await p.screenshot({path: path.join(SHOTS, n + '.png')}); };
  const state = () => p.evaluate(() => new Promise(ok => { const r = indexedDB.open('anysign'); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }));
  const talk = async t => { await p.evaluate(t => { window.__say = t; }, t); await p.click('.mic'); await p.clock.runFor(200); await p.waitForTimeout(50); await p.clock.runFor(2200); await p.waitForTimeout(120); };
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.goto(U); await p.waitForSelector('.mic'); await p.waitForTimeout(300);
  check('entrada: pregunta, micrófono y menú', await p.textContent('.ask') === '¿Qué quieres recordar?' && await p.isVisible('.mic') && !(await p.isVisible('nav'))); await shot('1-entrada');
  // dictar
  await talk('mañana a las 5 tengo dentista'); let s = await state();
  check('dictar guarda la tarea', s.tasks.length === 1 && s.tasks[0].title === 'Dentista' && s.tasks[0].date === '2026-12-22' && s.tasks[0].time === '17:00', JSON.stringify(s.tasks.map(t => [t.title, t.date, t.time])));
  check('muestra lo que entendió', /Mañana, 5:00 p\. m\./.test(await p.textContent('.res'))); await shot('2-guardada');
  await p.click('.res [data-act=undo]'); await p.waitForTimeout(80); check('deshacer la quita', (await state()).tasks.length === 0);
  await talk('entregar el ensayo el viernes y comprar leche hoy'); check('dos tareas en una nota', (await state()).tasks.length === 2 && await p.locator('.res').count() === 2 && await p.locator('.res [data-act=undo]').count() === 1);
  await p.click('.res [data-act=undo]'); await p.waitForTimeout(80); check('deshacer quita las dos', (await state()).tasks.length === 0);
  await talk('todos los días a las 8 tomar la vitamina'); await talk('mañana a las 5 tengo dentista'); await talk('lunes y miércoles gym a las 7 de la noche'); await talk('entregar el ensayo el viernes y comprar leche hoy'); await talk('mañana a las 5 junta con el cliente');
  check('avisa que se cruza y propone otra hora', /Se cruza con Dentista/.test(await p.textContent('.res')) && await p.locator('[data-act=alt]').count() === 1); await shot('3-cruce');
  await p.click('[data-act=alt]'); await p.waitForTimeout(80); s = await state(); check('acepta la otra hora', s.tasks.find(t => /Junta/.test(t.title)).time !== '17:00', s.tasks.find(t => /Junta/.test(t.title)).time);
  await talk('pasa lo del dentista al jueves'); s = await state(); check('mover por voz', s.tasks.find(t => t.title === 'Dentista').date === '2026-12-24');
  await talk('ya hice lo de la leche'); s = await state(); check('hecha por voz', s.tasks.find(t => /leche/.test(t.title)).done > 0);
  await talk('¿qué tengo mañana?'); check('consulta por voz', /Mañana: 2 pendientes/.test(await p.textContent('.res')), await p.textContent('.res .t')); await shot('4-consulta');
  await talk('ya terminé lo del unicornio'); s = await state(); check('lo que no entiende queda por revisar', s.notes.some(n => n.review));
  await talk('mañana a las 6'); check('pregunta lo que falta', /¿Qué quieres recordar\?/.test(await p.textContent('.res'))); await talk('llamar a mamá'); s = await state(); check('completa con la respuesta', s.tasks.some(t => t.title === 'Llamar a mamá' && t.date === '2026-12-22' && t.time === '18:00'));
  // escribir y texto peligroso
  await p.click('.foot [data-act=type]'); await p.fill('#ft textarea', 'comprar <img src=x onerror=window.__xss=1> mañana a las 4'); await p.click('#ft .main'); await p.waitForTimeout(150);
  check('escribir funciona y el texto no se ejecuta', (await state()).tasks.some(t => /<img/.test(t.title)) && !(await p.evaluate(() => window.__xss)));
  // menú y secciones
  await p.click('[data-act=menu]'); await p.waitForTimeout(80); await shot('5-menu'); check('el menú abre todo el sitio', await p.locator('.menu a').count() === 7); await p.click('.menu a[href="#/hoy"]'); await p.waitForTimeout(100);
  for(const [r, h] of [['hoy', 'Hoy'], ['calendario', 'Calendario'], ['diarias', 'Diarias'], ['todas', 'Todas'], ['notas', 'Notas de voz'], ['ajustes', 'Ajustes']]){ await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(100); await shot('6-' + r); const w = await wide(); check(`${h}: abre sin desborde a 375 px`, await p.textContent('h1') === h && w <= 0, w + ' px'); }
  await p.evaluate(() => { location.hash = '#/calendario'; }); await p.waitForTimeout(80); await p.click('[data-k=month]'); await p.click('[data-d="2026-12-25"]'); await p.waitForTimeout(80); await shot('7-mes'); check('calendario: el día muestra su tarea', /Entregar el ensayo/.test(await p.textContent('main')));
  // respaldo: descargar y restaurar en un navegador vacío
  await p.evaluate(() => { location.hash = '#/ajustes'; }); await p.waitForTimeout(80); check('ajustes: datos en el navegador, sin cuenta', /Guardados en este navegador/.test(await p.textContent('main')) && await p.locator('[data-act=account],[data-set=ai]').count() === 0);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=export]')]), bk = JSON.parse(fs.readFileSync(await dl.path(), 'utf8')); check('el respaldo trae todo', bk.tasks.length === (await state()).tasks.length && bk.notes.length > 0);
  { const o = await open(); await o.p.goto(U + '#/ajustes'); await o.p.waitForSelector('#file', {state: 'attached'}); await o.p.waitForTimeout(200); o.p.on('dialog', d => d.accept()); await o.p.setInputFiles('#file', await dl.path()); await o.p.waitForTimeout(250); await o.p.evaluate(() => { location.hash = '#/todas'; }); await o.p.waitForTimeout(100); check('el respaldo se restaura en otro navegador', /Junta con el cliente/.test(await o.p.textContent('main'))); await o.ctx.close(); }
  await p.evaluate(() => { location.hash = '#/calendario'; }); await p.waitForTimeout(80);
  // editar
  await p.click('.item:has-text("Entregar el ensayo") .b'); await p.fill('#fe [name=title]', 'Entregar el ensayo final'); await p.fill('#fe [name=time]', '08:30'); await shot('8-editar'); await p.click('#fe .main'); await p.waitForTimeout(100); s = await state(); check('editar guarda', s.tasks.some(t => t.title === 'Entregar el ensayo final' && t.time === '08:30' && !t.suggested));
  await p.evaluate(() => { location.hash = '#/diarias'; }); await p.waitForTimeout(80); await p.click('.item:has-text("Gym") .chk'); await p.waitForTimeout(80); s = await state(); check('diaria: se marca solo ese día', s.tasks.find(t => t.title === 'Gym').doneOn['2026-12-21'] === 1);
  // avisos con la app abierta
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(50); await talk('en 5 minutos apagar el horno'); await p.clock.runFor(5 * 60000 + 16000); await p.waitForTimeout(100);
  check('avisa a la hora', /Apagar el horno/.test(await p.textContent('#alerts'))); await shot('9-aviso'); await p.click('#alerts [data-k=snooze]'); await p.waitForTimeout(80); check('posponer cierra el aviso', !(await p.textContent('#alerts'))); await p.clock.runFor(10 * 60000 + 16000); await p.waitForTimeout(100); check('vuelve a avisar a los 10 min', /Apagar el horno/.test(await p.textContent('#alerts'))); await p.click('#alerts [data-k=done]'); await p.waitForTimeout(80); check('hecho desde el aviso', (await state()).tasks.find(t => /horno/.test(t.title)).done > 0);
  // recargar y sin internet
  const n = (await state()).tasks.length; await p.reload(); await p.waitForSelector('.mic'); await p.waitForTimeout(300); check('al recargar siguen las tareas', (await state()).tasks.length === n);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(500); await ctx.setOffline(true); srv.closeAllConnections(); await p.reload(); await p.waitForSelector('.mic'); await talk('mañana a las 9 de la mañana regar las plantas'); check('sin internet abre y guarda', (await state()).tasks.length === n + 1); await ctx.setOffline(false);
  // borrar varias pide confirmar
  await talk('borra todo lo de mañana'); const c0 = (await state()).tasks.length; check('borrar varias pide confirmar', /¿Borrar \d+ tareas\?/.test(await p.textContent('.res')) && c0 === n + 1); await p.click('[data-act=delmany]'); await p.waitForTimeout(80); s = await state(); check('borra y conserva las repetidas', s.tasks.length < c0 && s.tasks.some(t => /vitamina/.test(t.title) && t.skip['2026-12-22']), `${c0} → ${s.tasks.length}: ${s.tasks.map(t => t.title).join(', ')}`);
  await p.click('.res [data-act=undo]'); await p.waitForTimeout(80); check('y se puede deshacer', (await state()).tasks.length === c0);
  // sin permiso de micrófono y sin dictado
  await p.evaluate(() => { window.__err = 'not-allowed'; }); await p.click('.mic'); await p.clock.runFor(200); await p.waitForTimeout(80); check('micrófono bloqueado: explica qué hacer', /bloqueado/.test(await p.textContent('.hint')));
  await ctx.close(); };
  const sueltos = async () => { const U = url(srv2);
  // corregir hablando
  { const {ctx, p} = await open(); await p.goto(U); await p.waitForSelector('.mic'); await p.waitForTimeout(200); const say = async t => { await p.evaluate(t => { window.__say = t; }, t); await p.click('.mic'); await p.clock.runFor(200); await p.waitForTimeout(50); await p.clock.runFor(2200); await p.waitForTimeout(120); return (await p.innerText('.cards')).replace(/\s+/g, ' '); };
    await say('eh bueno mañana a las 4, no, a las 5 cita con el doctor'); let c = await say('no, mejor a las 6'); check('«no, mejor a las 6» corrige la última', /Cita con el doctor Mañana, 6:00 p\. m\./.test(c), c.slice(0, 60)); if(SHOTS) await p.screenshot({path: path.join(SHOTS, '14-correccion.png')});
    c = await say('ponle una hora antes el aviso'); check('cambia el aviso', /aviso 1 hora antes/.test(c), c.slice(0, 90)); c = await say('se llama cita con el ortopedista'); check('cambia el nombre', /^Cita con el ortopedista/.test(c)); await p.click('.cards [data-act=undo]'); await p.waitForTimeout(80); c = await say('y también el jueves a la misma hora'); check('repite otro día', /Cita con el doctor Jueves 24.*6:00 p/.test(c), c.slice(0, 80)); c = await say('bórrala'); check('«bórrala» quita solo la última', /Se borró/.test(c)); await p.evaluate(() => { location.hash = '#/todas'; }); await p.waitForTimeout(100); check('queda la primera', await p.locator('.item').count() === 1); await ctx.close(); }
  // lo que se te pasó y resumen
  { const init = () => { if(!localStorage.getItem('anysign-state')) localStorage.setItem('anysign-state', JSON.stringify({v: 1, tasks: [['a', 'Pagar la luz', '2026-12-18', '09:00'], ['b', 'Dentista <b>x</b>', '2026-12-19', '17:00'], ['c', 'Junta con el cliente', '2026-12-21', '12:00'], ['e', 'Entregar el ensayo', '2026-12-22', '09:00']].map(([id, title, date, time]) => ({id, title, date, time}))})); };
    const {ctx, p} = await open({}, init); await p.goto(U); await p.waitForSelector('.pasadas'); const say = async t => { await p.evaluate(t => { window.__say = t; }, t); await p.click('.mic'); await p.clock.runFor(200); await p.waitForTimeout(50); await p.clock.runFor(2200); await p.waitForTimeout(120); return (await p.innerText('.cards')).replace(/\s+/g, ' '); };
    check('la entrada dice lo que se te pasó', /Se te pasaron 2: Pagar la luz y Dentista <b>x<\/b>/.test(await p.innerText('.pasadas'))); if(SHOTS) await p.screenshot({path: path.join(SHOTS, '15-atrasadas.png')});
    check('lo atrasado no desborda', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0);
    let c = await say('¿qué se me pasó?'); check('pregunta por lo atrasado', /2 atrasadas/.test(c), c.slice(0, 50)); await p.reload(); await p.waitForSelector('.pasadas');
    await p.click('.pasadas [data-act=lateall]'); await p.waitForTimeout(100); check('un toque las pasa a hoy', await p.locator('.pasadas').count() === 0 && /Hoy tienes 3\. Lo primero: /.test(await p.innerText('.hint')), await p.innerText('.hint')); if(SHOTS) await p.screenshot({path: path.join(SHOTS, '16-resumen.png')});
    await p.click('#toast [data-act=tundo]'); await p.waitForTimeout(100); check('deshacer las regresa', await p.locator('.pasadas').count() === 1);
    c = await say('pásalas a mañana'); check('por voz, a mañana', /Pagar la luz y Dentista.*Pasadas a mañana/.test(c), c.slice(0, 80)); c = await say('pasa lo atrasado a hoy'); check('sin nada atrasado lo dice', /No tienes nada atrasado/.test(c));
    c = await say('dame el resumen'); check('resumen por voz', /Hoy tienes 1\. Lo primero: Junta con el cliente, 12:00 p\. m\./.test(c), c);
    await p.clock.setSystemTime(new Date('2026-12-21T20:00:00-06:00')); await p.reload(); await p.waitForTimeout(250); check('en la noche: lo que queda y lo de mañana', /Hoy te queda 1\. Mañana tienes 3\./.test(await p.innerText('.hint')), await p.innerText('.hint'));
    await p.clock.setSystemTime(new Date('2026-12-21T15:00:00-06:00')); await p.reload(); await p.waitForTimeout(250); check('en la tarde no estorba', (await p.innerText('.hint')).trim() === ''); await ctx.close(); }
  // nada se pierde: cerrar a media nota, cambiar de sección, dictado mudo
  { const {ctx, p} = await open({userAgent: devices['iPhone 13'].userAgent}, () => { window.__err = ''; window.__tts = []; const sp = speechSynthesis.speak.bind(speechSynthesis); Object.defineProperty(speechSynthesis, 'speak', {value: u => { window.__tts.push(u.text); setTimeout(() => u.onend && u.onend(), 20); }}); });
    const st = () => p.evaluate(() => new Promise(ok => { const r = indexedDB.open('anysign'); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => { r.result.close(); ok(q.result || {tasks: [], notes: []}); }; }; }));
    const part = async t => { await p.evaluate(t => { window.__say = t; }, t); await p.click('.mic'); await p.clock.runFor(300); await p.waitForTimeout(60); };
    await p.goto(U); await p.waitForSelector('.mic'); await p.waitForTimeout(200); await part('mañana a las 8 renovar el pasaporte'); await p.reload(); await p.waitForSelector('.mic'); await p.waitForTimeout(250);
    check('cerrar a media nota: la recupera', /Tenías una nota sin terminar.*pasaporte/.test(await p.textContent('.cards'))); if(SHOTS) await p.screenshot({path: path.join(SHOTS, '12-borrador.png')});
    await p.click('[data-act=usedraft]'); await p.waitForTimeout(120); check('guardar el borrador crea la tarea', (await st()).tasks.some(t => /pasaporte/.test(t.title) && t.date === '2026-12-22') && !(await p.evaluate(() => localStorage.getItem('anysign-draft'))));
    await part('el jueves comprar pilas'); await p.evaluate(() => { location.hash = '#/hoy'; }); await p.waitForTimeout(80); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(80); check('cambiar de sección no pierde la nota', /pilas/.test(await p.textContent('.cards')));
    await part('mañana lavar el coche'); await p.clock.runFor(2500); await p.waitForTimeout(120); let s = await st(); check('otra nota encima: la primera queda por revisar', s.notes.some(n => n.review && /pilas/.test(n.text)) && s.tasks.some(t => /coche/.test(t.title)));
    await p.click('.foot [data-act=type]'); await p.fill('#ft textarea', 'comprar focos'); await p.reload(); await p.waitForSelector('.mic'); await p.waitForTimeout(250); check('lo escrito a medias también se recupera', /comprar focos/.test(await p.textContent('.cards'))); await p.click('[data-act=nodraft]'); check('descartar quita el borrador', !(await p.locator('.cards .res').count()));
    const n0 = await p.evaluate(() => { window.__say = ''; return window.__tts.length; }); await p.click('.mic'); await p.clock.runFor(7300); await p.waitForTimeout(80); check('un silencio solo explica', /No escuché nada/.test(await p.textContent('.hint')) && !(await p.isVisible('#ft')));
    await p.click('.mic'); await p.waitForTimeout(80); check('en iPhone intenta reactivar el dictado', await p.evaluate(n => window.__tts.length > n, n0)); await p.clock.runFor(100); await p.waitForTimeout(50); await p.clock.runFor(9500); await p.waitForTimeout(100); check('dictado mudo dos veces: abre el teclado', await p.isVisible('#ft textarea')); if(SHOTS) await p.screenshot({path: path.join(SHOTS, '13-teclado.png')}); await ctx.close(); }
  { const {ctx, p} = await open({}, () => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; Object.defineProperty(window, 'SpeechRecognition', {value: undefined}); Object.defineProperty(window, 'webkitSpeechRecognition', {value: undefined}); }); await p.goto(U); await p.waitForSelector('.mic'); await p.waitForTimeout(200); await p.click('.mic'); check('sin dictado ofrece escribir', await p.isVisible('#ft textarea')); await ctx.close(); }
  // entra y graba solo si ya hay permiso (escritorio, tema oscuro) + clases de Mi Horario
  { const {ctx, p} = await open({...devices['Desktop Chrome'], viewport: {width: 1280, height: 800}, colorScheme: 'dark', permissions: ['microphone']}, () => { window.__say = 'mañana a las 7 cena con Ana'; localStorage.setItem('schedule_db', JSON.stringify({classes: [{id: 'a', day: 2, start: '18:00', end: '20:00', subject: 'Cálculo', room: '411B'}]})); });
    await p.goto(U); await p.waitForSelector('.dial.on').catch(() => {}); await p.clock.runFor(300); await p.waitForTimeout(80); if(SHOTS) await p.screenshot({path: path.join(SHOTS, '10-escucha-oscuro.png')}); await p.clock.runFor(2500); await p.waitForTimeout(150); const t = await p.textContent('main'); check('al entrar graba solo', /Cena con Ana/.test(t)); check('se cruza con una clase', /Se cruza con Cálculo/.test(t));
    for(const r of ['calendario', 'hoy']){ await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(150); if(SHOTS) await p.screenshot({path: path.join(SHOTS, `11-${r}-oscuro.png`)}); } await ctx.close(); }
  };
  await Promise.all([principal(), sueltos()]);
  check('no envía nada fuera del navegador', !out.length, out.join(' | '));
  check('sin errores en consola', !errs.length, errs.join(' | '));
  await browser.close(); srv.close(); srv2.close(); console.log(failed ? `${failed} fallas` : 'Todo bien'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
