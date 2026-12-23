// Pruebas del intérprete de AnySign: node --test anysign/tests/engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import E from '../engine.js';

// lunes 21 de diciembre de 2026, 10:00
const NOW = new Date(2026, 11, 21, 10, 0);
const REP = r => r ? r.f + (r.n || 1) + (r.days ? ':' + r.days.join('') : '') + (r.until ? '<' + r.until : '') : '';
const show = (text, now = NOW, tasks = []) => E.interpret(text, {now, tasks}).actions.map(a => a.type === 'add' ? [a.task.title, a.task.date, a.task.suggested ? '~' : a.task.time, REP(a.task.rep)].join(' | ') : a);
const adds = [
  // frases de la especificación
  ['Mañana a las 5 tengo dentista', 'Dentista | 2026-12-22 | 17:00 | '],
  ['Todos los días a las 8 tomar la vitamina', 'Tomar la vitamina | 2026-12-22 | 08:00 | d1'],
  ['Lunes y miércoles gym a las 7 de la noche', 'Gym | 2026-12-21 | 19:00 | w1:13'],
  ['Entregar el ensayo el viernes y comprar leche hoy', 'Entregar el ensayo | 2026-12-25 | ~ | ', 'Comprar leche | 2026-12-21 | ~ | '],
  ['En media hora sácame la ropa de la lavadora', 'Sacar la ropa de la lavadora | 2026-12-21 | 10:30 | '],
  // fechas
  ['Recuérdame pagar la renta el primero de enero', 'Pagar la renta | 2027-01-01 | ~ | '],
  ['Examen de cálculo el 15 de enero a las 9 de la mañana', 'Examen de cálculo | 2027-01-15 | 09:00 | '],
  ['Pasado mañana junta con el cliente a las 11', 'Junta con el cliente | 2026-12-23 | 11:00 | '],
  ['Cita con el doctor el próximo jueves a las 4:30 p. m.', 'Cita con el doctor | 2026-12-24 | 16:30 | '],
  ['El martes de la próxima semana entregar proyecto', 'Entregar proyecto | 2026-12-29 | ~ | '],
  ['La próxima semana llamar al banco', 'Llamar al banco | 2026-12-28 | ~ | '],
  ['En tres días renovar la credencial', 'Renovar la credencial | 2026-12-24 | ~ | '],
  ['Dentro de dos semanas revisión del coche a las 10', 'Revisión del coche | 2027-01-04 | 10:00 | '],
  ['Pagar la tarjeta a fin de mes', 'Pagar la tarjeta | 2026-12-31 | ~ | '],
  ['El 5 pagar el internet', 'Pagar el internet | 2027-01-05 | ~ | '],
  ['El 28 de febrero de 2028 vence el pasaporte', 'Vence el pasaporte | 2028-02-28 | ~ | '],
  ['Entrega de proyecto 15/01/2027 a las 23:59', 'Entrega de proyecto | 2027-01-15 | 23:59 | '],
  ['Este fin de semana limpiar mi cuarto', 'Limpiar mi cuarto | 2026-12-26 | ~ | '],
  ['El lunes junta a las 9', 'Junta | 2026-12-28 | 09:00 | '],
  // horas
  ['Junta a las 3 y media', 'Junta | 2026-12-21 | 15:30 | '],
  ['Junta mañana a las 8 y cuarto de la mañana', 'Junta | 2026-12-22 | 08:15 | '],
  ['Llamar a mamá al cuarto para las 6', 'Llamar a mamá | 2026-12-21 | 17:45 | '],
  ['Mañana a las 7 cena con Ana', 'Cena con Ana | 2026-12-22 | 19:00 | '],
  ['Mañana correr a las 6', 'Correr | 2026-12-22 | 06:00 | '],
  ['Llamar a Luis a las 9', 'Llamar a Luis | 2026-12-21 | 21:00 | '],
  ['Llamar a Luis a las 9 de la mañana', 'Llamar a Luis | 2026-12-22 | 09:00 | '],
  ['Comida con Pedro mañana al mediodía', 'Comida con Pedro | 2026-12-22 | 12:00 | '],
  ['Clase de francés el miércoles de 1 a 3 de la tarde', 'Clase de francés | 2026-12-23 | 13:00 | '],
  ['Mañana en la mañana comprar tortillas', 'Comprar tortillas | 2026-12-22 | ~ | '],
  ['Esta noche estudiar para el examen', 'Estudiar para el examen | 2026-12-21 | ~ | '],
  ['En una hora y media llamar a Sofía', 'Llamar a Sofía | 2026-12-21 | 11:30 | '],
  ['En 45 minutos apagar el horno', 'Apagar el horno | 2026-12-21 | 10:45 | '],
  ['A la una comer con Beto', 'Comer con Beto | 2026-12-21 | 13:00 | '],
  ['Videollamada a las 17 horas', 'Videollamada | 2026-12-21 | 17:00 | '],
  // repeticiones
  ['Tomar agua diario a las 11 am', 'Tomar agua | 2026-12-21 | 11:00 | d1'],
  ['De lunes a viernes despertarme a las 6', 'Despertarme | 2026-12-22 | 06:00 | w1:12345'],
  ['Todos los martes sacar la basura a las 8 de la noche', 'Sacar la basura | 2026-12-22 | 20:00 | w1:2'],
  ['Los martes y jueves clase de inglés a las 5', 'Clase de inglés | 2026-12-22 | 17:00 | w1:24'],
  ['Cada mes pagar el teléfono', 'Pagar el teléfono | 2026-12-21 | ~ | m1'],
  ['El 15 de cada mes pagar la luz', 'Pagar la luz | 2027-01-15 | ~ | m1'],
  ['Cada tercer día regar las plantas a las 7 de la tarde', 'Regar las plantas | 2026-12-21 | 19:00 | d2'],
  ['Cada 2 semanas lavar el coche', 'Lavar el coche | 2026-12-21 | ~ | w2:1'],
  ['Todas las noches leer un libro', 'Leer un libro | 2026-12-21 | ~ | d1'],
  ['Los fines de semana correr a las 8', 'Correr | 2026-12-26 | 08:00 | w1:06'],
  ['Cumpleaños de Ana el 3 de marzo', 'Cumpleaños de Ana | 2027-03-03 |  | y1'],
  ['Tomar el antibiótico diario a las 9 pm hasta el viernes', 'Tomar el antibiótico | 2026-12-21 | 21:00 | d1<2026-12-25'],
  ['Tomar antibiótico cada 8 horas', 'Tomar antibiótico | 2026-12-22 | 00:00 | d1', 'Tomar antibiótico | 2026-12-22 | 08:00 | d1', 'Tomar antibiótico | 2026-12-21 | 16:00 | d1'],
  // varias tareas
  ['Mañana ir al banco y comprar leche', 'Ir al banco | 2026-12-22 | ~ | ', 'Comprar leche | 2026-12-22 | ~ | '],
  ['Comprar leche y huevos mañana', 'Comprar leche y huevos | 2026-12-22 | ~ | '],
  ['Dentista mañana a las 5 y junta el jueves a las 3', 'Dentista | 2026-12-22 | 17:00 | ', 'Junta | 2026-12-24 | 15:00 | '],
  ['Llamar a mamá a las 6, pasar por el pan a las 7 de la tarde y estudiar cálculo mañana', 'Llamar a mamá | 2026-12-21 | 18:00 | ', 'Pasar por el pan | 2026-12-21 | 19:00 | ', 'Estudiar cálculo | 2026-12-22 | ~ | '],
  ['Tomar la pastilla a las 8 de la mañana y a las 8 de la noche todos los días', 'Tomar la pastilla | 2026-12-22 | 08:00 | d1', 'Tomar la pastilla | 2026-12-21 | 20:00 | d1'],
  ['El lunes dentista a las 4 y el miércoles junta a las 10', 'Dentista | 2026-12-28 | 16:00 | ', 'Junta | 2026-12-23 | 10:00 | '],
  ['Mañana junta a las 9, comida con Ana a las 2 y gym a las 7 de la noche', 'Junta | 2026-12-22 | 09:00 | ', 'Comida con Ana | 2026-12-22 | 14:00 | ', 'Gym | 2026-12-22 | 19:00 | '],
  // casos encontrados al probar frases nuevas
  ['Estudiar para el examen del viernes', 'Estudiar para el examen del viernes | 2026-12-21 | ~ | '],
  ['Entregar la tarea de filosofía antes del viernes', 'Entregar la tarea de filosofía | 2026-12-24 | ~ | '],
  ['El 24 cena de nochebuena a las 9', 'Cena de nochebuena | 2026-12-24 | 21:00 | '],
  ['Mandar el correo ahorita', 'Mandar el correo | 2026-12-21 | ~ | '],
  ['Hacer ejercicio 30 minutos diarios', 'Hacer ejercicio 30 minutos | 2026-12-21 | ~ | d1'],
  ['Escribir en mi diario todas las noches a las 10', 'Escribir en mi diario | 2026-12-21 | 22:00 | d1'],
  ['Tomar pastilla cada 12 horas durante 7 días', 'Tomar pastilla | 2026-12-22 | 08:00 | d1<2026-12-27', 'Tomar pastilla | 2026-12-21 | 20:00 | d1<2026-12-27'],
  // muletillas
  ['Oye por favor recuérdame que tengo que llamar al plomero mañana', 'Llamar al plomero | 2026-12-22 | ~ | '],
  ['Que no se me olvide comprar el regalo de mi mamá', 'Comprar el regalo de mi mamá | 2026-12-21 | ~ | '],
  ['Agéndame una junta con Laura el viernes a las 12', 'Junta con Laura | 2026-12-25 | 12:00 | '],
  ['Necesito imprimir la tarea para mañana', 'Imprimir la tarea | 2026-12-22 | ~ | '],
  ['Algún día aprender a tocar guitarra', 'Aprender a tocar guitarra |  | ' + ' | '],
];
for(const [text, ...want] of adds) test(text, () => assert.deepEqual(show(text).map(x => x), want));

