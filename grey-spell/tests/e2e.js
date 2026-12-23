/* Grey~Spell de punta a punta, en celular: node grey-spell/tests/e2e.js [carpeta para capturas] */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/json' };
let fallas = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fallas++; };

/* voz de mentira: cada frase termina a los 5 ms */
const VOZ = () => {
  const synth = { getVoices: () => [], cancel() {}, speak(u) { window.dichas = (window.dichas || 0) + 1; setTimeout(() => u.onend && u.onend(), 5); }, onvoiceschanged: null };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
};
const viejo = { v: 2, name: 'Prueba', onb: true, cur: 'fr', xp: 900, streak: 4, last: null, goal: 20, st: { ms: 36e5, les: 40 }, set: { theme: 'light' },
  C: { fr: { nodes: { '0-0': 12, '0-1': 10, '0-2': 10, '0-3': 4 }, floor: 0, words: { 'fr:0:0': [6, Date.now() + 32 * 864e5, 9, 0], 'fr:0:1': [2, 1, 3, 1] }, mist: [{ k: 'w', id: 'fr:0:1' }], cert: {}, les: 40, ex: 300, ok: 250, started: 1 } } };

/* contesta el ejercicio en pantalla; mal = true para fallar a propósito */
const contesta = (pg, mal) => pg.evaluate(mal => {
  const G = window.GreySpell, L = G.ls(), $ = s => document.querySelector(s), it = L && L.cur; if (!L) return 'fin';
  if (L.after || !$('#lbody') || $('#lbody .result')) return 'resultado';
  const btn = a => { const b = $('#lfoot [data-act="' + a + '"]'); if (!b) throw new Error('sin botón ' + a + ' en ' + it.t); b.click(); };
  if (L.state !== 'ask' && it.t !== 'diary') { btn('next'); return 'sigue'; }
  L.it0 -= 9000; L.tk -= window.PASO || 12000;
  const pon = (el, v) => { el.value = v; el.dispatchEvent(new Event('input')); }, T = o => (typeof o === 'string' ? o : o.text);
  if (['intro', 'note', 'story'].includes(it.t)) { btn('next'); return it.t; }
  if (it.t === 'diary') { pon($('#tbox'), 'Je suis Camila et je parle un peu.'); btn('dsave'); return it.t; }
  if (it.t === 'choice' || it.t === 'read') { const i = it.opts.findIndex(o => (T(o) === it.ans) !== mal); document.querySelectorAll('#lbody [data-opt]')[i].click(); btn('check'); }
  else if (it.t === 'type') { pon($('#tbox'), mal ? 'zzz' : it.answers[0]); btn('check'); }
  else if (it.t === 'role') { if ($('#tbox')) pon($('#tbox'), mal ? 'zzz' : it.text); else $('#tbank .tile').click(); btn('check'); }
  else if (it.t === 'table') { it.rows.forEach((r, i) => pon($('#tb' + i), mal ? 'zzz' : r.answers[0])); btn('check'); }
  else if (it.t === 'tiles') { const used = new Set(); (mal ? it.answer.slice(0, 1) : it.answer).forEach(w => { const i = it.bank.findIndex((b, k) => b === w && !used.has(k)); used.add(i); $('#tbank [data-tile="' + i + '"]').click(); }); btn('check'); }
  else if (it.t === 'pairs') it.pairs.forEach((_, i) => { $('[data-pl="' + i + '"]').click(); $('[data-pr="' + i + '"]').click(); });
  else if (it.t === 'speak') $('[data-act="selfok"]').click();
  return it.t + (L.state === (mal ? 'bad' : 'ok') || it.t === 'speak' || it.t === 'pairs' || (it.t === 'role' && !$('#tbox')) ? '' : ':MAL ' + it.key);
}, !!mal);

