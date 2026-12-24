// Partes que no necesitan navegador: `node --test tlacua/tests/nucleo.test.mjs`
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { crearZip, leerZip, crc32, descomprime, comprime } from '../nucleo/zip.js'; import { mdAHtml } from '../nucleo/markdown.js'; import { rtfAHtml } from '../nucleo/rtf.js'; import { deRenglones, califica, toca } from '../nucleo/tarjetas.js';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('zip: ida y vuelta con acentos', async () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
  const z = leerZip((await crearZip([['a/ñandú.txt', 'hola'], ['b.bin', new Uint8Array([0, 255, 7])]])).buffer);
  assert.deepEqual([...z.keys()], ['a/ñandú.txt', 'b.bin']); assert.equal(new TextDecoder().decode(await z.get('a/ñandú.txt')()), 'hola'); assert.deepEqual([...await z.get('b.bin')()], [0, 255, 7]);
});
test('zip: rechaza basura y respeta el tope', async () => { assert.throws(() => leerZip(new ArrayBuffer(50))); await assert.rejects(descomprime(await comprime(new Uint8Array(100000)), 5000), /demasiado grande/); });
test('markdown: bloques', () => {
  assert.equal(mdAHtml('# Hola\n\nuno **dos** *tres*'), '<h1>Hola</h1><p>uno <b>dos</b> <i>tres</i></p>');
  assert.equal(mdAHtml('- a\n  - b\n- c'), '<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>');
  assert.equal(mdAHtml('- [x] a\n- [ ] b'), '<ul data-tipo="tareas"><li data-hecho="1">a</li><li>b</li></ul>');
  assert.equal(mdAHtml('| a | b |\n|---|---|\n| 1 | 2 |'), '<table><tr><th>a</th><th>b</th></tr><tr><td>1</td><td>2</td></tr></table>');
  assert.equal(mdAHtml('```js\na < b\n```'), '<pre>a &lt; b</pre>'); assert.equal(mdAHtml('> [!WARNING]\n> ojo'), '<blockquote data-tono="ojo">ojo</blockquote>');
});
test('markdown: no confunde guiones bajos ni deja pasar HTML', () => { assert.equal(mdAHtml('mi_var_uno y <script>x</script>'), '<p>mi_var_uno y &lt;script&gt;x&lt;/script&gt;</p>'); assert.match(mdAHtml('[a](https://x.mx/a_b_c)'), /href="https:\/\/x\.mx\/a_b_c">a<\/a>/); });
test('rtf: acentos, unicode y formato', () => { assert.equal(rtfAHtml('{\\rtf1\\ansi{\\fonttbl{\\f0 Arial;}}\\f0 Ma\\\'f1ana \\b fuerte\\b0  y \\u233?xito\\par Dos\\par}'), '<p>Mañana <b>fuerte</b> y éxito</p><p>Dos</p>'); });
test('tarjetas: definición y resaltado', () => {
  const t = deRenglones([{ texto: 'Mitosis :: divide', marcas: [], hueco: '' }, { texto: 'La mitocondria da ATP', marcas: ['mitocondria', 'ATP'], hueco: 'La ____ da ____' }, { texto: 'std::cout', marcas: [], hueco: '' }, { texto: 'solo', marcas: ['solo'], hueco: '____' }]);
  assert.deepEqual(t.slice(0, 2).map(x => [x.frente, x.reverso]), [['Mitosis', 'divide'], ['La ____ da ____', 'mitocondria, ATP']]); assert.equal(t.length, 2);
});
test('repaso: las que fallas vuelven, las que sabes se espacian', () => {
  const ya = Date.UTC(2026, 0, 5, 18); let r = califica(null, 2, ya); assert.equal(r.caja, 1); assert.ok(r.toca > ya); r = califica(r, 2, ya); assert.equal(r.caja, 2); assert.ok(!toca({ id: 'a' }, { a: r }, ya)); assert.equal(califica(r, 0, ya).caja, 0); assert.ok(toca({ id: 'a' }, { a: califica(r, 0, ya) }, ya + 1));
});
test('el service worker guarda todos los archivos que se usan', () => {
  const sw = fs.readFileSync(R + '/sw.js', 'utf8'), js = [...sw.match(/\['app'[^\]]*\]/)[0].matchAll(/'([^']+)'/g)].map(m => m[1] + '.js');
  assert.deepEqual(js.sort(), fs.readdirSync(R + '/nucleo').filter(f => f.endsWith('.js')).sort());
  for (const f of [...sw.matchAll(/'((?:movil|pc|fuentes|iconos|nucleo)\/[\w./-]*|sitio\.\w+)'/g)].map(m => m[1])) assert.ok(fs.existsSync(path.join(R, f)), f);
});
