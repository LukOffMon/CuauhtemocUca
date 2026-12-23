import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const M = createRequire(import.meta.url)('../motor.js');
// Lunes 26 de octubre de 2026, 15:30
const now = new Date(2026, 9, 26, 15, 30);
const S = ['Filosofía', 'Redes Computacionales', 'Diseño y Creación de Videojuegos', 'Cálculo Diferencial', 'Fundamentos de la Investigación', 'Francés - Nivel 1 - Básico', 'Desarrollo Personal y Profesional', 'Ecología', 'Administración', 'Innovación y Creatividad V'];

test('captura rápida: frases como las escribe un alumno', () => {
    const casos = [
        ['Ensayo de filosofía viernes 10 pm', 'Ensayo de filosofía', 'Filosofía', '2026-10-30', '22:00'],
        ['mapa conceptual de ecología mañana', 'Mapa conceptual de ecología', 'Ecología', '2026-10-27', '23:59'],
        ['3.2 Análisis de caso filosofía 8 de noviembre 22:59', '3.2 Análisis de caso filosofía', 'Filosofía', '2026-11-08', '22:59'],
        ['guía de cálculo para el jueves a las 5', 'Guía de cálculo', 'Cálculo Diferencial', '2026-10-29', '17:00'],
        ['práctica de redes 30/10', 'Práctica de redes', 'Redes Computacionales', '2026-10-30', '23:59'],
        ['exposición admin el lunes 2 de noviembre a las 1:00 pm', 'Exposición admin', 'Administración', '2026-11-02', '13:00'],
        ['prototipo videojuegos en 2 semanas', 'Prototipo videojuegos', 'Diseño y Creación de Videojuegos', '2026-11-09', '23:59'],
        ['leer capítulo 3 hoy a las 9 de la noche', 'Leer capítulo 3', '', '2026-10-26', '21:00'],
        ['resumen pasado mañana', 'Resumen', '', '2026-10-28', '23:59'],
        ['reporte miércoles de la próxima semana', 'Reporte', '', '2026-11-04', '23:59'],
        ['ensayo 15 de enero', 'Ensayo', '', '2027-01-15', '23:59'],
        ['trabajo final 2026-11-20', 'Trabajo final', '', '2026-11-20', '23:59']
    ];
    casos.forEach(([t, title, subject, date, time]) => { const q = M.parseQuick(t, now, S); assert.deepEqual([q.title, q.subject, q.date, q.time], [title, subject, date, time], t); });
});
test('captura: examen, ALEKS, prioridad y sin fecha', () => {
    assert.equal(M.parseQuick('Examen de cálculo martes 13:00', now, S).type, 'exam');
    assert.equal(M.parseQuick('estudiar para el examen de cálculo martes', now, S).type, 'task');
    assert.equal(M.parseQuick('ALEKS tarea 12 domingo', now, S).kind, 'aleks');
    assert.equal(M.parseQuick('ensayo urgente mañana', now, S).priority, 2);
    const q = M.parseQuick('comprar cartulina', now, S); assert.equal(q.hasDate, false); assert.equal(q.date, '2026-11-02');
    assert.equal(M.parseQuick('   ', now, S), null);
    assert.equal(M.parseQuick('algo a las 8 am', now, S).date, '2026-10-27', 'la hora ya pasó: es mañana');
});
test('la «mañana» de una hora no se toma como fecha', () => {
    const q = M.parseQuick('exposición viernes a las 9 de la mañana', now, S);
    assert.deepEqual([q.title, q.date, q.time], ['Exposición', '2026-10-30', '09:00']);
});
test('materia: abreviada sí, empate no', () => {
    assert.equal(M.matchSubject('admin 3.1', S), 'Administración');
    assert.equal(M.matchSubject('fundamentos', S), 'Fundamentos de la Investigación');
    assert.equal(M.matchSubject('historia', S), '');
    assert.equal(M.matchSubject('lab', ['Física I', 'Física II']), '');
    assert.equal(M.matchSubject('fisica', ['Física I', 'Física II']), '');
});
test('lista de entregas por renglón', () => {
    const r = M.parseList('Entregas:\n- 3.1 Mapa conceptual, Filosofía, 1 de noviembre 22:59\n- Reporte de redes viernes\n\n2) Ensayo ecología 5/11', now, S);
    assert.deepEqual(r.map(x => [x.title, x.subject, x.date]), [['3.1 Mapa conceptual, Filosofía', 'Filosofía', '2026-11-01'], ['Reporte de redes', 'Redes Computacionales', '2026-10-30'], ['Ensayo ecología', 'Ecología', '2026-11-05']]);
});
test('lista pegada de la línea de tiempo de Moodle', () => {
    const r = M.parseList('domingo, 1 de noviembre de 2026\n22:59\n3.1 Reconoce tus fortalezas personales está en fecha de entrega\nDesarrollo Personal y Profesional\nAgregar entrega\n22:59\n3.1 Mapa conceptual\nFilosofía\nAgregar entrega\ndomingo, 8 de noviembre de 2026\n22:59\n3.2 Línea del tiempo\nEcología', now, S);
    assert.deepEqual(r.map(x => [x.title, x.subject, x.date, x.time]), [
        ['3.1 Reconoce tus fortalezas personales', 'Desarrollo Personal y Profesional', '2026-11-01', '22:59'],
        ['3.1 Mapa conceptual', 'Filosofía', '2026-11-01', '22:59'], ['3.2 Línea del tiempo', 'Ecología', '2026-11-08', '22:59']]);
});
test('horario por días', () => {
    const r = M.parseSchedule('LUNES\n07:00-09:00 Filosofía 411B\n9-10 Redes Computacionales (411B)\n10:40 a 11:30 Receso\n1 a 3 Cálculo Diferencial aula 411B\n\nMartes:\n7:00 – 9:00 Francés 409B');
    assert.deepEqual(r, [
        { day: 1, start: '07:00', end: '09:00', subject: 'Filosofía', room: '411B' }, { day: 1, start: '09:00', end: '10:00', subject: 'Redes Computacionales', room: '411B' },
        { day: 1, start: '13:00', end: '15:00', subject: 'Cálculo Diferencial', room: '411B' }, { day: 2, start: '07:00', end: '09:00', subject: 'Francés', room: '409B' }]);
});
test('horario por renglón con varios días', () => {
    const r = M.parseSchedule('Física II lunes, miércoles y viernes 7:00-8:00 salón 12\nInglés de lunes a jueves 11 a 12\nQuímica\nMartes 12:00 pm - 2:00 pm lab 3');
    assert.deepEqual(r.filter(c => c.subject === 'Física II').map(c => c.day), [1, 3, 5]);
    assert.deepEqual(r.filter(c => /^Inglés/.test(c.subject)).map(c => c.day), [1, 2, 3, 4]);
    assert.deepEqual(r.find(c => c.subject === 'Química'), { day: 2, start: '12:00', end: '14:00', subject: 'Química', room: 'lab 3' });
    assert.equal(r.find(c => c.subject === 'Física II').room, '12');
});
test('horario en tabla (Excel, Word o Markdown) y une horas seguidas', () => {
    const t = 'Hora\tLunes\tMartes\tMiércoles\n7:00-8:00\tFilosofía 411B\tEcología\t\n8:00-9:00\tFilosofía 411B\tReceso\tHistoria';
    const r = M.parseSchedule(t);
    assert.deepEqual(r, [{ day: 1, start: '07:00', end: '09:00', subject: 'Filosofía', room: '411B' }, { day: 2, start: '07:00', end: '08:00', subject: 'Ecología', room: '' }, { day: 3, start: '08:00', end: '09:00', subject: 'Historia', room: '' }]);
    assert.equal(M.parseSchedule('| Hora | Lunes | Martes |\n|---|---|---|\n| 7-9 | Arte | Música |').length, 2);
});
test('texto que no es horario no inventa clases', () => { assert.deepEqual(M.parseSchedule('hola\nesto no es nada\n'), []); });
test('.ics de Moodle', () => {
    const ics = 'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:123@moodle.prepa.mx\r\nSUMMARY:3.1 Mapa conceptual\\, Modernidad está en\r\n  fecha de entrega\r\nCATEGORIES:FILOSOFÍA\r\nDTSTART:20261102T045900Z\r\nDTEND:20261102T045900Z\r\nBEGIN:VALARM\r\nDESCRIPTION:x\r\nEND:VALARM\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nSUMMARY:Cuestionario 1 abre\r\nDTSTART:20261102T045900Z\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nSUMMARY:Física\r\nDTSTART;TZID=America/Mexico_City:20261102T070000\r\nDTEND;TZID=America/Mexico_City:20261102T090000\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE\r\nLOCATION:Aula 12\r\nEND:VEVENT\r\nEND:VCALENDAR';
    const r = M.icsToItems(M.parseICS(ics), S), d = new Date(Date.UTC(2026, 10, 2, 4, 59));
    assert.equal(r.items.length, 1);
    assert.deepEqual([r.items[0].title, r.items[0].subject, r.items[0].kind, r.items[0].date + 'T' + r.items[0].time], ['3.1 Mapa conceptual, Modernidad', 'Filosofía', 'moodle', M.localInput(d)]);
    assert.deepEqual(r.classes, [{ day: 1, start: '07:00', end: '09:00', subject: 'Física', room: '12' }, { day: 3, start: '07:00', end: '09:00', subject: 'Física', room: '12' }]);
});

