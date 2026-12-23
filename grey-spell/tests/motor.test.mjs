import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import vm from 'node:vm'; import fs from 'node:fs';
const M = createRequire(import.meta.url)('../motor.js'), D = M.DAY, T0 = new Date(2026, 0, 5, 9).getTime();
test('repetir una palabra el mismo día no infla su intervalo', () => {
  let r = M.review(null, 0, T0); for (let i = 1; i <= 8; i++) r = M.review(r, 3, T0 + i * 6e4);
  assert.ok((r[1] - T0) / D < 5, 'vence en ' + (r[1] - T0) / D);
});
test('los intervalos crecen si la recuerdas cada vez que vence', () => {
  let r = M.review(null, 3, T0), prev = 0; for (let i = 0; i < 6; i++) { const now = r[1], n = M.review(r, 3, now), iv = (n[1] - now) / D; assert.ok(iv > prev); prev = iv; r = n; } assert.ok(prev > 60);
});
test('reconocer alarga menos que producir, y fallar acorta', () => {
  const r = M.review(null, 3, T0), t = r[1], [a, b, c] = [1, 2, 3].map(g => M.review(r, g, t)); assert.ok(a[4] < b[4] && b[4] < c[4]); assert.equal(a[0], 0); assert.ok(b[4] > r[4]);
});
test('al vencer, la probabilidad de recordar ronda el 90 %', () => { const r = [3, 0, 3, 0, 10, 5, T0]; assert.ok(Math.abs(M.recall(r, T0 + 10 * D) - 0.9) < 0.005); });
test('las fichas viejas se convierten sin perderse', () => { const o = [6, T0 + 32 * D, 9, 1], n = M.upgrade(o, T0); assert.equal(n.length, 7); assert.ok(n[1] <= T0 + 11 * D); assert.equal(n[2], 9); });
test('diff marca solo lo que faltó', () => { assert.deepEqual(M.diff('je suis content', 'Je suis très content.').filter(x => !x.ok).map(x => x.w), ['très']); assert.equal(M.similar('bonjour je suis camila', 'Bonjour, je suis Camila !'), 1); });
test('pistas en francés', () => {
  assert.match(M.hint('fr', 'je ai un chien', "J'ai un chien."), /vocal/); assert.match(M.hint('fr', 'je vais à le marché', 'Je vais au marché.'), /au/);
  assert.match(M.hint('fr', 'je mange pas', 'Je ne mange pas.'), /ne … pas/); assert.match(M.hint('fr', 'suis mexicain', 'Je suis mexicain.'), /sujeto/);
  assert.match(M.hint('fr', 'le maison est belle', 'La maison est belle.'), /género/); assert.equal(M.hint('fr', "l'eau est froide", "L'eau est froide."), '');
});
test('las series están completas y bien formadas', () => {
  const w = {}; w.window = w; const c = vm.createContext(w); for (const f of ['historias-fr', 'historias']) vm.runInContext(fs.readFileSync(new URL('../' + f + '.js', import.meta.url), 'utf8'), c);
  for (const [id, n] of Object.entries({ fr: 48, pt: 16, sv: 16, ru: 16, de: 16, en: 16 })) {
    const H = c.GS.hist[id]; assert.equal(H.eps.length, n, id);
    H.eps.forEach((e, i) => { const L = e.l.split('\n'); assert.ok(L.some(l => l.startsWith(H.me + ': ')), id + i + ' sin tu papel'); L.forEach(l => assert.ok(/^[^:]+: .+=.+$/.test(l) && l.split('=').length === 2, l)); e.q.split('\n').forEach(q => { const p = q.split('|'); assert.equal(p.length, 4, q); assert.equal(new Set(p).size, 4, q); }); });
    c.GS.PARES[id].split('\n').forEach(l => assert.equal(l.split('|').length, 3, l));
  }
});
