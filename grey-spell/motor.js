/* Grey~Spell — motor sin interfaz: memoria (FSRS-5), comparación de respuestas y pistas.
   Se prueba con: node --test grey-spell/tests/motor.test.mjs */
(function (root) {
'use strict';
const DAY = 864e5;

/* ---------- memoria: FSRS-5 (pesos publicados por defecto, retención objetivo 90 %) ----------
   Ficha: [etapa 0–6, vence, repasos, olvidos, estabilidad en días, dificultad 1–10, último repaso] */
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const dayOf = t => { const d = new Date(t); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };
const stage = s => s < 0.9 ? 0 : s < 3 ? 1 : s < 7 ? 2 : s < 16 ? 3 : s < 35 ? 4 : s < 80 ? 5 : 6;
const D0 = g => cl(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);
/* probabilidad de recordar hoy */
function recall(r, now) { if (!r || !r[4]) return 0; return Math.pow(1 + 19 / 81 * Math.max(0, (now - r[6]) / DAY) / r[4], -0.5); }
function upgrade(r, now) { /* fichas viejas de 4 campos: sus intervalos estaban inflados por repetir en la misma lección */
  if (r.length >= 7) return r;
  const s = [0.4, 1, 2, 4, 6, 8, 10][cl(r[0] | 0, 0, 6)], last = Math.min(now, r[1] - [0.007, 1, 2, 4, 8, 16, 32][cl(r[0] | 0, 0, 6)] * DAY);
  return [stage(s), Math.min(r[1], last + s * DAY), r[2] || 0, r[3] || 0, s, 5, last];
}
/* nota: 0 = solo la viste, 1 = fallo, 2 = la reconociste, 3 = la produjiste, 4 = la produjiste al instante */
function review(rec, g, now) {
  let r = rec ? upgrade(rec, now).slice() : null;
  if (g === 0) return r || [0, now + 6e5, 0, 0, 0.4, 0, now];
  if (!r || !r[5]) { /* primera respuesta de verdad */
    const s = W[g - 1]; return [g === 1 ? 0 : Math.max(1, stage(s)), g === 1 ? now + 3e5 : now + Math.max(1, Math.min(s, 7)) * DAY, 1, g === 1 ? 1 : 0, Math.min(s, 7), D0(g), now];
  }
  const same = dayOf(r[6]) === dayOf(now), R = recall(r, now); let [, , n, lap, S, D] = r;
  if (g === 1) { S = cl(W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)), 0.2, S); lap++; }
  /* repetir el mismo día no alarga la memoria: ese era el error del sistema anterior */
  else if (!same) S = S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] + 0.25 : g === 4 ? W[16] : 1));
  if (!same || g === 1) { D = D - W[6] * (g - 3) * (10 - D) / 9; D = cl(W[7] * D0(4) + (1 - W[7]) * D, 1, 10); }
  S = Math.min(S, 730);
  const due = g === 1 ? now + 3e5 : same ? Math.max(r[1], now + Math.max(1, S) * DAY) : now + Math.max(1, S) * DAY;
  return [g === 1 ? 0 : Math.max(1, stage(S)), due, n + 1, lap, S, D, now];
}