const at = (d, h, m = 0) => new Date(2026, 9, d, h, m).getTime();
const base = { now, days: 14, session: 45, max: 120, rest: 10, window: () => [17 * 60, 21 * 60] };
test('plan: respeta apertura, vencimiento, máximo diario y no se encima', () => {
    const items = [{ id: 'a', type: 'task', min: 90, due: at(27, 22), opens: 0 }, { id: 'b', type: 'task', min: 180, due: at(30, 22), opens: at(28, 0) }, { id: 'c', type: 'exam', min: 135, due: at(30, 7), opens: 0 }];
    const { blocks, missing } = M.buildPlan(items, { ...base, busy: () => [[17 * 60, 18 * 60]] });
    assert.deepEqual(missing, []);
    const day = {};
    blocks.forEach(b => { const s = M.toMin(b.start), it = items.find(i => i.id === b.ref), t = M.fromKey(b.date); t.setHours(0, s, 0, 0);
        assert.ok(t >= it.opens && +t + b.min * 60000 <= it.due, JSON.stringify(b)); assert.ok(s >= 18 * 60 && s + b.min <= 21 * 60);
        (day[b.date] = day[b.date] || []).push([s, s + b.min]); });
    Object.values(day).forEach(l => { assert.ok(l.reduce((a, [x, y]) => a + y - x, 0) <= 120); l.sort((a, b) => a[0] - b[0]).forEach((x, i) => i && assert.ok(x[0] >= l[i - 1][1])); });
    ['a', 'b', 'c'].forEach(id => assert.equal(blocks.filter(b => b.ref === id).reduce((a, b) => a + b.min, 0), items.find(i => i.id === id).min));
    assert.equal(new Set(blocks.filter(b => b.ref === 'c').map(b => b.date)).size, 3, 'examen: un repaso por día');
    assert.ok(blocks.filter(b => b.ref === 'c').every(b => b.date < '2026-10-30'));
});
test('plan: avisa lo que no cabe en vez de esconderlo', () => {
    const { blocks, missing } = M.buildPlan([{ id: 'x', type: 'task', min: 600, due: at(27, 20), opens: 0 }], base);
    assert.equal(blocks.reduce((a, b) => a + b.min, 0) + missing[0].min, 600);
});
test('plan: sin horas disponibles no truena', () => { const r = M.buildPlan([{ id: 'x', type: 'task', min: 60, due: at(28, 20) }], { ...base, window: () => null }); assert.deepEqual([r.blocks.length, r.missing.length], [0, 1]); });
test('orden: lo urgente y largo primero; lo vencido o cerrado no aparece', () => {
    const r = M.rankTasks([{ id: 'lejos', due: at(26, 15) + 9 * 864e5, min: 60 }, { id: 'ya', due: at(26, 22), min: 60 }, { id: 'venc', due: at(25, 1), min: 60 }, { id: 'cerrada', due: at(30, 1), opens: at(28, 1), min: 60 }], +now);
    assert.deepEqual(r.map(x => x.id), ['ya', 'lejos']);
});
