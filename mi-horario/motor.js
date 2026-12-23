/* Motor de Mi Horario Escolar: interpreta texto y calendarios, y arma el plan de estudio.
   Son funciones puras (sin pantalla ni almacenamiento) para poder probarlas con: node --test mi-horario/tests/motor.test.mjs */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.Motor = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const MIN = 60000, DAY = 86400000;
    const pad = n => String(n).padStart(2, '0');
    // Quita acentos sin cambiar el largo del texto (así los índices sirven en el original)
    const norm = s => Array.from(String(s ?? '')).map(c => { const n = c.normalize('NFD')[0].toLowerCase(); return n.length === c.length ? n : c; }).join('');
    const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
    const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
    const hhmm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
    const localInput = d => `${dateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

    const DAYS = { domingo: 0, dom: 0, lunes: 1, lun: 1, martes: 2, mar: 2, miercoles: 3, mie: 3, jueves: 4, jue: 4, viernes: 5, vie: 5, sabado: 6, sab: 6 };
    const DAY_FULL = 'domingo|lunes|martes|miercoles|jueves|viernes|sabado';
    const DAY_ANY = DAY_FULL + '|dom|lun|mar|mie|jue|vie|sab';
    const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const MONTH_RE = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sept|sep|set|oct|nov|dic';
    const monthOf = s => s.startsWith('set') ? 8 : MONTHS.indexOf(s.slice(0, 3));
    const NUMS = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, diez: 10 };

    function validDate(y, m, d) { const x = new Date(y, m, d, 12); return x.getMonth() === m && x.getDate() === d ? x : null; }
    // Sin año: el más cercano; si ya pasó hace más de 2 meses, es del año que viene
    function guessYear(m, d, now) {
        let x = validDate(now.getFullYear(), m, d);
        if (x && now - x > 60 * DAY) x = validDate(now.getFullYear() + 1, m, d);
        else if (x && x - now > 300 * DAY) x = validDate(now.getFullYear() - 1, m, d);
        return x;
    }
    // Busca una fecha en el texto (ya normalizado). Devuelve { date, a, b } con el tramo que ocupa
    function findDate(t, now) {
        const hit = (re, fn) => { const m = re.exec(t); if (!m) return null; const date = fn(m); return date ? { date, a: m.index, b: m.index + m[0].length } : null; };
        const wd = `(?:(?:${DAY_ANY})\\.?,?\\s+)?`, pre = '(?:(?:para|antes del?|entrega|vence|hasta)\\s+)?(?:el\\s+|la\\s+)?';
        return hit(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/, m => validDate(+m[1], +m[2] - 1, +m[3]))
            || hit(new RegExp(`\\b${pre}${wd}(\\d{1,2})(?:\\s+de)?\\s+(${MONTH_RE})\\b\\.?(?:\\s*(?:,|del?)?\\s*(20\\d{2})\\b)?`), m => m[3] ? validDate(+m[3], monthOf(m[2]), +m[1]) : guessYear(monthOf(m[2]), +m[1], now))
            || hit(new RegExp(`\\b${pre}${wd}(\\d{1,2})[/](\\d{1,2})(?:[/](\\d{4}|\\d{2}))?\\b`), m => m[3] ? validDate(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]) : guessYear(+m[2] - 1, +m[1], now))
            || hit(/\b(\d{1,2})-(\d{1,2})-(20\d{2})\b/, m => validDate(+m[3], +m[2] - 1, +m[1]))
            || hit(new RegExp(`\\b${pre}pasado\\s+manana\\b`), () => addDays(now, 2))
            || hit(new RegExp(`\\b(?:para\\s+)?(?:hoy|esta\\s+noche)\\b`), () => new Date(now))
            || hit(/(?<!\bla\s)(?<!\bla )\b(?:para\s+)?manana\b/, () => addDays(now, 1))
            || hit(/\b(?:en|dentro de)\s+(\d{1,2}|una?|dos|tres|cuatro|cinco|seis|siete|ocho|diez)\s+(dias?|semanas?)\b/, m => addDays(now, (NUMS[m[1]] || +m[1]) * (m[2][0] === 's' ? 7 : 1)))
            || hit(new RegExp(`\\b${pre}(?:proximo\\s+|este\\s+)?(${DAY_FULL})(\\s+(?:de la )?(?:proxima|siguiente|que viene|proximo)(?:\\s+semana)?)?\\b`), m => {
                let n = (DAYS[m[1]] - now.getDay() + 7) % 7 || 7;
                if (m[2] && /semana/.test(m[2])) { const mon = addDays(now, 7 - ((now.getDay() + 6) % 7)); return addDays(mon, (DAYS[m[1]] + 6) % 7); }
                return addDays(now, n);
            });
    }
    // Busca una hora. Sin am/pm: de 1 a 6 se entiende tarde, lo demás tal cual
    function findTime(t) {
        const pre = '(?:(?:a|antes de|hasta|para)\\s+)?(?:las?\\s+)?', mer = '(a\\.?\\s?m\\b\\.?|p\\.?\\s?m\\b\\.?|(?:de|en|por) la (?:manana|tarde|noche)|del dia)';
        const conv = (h, m, x) => {
            h = +h; m = +(m || 0); if (h > 23 || m > 59) return null;
            if (x) { const pm = /^p|tarde|noche/.test(x); if (pm && h < 12) h += 12; if (!pm && h === 12 && !/dia/.test(x)) h = 0; }
            else if (h >= 1 && h <= 6) h += 12;
            return h * 60 + m;
        };
        const tries = [
            [new RegExp(`\\b${pre}(\\d{1,2})(?::(\\d{2}))?\\s*${mer}`), m => conv(m[1], m[2], m[3])],
            [new RegExp(`\\b${pre}(\\d{1,2}):(\\d{2})(?:\\s*(?:hrs?|h)\\b\\.?)?`), m => (m[1].length === 2 ? (+m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null) : conv(m[1], m[2]))],
            [/\b(?:a|antes de|hasta) las?\s+(\d{1,2})(?:\s*(?:hrs?|h|horas)\b\.?)?(?!\s*(?:\/|dias|de [a-z]+))/, m => conv(m[1], 0)],
            [/\b(?:al?\s+)?medio\s?dia\b/, () => 720], [/\b(?:a\s+)?(?:la\s+)?media\s?noche\b/, () => 1439]
        ];
        for (const [re, fn] of tries) { const m = re.exec(t); if (m) { const min = fn(m); if (min !== null) return { min, a: m.index, b: m.index + m[0].length }; } }
        return null;
    }

    const STOP = new Set(['de', 'la', 'el', 'y', 'en', 'a', 'los', 'las', 'del', 'para', 'nivel', 'basico', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'paraescolares']);
    const tokens = s => norm(s).split(/[^a-z0-9ñ]+/).filter(w => w.length > 2 && !STOP.has(w));
    // Reconoce la materia aunque venga abreviada («calc», «admin», «redes»). Si hay empate, no adivina
    function matchSubject(text, subjects) {
        const t = ' ' + norm(text).replace(/[^a-z0-9ñ]+/g, ' ') + ' ', words = tokens(text);
        const exact = subjects.filter(s => norm(s).trim() && t.includes(' ' + norm(s).replace(/[^a-z0-9ñ]+/g, ' ').trim() + ' ')).sort((a, b) => b.length - a.length)[0];
        if (exact) return exact;
        let best = '', score = 0, tie = false;
        subjects.forEach(s => {
            const tk = tokens(s); let n = 0;
            tk.forEach((w, i) => { if (words.some(x => x === w || (x.length >= 4 && w.startsWith(x)))) n += i === 0 ? 3 : 2; });
            if (n > score) { best = s; score = n; tie = false; } else if (n && n === score) tie = true;
        });
        return tie ? '' : best;
    }

    function cut(text, spans) {
        spans.filter(Boolean).sort((x, y) => y.a - x.a).forEach(s => { text = text.slice(0, s.a) + ' ' + text.slice(s.b); });
        let prev;
        text = text.replace(/\s+/g, ' ');
        do { prev = text; text = text.trim().replace(/^[\s,;:·•*–—-]+|[\s,;:·•*–—-]+$/g, '').replace(/^(?:entregar?:?\s+(?=\d)|tarea:\s*)/i, '').replace(/\s+(?:para|el|la|a|las|antes de|vence|entrega|de|del|hasta|y)$/i, ''); } while (text !== prev);
        return text;
    }
    // «Ensayo de filosofía viernes 10 pm» → tarea con materia, fecha y hora
    function parseQuick(text, now = new Date(), subjects = []) {
        const raw = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 400);
        if (!raw) return null;
        const t = norm(raw), d = findDate(t, now);
        const masked = d ? t.slice(0, d.a) + ' '.repeat(d.b - d.a) + t.slice(d.b) : t;
        const tm = findTime(masked);
        let title = cut(raw, [d, tm]);
        const isExam = /^(?:el\s+)?(?:examen|parcial|extraordinario|quiz)\b/.test(norm(title));
        const kind = /\baleks\b/.test(t) ? 'aleks' : /\bmoodle\b/.test(t) ? 'moodle' : 'otra';
        const high = /\b(urgente|importante)\b|!{2,}/.test(t);
        title = title.replace(/\s*\b(?:en|por)\s+moodle\b/i, '').replace(/\s*!{2,}/g, '').replace(/\s*\(?\burgente\b\)?/i, '').trim();
        if (title) title = title[0].toUpperCase() + title.slice(1);
        const base = d ? d.date : tm ? new Date(now) : addDays(now, 7);
        let min = tm ? tm.min : 23 * 60 + 59;
        const day = !d && tm && min <= now.getHours() * 60 + now.getMinutes() ? addDays(base, 1) : base;
        return { type: isExam ? 'exam' : 'task', title: title.slice(0, 200), subject: matchSubject(raw, subjects), kind, priority: high ? 2 : 0,
            date: dateKey(day), time: hhmm(min), hasDate: !!d, hasTime: !!tm };
    }

    const NOISE = /^(?:agregar (?:entrega|envio)|anadir envio|realizar cuestionario|vencida?|atrasada?|ver actividad|ir a la actividad|pendientes?|tareas?|entregas?|actividades?)\s*:?$/;
    // Lista de entregas: una por renglón, o pegada de la línea de tiempo de Moodle (fecha, hora, título, materia)
    function parseList(text, now = new Date(), subjects = []) {
        const out = []; let ctxDate = null, ctxTime = null, last = null;
        String(text ?? '').split(/\r?\n/).forEach(line => {
            const raw = line.replace(/\t+/g, ' · ').replace(/^[\s•*\-–—▪◦☐✓]+/, '').replace(/^\d{1,2}[.)]\s+/, '')
                .replace(/\s+(?:est[aá] en fecha de entrega|is due)\.?\s*$/i, '').trim();
            if (!raw) return;
            const t = norm(raw);
            if (NOISE.test(t)) return;
            const d = findDate(t, now), masked = d ? t.slice(0, d.a) + ' '.repeat(d.b - d.a) + t.slice(d.b) : t, tm = findTime(masked);
            const rest = cut(raw, [d, tm]);
            if (!rest || /^(?:vence|entrega|fecha de entrega|cierra)$/.test(norm(rest))) {
                if (d) { ctxDate = d.date; ctxTime = null; if (last && !last.hasDate) { last.date = dateKey(d.date); last.hasDate = true; if (tm) { last.time = hhmm(tm.min); last.hasTime = true; } ctxDate = null; return; } }
                if (tm) ctxTime = tm.min;
                return;
            }
            // Renglón que solo dice la materia (Moodle lo pone debajo del título)
            const bare = norm(rest.split('·')[0]).replace(/\(.*?\)/g, '').trim(), subj = subjects.find(s => norm(s) === bare);
            if (subj && last && !last.own && !d && !tm) { last.subject = subj; last.own = true; return; }
            const q = parseQuick(raw, now, subjects);
            if (!q.title) return;
            if (!d && ctxDate) { q.date = dateKey(ctxDate); q.hasDate = true; }
            if (!tm && ctxTime !== null) { q.time = hhmm(ctxTime); q.hasTime = true; }
            ctxTime = null; out.push(q); last = q;
        });
        return out.map(({ own, ...q }) => q);
    }

    // ---- Horario de clases ----
    // «7-9», «07:00 a 09:00», «7:00–9:00», «1:00 pm - 3:00 pm». En un horario escolar, de 1 a 6 es tarde
    const RANGE = /(?:de\s+)?(?:las?\s+)?\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.\s?m\.|p\.\s?m\.)?(?:\s*(?:hrs?|h)\.?)?\s*(?:-|–|—|a(?:\s+las?)?|hasta(?:\s+las?)?)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am\b|pm\b|a\.\s?m\.|p\.\s?m\.)?(?:\s*(?:hrs?|h)\b\.?)?/;
    function findRange(t) {
        const m = RANGE.exec(t); if (!m) return null;
        const f = (h, mi, x) => { h = +h; mi = +(mi || 0); if (h > 24 || mi > 59) return null; if (x) { if (x[0] === 'p' && h < 12) h += 12; if (x[0] === 'a' && h === 12) h = 0; } else if (h >= 1 && h <= 6) h += 12; return h * 60 + mi; };
        let a = f(m[1], m[2], m[3]), b = f(m[4], m[5], m[6]);
        if (a === null || b === null) return null;
        if (!m[6] && b <= a && b + 720 < 1440) b += 720;
        if (b <= a || b - a > 480 || b >= 1440) return null;
        return { start: a, end: b, a: m.index, b: m.index + m[0].length };
    }
    function findDays(t) {
        const re = new RegExp(`\\b(${DAY_ANY})\\b\\.?`, 'g'), hits = [];
        for (let m; (m = re.exec(t));) hits.push({ d: DAYS[m[1]], a: m.index, b: m.index + m[0].length });
        if (hits.length === 2 && /^\s*a\s*$/.test(t.slice(hits[0].b, hits[1].a)) && hits[1].d > hits[0].d) {
            const list = []; for (let d = hits[0].d; d <= hits[1].d; d++) list.push(d);
            return { days: list, a: hits[0].a, b: hits[1].b };
        }
        // Solo el primer grupo seguido («lunes, miércoles y viernes»)
        const grp = hits.slice(0, 1);
        for (let i = 1; i < hits.length; i++) { if (/^\s*(?:,|y|e|\/|-|&)*\s*(?:y\s*)?$/.test(t.slice(grp[grp.length - 1].b, hits[i].a))) grp.push(hits[i]); else break; }
        return grp.length ? { days: [...new Set(grp.map(h => h.d))], a: grp[0].a, b: grp[grp.length - 1].b } : null;
    }
    // Aula: «aula 411B», «(411B)», «salón 12», «lab 3» o un código suelto al final
    function splitRoom(s) {
        s = s.replace(/\s+/g, ' ').trim();
        let m = /[\s,(·|-]*\b(?:aula|sal[oó]n|sala)\.?:?\s+([A-Za-z0-9][\w-]{0,12})\)?/i.exec(s) || /[\s,(·|-]*\b(lab(?:oratorio)?\.?\s+[A-Za-z0-9-]{1,10})\)?/i.exec(s)
            || /\s*[([]([A-Za-z]{0,3}-?\d{1,4}-?[A-Za-z]{0,2})[)\]]/.exec(s) || /[\s,·|-]+((?:[A-Za-z]{1,2}-?)?\d{2,4}[A-Za-z]?)$/.exec(s);
        const room = m ? m[1].trim() : '';
        const subject = (m ? s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length) : s).replace(/\s+/g, ' ').replace(/^[\s,;:·•|*–—-]+|[\s,;:·•|*–—(-]+$/g, '').trim();
        return { subject: subject.slice(0, 80), room: room.slice(0, 30) };
    }
    // Une bloques seguidos de la misma materia (7-8 y 8-9 → 7-9)
    function mergeClasses(list) {
        const out = [];
        [...list].sort((a, b) => a.day - b.day || a.start - b.start).forEach(c => {
            const p = out.find(x => x.day === c.day && x.end === c.start && norm(x.subject) === norm(c.subject) && (x.room === c.room || !c.room || !x.room));
            if (p) { p.end = c.end; p.room = p.room || c.room; }
            else if (!out.some(x => x.day === c.day && x.start === c.start && norm(x.subject) === norm(c.subject))) out.push({ ...c });
        });
        return out.map(c => ({ ...c, start: hhmm(c.start), end: hhmm(c.end) }));
    }
    function parseTable(rows) {
        const h = rows.findIndex(r => r.filter(c => new RegExp(`^(${DAY_ANY})\\.?$`).test(norm(c).trim())).length >= 2);
        if (h < 0) return null;
        const cols = rows[h].map(c => DAYS[norm(c).trim().replace('.', '')]), out = [];
        rows.slice(h + 1).forEach(r => {
            const i = r.findIndex(c => findRange(norm(c))); if (i < 0) return;
            const rg = findRange(norm(r[i]));
            r.forEach((c, j) => {
                if (j === i || cols[j] === undefined || !c.trim() || /^(?:receso|descanso|libre|-+|—)$/.test(norm(c).trim())) return;
                const x = splitRoom(c); if (x.subject) out.push({ day: cols[j], start: rg.start, end: rg.end, ...x });
            });
        });
        return out;
    }
    function parseSchedule(text) {
        const src = String(text ?? '').replace(/\r/g, '');
        const sep = /\t/.test(src) ? '\t' : /\|/.test(src) ? '|' : null;
        if (sep) {
            const rows = src.split('\n').map(l => (sep === '|' ? l.replace(/^\s*\||\|\s*$/g, '') : l).split(sep).map(c => c.trim()));
            const tb = parseTable(rows);
            if (tb && tb.length) return mergeClasses(tb);
        }
        const out = []; let day = null, pending = '';
        src.split('\n').forEach(line => {
            const raw = line.replace(/[\t|]+/g, ' ').trim(); if (!raw) return;
            const t = norm(raw), r = findRange(t), masked = r ? t.slice(0, r.a) + ' '.repeat(r.b - r.a) + t.slice(r.b) : t, d = findDays(masked);
            if (!r) {
                const rest = d ? cut(raw, [d]) : raw;
                if (d && !rest) { day = d.days; pending = ''; } else if (!d) pending = raw; // la materia puede venir sola antes de sus horas
                return;
            }
            const days = d ? d.days : day;
            let x = splitRoom(cut(raw, [r, d]));
            if (!x.subject && pending) x = { ...splitRoom(pending), room: x.room || splitRoom(pending).room };
            if (!days || !x.subject || /^(?:receso|descanso|libre)$/.test(norm(x.subject))) return;
            days.forEach(k => out.push({ day: k, start: r.start, end: r.end, ...x }));
        });
        return mergeClasses(out);
    }

    // ---- Calendarios .ics (Moodle, Google, Outlook) ----
    function parseICS(text) {
        const lines = String(text ?? '').replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n'), events = [];
        const un = s => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
        const when = (v, p) => {
            const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(v); if (!m) return null;
            if (!m[4]) return { d: new Date(+m[1], +m[2] - 1, +m[3], 0, 0), allDay: true };
            return { d: m[7] ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]), allDay: false };
        };
        let e = null, depth = 0;
        lines.forEach(l => {
            if (/^BEGIN:VEVENT/i.test(l)) { e = {}; depth = 0; return; }
            if (!e) return;
            if (/^BEGIN:/i.test(l)) { depth++; return; }
            if (/^END:VEVENT/i.test(l)) { if (e.title && e.start) events.push(e); e = null; return; }
            if (/^END:/i.test(l)) { depth--; return; }
            if (depth) return;
            const m = /^([A-Z-]+)((?:;(?:[^":]|"[^"]*")*)?):(.*)$/i.exec(l); if (!m) return;
            const k = m[1].toUpperCase(), v = m[3];
            if (k === 'SUMMARY') e.title = un(v); else if (k === 'DESCRIPTION') e.notes = un(v); else if (k === 'CATEGORIES') e.category = un(v);
            else if (k === 'LOCATION') e.room = un(v); else if (k === 'URL') e.url = v.trim(); else if (k === 'UID') e.uid = v.trim(); else if (k === 'RRULE') e.rrule = v.toUpperCase();
            else if (k === 'DTSTART') { const w = when(v); if (w) { e.start = w.d; e.allDay = w.allDay; } } else if (k === 'DTEND') { const w = when(v); if (w) e.end = w.d; }
        });
        return events;
    }
    const BY = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
    // Convierte los eventos en clases (los que se repiten cada semana), exámenes y tareas
    function icsToItems(events, subjects = []) {
        const out = { classes: [], items: [] }, cls = [];
        events.forEach(e => {
            const end = e.end && e.end > e.start ? e.end : e.start;
            if (e.rrule && /FREQ=WEEKLY/.test(e.rrule) && !e.allDay) {
                const by = /BYDAY=([A-Z,]+)/.exec(e.rrule), days = by ? by[1].split(',').map(x => BY[x]).filter(x => x !== undefined) : [e.start.getDay()];
                const s = e.start.getHours() * 60 + e.start.getMinutes(), f = Math.min(1439, s + Math.round((end - e.start) / MIN));
                if (f > s) days.forEach(day => cls.push({ day, start: s, end: f, subject: e.title.slice(0, 80), room: (e.room || '').replace(/^aula\s+/i, '').slice(0, 30) }));
                return;
            }
            let title = e.title;
            if (/\b(?:abre|se abre|opens|comienza)$/i.test(title) || /^(?:apertura|inicio) de\b/i.test(title)) return; // Moodle también manda cuándo abre
            title = title.replace(/\s+(?:est[aá] en fecha de entrega|vence|cierra|se cierra|is due|closes)$/i, '').replace(/^(?:vencimiento|fecha de entrega|cierre) de\s+/i, '').replace(/^📌\s*entrega:\s*/i, '').replace(/^[«"“](.*)[»"”]$/, '$1').trim();
            const exam = /^(?:📝\s*)?(?:examen|parcial)\b/i.test(title), at = exam ? e.start : (e.allDay ? new Date(e.start.getFullYear(), e.start.getMonth(), e.start.getDate(), 23, 59) : end);
            const link = (e.url || (/https?:\/\/[^\s<>"]+/.exec(e.notes || '') || [''])[0]);
            const cat = (e.category || '').trim();
            out.items.push({ type: exam ? 'exam' : 'task', title: title.slice(0, 200), subject: (cat && (matchSubject(cat, subjects) || cat.slice(0, 80))) || matchSubject(title, subjects),
                kind: /\baleks\b/i.test(title) ? 'aleks' : /moodle/i.test((e.uid || '') + link) || cat ? 'moodle' : 'otra', priority: 0, link, date: dateKey(at), time: hhmm(at.getHours() * 60 + at.getMinutes()),
                end: exam && end > e.start ? hhmm(end.getHours() * 60 + end.getMinutes()) : '', hasDate: true, hasTime: !e.allDay });
        });
        out.classes = mergeClasses(cls);
        return out;
    }

    // ---- Plan de estudio ----
    /* items: [{ id, type: 'task'|'exam', min, due, opens, priority }] (tiempos en ms)
       opts: { now, days, session, max, rest, window(date) → [desde, hasta] en minutos o null, busy(date) → [[a, b]…] en minutos } */
    function buildPlan(items, opts) {
        const { now, days = 14, session = 45, max = 120, rest = 10 } = opts;
        const cal = [];
        for (let i = 0; i < days; i++) {
            const date = addDays(now, i), w = opts.window(date); if (!w) { cal.push(null); continue; }
            const base = new Date(date); base.setHours(0, 0, 0, 0);
            const from = i === 0 ? Math.max(w[0], Math.ceil((now.getHours() * 60 + now.getMinutes() + 5) / 15) * 15) : w[0];
            cal.push({ key: dateKey(date), base: base.getTime(), from, to: w[1], used: 0, taken: (opts.busy ? opts.busy(date) : []).map(x => [...x]) });
        }
        const blocks = [];
        // Primer hueco del día donde cabe el bloque, después de que abre y antes de que vence
        const place = (day, it, min) => {
            if (!day || day.used + min > max) return false;
            const lo = Math.max(day.from, Math.ceil(((it.opens || 0) - day.base) / MIN)), hi = Math.min(day.to, Math.floor((it.due - day.base) / MIN));
            let s = lo; const busy = day.taken.sort((a, b) => a[0] - b[0]);
            for (const [a, b] of busy) { if (s + min <= a) break; if (b > s) s = b; }
            if (s + min > hi) return false;
            const e = s + min; day.taken.push([s, e + rest]); day.used += min;
            blocks.push({ ref: it.id, type: it.type, date: day.key, start: hhmm(s), min });
            return true;
        };
        const left = new Map(items.map(i => [i.id, Math.max(0, Math.round(i.min))]));
        const piece = n => n <= session * 1.34 ? n : session;
        // Exámenes: una sesión por día, de la víspera hacia atrás (repaso espaciado)
        items.filter(i => i.type === 'exam').sort((a, b) => a.due - b.due).forEach(it => {
            for (let i = cal.length - 1; i >= 0 && left.get(it.id) > 0; i--) {
                if (!cal[i] || cal[i].base + DAY > new Date(it.due).setHours(0, 0, 0, 0) + 12 * 3600000) continue;
                const p = piece(left.get(it.id)); if (place(cal[i], it, p)) left.set(it.id, left.get(it.id) - p);
            }
        });
        // Tareas: primero lo que vence antes; si empatan, lo más importante
        items.filter(i => i.type !== 'exam').sort((a, b) => a.due - b.due || (b.priority || 0) - (a.priority || 0)).forEach(it => {
            for (let i = 0; i < cal.length && left.get(it.id) > 0; i++) {
                for (;;) { const n = left.get(it.id); if (n <= 0) break; const p = piece(n); if (!place(cal[i], it, p)) break; left.set(it.id, n - p); }
            }
        });
        blocks.sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
        return { blocks, missing: items.filter(i => left.get(i.id) > 0).map(i => ({ id: i.id, min: left.get(i.id) })) };
    }
    // Qué conviene hacer primero: urgencia, tiempo que falta de trabajo e importancia
    function rankTasks(list, now = Date.now()) {
        const score = t => { const h = Math.max(0.5, (t.due - now) / 3600000), work = Math.max(0.25, (t.min || 60) / 60); return work / h * 10 + (t.priority || 0) * 0.6 + (h < 24 ? 3 : h < 72 ? 1 : 0); };
        return list.filter(t => t.due > now && (t.opens || 0) <= now).map(t => ({ ...t, score: score(t) })).sort((a, b) => b.score - a.score || a.due - b.due);
    }

    return { norm, dateKey, fromKey, addDays, hhmm, toMin, localInput, matchSubject, parseQuick, parseList, parseSchedule, parseICS, icsToItems, buildPlan, rankTasks };
});