const T = [
  {id: 'd', title: 'Dentista', date: '2026-12-22', time: '17:00', dur: 30, rep: null}, {id: 'l', title: 'Comprar leche', date: '2026-12-21', time: '18:00', dur: 30, rep: null},
  {id: 'g', title: 'Gym', date: '2026-12-21', time: '19:00', dur: 60, rep: {f: 'w', n: 1, days: [1, 3]}}, {id: 'j', title: 'Junta con Laura', date: '2026-12-23', time: '10:00', dur: 60, rep: null}, {id: 'k', title: 'Junta con Pedro', date: '2026-12-24', time: '12:00', dur: 60, rep: null}];
const cmds = [
  ['Pasa lo del dentista al jueves', {type: 'move', date: '2026-12-24', time: null, id: 'd'}],
  ['Cambia el dentista a las 6', {type: 'move', date: null, time: '18:00', id: 'd'}],
  ['Mueve la junta con Laura para el viernes a las 11', {type: 'move', date: '2026-12-25', time: '11:00', id: 'j'}],
  ['Pospón el dentista media hora', {type: 'shift', min: 30, id: 'd'}],
  ['Adelanta el dentista una hora', {type: 'shift', min: -60, id: 'd'}],
  ['Ya hice lo de la leche', {type: 'done', id: 'l'}],
  ['Ya compré la leche', {type: 'done', id: 'l'}],
  ['Ya me tomé la leche', {type: 'done', id: 'l'}],
  ['Pasa el dentista para mañana a las 7', {type: 'move', date: '2026-12-22', time: '19:00', id: 'd'}],
  ['Terminé el gym', {type: 'done', id: 'g'}],
  ['Ya fui al dentista', {type: 'done', id: 'd'}],
  ['Cancela el dentista', {type: 'delete', ids: ['d']}],
  ['Ya no voy al dentista', {type: 'delete', ids: ['d']}],
  ['Borra todo lo de hoy', {type: 'delete', ids: ['l', 'g'], date: '2026-12-21', confirm: true}],
  ['¿Qué tengo mañana?', {type: 'query', kind: 'range', from: '2026-12-22', to: '2026-12-22', label: 'mañana'}],
  ['Qué hay el viernes', {type: 'query', kind: 'range', from: '2026-12-25', to: '2026-12-25', label: 'viernes 25 de diciembre'}],
  ['Qué tengo esta semana', {type: 'query', kind: 'range', from: '2026-12-21', to: '2026-12-27', label: 'esta semana'}],
  ['Cuándo es el dentista', {type: 'query', kind: 'when', ids: ['d'], ref: 'el dentista'}],
  ['Deshaz eso', {type: 'undo'}],
];
for(const [text, want] of cmds) test(text, () => { const a = show(text, NOW, T); assert.equal(a.length, 1); for(const k in want) assert.deepEqual(a[0][k], want[k], k); });

