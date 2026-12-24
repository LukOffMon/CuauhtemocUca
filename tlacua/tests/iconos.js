// Genera los PNG, la imagen para compartir y el QR a partir de iconos/tlacua.svg: `node tlacua/tests/iconos.js` (requiere Playwright).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), svg = fs.readFileSync(R + '/iconos/tlacua.svg', 'utf8'), b64 = f => fs.readFileSync(R + f).toString('base64');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage();
  const foto = async (n, w, h, html) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0;box-sizing:border-box}@font-face{font-family:S;src:url(data:font/woff2;base64,${b64('/fuentes/sofia-sans.woff2')});font-weight:1 1000}body{width:${w}px;height:${h}px;background:#F7A3B5;display:grid;place-items:center;font-family:S;color:#2C2536;overflow:hidden}</style>${html}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${R}/iconos/${n}.png` }); };
  for (const [n, t, k] of [['icono-180', 180, .76], ['icono-192', 192, .76], ['icono-512', 512, .76], ['icono-mascara', 512, .58]]) await foto(n, t, t, `<div style="width:${t * k}px">${svg}</div>`);
  await foto('compartir', 1200, 630, `<div style="display:flex;align-items:center;gap:54px;padding:0 80px;width:100%"><div style="width:330px;flex:none">${svg}</div><div><p style="font-size:150px;font-weight:850;letter-spacing:-.045em;line-height:1">tlacua</p><p style="font-size:47px;font-weight:600;line-height:1.18;margin-top:16px">Toma apuntes sin cuenta y sin internet. Se quedan en tu dispositivo.</p></div></div>`);
  await p.setContent('<div id="q"></div>'); await p.addScriptTag({ path: R + '/nucleo/qrcode.min.js' });
  const d = await p.evaluate(() => { const q = new QRCode(document.getElementById('q'), { text: 'https://lukoffmon.github.io/CuauhtemocUca/tlacua/movil/?instalar=1', correctLevel: 0 })._oQRCode, n = q.getModuleCount(); let s = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) s += `M${x + 2} ${y + 2}h1v1h-1z`; return { n: n + 4, s }; });
  fs.writeFileSync(R + '/iconos/qr-movil.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.n} ${d.n}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${d.n}v${d.n}H0z"/><path fill="#2C2536" d="${d.s}"/></svg>\n`);
  await b.close();
})();