(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const URL0 = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch(), errs = [];
  const nueva = async (estado, vp = { width: 390, height: 844 }, tema = 'light') => {
    const cx = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, colorScheme: tema, reducedMotion: 'reduce', deviceScaleFactor: OUT ? 2 : 1 }), pg = await cx.newPage();
    pg.on('pageerror', e => errs.push(String(e.stack || e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await pg.addInitScript(VOZ); if (estado) await pg.addInitScript(e => { if (!localStorage.getItem('greyspell.v1')) localStorage.setItem('greyspell.v1', JSON.stringify(e)); }, estado);
    await pg.goto(URL0); await pg.waitForSelector('#view > *'); return pg;
  };
  const foto = async (pg, n) => { if (OUT) await pg.screenshot({ path: path.join(OUT, n + '.png') }); };
  const ancho = async (pg, n) => { const m = await pg.evaluate(() => { const w = innerWidth, bad = [...document.querySelectorAll('#view *, #lesson *, .topbar *, .tabs *, .sheet *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1.5 && !e.closest('.heat, .masc, .tw, .accents, .confetti, .bigchest'); }); return [document.documentElement.scrollWidth - w, bad.slice(0, 3).map(e => e.className + ':' + Math.round(e.getBoundingClientRect().right))]; }); if (m[0] > 1 || m[1].length) ok(false, 'desborde en ' + n + ' ' + JSON.stringify(m)); };

  /* 1. progreso guardado de la versión anterior */
  let pg = await nueva(viejo), st = await pg.evaluate(() => JSON.parse(JSON.stringify(GreySpell.state())));
  ok(st.v === 3 && st.xp === 900 && st.C.fr.nodes['0-0'] === 12 && st.mins === 30, 'conserva XP y nodos de la versión anterior');
  ok(st.C.fr.words['fr:0:0'].length === 7 && st.C.fr.words['fr:0:0'][1] < Date.now() + 15 * 864e5, 'recalcula los repasos inflados');
  for (const r of ['aprender', 'historias', 'practicar', 'stats', 'perfil', 'guia', 'palabras', 'diario', 'logros', 'tienda']) { await pg.evaluate(r => { location.hash = r; }, r); await pg.waitForTimeout(80); await ancho(pg, r); await foto(pg, 'v-' + r); }
  ok(true, 'todas las secciones abren');

  /* 2. trayecto completo de 30 minutos */
  await pg.evaluate(() => { location.hash = 'aprender'; }); await pg.waitForTimeout(80); await pg.click('[data-act="sesgo"]');
  const vistos = {}, malos = []; let paradas = 0, n = 0;
  while (n++ < 900) {
    const enFin = await pg.evaluate(() => { const L = GreySpell.ls(); return !L ? 'fuera' : document.querySelector('#lbody .result') ? 'fin' : ''; });
    if (enFin === 'fuera') break;
    if (enFin === 'fin') { await ancho(pg, 'fin de parada'); if (await pg.$('.fin .sign')) { paradas++; await foto(pg, 'p' + paradas); } await pg.click('#lfoot .f-btns .btn:last-child'); await pg.waitForTimeout(20); continue; }
    const pre = await pg.evaluate(() => { const L = GreySpell.ls(); return L.state === 'ask' || L.cur.t === 'diary' ? L.cur.t + (L.cur.kind === 'Pares de sonidos' ? '-par' : '') : ''; });
    if (pre && !vistos[pre]) { await pg.waitForTimeout(60); await ancho(pg, pre); await foto(pg, 'e-' + pre); }
    const r = await contesta(pg, n % 11 === 0 && !['story', 'intro', 'note', 'diary', 'pairs', 'speak'].includes(pre)); if (pre) vistos[pre] = (vistos[pre] || 0) + 1; if (/MAL/.test(r)) malos.push(r);
    if (n % 11 === 0 && pre) { await ancho(pg, 'corrección'); if (!vistos['x' + pre]) { vistos['x' + pre] = 1; await foto(pg, 'x-' + pre); } }
  }
  st = await pg.evaluate(() => JSON.parse(JSON.stringify(GreySpell.state())));
  const s = st.ses.fr, min = s.b.reduce((a, x) => a + x.ms, 0) / 6e4;
  console.log('  ', JSON.stringify(vistos), s.b.map(x => x.k + ' ' + (x.ms / 6e4).toFixed(1) + '/' + x.m).join(', '));
  ok(s.b.length === 5 && s.b.every(x => x.done), 'las cinco paradas terminan'); ok(min > 24 && min < 38, 'dura unos 30 minutos: ' + min.toFixed(1)); ok(!malos.length, 'acepta todas las respuestas correctas ' + malos.slice(0, 3));
  ok(paradas === 5 && st.streak === 1 && st.st.goalDays === 1, 'racha y meta diaria'); ok(vistos.story && vistos.role && vistos.diary, 'incluye historia, papel y diario'); ok(st.C.fr.diary.length === 1 && st.C.fr.ep[0][0] === 1, 'guarda diario y episodio ' + st.C.fr.diary.length + JSON.stringify(st.C.fr.ep));
  await pg.waitForTimeout(60); await foto(pg, 'hoy-completo'); ok(await pg.isVisible('text=Trayecto completo'), 'muestra el trayecto completo');

  /* 3. salir a la mitad y retomar */
  await pg.click('[data-act="newses"]'); for (let i = 0; i < 8; i++) await contesta(pg); await pg.click('[data-act="quit"]'); await pg.waitForTimeout(50);
  const med = await pg.evaluate(() => GreySpell.ses().b[0]); ok(med.ms > 2e4 && !med.done, 'pausar conserva el tiempo'); ok(await pg.isVisible('text=Seguir con'), 'ofrece seguir donde iba');
  await pg.reload(); ok(await pg.isVisible('text=Seguir con'), 'sobrevive a recargar');

  /* 4. «mi respuesta también vale» */
  await pg.evaluate(() => document.querySelector('[data-prac],[data-act]') && (location.hash = 'practicar')); await pg.waitForTimeout(80); await pg.click('[data-prac="traducir"]'); await contesta(pg, true); await foto(pg, 'x-frase');
  ok(await pg.isVisible('[data-act="override"]'), 'se puede discutir una corrección'); await pg.click('[data-act="override"]'); ok(await pg.evaluate(() => GreySpell.ls().ok === 1 && GreySpell.state().C.fr.mist.length >= 0 && GreySpell.ls().state === 'ask'), 'y se acredita');

  /* 5. teclado abierto: el botón queda visible */
  await pg.setViewportSize({ width: 390, height: 430 }); await pg.evaluate(() => document.body.classList.add('kb')); await pg.waitForTimeout(60); await foto(pg, 'teclado');
  ok(await pg.evaluate(() => { const r = document.querySelector('#checkBtn').getBoundingClientRect(), t = document.querySelector('#tbox').getBoundingClientRect(); return r.bottom <= innerHeight && t.bottom <= document.querySelector('#lfoot').getBoundingClientRect().top; }), 'con teclado se ven la caja y el botón'); await pg.context().close();

  /* 6. ubicación: quien sabe hasta B1 cae cerca de su unidad */
  pg = await nueva({ v: 3, onb: true, cur: 'fr', set: { theme: 'light' }, C: {} }); await pg.evaluate(() => GreySpell.startPlace());
  for (let i = 0; i < 120; i++) { if (await pg.$('#lbody .result')) break; const mal = await pg.evaluate(() => GreySpell.ls().ctx.mid > 20); await contesta(pg, mal); }
  const piso = await pg.evaluate(() => GreySpell.state().C.fr.floor); ok(piso === 20, 'la prueba de ubicación encuentra la unidad: ' + piso); await foto(pg, 'ubicacion'); await pg.click('[data-act="close"]'); await foto(pg, 'hoy-b1');
  const ep = await pg.evaluate(() => GreySpell.pickEp()); ok(await pg.evaluate(() => GreySpell.current()[0]) === 20, 'y la línea sigue desde ahí'); ok(ep === 20, 'la historia arranca en tu nivel'); await pg.context().close();

  /* 7. los seis idiomas, celular chico y oscuro */
  for (const c of ['fr', 'pt', 'sv', 'ru', 'de', 'en']) {
    pg = await nueva({ v: 3, onb: true, cur: c, C: {}, set: { theme: 'auto', mono: c === 'ru' } }, { width: 320, height: 640 }, 'dark'); await ancho(pg, c + ' hoy'); await foto(pg, 'o-' + c);
    const r = await pg.evaluate(() => { const c = GreySpell.course(GreySpell.state().cur), k = {}; for (let i = 0; i < 12; i++) for (const n of [0, 2, 3, 5, 7, 8, 11]) k[n] = Math.min(k[n] || 99, GreySpell.nodeLesson((i * 5) % 48, n).items.length); return { k, ep: c.hist.eps.length, par: c.pares.length }; });
    ok(Object.values(r.k).every(x => x >= 5) && r.ep >= 16 && r.par > 5, c + ': lecciones, historias y pares');
    await pg.evaluate(() => GreySpell.openRole(0)); await pg.waitForTimeout(40); await ancho(pg, c + ' papel'); await foto(pg, 'r-' + c); const q = []; for (let i = 0; i < 40; i++) { const x = await contesta(pg); if (x === 'resultado') break; if (/MAL/.test(x)) q.push(x); } ok(!q.length, c + ': el papel se puede terminar');
    await pg.evaluate(() => { document.querySelector('#lesson') && GreySpell.openEp(0); }); await pg.waitForTimeout(700); await ancho(pg, c + ' historia'); await foto(pg, 'h-' + c); await pg.context().close();
  }
  /* 8. persona nueva */
  pg = await nueva(null); await foto(pg, 'n1'); await pg.fill('#nm', 'Ana'); await pg.click('[data-act="onbname"]'); await foto(pg, 'n2'); await pg.click('[data-act="onbcourse"][data-c="fr"]'); await pg.click('[data-act="onbgoal"][data-v="30"]'); await pg.click('[data-act="onbstyle"][data-v="0"]'); await pg.click('[data-act="onbzero"]'); await foto(pg, 'n3');
  ok((await pg.$$('.stops li')).length === 4, 'el primer día no pide repasar lo que aún no existe'); await pg.click('[data-act="sesgo"]'); ok(await pg.isVisible('text=Palabra nueva'), 'empieza con palabras nuevas'); await foto(pg, 'n4');
  await pg.context().close(); const cd = await b.newContext({ viewport: { width: 1280, height: 860 } }); pg = await cd.newPage(); await pg.addInitScript(e => localStorage.setItem('greyspell.v1', JSON.stringify(e)), viejo); await pg.goto(URL0); await pg.waitForTimeout(200); await ancho(pg, 'escritorio'); await foto(pg, 'd-hoy'); await pg.evaluate(() => { location.hash = 'stats'; }); await pg.waitForTimeout(400); await foto(pg, 'd-stats');
  /* 9. sin voz en el navegador */
  await pg.context().close(); const cx = await b.newContext({ viewport: { width: 390, height: 844 } }); pg = await cx.newPage(); pg.on('pageerror', e => errs.push(String(e))); await pg.addInitScript(e => { delete Window.prototype.speechSynthesis; delete window.speechSynthesis; localStorage.setItem('greyspell.v1', JSON.stringify(e)); }, viejo); await pg.goto(URL0); await pg.evaluate(() => GreySpell.openEp(0)); ok(await pg.isVisible('text=Tu es Camila'), 'sin voz, la historia se lee');
  /* 10. los demás modos, el examen y el respaldo */
  await pg.context().close(); pg = await nueva(viejo);
  for (const m of ['srs', 'errores', 'escucha', 'conj', 'tabla', 'mono', 'reto', 'numeros', 'sombra', 'ff', 'cultura', 'fonetica', 'pares', 'dictado', 'traducir', 'surv']) {
    await pg.evaluate(() => { location.hash = 'practicar'; }); await pg.waitForTimeout(30); await pg.click('[data-prac="' + m + '"]'); let r = '', mal = [];
    for (let i = 0; i < 90 && r !== 'resultado'; i++) { r = await contesta(pg, m === 'surv' && i > 8); if (/MAL/.test(r)) mal.push(r); }
    if (r !== 'resultado' || mal.length) ok(false, 'modo ' + m + ' ' + mal); for (let i = 0; i < 6 && await pg.evaluate(() => !!GreySpell.ls()); i++) await pg.click('#lfoot .f-btns .btn:last-child');
  }
  await pg.click('[data-prac="hands"]'); await pg.click('[data-act="hnext"]'); await pg.click('[data-act="quit"]'); await pg.click('[data-prac="speed"]'); await pg.click('[data-sopt="0"]'); await pg.click('[data-act="quit"]'); await pg.click('[data-act="forcequit"]'); ok(true, 'los 18 modos terminan');
  await pg.evaluate(() => { location.hash = 'perfil'; }); await pg.waitForTimeout(40); const [baja] = await Promise.all([pg.waitForEvent('download'), pg.click('[data-act="bkfile"]')]), arch = await baja.path(), xp = await pg.evaluate(() => GreySpell.state().xp);
  await pg.evaluate(() => GreySpell.setS({ v: 3, onb: true, C: {} })); await pg.click('[data-act="import"]'); await pg.setInputFiles('#bkfile', arch); await pg.waitForFunction(() => document.querySelector('#bkin').value.length > 50); await pg.click('[data-act="doimport"]'); ok(await pg.evaluate(() => GreySpell.state().xp) === xp, 'guardar y restaurar el respaldo');
  await pg.evaluate(() => { location.hash = 'practicar'; }); await pg.waitForTimeout(40); await pg.click('[data-act="aitalk"]'); ok(/compañero de conversación en francés/.test(await pg.inputValue('#bk')), 'arma la instrucción para conversar con una IA');
  ok(!errs.length, 'sin errores en consola ' + errs.slice(0, 4).join('\n')); await b.close(); srv.close(); console.log(fallas ? fallas + ' fallas' : 'Todo bien'); process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