test('pregunta cuando hay dos posibles', () => { const [a] = show('Cancela la junta', NOW, T); assert.equal(a.type, 'ask'); assert.deepEqual(a.options, ['j', 'k']); });
test('falta el qué: una sola pregunta', () => { const [a] = show('Mañana a las 5'); assert.equal(a.type, 'ask'); assert.equal(show(`llamar a Ana ${a.resume}`)[0], 'Llamar a Ana | 2026-12-22 | 17:00 | '); });
test('no pierde lo que no entiende', () => { assert.equal(show('Ya terminé lo del unicornio', NOW, T)[0].type, 'unknown'); });
test('casi medianoche', () => { const n = new Date(2026, 11, 31, 23, 50);
  assert.equal(show('En media hora apagar la luz', n)[0], 'Apagar la luz | 2027-01-01 | 00:20 | ');
  assert.equal(show('Mañana llamar a Ana a las 5', n)[0], 'Llamar a Ana | 2027-01-01 | 17:00 | ');
  assert.equal(show('Hoy comprar leche', n)[0], 'Comprar leche | 2026-12-31 |  | ');
  assert.equal(show('Brindis hoy a las 12 de la noche', n)[0], 'Brindis | 2027-01-01 | 00:00 | '); });
test('aviso previo, prioridad y duración', () => { const [a] = E.interpret('Examen el jueves de 9 a 11 de la mañana, avísame un día antes, es urgente', {now: NOW}).actions;
  assert.deepEqual([a.task.title, a.task.time, a.task.dur, a.task.lead, a.task.pri, a.task.cat], ['Examen', '09:00', 120, 1440, 2, 'escuela']); });