/* ---------- comparar palabra por palabra ---------- */
const plain = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe').replace(/ß/g, 'ss').replace(/[.,!?¿¡;:«»"“”…()]/g, '').trim();
const words = s => String(s).split(/\s+/).filter(w => plain(w));
/* devuelve las palabras de la respuesta correcta con ok = estaba en tu respuesta, en orden */
function diff(mine, right) {
  const a = words(mine).map(plain), B = words(right), b = B.map(plain), n = a.length, m = b.length;
  const T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const hit = new Set(); let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { hit.add(j); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return B.map((w, k) => ({ w, ok: hit.has(k) }));
}
/* parecido 0–1 entre lo que se oyó y la frase */
function similar(heard, right) { const d = diff(heard, right); return d.length ? d.filter(x => x.ok).length / d.length : 0; }

/* ---------- pistas: por qué estuvo mal ---------- */
const FR = [
  [/\b(je|le|la|ne|me|te|se|de|que) [aeiouhéèêàâîôœy]/, a => { const m = a.match(FR[0][0]); return '«' + m[1] + '» pierde su vocal antes de otra vocal: ' + m[1].slice(0, -1) + '’…'; }],
  [/\bde le\b/, () => '«de + le» se junta: du.'], [/\bde les\b/, () => '«de + les» se junta: des.'],
  [/(^|\s)[aà] le\b/, () => '«à + le» se junta: au.'], [/(^|\s)[aà] les\b/, () => '«à + les» se junta: aux.'],
  [/\b(je|tu|il|elle|on|nous|vous|ils|elles) (\S+) pas\b/, () => 'La negación lleva dos partes: ne … pas.', (a, r) => /\b(ne|n')/.test(r) && !/\bn(e\b|')/.test(a)]
];
const PRON = { fr: /^(je|j'|tu|il|elle|on|nous|vous|ils|elles)\b/, de: /^(ich|du|er|sie|es|wir|ihr)\b/, en: /^(i|you|he|she|it|we|they)\b/, sv: /^(jag|du|han|hon|den|det|vi|ni|de)\b/ };
const ARTS = { fr: ['le', 'la', 'un', 'une'], pt: ['o', 'a', 'um', 'uma'], de: ['der', 'die', 'das', 'ein', 'eine'], sv: ['en', 'ett'] };
function hint(lang, mine, right) {
  const low = s => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim(), a = low(mine), r = low(right); if (!a) return '';
  if (lang === 'fr') for (const [re, msg, cond] of FR) if (re.test(a) && !re.test(r) && (!cond || cond(a, r))) return msg(a);
  if (lang === 'fr' && FR[5][2](a, r) && / pas\b/.test(a)) return FR[5][1]();
  const A = words(a).map(plain), B = words(r).map(plain), ar = ARTS[lang];
  if (ar) for (let i = 0; i < B.length - 1; i++) if (ar.includes(B[i])) { const k = A.indexOf(B[i + 1]); if (k > 0 && ar.includes(A[k - 1]) && A[k - 1] !== B[i]) return 'El género cambia el artículo: ' + B[i] + ' ' + words(right)[i + 1].replace(/[.,!?]+$/, '') + '.'; }
  const P = PRON[lang]; if (P && P.test(r) && !P.test(a)) return 'El sujeto no se puede omitir como en español: empieza con «' + r.match(P)[0] + '».';
  if (A.length === B.length && A.slice().sort().join(' ') === B.slice().sort().join(' ') && A.join(' ') !== B.join(' ')) return 'Tienes todas las palabras; solo cambia el orden.';
  return '';
}

/* ---------- glosario: qué significa cada palabra suelta de una frase ----------
   list: [{fr, es}] del curso; base: texto «palabra=significado|…»; forms: pares [forma, significado] ya conjugados */
const lowt = s => String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/^[^\p{L}\d]+|[^\p{L}\d']+$/gu, '');
function glossary(base, list, art, forms) {
  const exact = {}, loose = {}, put = (k, v) => { k = lowt(k); if (!k || !v || /\s/.test(k)) return; if (!exact[k]) exact[k] = v; const p = plain(k); if (!loose[p]) loose[p] = v; };
  (base || '').split('|').forEach(x => { const i = x.indexOf('='); if (i > 0) put(x.slice(0, i).trim(), x.slice(i + 1).trim()); });
  list.forEach(w => put(w.fr.replace(/\([^)]*\)/g, '').trim().toLowerCase().replace(art, ''), w.es));
  (forms || []).forEach(([k, v]) => put(k, v));
  return { exact, loose };
}
/* busca una palabra tal como aparece en la frase: exacta, sin acentos, sin apóstrofo («l'eau») o sin -s de plural */
function gloss(G, tok) {
  const k = lowt(tok); if (!k) return ''; const at = x => G.exact[x] || G.loose[plain(x)] || '';
  if (at(k)) return at(k);
  const m = k.match(/^([\p{L}]{1,2}')(.+)$/u); if (m) { const a = G.exact[m[1]], b = at(m[2]); if (b) return a ? a + ' + ' + b : b; }
  return k.length > 4 && /[sx]$/.test(k) ? at(k.slice(0, -1)) : '';
}

/* ---------- palabra oculta: 2 = en su lugar, 1 = está en otro lugar, 0 = no está ---------- */
const fold = s => [...String(s).toLowerCase()].map(c => (/[а-яё]/.test(c) ? (c === 'ё' ? 'е' : c) : c.normalize('NFD').replace(/[̀-ͯ]/g, ''))).join('');
function guess(try_, target) {
  const a = [...fold(try_)], b = [...fold(target)], out = a.map((c, i) => (c === b[i] ? 2 : 0)), rest = b.filter((c, i) => out[i] !== 2);
  a.forEach((c, i) => { if (out[i]) return; const k = rest.indexOf(c); if (k >= 0) { out[i] = 1; rest.splice(k, 1); } });
  return out;
}

/* ---------- repasos que vencen cada uno de los próximos n días (lo atrasado cae en hoy) ---------- */
function forecast(recs, now, n) {
  const out = Array(n).fill(0), end = new Date(now); end.setHours(24, 0, 0, 0);
  recs.forEach(r => { for (let i = 0, t = new Date(end); i < n; i++, t.setDate(t.getDate() + 1)) if (r[1] < t.getTime()) { out[i]++; return; } });
  return out;
}

/* ---------- habilidades: promedio que olvida poco a poco, para reflejar cómo vas ahora ---------- */
const skillHit = (r, ok) => { const [a, n] = r || [0, 0]; return [a * 0.98 + (ok ? 1 : 0), n * 0.98 + 1]; };

/* ---------- recordatorio diario para el calendario del teléfono (.ics) ---------- */
function ics(hhmm, mins, url, now) {
  const p = n => String(n).padStart(2, '0'), [h, m] = hhmm.split(':').map(Number), d = new Date(now); if (d.getHours() * 60 + d.getMinutes() >= h * 60 + m) d.setDate(d.getDate() + 1);
  const day = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()), st = new Date(now).toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Grey-Spell//Recordatorio//ES', 'BEGIN:VEVENT', 'UID:grey-spell-diario@lukoffmon.github.io', 'DTSTAMP:' + st, 'DTSTART:' + day + 'T' + p(h) + p(m) + '00', 'DURATION:PT' + mins + 'M', 'RRULE:FREQ=DAILY', 'SUMMARY:Grey~Spell: tu trayecto de hoy', 'DESCRIPTION:' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Tu trayecto te espera', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
/* tabla para Anki u hojas de cálculo: tabuladores, sin saltos de línea; un «=» inicial no debe leerse como fórmula */
const tsv = rows => rows.map(r => r.map(c => String(c == null ? '' : c).replace(/[\t\r\n]+/g, ' ').replace(/^([=+@])/, "'$1")).join('\t')).join('\n') + '\n';
root.GSM = { glossary, gloss, fold, guess, forecast, skillHit, ics, tsv, review, recall, upgrade, stage, diff, similar, hint, plain, words, DAY };
if (typeof module !== 'undefined') module.exports = root.GSM;
})(typeof window !== 'undefined' ? window : globalThis);
