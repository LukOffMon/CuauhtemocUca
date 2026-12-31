// Pruebas de punta a punta de AstraTree (biblioteca, marcas de Astra, comunidad, buscador).
// Requiere Playwright: `node sbl-tree/tests/e2e.js`. Sirve los archivos del repositorio sin servidor.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'};
let failed = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FALLA'} ${name}${extra ? ' · ' + extra : ''}`); if(!ok) failed++; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: 1100, height: 900}, serviceWorkers: 'block'});
  await ctx.route('http://app.test/**', r => {
    let f = decodeURIComponent(new URL(r.request().url()).pathname); if(f.endsWith('/')) f += 'index.html';
    const fp = path.join(ROOT, f); if(!fs.existsSync(fp)) return r.fulfill({status: 404, body: ''});
    r.fulfill({status: 200, body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)]});
  });
  await ctx.route('https://www.tiktok.com/**', r => r.fulfill({status: 200, contentType: 'text/html', body: '<!doctype html><title>stub</title>'}));
  // bitácora de Astra de ejemplo en el mismo origen: Kelsos (apodo) y Jalón al pecho en lb
  await ctx.addInitScript(() => { if(!localStorage.getItem('astra-hiks-v1')) localStorage.setItem('astra-hiks-v1', JSON.stringify({sessions: [
    {id: 'a', date: '2026-11-20', exercises: [{name: 'Kelsos', sets: [{w: '60', u: 'kg', reps: '10'}, {w: '65', u: 'kg', reps: '8'}]}, {name: 'Jalón al pecho', sets: [{w: '120', u: 'lb', reps: '8'}]}]},
    {id: 'b', date: '2026-11-27', exercises: [{name: 'Kelsos', sets: [{w: '20', u: 'kg', reps: '12', t: 'c'}, {w: '62,5', u: 'kg', reps: '10'}]}]}]})); });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const U = 'http://app.test/sbl-tree/';

  await p.goto(U + '#biblioteca'); await p.waitForTimeout(800); await p.selectOption('[data-lib="v"]', 'f'); await p.waitForTimeout(500);
  const r1 = await p.evaluate(() => ({cards: document.querySelectorAll('.excard').length, en: document.querySelector('.excard .en')?.textContent, rec: document.querySelector('.recdet summary')?.textContent, video: document.querySelectorAll('[data-ttk-play]').length}));
  check('biblioteca con nombre en inglés, recomendación y videos', r1.cards >= 24 && r1.en === 'Bench Press' && /reps/.test(r1.rec || '') && r1.video > 10, JSON.stringify(r1));

  await p.fill('[data-lib="q"]', 'mariposa'); await p.waitForTimeout(600);
  const r2 = await p.evaluate(() => [...document.querySelectorAll('.excard h3')].map(h => h.firstChild.textContent));
  check('buscar por sinónimo (mariposa → pec deck)', r2.includes('Aperturas en máquina (pec deck)'), r2.join(' / '));

  await p.fill('[data-lib="q"]', 'kelso'); await p.waitForTimeout(600);
  const r3 = await p.evaluate(() => document.querySelector('.astra-mark')?.textContent || '');
  check('marcas de Astra con apodo (Kelsos → Kelso shrug, sin contar calentamiento)', /2 sesiones/.test(r3) && /65 kg × 8/.test(r3) && /2026-11-27/.test(r3), r3);

  const r4 = await p.evaluate(async () => { const b = document.querySelector('[data-exfav]'); b.click(); await new Promise(r => setTimeout(r, 50)); return [b.getAttribute('aria-pressed'), JSON.parse(localStorage.getItem('sbl-exfav') || '[]')]; });
  check('favorito de ejercicio se guarda', r4[0] === 'true' && r4[1].includes('Kelso shrug'), JSON.stringify(r4));

  await p.fill('[data-lib="q"]', ''); await p.waitForTimeout(500);
  await p.click('.libf > summary'); await p.selectOption('[data-lib="f"]', 'astra'); await p.waitForTimeout(300);
  const r5 = await p.evaluate(() => [...document.querySelectorAll('.excard h3')].map(h => h.firstChild.textContent).sort());
  check('filtro «ya hechos en Astra»', r5.join('|') === 'Jalón al pecho|Kelso shrug', r5.join(' / '));

  await p.selectOption('[data-lib="f"]', ''); await p.selectOption('[data-lib="v"]', 'c'); await p.waitForTimeout(300);
  const r6 = await p.evaluate(() => document.querySelectorAll('.exrow').length);
  check('vista compacta con todos', r6 === 284, String(r6));
  await p.click('.exrow >> nth=5'); await p.waitForTimeout(500);
  const r7 = await p.evaluate(() => [document.querySelectorAll('.exrow').length, location.hash]);
  check('tocar una fila abre su ficha', r7[0] === 0 && /#biblioteca\/ex-/.test(r7[1]), r7.join(' '));

  await p.goto(U + '#comunidad'); await p.waitForTimeout(800);
  const r8 = await p.evaluate(() => [document.querySelectorAll('#view article.card').length, document.querySelector('#view h1')?.textContent]);
  check('sección La comunidad frente a la evidencia', r8[0] >= 12 && /comunidad/i.test(r8[1]), r8.join(' / '));

  await p.fill('#q', 'lat prayer'); await p.press('#q', 'Enter'); await p.waitForTimeout(800);
  const r9 = await p.evaluate(() => [...document.querySelectorAll('.result b')].map(b => b.textContent).slice(0, 5));
  check('buscador global encuentra ejercicios', r9.some(t => /Lat prayer/i.test(t)), r9.join(' / '));

  // 10. errores comunes y video de TikTok como portada de la ficha; ningún dibujo
  await p.evaluate(() => { location.hash = '#biblioteca'; }); await p.waitForTimeout(600); await p.selectOption('[data-lib="v"]', 'f'); await p.waitForTimeout(500);
  const r10 = await p.evaluate(() => { const cards = [...document.querySelectorAll('.excard')]; return [cards[0].querySelectorAll('.errs li').length, cards.every(c => c.firstElementChild.matches('.ttk.cover')), document.querySelectorAll('.figbox,.photos,iframe').length]; });
  check('errores comunes y video como portada, sin dibujos', r10[0] === 3 && r10[1] && r10[2] === 0, r10.join(' / '));

  // 11. comparar dos ejercicios: desde la ficha, tabla y veredicto
  await p.evaluate(() => { location.hash = '#biblioteca/ex-kelso-shrug'; }); await p.waitForTimeout(800);
  await p.click('#ex-kelso-shrug [data-excmp]'); await p.waitForTimeout(800);
  const r11 = await p.evaluate(() => [location.hash, document.querySelector('#cmp0')?.value, document.querySelectorAll('.cmp-tb tr.cmp-h').length, document.querySelector('.cmp-figs').parentElement.querySelector('.key')?.textContent || '']);
  check('comparar dos ejercicios desde la ficha', r11[0] === '#comparar' && r11[1] === 'Kelso shrug' && r11[2] >= 10 && /Veredicto/i.test(r11[3]), r11.join(' / '));

  // 12. dificultad técnica en la ficha y en Comparar; 1RM con 6 fórmulas
  const r12 = await p.evaluate(async () => { const a = document.querySelectorAll('.cmp-tb .dif').length; location.hash = '#biblioteca/ex-sentadilla-con-barra'; await new Promise(r => setTimeout(r, 800));
    const card = document.querySelector('#ex-sentadilla-con-barra .dif'); const out = [a, card ? card.getAttribute('aria-label') : ''];
    location.hash = '#calculadoras'; await new Promise(r => setTimeout(r, 800)); out.push(document.querySelectorAll('#o-1rm .rm-tb tbody tr').length); return out; });
  check('dificultad técnica y 1RM con varias fórmulas', r12[0] === 2 && /Alta/.test(r12[1]) && r12[2] === 6, r12.join(' / '));

  // 13. biblioteca: filtro por curva y dificultad, galería
  const r13 = await p.evaluate(async () => { location.hash = '#biblioteca'; await new Promise(r => setTimeout(r, 700));
    const setSel = (k, v) => { const el = document.querySelector(`[data-lib="${k}"]`); el.value = v; el.dispatchEvent(new Event('change', {bubbles: true})); };
    setSel('d', '3'); await new Promise(r => setTimeout(r, 300)); const n3 = document.querySelectorAll('.excard').length; setSel('d', ''); setSel('cv', 'arriba'); await new Promise(r => setTimeout(r, 300));
    const na = document.querySelectorAll('.excard').length; setSel('cv', ''); setSel('v', ''); await new Promise(r => setTimeout(r, 400)); const g = document.querySelectorAll('.exgal .gal').length; return [n3, na, g]; });
  check('filtros por dificultad y curva, galería con todos los ejercicios', r13[0] === 20 && r13[1] > 0 && r13[2] > 170, r13.join(' / '));

  // 14. homenaje a los creadores de hipertrofia y escuelas del generador
  const r14 = await p.evaluate(async () => { location.hash = '#creadores'; await new Promise(r => setTimeout(r, 700));
    const cards = document.querySelectorAll('.cr').length, links = [...document.querySelectorAll('.cr a[href^="https://www.tiktok.com/@"]')].length;
    location.hash = '#crear/5'; await new Promise(r => setTimeout(r, 700)); document.querySelector('#oc-school-fbeod').click(); location.hash = '#programa'; await new Promise(r => setTimeout(r, 700));
    const out = [cards, links, document.querySelectorAll('.card.day5').length, /Cuerpo completo cada 48 horas/.test(document.querySelector('#view').textContent), /Doble progresión|Una serie al fallo/.test(document.querySelector('#view').textContent)];
    location.hash = '#crear/5'; await new Promise(r => setTimeout(r, 500)); document.querySelector('#oc-school-sbl').click(); return out; });
  check('creadores de hipertrofia con sus perfiles y métodos del generador sin nombres de personas', r14[0] === 15 && r14[1] >= 28 && r14[2] === 2 && r14[3] && r14[4], r14.join(' / '));

  // 15. enlaces: estudios con ficha por tema, perfiles y videos por ejercicio
  const r15 = await p.evaluate(async () => { location.hash = '#enlaces'; await new Promise(r => setTimeout(r, 700));
    const all = document.querySelectorAll('.st').length, tps = document.querySelectorAll('.tp').length;
    document.querySelector('[data-esg=""]').click(); const every = document.querySelectorAll('.tp').length, d = document.querySelector('#tp-proteina details'); d.open = true; await new Promise(r => setTimeout(r, 200)); const cites = d.querySelectorAll('a.cite').length;
    document.querySelector('[data-enl="volumen"]').click(); await new Promise(r => setTimeout(r, 300)); const vol = document.querySelectorAll('.st').length;
    const noUrl = Object.values(SBL.SOURCES).filter(x => !x.url).length; document.querySelector('[data-enl=""]').click(); return [all, tps, every, cites, vol, noUrl]; });
  check('estudios por tema con citas y fichas explicadas', r15[0] >= 40 && r15[1] >= 15 && r15[2] === 86 && r15[3] >= 1 && r15[4] >= 10 && r15[4] < r15[0] && r15[5] === 0, r15.join(' / '));

  // 16. expedientes de creadores: se leen dentro de AstraTree (no como archivo suelto)
  await p.evaluate(() => { location.hash = '#creadores'; }); await p.waitForTimeout(700);
  await p.click('#cr-yo-talks a[href="#expediente/yo_talks"]'); await p.waitForTimeout(1200);
  const r16 = await p.evaluate(async () => { const d = document.querySelector('#exp-doc'); const out = [location.hash, d.querySelector('h2')?.textContent || '', d.querySelectorAll('table tr').length, !!d.querySelector('a[href^="https://www.tiktok.com/@yo_talks/video/"]'), document.querySelector('#nav [aria-current]')?.getAttribute('href')];
    location.hash = '#expediente'; await new Promise(r => setTimeout(r, 1200)); out.push(document.querySelectorAll('#exp-doc a[href^="#expediente/"]').length); return out; });
  check('expedientes completos dentro de AstraTree con índice', r16[0] === '#expediente/yo_talks' && /YO/.test(r16[1]) && r16[2] > 10 && r16[3] && r16[4] === '#creadores' && r16[5] >= 14, r16.join(' / '));

  // 17. plan maestro dentro de AstraTree
  const r17 = await p.evaluate(async () => { location.hash = '#plan-maestro'; await new Promise(r => setTimeout(r, 1200)); const d = document.querySelector('#doc-plan'); return [d.querySelector('h1, h2')?.textContent || '', d.querySelectorAll('table').length]; });
  check('plan maestro dentro de AstraTree', /Plan maestro/.test(r17[0]) && r17[1] >= 6, r17.join(' / '));

  // 18. fase 1: tu gimnasio y molestias en la rutina
  const r18 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), q = s => document.querySelector(s), prof = () => JSON.parse(localStorage.getItem('sbl-profile')); location.hash = '#crear/4'; await w(600);
    const n = document.querySelectorAll('[data-crgear]').length; q('[data-crgear="c"]').click(); await w(200); const off = q('[data-crgear="c"]').getAttribute('aria-pressed') === 'false' && !prof().gear.includes('c') && prof().gear.length === 12; q('[data-crgear="c"]').click(); await w(200); const full = prof().gear === '';
    location.hash = '#crear/1'; await w(400); q('[data-crpain="h"]').click(); await w(200); const pain = prof().pain; location.hash = '#programa'; await w(500); const t = /Molestias marcadas/.test(q('#view').textContent); location.hash = '#crear/1'; await w(400); q('[data-crpain="h"]').click(); await w(200); return [n, off, full, pain, t]; });
  check('equipo y molestias en el creador', r18[0] === 13 && r18[1] && r18[2] && r18[3] === 'h' && r18[4], r18.join(' / '));

  // 19. fase 2: aprende en 5 pasos, «fíjate en» y revisión de videos
  const r19 = await p.evaluate(async () => { location.hash = '#biblioteca/ex-jalon-al-pecho'; await new Promise(r => setTimeout(r, 900));
    const card = document.querySelector('#ex-jalon-al-pecho'); const out = [card.querySelectorAll('.learn-steps li').length, !!card.querySelector('.look'), card.querySelector('details.errs li')?.textContent || ''];
    card.querySelector('[data-vrev="ok"]').click(); await new Promise(r => setTimeout(r, 200)); out.push(JSON.parse(localStorage.getItem('sbl-vidrev') || '{}')['Jalón al pecho']);
    location.hash = '#revisar-videos'; await new Promise(r => setTimeout(r, 700)); out.push(document.querySelector('.nums').textContent.includes('1 / 284'));
    document.querySelector('[data-vrevf="ok"]').click(); await new Promise(r => setTimeout(r, 200)); out.push(document.querySelectorAll('.stgrid .st').length);
    document.querySelector('.stgrid [data-vrev="ok"]').click(); await new Promise(r => setTimeout(r, 200)); return out; });
  check('aprende en 5 pasos, fíjate en y revisión de videos', r19[0] === 5 && r19[1] && /Echarte hacia atrás/.test(r19[2]) && r19[3] === 'ok' && r19[4] && r19[5] === 1, r19.join(' / '));

  // 20. fase 3: superseries con minutos y rutina viva a partir del historial de Astra
  const r20 = await p.evaluate(async () => {
    localStorage.setItem('sbl-profile', JSON.stringify(Object.assign({}, SBLEngine.DEFAULT_PROFILE, {level: 2, days: 4})));
    const P0 = {level: 2, days: 4}, plan = SBLEngine.generate(P0), ses = [];
    for(let w = 0; w < 4; w++) plan.days.forEach((d, i) => { const dt = new Date(); dt.setDate(dt.getDate() - 26 + w * 7 + i * 2);
      ses.push({id: 'x' + w + i, date: dt.toISOString().slice(0, 10), finished: true, exercises: d.ex.map((e, k) => ({name: e.n, sets: Array.from({length: e.sets}, () => ({w: String(50 + (k % 2 ? 0 : w * 3)), u: 'kg', reps: '8'}))}))}); });
    const old = localStorage.getItem('astra-hiks-v1'); localStorage.setItem('astra-hiks-v1', JSON.stringify({sessions: ses, routines: [], profile: {}}));
    location.reload(); return old; });
  await p.waitForTimeout(1500);
  const r20b = await p.evaluate(async () => { location.hash = '#programa'; await new Promise(r => setTimeout(r, 800));
    const box = document.querySelector('#live-block'); const out = [!!box, box ? box.querySelectorAll('tbody tr').length : 0, !!document.querySelector('[data-act="live-apply"]')];
    document.querySelector('[data-act="live-apply"]')?.click(); await new Promise(r => setTimeout(r, 400)); const P = JSON.parse(localStorage.getItem('sbl-profile'));
    out.push(Object.keys(P.adj || {}).length + (P.swapsLive || []).length > 0);
    location.hash = '#crear/3'; await new Promise(r => setTimeout(r, 500)); document.querySelector('#op-ss-1').click(); location.hash = '#programa'; await new Promise(r => setTimeout(r, 600));
    out.push(document.querySelectorAll('.ss-tag').length > 0 && !document.querySelector('.card.day5 select') && document.querySelectorAll('.card.day5 [data-crswap]').length === document.querySelectorAll('.card.day5 .ex5').length, /~\d+ min/.test(document.querySelector('.card.day5').textContent));
    document.querySelector('[data-act="live-reset"]')?.click(); await new Promise(r => setTimeout(r, 300)); location.hash = '#crear/3'; await new Promise(r => setTimeout(r, 500)); document.querySelector('#op-ss-').click();
    localStorage.removeItem('astra-hiks-v1'); return out; });
  check('rutina viva con historial de Astra, aplicar ajustes y superseries con minutos', r20b[0] && r20b[1] >= 10 && r20b[2] && r20b[3] && r20b[4] && r20b[5], r20b.join(' / '));

  // 21. fase 4: guía de patrón, comparador de escuelas, «por qué», rutas para aprender y segundo video
  const r21 = await p.evaluate(async () => { location.hash = '#biblioteca/ex-kelso-shrug'; await new Promise(r => setTimeout(r, 900));
    const k = document.querySelector('#ex-kelso-shrug'); const out = [/Más fácil:/.test(k.querySelector('.learn')?.textContent || '') && !/guía de su patrón/.test(k.textContent), /fatiga/.test(k.textContent)];
    location.hash = '#biblioteca/ex-jalon-al-pecho'; await new Promise(r => setTimeout(r, 900)); out.push(/Más ejecuciones/.test(document.querySelector('#ex-jalon-al-pecho').textContent));
    location.hash = '#programa'; await new Promise(r => setTimeout(r, 900)); const lz = document.querySelector('[data-lazy="schools"]'); lz.open = true; await new Promise(r => setTimeout(r, 300)); out.push(document.querySelectorAll('.cmp-school tbody tr').length, document.querySelectorAll('.why a[href^="http"]').length);
    document.querySelector('[data-school-pick="antpost"]').click(); await new Promise(r => setTimeout(r, 400)); out.push(JSON.parse(localStorage.getItem('sbl-profile')).school);
    document.querySelector('[data-lazy="schools"]').open = true; await new Promise(r => setTimeout(r, 300));
    document.querySelector('[data-school-pick="sbl"]').click(); await new Promise(r => setTimeout(r, 300));
    location.hash = '#aprender'; await new Promise(r => setTimeout(r, 700)); out.push(document.querySelectorAll('.route').length);
    const cb = document.querySelector('[data-learn="Jalón al pecho"]'); cb.click(); await new Promise(r => setTimeout(r, 300)); out.push(!!JSON.parse(localStorage.getItem('sbl-learned') || '{}')['Jalón al pecho'], document.querySelector('#ruta-basicos').textContent.includes('1 / 12'));
    document.querySelector('[data-learn="Jalón al pecho"]').click(); return out; });
  check('guía de patrón, comparador de escuelas, por qué, rutas y segundo video', r21[0] && r21[1] && r21[2] && r21[3] === 7 && r21[4] >= 6 && r21[5] === 'antpost' && r21[6] === 4 && r21[7] && r21[8], r21.join(' / '));

  // 22. pendientes dentro de AstraTree
  const r22 = await p.evaluate(async () => { location.hash = '#pendientes'; await new Promise(r => setTimeout(r, 1200)); const d = document.querySelector('#doc-pend'); return [d.querySelector('h1, h2')?.textContent || '', d.querySelectorAll('h2').length]; });
  check('pendientes dentro de AstraTree', /Pendientes/.test(r22[0]) && r22[1] >= 8, r22.join(' / '));

  // 23. análisis maestro #86: todas las vistas cargan sin error, con un solo h1 y sin desborde horizontal
  const r23 = await p.evaluate(async () => { const bad = []; const secs = SECTIONS.map(s => s[0]);
    for(const s of secs){ location.hash = s; await new Promise(r => setTimeout(r, s === 'plan-maestro' || s === 'pendientes' || s === 'expediente' ? 900 : 250)); const v = document.querySelector('#view');
      if(v.querySelector('section.card > h1 + p.muted + pre.code') && /no cargó/.test(v.textContent)) bad.push(s + ': error'); if(/Esta sección no cargó/.test(v.textContent)) bad.push(s + ': error');
      if(v.querySelectorAll('h1').length !== 1) bad.push(s + ': ' + v.querySelectorAll('h1').length + ' h1'); if(document.documentElement.scrollWidth > innerWidth + 1) bad.push(s + ': desborde'); }
    return [secs.length, bad]; });
  check('todas las vistas: sin error, un h1 y sin desborde', r23[0] >= 30 && !r23[1].length, `${r23[0]} vistas · ${r23[1].join(', ')}`);

  // 24. coach de preguntas, nivel técnico, modo técnico y archivo para IA
  const r24 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {}, ask = async q => { location.hash = '#inicio'; await w(150); location.hash = '#coach'; await w(250); document.querySelector('#ask-q').value = q; document.querySelector('#ask-f').requestSubmit(); await w(150); return document.querySelector('#view').textContent; };
    const a = await ask('me estanqué en press de banca'); out.link = document.querySelector('#view article a[href^="#tecnico/"]')?.getAttribute('href'); out.estanc = /sin mejorar/.test(a) && !!document.querySelector('#view .srcs a[href*="pubmed"]');
    out.calc = /106\.7 kg/.test(await ask('80 kg x 8 con 2 en reserva'));
    const urgent = await ask('Tengo dolor de pecho después de 80 kg x 8');
    out.urg = /atención médica urgente/.test(urgent) && !/1RM|Copiar para mi IA/.test(urgent);
    const renal = await ask('Peso 70 kg, tengo insuficiencia renal, cuánta proteína debo comer');
    out.renal = /profesional de salud/.test(renal) && !/112|Copiar para mi IA/.test(renal);
    out.no = /No está en la base/.test(await ask('capital de Francia'));
    out.xss = (await ask('<img src=x onerror=window.__x=1>'), !window.__x && !document.querySelector('#view img[src="x"]'));
    location.hash = out.link; await w(400); out.card = !!document.querySelector(out.link.replace('#tecnico/', '#'));
    document.querySelector('[data-tg="dolor"]').click(); out.filt = document.querySelectorAll('#view h2').length;
    location.hash = '#tronco'; await w(300); document.querySelector('[data-act="tech"]').click(); out.open = [...document.querySelectorAll('#view details.tech')].every(d => d.open); out.deep = document.querySelectorAll('#view a[href^="#tecnico/"]').length; document.querySelector('[data-act="tech"]').click();
    const k = SBLAsk.knowledge(); out.k = k.ejercicios.length === SBLEngine.LIB.length && k.ejercicios.every(e => e.guia) && Object.keys(k.consejos_del_coach).length > 5; return out; });
  check('coach, nivel técnico y archivo para IA', r24.estanc && r24.calc && r24.urg && r24.renal && r24.no && r24.xss && r24.card && r24.filt === 1 && r24.open && r24.deep > 30 && r24.k, JSON.stringify(r24));

  // 25. empieza aquí: seis respuestas dan un plan, se guarda, se marca el avance y se puede cambiar
  const r25 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {}, prof = localStorage.getItem('sbl-profile'), q = s => document.querySelector(s); localStorage.removeItem('sbl-start');
    location.hash = '#empieza'; await w(300); out.q = document.querySelectorAll('#st-form legend').length === 6 && !q('#view .ex5-list');
    q('[data-start="level"][data-v="2"]').click(); q('[data-start="days"][data-v="6"]').click(); q('[data-start="level"][data-v="0"]').click(); out.cap = q('[data-start="days"][aria-pressed="true"]').dataset.v === '4' && !q('[data-start="days"][data-v="6"]');
    q('[data-start="equip"][data-v="casa"]').click(); q('[data-start="pain"][data-v="r"]').click(); out.focus = document.activeElement.dataset.v === 'r'; q('[data-act="start-go"]').click(); await w(200);
    const P = JSON.parse(localStorage.getItem('sbl-profile')); out.prof = P.level === 0 && P.days === 4 && P.equip === 'casa' && P.pain === 'r'; out.ex = document.querySelectorAll('#view .ex5-list li').length >= 3 && document.querySelectorAll('#view .ex5-list a[href*="tiktok.com"]').length >= 3;
    q('[data-act="start-chk"]').click(); out.chk = /1 \/ 12/.test(q('#view .kpis').textContent); location.hash = '#programa'; await w(300); out.plan = P.days === 4 && P.level === 0 && /4 días/.test(q('#config').textContent) && /menos de 6 meses/.test(q('#config').textContent);
    location.hash = '#etapas'; await w(250); const original = localStorage.getItem('sbl-profile'); q('[data-et="15"]').click(); await w(200); out.still = localStorage.getItem('sbl-profile') === original; location.hash = '#empieza'; await w(250); out.same = /Desde cero/.test(q('#view h1').textContent); location.hash = '#etapas'; await w(200); q('[data-et-apply]').click(); await w(200); location.hash = '#empieza'; await w(200); out.changed = /Avanzado/.test(q('#view h1').textContent); location.hash = '#etapas'; await w(200); q('[data-et-undo]').click(); await w(200); out.back = JSON.parse(localStorage.getItem('sbl-profile')).level === 0; localStorage.removeItem('sbl-etapa'); localStorage.removeItem('sbl-plan-prev');
    location.hash = '#inicio'; await w(200); out.home = /Seguir mi plan/.test(q('.hero').textContent) && document.querySelectorAll('h2.grp').length === 5; out.name = !/\bSBL\b/.test(document.body.innerText);
    localStorage.removeItem('sbl-start'); if(prof) localStorage.setItem('sbl-profile', prof); else localStorage.removeItem('sbl-profile'); return out; });
  check('empieza aquí: plan desde cero, límites, avance e inicio agrupado', Object.values(r25).every(Boolean), JSON.stringify(r25));

  // «No tengo esta máquina»: queda anotada con su foto, el plan cambia, se comparte con Astra y se deshace; «Cambiar» respeta lo elegido
  const rU = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), q = s => document.querySelector(s), out = {}, get = k => JSON.parse(localStorage.getItem('sbl-' + k) || 'null'), names = () => [...document.querySelectorAll('.ex5 [data-crswap]')].map(x => x.dataset.n);
    tune({...E.DEFAULT_PROFILE}); localStorage.removeItem('sbl-gym'); localStorage.removeItem('sbl-unavail'); location.hash = '#programa'; await w(700); const b = q('[data-crno]'), n = b.dataset.n, before = names().join(); b.click(); await w(300);
    out.dialogo = !!q('dialog[open] .sw-n b') && document.querySelectorAll('dialog[open] [data-sw="use"]').length > 2; out.anotada = get('gym').no.length > 0; out.compartida = get('unavail').list.includes(n); out.fuera = !names().includes(n); out.fotos = document.querySelectorAll('dialog[open] .mp').length > 1;
    q('dialog[open] [data-sw="undo"]').click(); await w(200); out.deshecho = names().join() === before && get('unavail').list.length === 0 && get('gym').no.length === 0;
    q('[data-crswap]').click(); await w(200); const to = q('dialog[open] [data-sw="use"]').dataset.n; q('dialog[open] [data-sw="use"]').click(); await w(200); out.cambio = names()[0] === to && !q('dialog[open]'); q('.toast-undo').click(); await w(200); out.vuelve = names().join() === before;
    q('#ask-m [data-crask="yes"]').click(); await w(150); out.si = get('gym').yes.length === 1; q('#ask-m [data-crask="no"]').click(); await w(150); out.no = get('gym').no.length === 1; const t = q('#ask-m [data-crask="later"]').dataset.t; q('#ask-m [data-crask="later"]').click(); await w(150); out.despues = q('#ask-m [data-crask="yes"]').dataset.t !== t;
    localStorage.removeItem('sbl-gym'); localStorage.removeItem('sbl-unavail'); return out; });
  check('no tengo esta máquina, cambiar ejercicio y preguntas de Astra', Object.values(rU).every(Boolean), JSON.stringify(rU));

  // Creador: todas las opciones a la vista (sin menús nativos), deslizador con ratón y teclado, y tope para principiantes
  await p.goto(U + '#crear/2'); await p.waitForTimeout(700);
  const box = await p.locator('[data-rail="spec"] .rail-g').boundingBox(), px = i => box.x + box.width * (i + .5) / 6, py = box.y + box.height - 20, spec = () => p.evaluate(() => [E.specOf(P), document.querySelector('#rl-spec').getAttribute('aria-valuetext'), document.querySelector('#sp-info h2').textContent]);
  await p.mouse.move(px(1), py); await p.mouse.down(); await p.mouse.move(px(3), py, {steps: 4}); const live = await p.evaluate(() => document.querySelector('#sp-info h2').textContent); await p.mouse.move(px(5), py, {steps: 4}); await p.mouse.up(); await p.waitForTimeout(200); const sA = await spec();
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200); const sB = await spec();
  check('escala de especificidad: arrastrar y teclado', live === 'Específico por función muscular' && sA[0] === 5 && sA[1] === sA[2] && sB[0] === 3, JSON.stringify([live, sA, sB]));
  const rC = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {selects: 0, mal: []}; for(let i = 1; i <= 7; i++){ location.hash = '#crear/' + i; await w(350); out.selects += document.querySelectorAll('#view select').length; if(/nicho|escuela|\bmirada\b|minimalis|maximalis|big ?pro|yo ?talks|toosa|keenan/i.test(document.querySelector('#view').innerText)) out.mal.push(i); }
    tune({level: 0}); location.hash = '#crear/2'; await w(400); const el = document.querySelector('#rl-spec'); el.value = 5; el.dispatchEvent(new Event('change', {bubbles: true})); await w(200); out.tope = E.specOf(P); tune({...E.DEFAULT_PROFILE}); return out; });
  check('creador sin menús nativos, sin jerga y con tope para principiantes', rC.selects === 0 && !rC.mal.length && rC.tope === 2, JSON.stringify(rC));

  // El menú nativo se cerraba y volvía a abrirse en iPhone: al redibujar no se le devuelve el foco. Y la bolita responde al dedo
  { const cT = await browser.newContext({...devices['iPhone 13'], defaultBrowserType: undefined, serviceWorkers: 'block'}); await cT.route('**/*', r => { const u = new URL(r.request().url()); if(u.host !== 'app.test') return r.abort(); let f = decodeURIComponent(u.pathname); if(f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f); fs.existsSync(fp) ? r.fulfill({status: 200, body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)]}) : r.fulfill({status: 404, body: ''}); });
    const t = await cT.newPage(); await t.goto(U + '#biblioteca'); await t.waitForTimeout(800); await t.evaluate(() => document.querySelectorAll('#view details').forEach(d => { if(d.querySelector('[data-lib="d"]')) d.open = true; })); await t.focus('[data-lib="d"]'); await t.selectOption('[data-lib="d"]', '3'); await t.waitForTimeout(300); const foco = await t.evaluate(() => [document.activeElement.tagName, document.querySelector('[data-lib="d"]').value]);
    await t.goto(U + '#crear/3'); await t.waitForTimeout(600); const g = await t.locator('[data-rail="days"] .rail-g').boundingBox(); await t.touchscreen.tap(g.x + g.width * 5.5 / 7, g.y + 20); await t.waitForTimeout(300); const dias = await t.evaluate(() => P.days);
    check('iPhone: el menú no se vuelve a abrir y la bolita responde al toque', foco[0] !== 'SELECT' && foco[1] === '3' && dias === 6, JSON.stringify([foco, dias])); await cT.close(); }

  // 26. videos: estantes, filtro por músculo, buscador, reproductor con siguiente, guardar, y guías con fecha
  const r26 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {}, q = s => document.querySelector(s); location.hash = '#videos'; await w(500);
    out.shelves = document.querySelectorAll('.shelf').length >= 12; const m = q('[data-vf="m"]'); m.value = 'pecho'; m.dispatchEvent(new Event('change', {bubbles: true})); await w(100); out.muscle = document.querySelectorAll('.clips .clip').length === 24;
    q('[data-vset="{}"]').click(); await w(100); const i = q('[data-vf="q"]'); i.value = 'franperezjurado'; i.dispatchEvent(new Event('input', {bubbles: true})); await w(300); out.search = [...document.querySelectorAll('.clips .clip small')].every(x => x.textContent === '@franperezjurado');
    q('.clips .clip').click(); const a = q('dialog[open] iframe').src; q('[data-pl="1"]').click(); const b = q('dialog[open] iframe').src; out.next = a !== b && b.startsWith('https://www.tiktok.com/player/v1/'); q('[data-pl-fav]').click(); out.fav = JSON.parse(localStorage.getItem('sbl-vidfav')).length === 1; q('[data-dlg-x]').click(); await w(50); out.closed = !q('dialog iframe');
    q('[data-vmode="yt"]').click(); await w(200); out.guides = document.querySelectorAll('.guide time[datetime]').length === 24; q('[data-guide]').click(); out.yt = q('dialog[open] iframe').src.startsWith('https://www.youtube-nocookie.com/embed/'); q('dialog[open] [data-dlg-x]').click(); q('[data-vmode="tt"]').click(); localStorage.removeItem('sbl-vidfav');
    return out; });
  check('videos: estantes, filtros, reproductor, guardados y guías', Object.values(r26).every(Boolean), JSON.stringify(r26));

  // 27. inicio y navegación: músculo, «Más» lleva a todas las secciones; rutina con semana, nota y semanas
  const r27 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {}, q = s => document.querySelector(s); location.hash = '#inicio'; await w(300); q('[data-hm="gluteos"]').click(); out.mus = document.querySelectorAll('#hm-out .best a').length === 4;
    q('#nav [data-act="more"]').click(); out.more = q('dialog[open]').querySelectorAll('a').length === SECTIONS.length - 1; q('dialog[open] a[href="#mitos"]').click(); await w(300); out.go = !q('dialog[open]') && location.hash === '#mitos' && q('#nav [aria-current]').getAttribute('href') === '#mitos';
    location.hash = '#programa'; await w(500); out.week = document.querySelectorAll('.wk > *').length === 7 && document.querySelectorAll('.wk .on').length === document.querySelectorAll('.day5').length; out.note = document.querySelectorAll('.ck5 li').length === 6; out.weeks = document.querySelectorAll('.wks tbody tr').length > 20; const week = document.querySelector('.wks tbody'), before = week.innerHTML; document.querySelectorAll('.wks thead th').forEach(th => th.click()); out.weeks = out.weeks && before === week.innerHTML && !document.querySelector('.wks th button,.wks [aria-sort]'); return out; });
  check('inicio por músculo, menú completo y rutina con semana y nota', Object.values(r27).every(Boolean), JSON.stringify(r27));

  // 28. diseñador: crear desde la automática, editar, sugerencias, deshacer, enlace para compartir y versión corta
  const r28 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = {}, q = s => document.querySelector(s), own = () => { const a = JSON.parse(localStorage.getItem('sbl-own')); return a.list.find(r => r.id === a.cur); }, dz = (k, x = '') => q(`[data-dz="${k}"]${x}`).click();
    Object.assign(P, SBLEngine.DEFAULT_PROFILE, {days: 3}); localStorage.removeItem('sbl-own'); location.hash = '#disena'; await w(400); out.start = document.querySelectorAll('.starts button').length === 3; dz('new-blank'); await w(100); out.blank = document.querySelectorAll('.dz-day').length === 3 && /Nota editorial 0/.test(q('.score5').textContent);
    dz('add'); q('[data-dzq]').value = 'mariposa'; q('[data-dzq]').dispatchEvent(new Event('input', {bubbles: true})); out.pick = /pec deck/.test(q('.pk').textContent); q('.pk [data-dz="choose"]').click(); out.add = own().days[0].ex.length === 1;
    const s0 = own().days[0].ex[0].sets; dz('more5'); out.sets = own().days[0].ex[0].sets === s0 + 1; dz('undo'); out.undo = own().days[0].ex[0].sets === s0; const n0 = +q('.rings text').textContent; dz('fix'); await w(300); out.fix = +q('.rings text').textContent > n0;
    dz('new'); dz('new-auto'); await w(200); out.auto = document.querySelectorAll('.dz-ex').length > 10 && document.querySelectorAll('.wk > *').length === 7; dz('short'); out.short = document.querySelectorAll('.plainl li').length > 1; q('dialog[open] [data-dlg-x]').click();
    const code = q('a[href*="?rt="]').getAttribute('href').split('rt=')[1], n = JSON.parse(localStorage.getItem('sbl-own')).list.length; location.hash = '#disena/r-' + code; await w(300); out.shared = /Te compartieron/.test(q('.shared').textContent); dz('take'); await w(300); out.take = JSON.parse(localStorage.getItem('sbl-own')).list.length === n + 1 && !q('.shared');
    location.hash = '#disena/r-xx'; await w(300); out.bad = /no se pudo leer/.test(q('#view').textContent); localStorage.removeItem('sbl-own'); return out; });
  check('diseñador: crear, editar, sugerir, deshacer, compartir y guardar', Object.values(r28).every(Boolean), JSON.stringify(r28));

  // 29. al volver con «atrás» se conserva la posición
  await p.evaluate(() => { location.hash = '#biblioteca'; }); await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(450); await p.evaluate(() => { location.hash = '#mitos'; }); await p.waitForTimeout(400); const y29 = await p.evaluate(() => scrollY); await p.goBack(); await p.waitForTimeout(600);
  const r29 = await p.evaluate(() => scrollY); check('volver conserva la posición', y29 === 0 && Math.abs(r29 - 1500) < 60, `${y29} / ${r29}`);

  await p.goto(U + '#miradas'); await p.waitForTimeout(700);
  const mi = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), prof = () => JSON.parse(localStorage.getItem('sbl-profile') || '{}'); const cards = document.querySelectorAll('[id^="mi-"]').length, ath = document.querySelectorAll('[data-ath]').length, vids = document.querySelectorAll('[id^="mi-"] [data-clip]').length;
    const before = prof().lens || 'universal'; document.querySelector('[data-ath="nicho"]').click(); await w(700); const plan = [location.hash, prof().lens, /Funciones cubiertas: \d+ de \d+/.test(document.querySelector('#funciones-plan')?.textContent || '')];
    location.hash = '#miradas'; await w(500); document.querySelector('[data-act="ath-back"]').click(); await w(300); return {cards, ath, vids, plan, back: (prof().lens || 'universal') === before && !document.querySelector('[data-act="ath-back"]')}; });
  check('miradas: temas, atletas, probar un perfil y volver al propio', mi.cards >= 14 && mi.ath === 10 && mi.vids >= 30 && mi.plan[0] === '#programa' && mi.plan[1] === 'nicho' && mi.plan[2] && mi.back, JSON.stringify(mi));

  // 30. etapa, rutina enfocada, guías de nicho y máquinas
  const r30 = await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), q = s => document.querySelector(s), out = {}, get = k => JSON.parse(localStorage.getItem('sbl-' + k) || 'null'), prof = localStorage.getItem('sbl-profile');
    ['etapa', 'plan-prev', 'foco', 'gym', 'unavail', 'own'].forEach(k => localStorage.removeItem('sbl-' + k));
    location.hash = '#etapas'; await w(300); out.quince = document.querySelectorAll('[id^="etapa-"]').length === 15;
    q('[data-etq="t0"]').click(); q('[data-q]').click(); await w(100); q('[data-et-apply]')?.click(); await w(120); const antes = localStorage.getItem('sbl-profile'); out.novato = get('etapa').id === 1 && P.level === 0 && P.lens === 'universal'; location.hash = '#inicio'; await w(300); out.base = !q('.nx') && /Aprender/.test(q('.todo').textContent);
    location.hash = '#etapas'; await w(300); for(const x of ['t7', 'r2', 'g2', 'm2', 'n2']) q(`[data-etq="${x}"]`).click(); q('[data-q]').click(); await w(100); out.avanzado = get('etapa').id >= 12 && localStorage.getItem('sbl-profile') === antes;
    q('[data-et-apply]')?.click(); await w(120); out.aceptado = get('profile').lens === 'nicho'; q('[data-et-undo]')?.click(); await w(120); out.deshacer = get('profile').level === 0; q('[data-et-apply]')?.click(); await w(100);
    location.hash = '#inicio'; await w(300); out.nichoPrimero = /Guías de biomecánica/.test(q('.todo a').textContent) && document.querySelectorAll('.nx a').length === 6;
    location.hash = '#enfoque/cuello'; await w(300); out.cuello = /cuello/i.test(q('#foco-out h2').textContent) && document.querySelectorAll('.foco-d li').length >= 3;
    q('[data-foco-form] input').value = 'tibial y cuello 2 dias 15 min'; q('[data-foco-form]').requestSubmit(); await w(150); out.texto = get('foco').ms.join() === 'cuello,pantorrillas' && get('foco').days === 2 && get('foco').min === 15 && document.querySelectorAll('.foco-d > div').length === 2;
    q('[data-foco-do="save"]').click(); await w(400); out.editor = location.hash === '#disena' && get('own').list[0].days.length === 2;
    location.hash = '#enfoque/cuello'; await w(300); q('[data-foco-do="mix"]').click(); await w(400); out.suma = get('own').list.length === 2 && get('own').list[1].days.length === 2;
    location.hash = '#nicho/no-verificadas'; await w(300); out.nicho = document.querySelectorAll('[id^="n-"]').length >= 18 && document.querySelectorAll('.nv-l>details').length === SBLNicho.OPEN.length && /no respalda/.test(q('#no-verificadas').textContent);
    location.hash = '#nicho/g-7724218690341899534'; await w(500); out.guia = q('#g-7724218690341899534').open && document.querySelectorAll('#g-7724218690341899534 li').length >= 6;
    location.hash = '#maquinas'; await w(1200); const say = async t => { const i = q('[data-mqq]'); i.value = t; i.dispatchEvent(new Event('input', {bubbles: true})); await w(400); return q('#mq-out').textContent; };
    out.busca = /fichas/.test(await say('cuello')) && document.querySelectorAll('#mq-out li').length > 5; out.falta = /no está en la lista/.test(await say('zzzqqq'));
    q('.mq [data-mq="no"][data-t="hip-thrust"]').click(); await w(100); out.gym = get('gym').no.includes('hip-thrust') && JSON.stringify(get('unavail') || {}).includes('Hip thrust en máquina'); q('.mq [data-mq="no"][data-t="hip-thrust"]').click(); await w(100); out.gymDeshacer = !JSON.stringify(get('unavail') || {}).includes('Hip thrust en máquina');
    setUnavail(['Hip thrust en máquina']); q('.mq [data-mq="no"][data-t="hip-thrust"]').click(); q('.mq [data-mq="no"][data-t="hip-thrust"]').click(); out.manual = unavail().includes('Hip thrust en máquina'); setUnavail([]);
    out.antebrazo = SBLVistas.parse('antebrazo').ms.join() === 'antebrazo'; location.hash = '#enfoque/pecho+triceps/2/15'; await w(300); out.enlace = /Pecho, Tríceps/.test(q('.foco-m summary').textContent) && q('[data-focod="2"]').getAttribute('aria-pressed') === 'true'; location.hash = '#maquinas'; await w(400);
    q('[data-mqform] input').value = '<b>Marca X</b>'; q('[data-mqform]').requestSubmit(); await w(200); out.mia = get('gym').mine[0] === '<b>Marca X</b>' && !q('#falta li b b');
    ['etapa', 'foco', 'gym', 'unavail', 'own'].forEach(k => localStorage.removeItem('sbl-' + k)); if(prof) localStorage.setItem('sbl-profile', prof); return out; });
  check('etapas, rutina enfocada, nicho y máquinas', Object.values(r30).every(Boolean), JSON.stringify(r30));

  // AT-08. Una tabla simple admite ratón y teclado, con orden numérico.
  await p.goto(U + '#evaluador');
  await p.fill('#ev-t', 'Press de banca 10\nCurl femoral sentado 2');
  await p.click('[data-act="ev-run"]');
  const col = p.locator('#ev-out .sortable th').nth(1), btn = col.locator('button');
  const ordered = dir => p.$$eval('#ev-out .sortable tbody td:nth-child(2)', (cells, dir) => {
    const v = cells.map(c => Number(c.textContent)); return v.includes(10) && v.includes(2) && v.every((n,i) => !i || dir * (n - v[i-1]) >= 0);
  }, dir);
  await btn.click();
  check('orden ascendente con ratón', await col.getAttribute('aria-sort') === 'ascending' && await ordered(1));
  await btn.press('Enter');
  check('orden descendente con teclado', await col.getAttribute('aria-sort') === 'descending' && await ordered(-1));

  check('sin errores de JavaScript', errs.length === 0, errs.join(' | '));
  await browser.close();
  console.log(failed ? `\n${failed} prueba(s) fallaron` : '\nTodo bien');
  process.exit(failed ? 1 : 0);
})();
