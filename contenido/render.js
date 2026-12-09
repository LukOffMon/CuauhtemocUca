// Renderiza un carrusel: node contenido/render.js contenido/<carpeta>
// Exporta cada <section class="s"> de slides.html como 01.png, 02.png… (1080 × 1920)
// y avisa si algo invade la zona inferior que tapa la interfaz de TikTok o se sale del lienzo.
const { chromium } = require('playwright');
const path = require('path');
const dir = path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1080, height: 1920}, deviceScaleFactor: 1});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(dir, 'slides.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const report = await p.evaluate(() => [...document.querySelectorAll('.s')].map((s, i) => {
    const R = s.getBoundingClientRect(), lim = R.top + 1920 - 380, bad = [];
    s.querySelectorAll('h1,h2,p,.card,.fig,.ex,.step,.row,.vs,.handles,.swipe,svg:not(.f svg):not(.fig svg)').forEach(e => {
      if(e.closest('.prog,.src,.bar')) return; const r = e.getBoundingClientRect();
      if(r.bottom > lim + 1 || r.right > R.right - 40) bad.push(e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + ` (${Math.round(r.bottom - R.top)}px)`);
    });
    return `${String(i + 1).padStart(2, '0')}: ${bad.length ? 'REVISAR ' + bad.slice(0, 4).join(', ') : 'ok'}`;
  }));
  console.log(report.join('\n'));
  const n = await p.locator('.s').count();
  for(let i = 0; i < n; i++) await p.locator('.s').nth(i).screenshot({path: path.join(dir, `${String(i + 1).padStart(2, '0')}.png`)});
  if(errs.length) console.log('Errores JS:', errs.join(' | '));
  await b.close();
})();
