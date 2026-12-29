import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const M = createRequire(import.meta.url)('../motor.js');

test('glosario: exacta antes que sin acentos, apóstrofos y plurales', () => {
  const G = M.glossary("a=tiene|à=a, en|l'=el, la", [{ fr: "l'eau", es: 'agua' }, { fr: 'le chat', es: 'gato' }], /^(le|la|les|l')\s*/);
  assert.equal(M.gloss(G, 'a'), 'tiene'); assert.equal(M.gloss(G, 'À'), 'a, en');
  assert.equal(M.gloss(G, "L'eau."), 'el, la + agua'); assert.equal(M.gloss(G, 'chats,'), 'gato'); assert.equal(M.gloss(G, 'zut'), '');
});
test('glosario: cirílico', () => { const G = M.glossary('это=esto', [{ fr: 'вода', es: 'agua' }], /^$/); assert.equal(M.gloss(G, 'Это'), 'esto'); assert.equal(M.gloss(G, 'вода!'), 'agua'); });
test('palabra oculta: letras repetidas no se cuentan de más', () => {
  assert.deepEqual(M.guess('pomme', 'pomme'), [2, 2, 2, 2, 2]);
  assert.deepEqual(M.guess('mamma', 'pomme'), [0, 0, 2, 2, 0]);
  assert.deepEqual(M.guess('emmpo', 'pomme'), [1, 1, 2, 1, 1]);
  assert.deepEqual(M.guess('allee', 'pomme'), [0, 0, 0, 0, 2]);
  assert.deepEqual(M.guess('ecole', 'école'), [2, 2, 2, 2, 2]);
  assert.deepEqual(M.guess('чай', 'чаи'), [2, 2, 0], 'й no es и');
});
test('pronóstico: lo atrasado es de hoy y lo lejano no aparece', () => {
  const now = new Date(2026, 5, 10, 12).getTime(), D = 864e5;
  assert.deepEqual(M.forecast([[0, now - 9 * D], [0, now + 1000], [0, now + D], [0, now + 30 * D]], now, 3), [2, 1, 0]);
});
test('habilidades: lo reciente pesa más', () => { let r; for (let i = 0; i < 40; i++) r = M.skillHit(r, false); for (let i = 0; i < 40; i++) r = M.skillHit(r, true); assert.ok(r[0] / r[1] > 0.6 && r[1] < 50); });
test('recordatorio: diario, con alarma, y mañana si la hora ya pasó', () => {
  const t = M.ics('07:30', 20, 'https://x.y/', new Date(2026, 11, 31, 9).getTime());
  assert.match(t, /DTSTART:20270101T073000\r\n/); assert.match(t, /RRULE:FREQ=DAILY/); assert.match(t, /BEGIN:VALARM/);
});
test('exportar: sin fórmulas ni saltos', () => { assert.equal(M.tsv([['=1+1', 'a\tb\nc'], ['x', null]]), "'=1+1\ta b c\nx\t\n"); });