test('la hora sugerida evita lo ocupado', () => { const day = E.addD(E.ds(NOW), 1), c = [{id: 'c', title: 'Curso', date: day, time: '16:00', dur: 150, rep: null, done: 0}]; const [a] = E.interpret('Mañana comprar leche', {now: NOW, tasks: c}).actions; assert.equal(a.task.suggested, true); assert.ok(E.mins(a.task.time) + 30 <= 960 || E.mins(a.task.time) >= 1110, a.task.time); });
test('choques con alternativa', () => { const c = E.conflict({title: 'X', date: '2026-12-22', time: '17:15', dur: 30}, {now: NOW, tasks: T}); assert.equal(c.title, 'Dentista'); assert.ok(c.alt && c.alt !== '17:00'); });
test('repeticiones: fin de mes, bisiesto, quincena', () => {
  const m = {date: '2027-01-31', rep: {f: 'm', n: 1, day: 31}}; assert.ok(E.occursOn(m, '2027-02-28')); assert.ok(E.occursOn(m, '2027-03-31')); assert.ok(!E.occursOn(m, '2027-03-28'));
  const w = {date: '2026-12-21', rep: {f: 'w', n: 2, days: [1]}}; assert.ok(!E.occursOn(w, '2026-12-28')); assert.ok(E.occursOn(w, '2027-01-04')); });
test('avisos: respetan hechas, aviso previo y posponer', () => { const r = E.reminders([...T, {id: 'x', title: 'X', date: '2026-12-21', time: '12:00', done: 1}], NOW.getTime(), 3, 10); assert.equal(r[0].id, 'l'); assert.equal(new Date(r[0].at).getMinutes(), 50); assert.ok(!r.some(a => a.id === 'x')); assert.equal(r.filter(a => a.id === 'g').length, 2); });
test('racha', () => { const t = {date: '2026-12-18', rep: {f: 'd', n: 1}, doneOn: {'2026-12-19': 1, '2026-12-20': 1}}; assert.equal(E.streak(t, '2026-12-21'), 2); t.doneOn['2026-12-21'] = 1; assert.equal(E.streak(t, '2026-12-21'), 3); });
test('texto raro no truena', () => { for(const s of ['', '   ', '|||', '🎂🎂', 'a las 99', '<img src=x onerror=alert(1)>', 'y y y', '32 de enero', 'x'.repeat(3000)]) E.interpret(s, {now: NOW, tasks: T}); });
test('alarmas: a la hora exacta y sin preguntar qué recordar', () => { const now = new Date(2026, 11, 22, 2, 4), f = s => E.interpret(s, {now, tasks: [], last: []}).actions, k = s => f(s).map(a => a.type === 'add' ? [a.task.title, a.task.date, a.task.time, a.task.lead, !!a.task.alarm] : a.q || a.type);
  assert.deepEqual(k('alarma a las 7 am'), [['Alarma', '2026-12-22', '07:00', 0, true]]); assert.deepEqual(k('Pon una alarma a las 6 y media de la mañana'), [['Alarma', '2026-12-22', '06:30', 0, true]]);
  assert.deepEqual(k('despiértame a las 7'), [['Despertar', '2026-12-22', '07:00', 0, true]]); assert.deepEqual(k('alarma en 20 minutos'), [['Alarma', '2026-12-22', '02:24', 0, true]]);
  assert.deepEqual(k('pon alarmas a las 7 am y a las 8 am'), [['Alarma', '2026-12-22', '07:00', 0, true], ['Alarma', '2026-12-22', '08:00', 0, true]]); assert.deepEqual(k('ponme una alarma mañana a las 7 am para ir al gym'), [['Ir al gym', '2026-12-23', '07:00', 0, true]]);
  assert.deepEqual(k('pon una alarma'), ['¿A qué hora la alarma?']); assert.deepEqual(k('a las 7 am pon una alarma'), [['Alarma', '2026-12-22', '07:00', 0, true]]); assert.equal(f('alarma todos los días a las 7 am')[0].task.rep.f, 'd');
  for(const s of ['revisar la alarma del coche mañana a las 5', 'comprar una alarma para la casa mañana']) assert.equal(f(s)[0].task.alarm, undefined, s); });
