// Pruebas de punta a punta de ArticFit. Requiere Playwright: `node articfit/tests/e2e.js`. Sirve los archivos del repositorio sin servidor.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = {'.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml'};
let failed = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'ok  ' : 'FALLA'} ${n}${x ? ' · ' + x : ''}`); if(!ok) failed++; };
(async () => {
  const browser = await chromium.launch(); const ctx = await browser.newContext({...devices['iPhone 13'], serviceWorkers: 'block'});
  await ctx.route('http://app.test/**', r => { let f = new URL(r.request().url()).pathname; if(f.endsWith('/')) f += 'index.html'; const fp = path.join(ROOT, f); if(!fs.existsSync(fp)) return r.fulfill({status: 404, body: ''}); r.fulfill({status: 200, body: fs.readFileSync(fp), contentType: TYPES[path.extname(fp)] || 'application/octet-stream'}); });
  await ctx.route(/supabase\.co|openfoodfacts/, r => r.fulfill({status: 503, body: '{}'}));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const U = 'http://app.test/articfit/';
  await p.goto(U); await p.waitForTimeout(800);
  // 1. primera vez: calculadora con objetivos
  const r1 = await p.evaluate(() => [location.hash || '', document.querySelector('h1').textContent, !!document.querySelector('[data-prof="kg"]')]);
  check('primera vez abre la calculadora', /Calculadora/.test(r1[1]) && r1[2], r1.join(' / '));
  await p.click('#empezar');
  check('la bienvenida lleva al primer campo', await p.evaluate(() => document.activeElement.id === 'c-sex'));
  await p.fill('#c-kg', '82'); await p.dispatchEvent('#c-kg', 'change'); await p.waitForTimeout(150);
  await p.selectOption('#c-goal', 'perder'); await p.waitForTimeout(150);
  const kcal = await p.evaluate(() => +document.querySelector('.burn b.k').textContent);
  await p.click('[data-act="setup"]'); await p.waitForTimeout(300);
  const setup = await p.evaluate(() => JSON.parse(localStorage.getItem('articfit-v1')).setup);
  check('objetivos calculados y guardados', kcal > 1500 && kcal < 3200 && setup === true, kcal + ' kcal');
  // 2. describir comida
  await p.goto(U + '#agregar/desayuno'); await p.waitForTimeout(300);
  await p.fill('#desc', '2 huevos revueltos con 1 tortilla y media taza de frijoles'); await p.click('[data-act="parse"]'); await p.waitForTimeout(200);
  const r2 = await p.evaluate(() => [...document.querySelectorAll('.pi .nm')].map(x => x.textContent));
  check('describir: interpreta 3 alimentos', r2.length === 3 && /Huevo/.test(r2[0]) && /Tortilla/.test(r2[1]) && /Frijol/.test(r2[2]), r2.join(' | '));
  await p.fill('[data-gi="0"]', '150'); await p.dispatchEvent('[data-gi="0"]', 'input'); await p.click('[data-act="saveitems"]'); await p.waitForTimeout(400);
  const r2b = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('articfit-v1')); const e = Object.values(d.log)[0].entries[0]; return [e.meal, e.kcal, e.items.length, e.items[0].g]; });
  check('describir: guarda con gramos editados', r2b[0] === 'desayuno' && r2b[2] === 3 && r2b[3] === 150 && r2b[1] > 300, r2b.join(' / '));
  check('el témpano refleja las calorías del diario', await p.evaluate(() => {
    const a = Math.min(1, E.sum(dayLog(DAY).entries).kcal / targetsFor(DAY).kcal);
    return Math.abs(+document.querySelector('#nivel rect').getAttribute('y') - (200 + 169 * (.5 + .5 * a) * (1 - a))) < .01;
  }));
  // 3. foto + descripción
  await p.goto(U + '#agregar'); await p.waitForTimeout(200); await p.click('[data-addtab="foto"]'); await p.waitForTimeout(200);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8DwnwEJMDEwMDAwAAAoNwIBNTp6lQAAAABJRU5ErkJggg==', 'base64');
  await p.setInputFiles('input[data-act="photo"]', {name: 'comida.png', mimeType: 'image/png', buffer: png}); await p.waitForTimeout(600);
  await p.fill('#pdesc', '3 tacos de asada y un vaso de agua de jamaica'); await p.click('[data-act="parse"]'); await p.waitForTimeout(200);
  const r3 = await p.evaluate(() => [!!document.querySelector('.photo-prev'), document.querySelectorAll('.pi:not(.bad)').length]);
  await p.click('[data-act="saveitems"]'); await p.waitForTimeout(800);
  const r3b = await p.evaluate(async () => { const d = JSON.parse(localStorage.getItem('articfit-v1')); const e = Object.values(d.log)[0].entries.find(x => x.src === 'foto'); return [!!e, e && !!e.photo, document.querySelectorAll('img[data-photo]').length]; });
  check('foto: se guarda con su descripción y macros', r3[0] && r3[1] === 2 && r3b[0] && r3b[1] && r3b[2] >= 1, [...r3, ...r3b].join(' / '));
  // 4. buscar y receta
  await p.goto(U + '#agregar/comida'); await p.waitForTimeout(200); await p.click('[data-addtab="buscar"]'); await p.fill('#fq', 'pollo'); await p.waitForTimeout(400);
  await p.click('[data-act="addfood"][data-id="pechuga-pollo-cocida"]'); await p.waitForTimeout(200);
  await p.click('[data-addtab="receta"]'); await p.waitForTimeout(200); await p.click('[data-act="addrecipe"]'); await p.waitForTimeout(500);
  const r4 = await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('articfit-v1')).log)[0].entries.map(e => e.src));
  check('buscar y receta agregan al diario', r4.includes('buscar') && r4.includes('receta'), r4.join(','));
  // 5. plan
  await p.goto(U + '#plan'); await p.waitForTimeout(500);
  const r5 = await p.evaluate(() => [document.querySelectorAll('[data-act="planadd"]').length, +((document.querySelector('.tag[title]') || {}).textContent || '').replace(/\D/g, ''), document.querySelectorAll('.check').length]);
  await p.click('[data-act="planweek"]:nth-of-type(2)'); await p.waitForTimeout(800);
  const r5b = await p.evaluate(() => document.querySelectorAll('.card h2').length);
  check('plan: día con buen ajuste, semana y lista del súper', r5[0] >= 3 && r5[1] >= 80 && r5[2] > 5 && r5b >= 8, `${r5.join(' / ')} / ${r5b}`);
  // 6. pasos por atajo y gasto
  await p.goto(U + '#pasos=12000'); await p.waitForTimeout(500);
  const r6 = await p.evaluate(() => [location.hash, JSON.parse(localStorage.getItem('articfit-v1')).steps, document.querySelector('.burn') && document.querySelector('.burn').textContent]);
  check('pasos desde el atajo de iPhone y gasto del día', r6[0] === '#hoy' && Object.values(r6[1])[0] === 12000 && /12,000|12 000|12000/.test(r6[2]), r6[0]);
  // 7. peso y progreso
  await p.goto(U + '#progreso'); await p.waitForTimeout(200); await p.fill('#wf input', '81.4'); await p.click('#wf button'); await p.waitForTimeout(300);
  const r7 = await p.evaluate(() => [JSON.parse(localStorage.getItem('articfit-v1')).weights.length, !!document.querySelector('.chart')]);
  check('peso y gráfica de tendencia', r7[0] >= 1 && r7[1], r7.join(' / '));
  // 8. todas las vistas: sin error, un h1, sin desborde
  const r8 = await p.evaluate(async () => { const bad = []; for(const s of ['hoy', 'agregar', 'plan', 'recetas', 'receta/pollo-arroz-brocoli', 'alimentos', 'calculadora', 'pasos', 'progreso', 'ideas', 'ajustes', 'mas']){ location.hash = s; await new Promise(r => setTimeout(r, 250));
    const v = document.querySelector('#view'); if(/no cargó/.test(v.textContent)) bad.push(s + ' error'); if(v.querySelectorAll('h1').length !== 1) bad.push(s + ' h1'); if(document.documentElement.scrollWidth > innerWidth + 1) bad.push(s + ' desborde'); } return bad; });
  check('todas las vistas sin error, con un h1 y sin desborde', !r8.length, r8.join(', '));
  check('botón de cuenta y enlaces a Astra y SBL', await p.evaluate(() => !!document.querySelector('#cu-slot .cu-pill') && !!document.querySelector('a[href="../astra-hiks/"]') && !!document.querySelector('a[href^="../sbl-tree/"]')));
  // «No lo consigo»: la receta sale del plan, se cambia por otra y se puede volver a permitir
  const rS = await p.evaluate(async () => { location.hash = '#plan'; await new Promise(r => setTimeout(r, 300));
    const b = document.querySelector('[data-act="planskip"]'), id = b.dataset.id; b.click(); await new Promise(r => setTimeout(r, 300));
    const gone = ![...document.querySelectorAll('[data-act="planskip"]')].some(x => x.dataset.id === id), chip = !!document.querySelector(`[data-act="planunskip"][data-id="${id}"]`);
    document.querySelector(`[data-act="planunskip"][data-id="${id}"]`).click(); await new Promise(r => setTimeout(r, 300));
    return [gone, chip, !(S.profile.prefs.skip || []).length]; });
  check('no lo consigo: cambia la receta y se puede revertir', rS.every(Boolean), rS.join(' / '));
  check('sin errores de JavaScript', !errs.length, errs.join(' | '));
  await browser.close(); console.log(failed ? `\n${failed} prueba(s) fallaron` : '\nTodo bien'); process.exit(failed ? 1 : 0);
})();