test('alarma sin am ni pm: la próxima vez que den esa hora', () => { const h = (s, H, M = 0) => { const t = E.interpret(s, {now: new Date(2026, 11, 22, H, M), tasks: [], last: []}).actions[0].task; return `${t.date.slice(8)} ${t.time}`; };
  assert.equal(h('pon una alarma a las 6 y media', 2, 4), '22 06:30'); assert.equal(h('alarma a las 6 y media', 21), '23 06:30'); assert.equal(h('alarma a las 7', 10), '22 19:00'); assert.equal(h('alarma a las 3', 21), '23 03:00');
  assert.equal(h('alarma a las 7 pm', 2), '22 19:00'); assert.equal(h('alarma a las 7 de la mañana', 10), '23 07:00'); assert.equal(h('alarma a las 18:30', 2), '22 18:30'); assert.equal(h('alarma mañana a las 6', 10), '23 06:00'); assert.equal(h('alarma hoy a las 8', 10), '22 20:00');
  assert.equal(h('alarma a las 12', 23), '23 00:00'); assert.equal(h('alarma todos los días a las 6', 10), '23 06:00'); assert.equal(h('despiértame a las 5', 1), '22 05:00'); });
/* ---------- varias peticiones en una nota ---------- */
const M = (s, o = {}) => E.interpret(s, {now: new Date(2026, 11, 23, 10, 0), tasks: [{id: 'd', title: 'Dentista', date: '2026-12-26', time: '17:00', done: 0, skip: {}, doneOn: {}}], last: [], lists: [{id: 'l', name: 'Súper', items: [{id: 'a', t: 'Leche', done: false}]}], ...o}).actions;
const corto = L => L.map(a => a.type === 'add' ? `${a.task.alarm ? '⏰' : ''}${a.task.title} ${a.task.date.slice(8)}${a.task.suggested ? '' : ' ' + a.task.time}` : a.type === 'list' ? `lista ${a.op} ${a.items.join('+')}` : a.type);
const VARIAS = [
  ['alarma a las 7 am, mañana a las 5 dentista, comprar leche, el viernes pagar la renta, llamar a mamá a las 8 de la noche, junta con Ana el lunes a las 10 en el calendario, recuérdame tomar la pastilla todos los días a las 9, gym martes y jueves a las 7 de la noche, sacar la basura en 20 minutos y estudiar para el examen del viernes',
    ['⏰Alarma 24 07:00', 'Dentista 24 17:00', 'Comprar leche 24', 'Pagar la renta 25', 'Llamar a mamá 23 20:00', 'Junta con Ana 28 10:00', 'Tomar la pastilla 24 09:00', 'Gym 24 19:00', 'Sacar la basura 23 10:20', 'Estudiar para el examen del viernes 23']],
  ['alarma a las 7 am y mañana a las 5 dentista y agrega leche y huevos a la lista del súper', ['⏰Alarma 24 07:00', 'Dentista 24 17:00', 'lista add Leche+Huevos']],
  ['ponme una alarma a las 6 pm y otra a las 6 y media pm y recuérdame llevar la tarea', ['⏰Alarma 23 18:00', '⏰Alarma 23 18:30', 'Llevar la tarea 23']],
  ['mañana a las 9 junta mañana a las 11 dentista', ['Junta 24 09:00', 'Dentista 24 11:00']],
  ['dentista mañana a las 5 junta el lunes a las 10 gym el martes a las 7', ['Dentista 24 17:00', 'Junta 28 10:00', 'Gym 29 07:00']],
  ['el lunes entregar el ensayo el martes examen de química a las 9 el miércoles cita con el dentista a las 4', ['Entregar el ensayo 28', 'Examen de química 29 09:00', 'Cita con el dentista 30 16:00']],
  ['1. pagar el agua 2. llamar a Pedro a las 4 3. comprar croquetas', ['Pagar el agua 23', 'Llamar a Pedro 23 16:00', 'Comprar croquetas 23']],
  ['primero comprar pan segundo lavar el coche tercero pagar la luz mañana', ['Comprar pan 23', 'Lavar el coche 23', 'Pagar la luz 24']],
  ['alarma a las 7 am\ndentista mañana a las 5\ncomprar pan', ['⏰Alarma 24 07:00', 'Dentista 24 17:00', 'Comprar pan 23']],
  ['pon tres alarmas a las 6, 6:15 y 6:30 de la mañana', ['⏰Alarma 24 06:00', '⏰Alarma 24 06:15', '⏰Alarma 24 06:30']],
  ['alarmas de 6 a 7 de la mañana cada 30 minutos', ['⏰Alarma 24 06:00', '⏰Alarma 24 06:30', '⏰Alarma 24 07:00']],
  ['alarma 5 30 am alarma 6 am', ['⏰Alarma 24 05:30', '⏰Alarma 24 06:00']],
  ['necesito que me despiertes a las 6 de la mañana, luego a las 8 desayuno con Luis, después a las 12 junta de equipo', ['⏰Despertar 24 06:00', 'Desayuno con Luis 24 08:00', 'Junta de equipo 24 12:00']],
  ['borra el dentista y pon gym mañana a las 7 y ya compré la leche', ['delete', 'Gym 24 07:00', 'lista check Leche']],
  ['pasa el dentista al lunes, ponme alarma a las 7 am y recuérdame comprar pan', ['move', '⏰Alarma 24 07:00', 'Comprar pan 23']],
  ['llamar a Pedro a las 4 y a Luis a las 5', ['Llamar a Pedro 23 16:00', 'Llamar a Luis 23 17:00']],
  ['alarma a las 7 pm para ir al gym y mañana a las 5 dentista', ['⏰Ir al gym 23 19:00', 'Dentista 24 17:00']],
  ['mañana a las 9 banco\ncomprar pan\nagrega huevo a la lista del súper', ['Banco 24 09:00', 'Comprar pan 24', 'lista add Huevo']],
  ['pon una alarma y mañana dentista a las 5', ['ask', 'Dentista 24 17:00']]];
for(const [s, x] of VARIAS) test(`varias: ${s.slice(0, 60).replace(/\n/g, ' / ')}`, () => assert.deepEqual(corto(M(s)), x));
test('una sola petición no se parte', () => { for(const s of ['comprar tortillas, pan y queso', 'hoy a las 8 de la noche sacar la basura', 'mañana en la tarde a las 5 llamar a Pedro', 'el lunes a las 9 pagar la luz', 'todos los días a las 8 hacer ejercicio', 'cita con el doctor mañana a las 4 en el hospital', 'junta con Ana y Luis el lunes a las 10', 'alarma a las 7 am para ir al gym', 'clase de 9 a 11 mañana', 'cambiar la alarma del coche mañana a las 5', 'gym lunes, miércoles y viernes a las 7', 'cita el lunes a las 5 con el doctor Pérez']) assert.equal(M(s).length, 1, s); });
test('el destino que se pide', () => { const v = s => { const t = M(s)[0].task; return [t.title, t.via]; }; assert.deepEqual(v('agrega al calendario junta con Ana el lunes a las 10'), ['Junta con Ana', 'cal']); assert.deepEqual(v('ponme un recordatorio para llamar al banco mañana a las 11'), ['Llamar al banco', 'rec']); assert.deepEqual(v('comprar un calendario mañana'), ['Comprar un calendario', undefined]); });
test('una nota muy larga se separa rápido', () => { const L = Array.from({length: 30}, (_, i) => `tarea numero ${i} mañana a las ${i % 11 + 1}`).join(', '), t = Date.now(); const n = M(L).length; assert.ok(n >= 28, n); assert.ok(Date.now() - t < 1500, Date.now() - t); });
test('corregir lo último sigue siendo una sola cosa', () => { for(const f of ['no, mejor a las 6', 'mejor el lunes a las 6']){ const L = M(f, {last: ['d']}); assert.equal(L.length, 1, f); assert.equal(L[0].type, 'move', f); } });
