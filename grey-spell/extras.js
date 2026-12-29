/* Grey~Spell — pantallas y herramientas que se apoyan en app.js: plano de la red, diccionario, fichas, glosas,
   tarjetas, palabra oculta, radio, habilidades y avisos. app.js lo arranca con GSX(A); A trae sus utilidades. */
window.GSX = function (A) {
'use strict';
const { $, $$, esc, fmt, pick, shuffle, ico, dkey, norm, deacc, GSM, LV, LVNAME, NODES, PER_LEVEL, WMAP, SMAP, say, modal, closeModal, toast, save, mascot, CS, CD, M, L } = A;
const S = () => A.S, LS = () => A.LS, DAY = 864e5;
const btn = (label, attr, cls = '') => '<button class="btn ' + cls + '" ' + attr + '>' + label + '</button>';
const closeB = btn('Cerrar', 'data-act="closemodal"', 'ghost');
const download = (name, type, text) => { const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([text], { type })); l.download = name; document.body.appendChild(l); l.click(); setTimeout(() => { URL.revokeObjectURL(l.href); l.remove(); }, 1500); };

/* ================= glosas: toca una palabra y ve qué significa ================= */
const ART = { fr: /^(le |la |les |l'|un |une |se |s'|des )/, pt: /^(o|a|os|as|um|uma) /, sv: /^(en|ett|att) /, ru: /^$/, de: /^(der|die|das|ein|eine) /, en: /^(the|a|an|to) / };
const GL = {};
function glos() {
  const id = S().cur; if (GL[id]) return GL[id];
  const U = CD().units, fm = [];
  if (id === 'fr') U.forEach(u => u.verbs.forEach(v => { const inf = v.inf.replace(/^(se |s')/, ''), f = A.forms(inf), es = (v.es || '').split('/')[0] + ' (' + v.inf + ')'; [f.pres, f.imp, f.fut, f.cond, f.subj, [f.pp, f.pp + 'e', f.pp + 's']].forEach(a => a.forEach(x => fm.push([x, es]))); }));
  return GL[id] = GSM.glossary((window.GS.GLOSAS || {})[id], U.flatMap(u => u.words), ART[id], fm);
}
function meaning(tok) {
  const G = glos(), r = GSM.gloss(G, tok); if (r) return r;
  if (S().cur === 'en') { const k = GSM.plain(tok); for (const x of [k.replace(/ing$/, ''), k.replace(/ing$/, 'e'), k.replace(/ed$/, ''), k.replace(/d$/, ''), k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, '')]) if (x !== k && x.length > 2) { const m = GSM.gloss(G, x); if (m) return m; } }
  return '';
}
const canGloss = () => !(LS() && LS().ctx && (LS().ctx.exam || LS().ctx.type === 'place'));
function glossHTML(text) {
  if (!canGloss()) return esc(text);
  return String(text).replace(/ ([?!;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').split(' ').map(t => meaning(t) ? '<button class="gl" data-gl="' + esc(t) + '">' + esc(t) + '</button>' : esc(t)).join(' ');
}
function hideTip() { const t = $('#gtip'); if (t) t.remove(); }
function showTip(el) {
  hideTip(); const w = el.dataset.gl, t = document.createElement('div'); t.id = 'gtip'; t.setAttribute('role', 'status'); t.innerHTML = '<b>' + esc(w.replace(/[.,!?¿¡;:«»…\u00a0]/g, '')) + '</b> ' + esc(meaning(w)); document.body.appendChild(t);
  const r = el.getBoundingClientRect(), b = t.getBoundingClientRect(); t.style.left = Math.max(10, Math.min(innerWidth - b.width - 10, r.left + r.width / 2 - b.width / 2)) + 'px'; t.style.top = (r.top - b.height - 8 > 6 ? r.top - b.height - 8 : r.bottom + 8) + 'px';
  if (S().set.auto) say(w);
}
document.addEventListener('scroll', hideTip, true);

/* ================= palabras propias ================= */
function regMine() { const id = S().cur; (CS().mine || []).forEach(m => { WMAP[m.id] = { id: m.id, c: id, u: m.u, fr: m.fr, es: m.es, alts: m.es.split('/').map(x => x.trim()).filter(Boolean), em: '', gender: null, g: 0, own: 1 }; }); }
const addSheet = (fr = '') => modal('<h2>Agregar palabra</h2><p>Entra a tus repasos como cualquier otra.</p><label class="fld">En ' + L() + '<input type="text" id="mfr" maxlength="80" lang="' + M().voice + '" autocapitalize="off" value="' + esc(fr) + '"></label><label class="fld">En español<input type="text" id="mes" maxlength="80" placeholder="Separa con / si hay varias"></label><p class="err" id="merr" hidden></p><div class="row-btn">' + closeB + btn('Agregar', 'data-act="addword"') + '</div>', () => setTimeout(() => { const x = $('#mfr'); if (x) x.focus(); }, 60));
function addWord() {
  const fr = $('#mfr').value.trim().replace(/\s+/g, ' '), es = $('#mes').value.trim().replace(/\s+/g, ' '), err = $('#merr');
  const dup = fr && allWords().find(w => norm(w.fr) === norm(fr));
  if (!norm(fr) || !norm(es) || dup) { err.hidden = false; err.textContent = dup ? '«' + dup.fr + '» ya está en el diccionario: ' + dup.es + '.' : 'Escribe la palabra y su significado.'; return; }
  const m = { id: S().cur + ':m:' + Date.now(), u: A.current()[0], fr, es }; CS().mine.push(m); regMine(); CS().words[m.id] = GSM.review(null, 0, Date.now()); save(); closeModal(); A.render(); toast('checkc', 'Agregaste ' + fr, 'Te la preguntaré en tu próximo repaso');
}

/* ================= diccionario ================= */
let dTab = 'vistas', dQ = '', dN = 60;
const allWords = () => CD().units.flatMap(u => u.words).concat((CS().mine || []).map(m => WMAP[m.id]).filter(Boolean));
const str = id => (CS().words[id] ? CS().words[id][0] : -1);
const strHTML = s => '<span class="str" aria-label="Memoria ' + Math.max(0, s) + ' de 6">' + Array.from({ length: 6 }, (_, k) => '<i class="' + (k < s ? 'on' : '') + '"></i>').join('') + '</span>';
const hay = w => w.h || (w.h = deacc(norm(w.fr + ' ' + w.alts.join(' '))) + (M().cyr ? ' ' + A.translit(norm(w.fr)) : ''));
function dictList() {
  const q = deacc(norm(dQ)), C = CS(); let l = allWords();
  if (q) l = l.filter(w => hay(w).includes(q)).sort((a, b) => (hay(a).split(' ').includes(q) ? 0 : 1) - (hay(b).split(' ').includes(q) ? 0 : 1));
  else if (dTab === 'vistas') l = l.filter(w => C.words[w.id]).sort((a, b) => str(a.id) - str(b.id)); else if (dTab === 'fav') l = l.filter(w => C.fav[w.id]); else if (dTab === 'mias') l = l.filter(w => w.own);
  return l;
}
function dictRows() {
  const l = dictList(), none = dQ ? '<p>No encontré «' + esc(dQ) + '».</p>' + btn('Agregarla a mis palabras', 'data-act="addsheet"', 'sm') : { vistas: 'Aún no ves palabras. Empieza tu primera lección.', fav: 'Abre una palabra y toca Guardar para tenerla aquí.', mias: 'Agrega las palabras que encuentres en series, canciones o la calle.', todo: '' }[dTab];
  return (l.slice(0, dN).map(w => '<button class="wrow" data-word="' + w.id + '"><b>' + (w.em ? w.em + ' ' : '') + esc(w.fr) + '</b><span>' + esc(w.es) + '</span>' + (CS().words[w.id] ? strHTML(str(w.id)) : '<small>' + (w.own ? 'Mía' : CD().units[w.u].lv) + '</small>') + '</button>').join('') || '<div class="empty"><div class="em">' + mascot({ mood: 'think' }) + '</div>' + none + '</div>') + (l.length > dN ? '<button class="wmore" data-act="dmore">Mostrar más (' + fmt(l.length - dN) + ')</button>' : '');
}
function viewPalabras() {
  const n = allWords().length;
  return '<div class="sec-h"><div><h2>Diccionario</h2><p>' + fmt(n) + ' palabras de ' + L() + '. Has visto ' + fmt(Object.keys(CS().words).filter(id => WMAP[id]).length) + '.</p></div></div><input class="search" id="wsearch" type="search" value="' + esc(dQ) + '" placeholder="Buscar en ' + L() + ' o español" aria-label="Buscar en el diccionario"><div class="seg big-seg mt" role="group" aria-label="Filtrar">' + [['vistas', 'Vistas'], ['fav', 'Guardadas'], ['mias', 'Mías'], ['todo', 'Todas']].map(([k, t]) => '<button data-dtab="' + k + '" aria-pressed="' + (dTab === k) + '">' + t + '</button>').join('') + '</div><div class="wlist" id="wlist">' + dictRows() + '</div><div class="row-btn">' + btn('Agregar palabra', 'data-act="addsheet"', 'ghost sm') + btn('Exportar a Anki', 'data-act="anki"', 'ghost sm') + '</div>';
}
function mountPalabras() { const i = $('#wsearch'); if (i) i.addEventListener('input', () => { dQ = i.value.trim(); dN = 60; $('#wlist').innerHTML = dictRows(); }); }
function anki() { const ids = Object.keys(CS().words).filter(id => WMAP[id]); if (!ids.length) { toast('alert', 'Aún no hay palabras para exportar', 'Se exportan las que ya viste'); return; } download('grey-spell-' + S().cur + '.txt', 'text/tab-separated-values', GSM.tsv(ids.map(id => { const w = WMAP[id], ex = examples(w)[0]; return [w.fr, w.alts.join(', '), ex ? ex.fr : '', ex ? ex.es : '']; }))); toast('down', ids.length + ' palabras exportadas', 'En Anki: Archivo, Importar'); }

/* ---- ficha de una palabra ---- */
function examples(w) { const core = norm(w.fr).replace(ART[S().cur], ''), re = ' ' + core + ' ', U = CD().units, from = [U[w.u], ...U]; const out = [], seen = new Set(); for (const u of from) for (const s of u.sents) { if (out.length >= 3) return out; if (!seen.has(s.id) && (' ' + norm(s.fr).replace(/'/g, "' ") + ' ').includes(re)) { seen.add(s.id); out.push(s); } } return out; }
const when = t => { const d = Math.ceil((t - Date.now()) / DAY); return t <= Date.now() ? 'hoy' : d <= 1 ? 'mañana' : d < 30 ? 'en ' + d + ' días' : 'en ' + Math.round(d / 30) + (Math.round(d / 30) === 1 ? ' mes' : ' meses'); };
function wordSheet(id) {
  const w = WMAP[id]; if (!w) return; const r = CS().words[id], fav = CS().fav[id], ex = examples(w), v = S().cur === 'fr' && A.canConj(w.fr) && trusted(w.fr);
  modal('<div class="wcard">' + (w.em ? '<div class="em">' + w.em + '</div>' : '') + '<div class="bline">' + A.sayBtn(w.fr) + '<h2>' + esc(w.fr) + '</h2>' + A.sayBtn(w.fr, true) + '</div>' + (M().cyr ? '<p class="sub">' + esc(A.translit(norm(w.fr))) + '</p>' : '') + '<p class="w-es">' + esc(w.alts.join(', ')) + (w.gender != null ? ' <small>(' + (M().gl || ['masculino', 'femenino'])[w.gender] + ')</small>' : '') + '</p></div>' +
    '<dl class="facts"><div><dt>Memoria</dt><dd>' + (r ? strHTML(r[0]) : 'Aún no la ves') + '</dd></div>' + (r && r[5] ? '<div><dt>La recordarías hoy</dt><dd>' + Math.round(GSM.recall(r, Date.now()) * 100) + ' %</dd></div>' : '') + (r ? '<div><dt>Próximo repaso</dt><dd>' + when(r[1]) + '</dd></div>' : '') + '<div><dt>' + (w.own ? 'Origen' : 'Unidad') + '</dt><dd>' + (w.own ? 'La agregaste tú' : (w.u + 1) + ', ' + esc(CD().units[w.u].t)) + '</dd></div></dl>' +
    (ex.length ? '<h3 class="mt">En frases</h3><div class="wlist">' + ex.map(s => '<button class="wrow two" data-say="' + esc(s.fr) + '"><b>' + esc(s.fr) + '</b><span>' + esc(s.es) + '</span></button>').join('') + '</div>' : '') +
    '<div class="row-btn">' + btn(ico('star') + (fav ? 'Quitar de guardadas' : 'Guardar'), 'data-act="fav" data-id="' + id + '"', 'ghost sm') + (v ? btn('Conjugar', 'data-act="conjv" data-v="' + esc(w.fr) + '"', 'ghost sm') : '') + (r && r[0] >= 5 ? '' : btn('Ya me la sé', 'data-act="known" data-id="' + id + '"', 'ghost sm')) + (w.own ? btn('Eliminar', 'data-act="delword" data-id="' + id + '"', 'ghost sm danger') : '') + '</div><div class="row-btn">' + btn('Cerrar', 'data-act="closemodal"') + '</div>');
}

/* ================= conjugador francés: solo verbos de los que estamos seguros ================= */
let courseVerbs = null;
const verbs = () => courseVerbs || (courseVerbs = new Map(A.course('fr').units.flatMap(u => u.verbs.map(v => [v.inf, v.es])).concat(Object.keys(A.IRR).map(k => [k, ''])).reverse()));
function trusted(inf) { const b = inf.replace(/^(se |s')/, ''); if (A.IRR[b] || A.PREF[b] || verbs().has(inf) || verbs().has(b)) return A.canConj(inf); return /[^\s]{2,}er$/.test(b) && !/\s/.test(b) && !/(e|é)[^aeiouyéèê]+er$/.test(b) && !/yer$/.test(b); }
const CT = ['pres', 'pc', 'imp', 'fut', 'fp', 'cond', 'subj', 'pqp'];
function conjSheet(inf = '', t = 'pres') {
  inf = inf.trim().toLowerCase().replace(/’/g, "'"); const known = [...verbs().keys()], hit = known.find(v => v === inf) || known.find(v => deacc(v) === deacc(inf)), v = hit || inf, ok = v && trusted(v), es = verbs().get(v);
  modal('<h2>Conjugador</h2><label class="fld">Verbo en infinitivo<input type="text" id="cjv" list="cjl" autocapitalize="off" autocomplete="off" spellcheck="false" value="' + esc(v) + '" placeholder="parler, finir, être"></label><datalist id="cjl">' + known.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' +
    (ok ? '<p>' + (es ? esc(es) : '') + '</p><div class="chips-w tenses">' + CT.map(k => '<button class="chipb" data-act="conjv" data-v="' + esc(v) + '" data-t="' + k + '" aria-pressed="' + (k === t) + '">' + esc(A.TN[k].replace(/ \(.*/, '')) + '</button>').join('') + '</div><div class="wlist">' + [0, 1, 2, 3, 4, 5].map(p => { const f = A.conj(v, t, p, false); return '<button class="wrow one" data-say="' + esc(f) + '"><b>' + esc(f) + '</b></button>'; }).join('') + '</div>' : v ? '<p class="err">No tengo «' + esc(v) + '» con seguridad, y prefiero no inventarte una forma. Prueba con: ' + known.slice(0, 5).map(esc).join(', ') + '.</p>' : '') +
    '<div class="row-btn">' + closeB + btn('Conjugar', 'data-act="conjgo"') + '</div>', () => { const i = $('#cjv'); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); conjSheet(i.value); } }); });
}

/* ================= plano de la red: las 48 unidades como un mapa de metro ================= */
const GX = [50, 137, 223, 310], ROW = 104, HEAD = 52, BLOCK = HEAD + ROW * 2 + 18;
function mapView() {
  const U = CD().units, [cu] = A.current(), H = BLOCK * 6; let bg = '', dim = '', lines = '', html = '';
  LV.forEach((lv, k) => {
    const y0 = k * BLOCK, y1 = y0 + HEAD + 16, y2 = y1 + ROW, col = 'var(--' + lv + ')', us = U.filter(x => x.lv === lv), dn = us.filter(x => A.unitDone(x.i)).length;
    bg += '<rect x="0" y="' + (y0 + 3) + '" width="360" height="' + (BLOCK - 6) + '" rx="10" fill="' + col + '" opacity=".08"/>';
    const d = 'M' + (k ? 18 : 50) + ' ' + (k ? y0 - 20 : y1) + (k ? ' V' + (y1 - 14) + ' Q18 ' + y1 + ' 32 ' + y1 : '') + ' H328 Q344 ' + y1 + ' 344 ' + (y1 + 16) + ' V' + (y2 - 16) + ' Q344 ' + y2 + ' 328 ' + y2 + ' H32 Q18 ' + y2 + ' 18 ' + (y2 + 14) + ' V' + (y0 + BLOCK - 20);
    const pos = Math.max(0, Math.min(8, cu - k * 8)), frac = cu >= (k + 1) * 8 || dn === 8 ? 1 : cu < k * 8 ? 0 : -1;
    dim += '<path d="' + d + '" stroke="' + col + '" opacity=".28"/>';
    if (frac === 1) lines += '<path d="' + d + '" stroke="' + col + '"/>';
    else if (frac < 0) { const x = pos < 4 ? GX[pos] : GX[7 - pos], a = 'M' + (k ? 18 : 50) + ' ' + (k ? y0 - 20 : y1) + (k ? ' V' + (y1 - 14) + ' Q18 ' + y1 + ' 32 ' + y1 : ''); lines += '<path d="' + a + (pos < 4 ? ' H' + x : ' H328 Q344 ' + y1 + ' 344 ' + (y1 + 16) + ' V' + (y2 - 16) + ' Q344 ' + y2 + ' 328 ' + y2 + ' H' + x) + '" stroke="' + col + '"/>'; }
    const at = (x, y) => 'left:' + x / 3.6 + '%;top:' + y / H * 100 + '%';
    html += '<div class="mz" style="' + at(12, y0 + 12) + ';--lv:' + col + '"><span class="bul">' + lv + '</span><b>' + LVNAME[lv] + '</b><small>' + dn + ' de ' + us.length + '</small></div>';
    us.forEach((x, j) => { const px = j < 4 ? GX[j] : GX[7 - j], py = j < 4 ? y1 : y2, now = x.i === cu, st = now ? 'now' : A.unitDone(x.i) ? 'done' : A.unitAvail(x.i) ? 'open' : 'lock'; html += '<button class="ms ' + st + '" data-st="' + x.i + '" style="' + at(px, py) + ';--lv:' + col + '" aria-label="Unidad ' + (x.i + 1) + ', ' + esc(x.t) + ', ' + esc(x.es) + '. ' + { now: 'Estás aquí', done: 'Terminada', open: 'Abierta', lock: 'Bloqueada' }[st] + '">' + (now ? '<span class="m-here">' + mascot({ mood: 'happy', anim: 'idle' }) + '</span>' : '') + '<i class="dot">' + (st === 'done' ? ico('check') : '') + '</i><b lang="' + M().voice + '" style="--l:' + Math.max(...x.t.split(/[\s-]/).map(p => p.length)) + '">' + esc(x.t) + '</b></button>'; });
    const got = CS().cert[lv], ok = A.levelDone(lv); html += '<button class="mc' + (got ? ' got' : '') + '" style="' + at(18, y0 + BLOCK - 20) + ';--lv:' + col + '" ' + (ok ? 'data-cert="' + lv + '"' : 'data-act="certlock" data-lv="' + lv + '"') + ' aria-label="Certificación ' + lv + (got ? ', aprobada' : ok ? ', disponible' : ', bloqueada') + '">' + ico(got ? 'check' : 'cert') + '</button>';
  });
  return '<div class="plano"><svg viewBox="0 0 360 ' + H + '" aria-hidden="true">' + bg + '<g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' + dim + lines + '</g></svg>' + html + '</div>';
}
function unitSheet(u) { const x = CD().units[u], [cu, ci] = A.current(); if (!A.unitAvail(u)) return A.openJump(u); modal('<h2>' + esc(x.t) + '</h2><p>Unidad ' + (u + 1) + '. ' + esc(x.es) + '</p><div class="in-sheet" style="--lv:' + A.lvColor(x.lv) + '">' + A.nodesHTML(x, u, cu, ci) + '</div><div class="row-btn">' + closeB + '</div>'); }

/* ================= tarjetas ================= */
function cardItems(ids) { return ids.map((id, i) => ({ t: 'card', w: WMAP[id], rev: i % 2 === 1, key: 'ca' + id })); }
function cardLesson() {
  const W = CS().words, now = Date.now(), seen = Object.keys(W).filter(id => WMAP[id]), due = seen.filter(id => W[id][1] <= now), fav = Object.keys(CS().fav).filter(id => WMAP[id]);
  const rest = seen.filter(id => !due.includes(id)).sort((a, b) => GSM.recall(W[a], now) - GSM.recall(W[b], now)); let ids = [...new Set(due.concat(fav, rest))].slice(0, 20);
  if (ids.length < 6) ids = ids.concat(CD().units[A.current()[0]].words.map(w => w.id).filter(id => !ids.includes(id)).slice(0, 10 - ids.length));
  return cardItems(shuffle(ids));
}
const ivl = g => { const it = LS().cur, r = GSM.review(CS().words[it.w.id], g, Date.now()), d = Math.round((r[1] - Date.now()) / DAY); return d < 1 ? 'en un rato' : d === 1 ? '1 día' : d < 30 ? d + ' días' : Math.round(d / 30) + ' m'; };
function renderCard(it) {
  const w = it.w, fr = '<div class="big" lang="' + M().voice + '">' + esc(w.fr) + '</div>';
  $('#lbody').innerHTML = '<h2 class="l-q">' + (it.rev ? '¿Cómo se dice?' : '¿Qué significa?') + '</h2><div class="fcard" id="fcard"><div class="f-a">' + (it.rev ? (w.em ? '<div class="em">' + w.em + '</div>' : '') + '<div class="big">' + esc(w.alts.join(', ')) + '</div>' : '<div class="bline">' + A.sayBtn(w.fr) + fr + '</div>') + '</div><div class="f-b" hidden>' + (it.rev ? '<div class="bline">' + A.sayBtn(w.fr) + fr + '</div>' : (w.em ? '<div class="em">' + w.em + '</div>' : '') + '<div class="intro-es">' + esc(w.alts.join(', ')) + '</div>') + (M().cyr ? '<div class="sub">' + esc(A.translit(norm(w.fr))) + '</div>' : '') + (examples(w)[0] ? '<p class="sub">' + esc(examples(w)[0].fr) + '</p>' : '') + '</div></div>';
  $('#lfoot').className = 'l-foot'; $('#lfoot').innerHTML = '<div class="f-in"><div class="f-btns wide">' + btn('Ver respuesta', 'data-act="cardflip"') + '</div></div>'; if (!it.rev && S().set.auto) setTimeout(() => LS() && LS().cur === it && say(w.fr), 240);
  let x0 = null; const c = $('#fcard'); c.addEventListener('pointerdown', e => { x0 = e.clientX; }); c.addEventListener('pointerup', e => { const dx = x0 == null ? 0 : e.clientX - x0; x0 = null; if (e.target.closest('button')) return; if (c.classList.contains('on')) { if (dx > 70) cardGrade(3); else if (dx < -70) cardGrade(1); } else flip(); });
}
function flip() {
  const it = LS() && LS().cur; if (!it || it.t !== 'card' || $('#fcard').classList.contains('on')) return; $('#fcard').classList.add('on'); $('#fcard .f-b').hidden = false; if (it.rev) say(it.w.fr);
  $('#lfoot').innerHTML = '<div class="f-in"><p class="sub small swipe">Desliza a la derecha si la sabías, a la izquierda si no.</p><div class="f-btns four">' + [[1, 'No la sabía', 'bad'], [2, 'Difícil', 'ghost'], [3, 'Bien', ''], [4, 'Fácil', 'ok']].map(([g, t, c]) => btn('<span>' + t + '<small>' + ivl(g) + '</small></span>', 'data-act="cardg" data-g="' + g + '"', c)).join('') + '</div></div>'; const b = $('[data-g="3"]'); if (b) b.focus({ preventScroll: true });
}
function cardGrade(g) {
  const l = LS(), it = l && l.cur; if (!it || it.t !== 'card' || !$('#fcard.on')) return; const ok = g > 1, C = CS(); A.tick(); l.graded++; C.ex++; S().st.ex++; A.touchWord(it.w.id, ok, g);
  if (ok) { l.ok++; l.combo++; l.maxCombo = Math.max(l.maxCombo, l.combo); C.ok++; S().st.ok++; l.step++; A.dropMistake('w', it.w.id); A.SFX.ok(); } else { l.combo = 0; A.addMistake('w', it.w.id); A.miss('w', it.w.id); A.SFX.bad(); if (!l.again.has(it.key)) { l.again.add(it.key); l.queue.push(it); } else l.step++; }
  save(); A.next();
}

/* ================= confusiones: pares que tú mezclas ================= */
function noteConf(a, b) { if (!a || !b || a.id === b.id || a.alts.some(x => b.alts.map(norm).includes(norm(x)))) return; const k = [a.id, b.id].sort().join('|'), c = CS().conf; c[k] = Math.min(4, (c[k] || 0) + 2); }
const confs = () => Object.entries(CS().conf || {}).map(([k, n]) => [k, n, ...k.split('|').map(id => WMAP[id])]).filter(x => x[2] && x[3]).sort((a, b) => b[1] - a[1]);
function confItems() { const out = []; confs().slice(0, 8).forEach(([k, , a, b]) => [a, b].forEach((w, i) => { const v = i ? a : b, d = Math.random() < 0.5; out.push(d ? { t: 'choice', kind: 'Traduce', q: '¿Cuál es «' + w.es + '»?', opts: shuffle([w.fr, v.fr]), optSay: true, ans: w.fr, wid: [w.id], cf: k, reveal: v.fr + ' = ' + v.es, key: 'cf' + w.id + v.id } : { t: 'choice', kind: 'Traduce', q: '¿Qué significa?', big: w.fr, audio: w.fr, opts: shuffle([w.es, v.es]), ans: w.es, wid: [w.id], cf: k, reveal: v.fr + ' = ' + v.es, key: 'cf' + w.id + v.id }); })); return shuffle(out); }
function confDone(k) { const c = CS().conf; if (c[k] && --c[k] <= 0) delete c[k]; }

/* ================= habilidades y recomendación ================= */
const SK = { lee: ['Entender', 'mono', 'lectura'], oir: ['Escuchar', 'escucha', 'escucha'], esc: ['Escribir', 'traducir', 'pen'], hab: ['Hablar', 'sombra', 'habla'], gra: ['Gramática', null, 'gram'] };
const skillOf = it => it.t === 'pairs' ? null : it.t === 'speak' || it.t === 'role' ? 'hab' : it.listen ? 'oir' : it.conj || ['Completa', 'Gramática', 'Género'].includes(it.kind) ? 'gra' : ['type', 'tiles', 'table'].includes(it.t) && it.lang !== 'es' && it.lang !== 'num' ? 'esc' : 'lee';
function track(it, ok) { const k = skillOf(it); if (k) CS().sk[k] = GSM.skillHit(CS().sk[k], ok); }
const skPct = k => { const r = CS().sk[k]; return r && r[1] >= 5 ? Math.round(r[0] / r[1] * 100) : null; };
function skillsCard() { return '<div class="card mt"><h3>Tus habilidades</h3><p class="sub">Aciertos en tus respuestas recientes.</p><div class="skills">' + Object.entries(SK).map(([k, [n, , ic]]) => { const p = skPct(k); return '<div class="sk">' + ico(ic) + '<span>' + n + '</span><div class="bar"><i style="width:' + (p || 0) + '%"></i></div><b>' + (p == null ? '<small>Faltan datos</small>' : p + ' %') + '</b></div>'; }).join('') + '</div></div>'; }
function advice() {
  const due = A.dueCount(), cf = confs().length, fr = S().cur === 'fr'; if (due >= 15) return ['srs', 'Repaso inteligente', 'Tienes ' + due + ' por repasar. Es lo que más rinde hoy.', 'brain'];
  const low = Object.keys(SK).map(k => [k, skPct(k)]).filter(x => x[1] != null && x[1] < 85).sort((a, b) => a[1] - b[1])[0];
  if (low) { const [n, m, ic] = SK[low[0]]; return [low[0] === 'gra' ? (fr ? 'conj' : 'errores') : m, { lee: 'Modo Mono', oir: 'Oído fino', esc: 'Traducir frases', hab: 'Leer en voz alta', gra: fr ? 'Conjugador' : 'Tus errores' }[low[0]], n + ' es donde más fallas: ' + low[1] + ' % de aciertos.', ic]; }
  if (cf >= 3) return ['conf', 'Tus confusiones', 'Hay ' + cf + ' pares que sueles mezclar.', 'swap'];
  return due ? ['srs', 'Repaso inteligente', due + (due === 1 ? ' tarjeta te espera.' : ' te esperan hoy.'), 'brain'] : ['reto', 'Reto del día', 'Vas al corriente. Sube la dificultad.', 'sparkle'];
}
function coachCard() { const [m, t, d, ic] = advice(); return '<button class="coach" data-prac="' + m + '"><span class="co-m">' + mascot({ mood: 'happy', anim: 'idle' }) + '</span><span class="pt"><small>' + A.PET() + ' te recomienda</small><b>' + t + '</b><small>' + d + '</small></span>' + ico(ic) + '</button>'; }

/* ================= progreso: la semana y los repasos que vienen ================= */
function weekCard() {
  const sum = from => { let ms = 0, d = 0, w = 0; for (let i = from; i < from + 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); const r = S().days[dkey(x)]; if (r && (r.ms || r.l)) { ms += r.ms || 0; d++; } w += (r && r.w) || 0; } return { m: Math.round(ms / 6e4), d, w }; }, a = sum(0), b = sum(7), df = a.m - b.m;
  return '<div class="card mt"><h3>Tus últimos 7 días</h3><p class="wk-l">' + (!a.m && !b.m ? 'Tu primera semana empieza con un trayecto.' : !b.m ? 'Llevas ' + a.m + ' minutos en ' + a.d + (a.d === 1 ? ' día.' : ' días.') : df === 0 ? 'Igual que la semana anterior: ' + a.m + ' minutos.' : Math.abs(df) + (df > 0 ? ' minutos más' : ' minutos menos') + ' que los 7 días anteriores.') + '</p><table class="wk"><tr><td></td><th scope="col">Estos 7</th><th scope="col">Anteriores</th></tr>' + [['Minutos', 'm'], ['Días con práctica', 'd'], ['Palabras aprendidas', 'w']].map(([t, k]) => '<tr><th scope="row">' + t + '</th><td><b>' + a[k] + '</b></td><td>' + b[k] + '</td></tr>').join('') + '</table></div>';
}
function forecastCard() {
  const f = GSM.forecast(Object.values(CS().words).concat(Object.values(CS().sn)), Date.now(), 7), max = Math.max(1, ...f), tot = f.reduce((a, b) => a + b, 0), D = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];
  return '<div class="card mt"><h3>Repasos que vienen</h3><p class="sub">' + (tot ? tot + ' en los próximos 7 días.' : 'Aún no hay repasos programados.') + '</p>' + (tot ? '<div class="vbars">' + f.map((v, i) => { const d = new Date(); d.setDate(d.getDate() + i); return '<div title="' + d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' }) + ': ' + v + '"><b>' + v + '</b><i style="height:' + v / max * 100 + '%"></i><span>' + (i ? D[d.getDay()] : 'Hoy') + '</span></div>'; }).join('') + '</div>' : '') + '</div>';
}

/* ================= avisos de la pantalla Hoy: uno a la vez, el más urgente ================= */
let UPD = false;
function notice() {
  const s = S(), hr = new Date().getHours(), N = (ic, t, d, b, act, no) => '<div class="notice">' + ico(ic) + '<div><b>' + t + '</b><small>' + d + '</small><div class="n-b">' + btn(b, act, 'sm') + (no ? '<button class="link" data-act="nono" data-k="' + no + '">Ahora no</button>' : '') + '</div></div></div>', no = k => (s.no || {})[k] > Date.now();
  if (UPD) return N('sparkle', 'Hay una versión nueva', 'Tu progreso se conserva.', 'Actualizar', 'data-act="reload"');
  if (s.streak > 0 && s.last !== dkey() && hr >= 18 && !no('rac')) return N('flame', 'Tu racha de ' + s.streak + (s.streak === 1 ? ' día' : ' días') + ' termina a medianoche', 'Una lección corta, solo de tocar, la mantiene viva.', 'Salvarla en 2 minutos', 'data-prac="mono"', 'rac');
  if (A.noVoice() && !no('voz')) return N('mute', 'Falta la voz en ' + L(), 'Sin ella, tu teléfono lee con otro acento o se queda callado.', 'Cómo instalarla', 'data-act="voicehelp"', 'voz');
  if (s.st.les >= 15 && Date.now() - (s.bk || 0) > 21 * DAY && !no('bk')) return N('shield', s.bk ? 'Tu último respaldo ya tiene tres semanas' : 'Aún no guardas un respaldo', 'Tu progreso vive solo en este navegador.', 'Guardar respaldo', 'data-act="bkfile"', 'bk');
  return '';
}
const voiceHelp = () => modal('<h2>Instalar la voz en ' + L() + '</h2><p><b>Android:</b> Ajustes, busca «Texto a voz», abre el motor de Google, Instalar datos de voz y elige ' + M().name + '.</p><p><b>iPhone o iPad:</b> Ajustes, Accesibilidad, Contenido leído, Voces, y descarga ' + M().name + '.</p><p><b>Windows:</b> Configuración, Hora e idioma, Voz, Agregar voces.</p><p>Después cierra la app y vuelve a abrirla.</p><div class="row-btn">' + btn('Entendido', 'data-act="closemodal"') + '</div>');

/* ================= palabra oculta ================= */
const ABC = { lat: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], cyr: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю'] };
const core = w => w.fr.toLowerCase().replace(/’/g, "'").replace(ART[S().cur], '');
function poStart(extra) {
  const C = CS(), t = dkey(); if (!C.po || C.po.day !== t || extra) {
    const ok = w => /^\p{L}{4,7}$/u.test(core(w)) && !/[ßœæø]/.test(core(w)), cu = A.current()[0], seen = Object.keys(C.words).map(id => WMAP[id]).filter(w => w && ok(w)), pool = seen.length >= 15 ? seen : CD().units.slice(0, Math.max(3, cu + 1)).flatMap(u => u.words).filter(ok), n = extra && C.po && C.po.day === t ? (C.po.n || 0) + 1 : 0;
    if (!pool.length) return; pool.sort((a, b) => (a.id < b.id ? -1 : 1)); C.po = { day: t, id: pool[Math.floor(A.seeded(t + S().cur + n)() * pool.length)].id, t: [], n, end: 0 }; save();
  }
  A.openStage('Palabra oculta'); A.LS = { ctx: { type: 'oculta' }, oculta: 1, buf: '', t0: Date.now(), state: 'po' }; $('#lesson .l-prog').style.visibility = 'hidden'; poDraw();
}
function poDraw(msg = '') {
  const p = CS().po, w = WMAP[p.id], T = core(w), n = [...T].length, won = p.t.some(x => GSM.fold(x) === GSM.fold(T)), over = won || p.t.length >= 6, key = {}, buf = [...LS().buf];
  p.t.forEach(x => GSM.guess(x, T).forEach((v, i) => { const c = [...GSM.fold(x)][i]; key[c] = Math.max(key[c] ?? -1, v); }));
  const word = ['no está', 'está en otro lugar', 'en su lugar'], rows = Array.from({ length: 6 }, (_, r) => { const x = p.t[r], v = x && GSM.guess(x, T), ch = x ? [...x] : r === p.t.length && !over ? buf : []; return '<div class="po-r"' + (x ? ' role="img" aria-label="' + esc(ch.map((c, i) => c + ' ' + word[v[i]]).join(', ')) + '"' : '') + '>' + Array.from({ length: n }, (_, i) => '<i class="' + (v ? 'v' + v[i] : ch[i] ? 'f' : '') + '">' + esc(ch[i] || '') + '</i>').join('') + '</div>'; }).join('');
  $('#lbody').innerHTML = '<div class="po"><p class="sub center">' + n + ' letras. Tema: ' + esc(w.own ? 'tus palabras' : CD().units[w.u].es) + (p.t.length >= 3 && !over ? '.<br><b>Pista: significa «' + esc(w.es) + '»</b>' : p.t.length ? '.' : '. Los acentos no cuentan.') + '</p><div class="po-g" style="--n:' + n + '">' + rows + '</div><p class="center po-m" aria-live="polite">' + esc(msg) + '</p>' + (over ? '<div class="result po-e"><h1>' + (won ? pick(['¡La encontraste!', '¡Eso es!', '¡Bravo!']) : 'Era esta') + '</h1><div class="bline">' + A.sayBtn(w.fr) + '<div class="big">' + esc(w.fr) + '</div></div><p class="intro-es">' + esc(w.alts.join(', ')) + '</p></div>' : '<div class="kbd po-k">' + ABC[M().cyr ? 'cyr' : 'lat'].map((r, i) => '<div>' + (i === 2 ? '<button data-act="poenter" class="wide" aria-label="Probar">OK</button>' : '') + [...r].map(c => '<button data-po="' + c + '" class="' + (key[c] != null ? 'k' + key[c] : '') + '">' + c + '</button>').join('') + (i === 2 ? '<button data-act="podel" class="wide" aria-label="Borrar">⌫</button>' : '') + '</div>').join('') + '</div>') + '</div>';
  $('#lfoot').className = 'l-foot'; $('#lfoot').hidden = !over; if (over) $('#lfoot').innerHTML = '<div class="f-in"><div class="f-skip">' + btn('Compartir', 'data-act="poshare"', 'ghost') + '</div><div class="f-btns">' + btn('Otra palabra', 'data-act="pomore"', 'ghost') + btn('Listo', 'data-act="done"') + '</div></div>';
}
function poKey(c) { const l = LS(); if (!l || !l.oculta || $('#lfoot').hidden === false) return; const n = [...core(WMAP[CS().po.id])].length; c = GSM.fold(c); if ([...l.buf].length < n && c.length === 1) { l.buf += c; A.SFX.tap(); poDraw(); } }
function poDel() { const l = LS(); if (l && l.oculta) { l.buf = [...l.buf].slice(0, -1).join(''); poDraw(); } }
function poEnter() {
  const l = LS(), p = CS().po; if (!l || !l.oculta || p.end) return; const w = WMAP[p.id], T = core(w), n = [...T].length; if ([...l.buf].length < n) { poDraw('Faltan ' + (n - [...l.buf].length) + ' letras.'); return; }
  const g = l.buf; l.buf = ''; p.t.push(g); const won = GSM.fold(g) === GSM.fold(T);
  if (won || p.t.length >= 6) { p.end = 1; A.touchWord(p.id, won, 3); if (!won) A.addMistake('w', p.id); if (won) S().st.oculta = (S().st.oculta || 0) + 1; l.after = A.bank(Math.min(Date.now() - l.t0, 24e4), won ? 15 : 5, won && !p.n ? 15 : 0, 1).after; if (won) { A.SFX.done(); A.confetti(); } else A.SFX.bad(); say(w.fr); } else A.SFX.match();
  save(); poDraw();
}
async function poShare() { const p = CS().po, T = core(WMAP[p.id]), won = GSM.fold(p.t[p.t.length - 1]) === GSM.fold(T), text = 'Palabra oculta en ' + L() + ' ' + (won ? p.t.length : 'X') + '/6\n' + p.t.map(x => GSM.guess(x, T).map(v => ['⬜', '🟨', '🟩'][v]).join('')).join('\n') + '\n' + location.href.split(/[?#]/)[0]; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('clipboard', 'Copiado', 'Pégalo donde quieras'); } } catch (e) { if (!e || e.name !== 'AbortError') toast('alert', 'No se pudo compartir'); } }

/* ================= radio: tus episodios, uno tras otro ================= */
function radioStart() {
  if (!A.HAS_TTS) { toast('mute', 'Tu navegador no tiene voz', 'Prueba en Chrome, Edge o Safari'); return; }
  const E = CD().hist.eps, heard = E.map((_, i) => i).filter(i => A.epSeen(i)[0] > 0), list = heard.length ? heard : [0];
  A.openStage('Radio'); A.LS = { ctx: { type: 'radio' }, radio: true, list, i: 0, ln: 0, paused: false, t0: Date.now(), heard: 0, cur: { ep: list[0], t: 'story' } }; radioDraw(); radioPlay();
}
function radioDraw() { const l = LS(), e = CD().hist.eps[l.list[l.i]]; l.cur = { ep: l.list[l.i], t: 'story' }; $('#lesson .l-prog i').style.width = l.i / l.list.length * 100 + '%'; $('#lbody').innerHTML = '<div class="ep-h"><span class="bul">' + (l.list[l.i] + 1) + '</span><div><h2>' + esc(e.t) + '</h2><p>' + esc(e.es) + '</p></div></div>' + A.chatHTML(e, false); radioFoot(); }
function radioFoot() { $('#lfoot').innerHTML = '<div class="f-in"><div class="f-skip">' + btn(LS().paused ? 'Seguir' : 'Pausa', 'data-act="rpause"', 'ghost') + '</div><div class="f-btns">' + btn('Siguiente episodio', 'data-act="rnext"') + '</div></div>'; }
function radioPlay() { const l = LS(), e = CD().hist.eps[l.list[l.i]]; A.playLines(e, l.ln, e.lines.length, false, k => { if (LS() !== l) return; if (k >= 0) { l.ln = k; l.heard++; } A.markLine(k); }, () => { if (LS() !== l || l.paused) return; const n = l.list[l.i], s = A.epSeen(n); CS().ep[n] = [s[0] + 1, Date.now()]; S().st.eps++; save(); radioNext(); }); }
function radioNext() { const l = LS(); l.i = (l.i + 1) % l.list.length; l.ln = 0; l.paused = false; radioDraw(); radioPlay(); }
function leave(l) { if (l && l.radio && l.heard > 3) A.bank(Math.min(Date.now() - l.t0, l.heard * 6e3), Math.min(30, Math.round(l.heard / 4)), 0, 0); }

/* ================= recordatorio, voz, respaldo ================= */
function reminder() { const t = ($('#remt') || {}).value || '19:00'; S().rem = t; save(); download('grey-spell-recordatorio.ics', 'text/calendar', GSM.ics(t, S().mins, location.href.split(/[?#]/)[0], Date.now())); toast('calendar', 'Abre el archivo descargado', 'Tu calendario te avisará cada día a las ' + t); }
async function sendBackup() { const f = new File([JSON.stringify(S())], 'grey-spell-respaldo-' + dkey() + '.txt', { type: 'text/plain' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Respaldo de Grey~Spell' }); S().bk = Date.now(); save(); return; } catch (e) { if (e && e.name === 'AbortError') return; } } $('[data-act="bkfile"]').click(); }
const keysHelp = () => modal('<h2>Atajos de teclado</h2><dl class="facts keys">' + [['1 a 9', 'Elegir una opción'], ['Enter', 'Comprobar y continuar'], ['Espacio', 'Repetir el audio'], ['Retroceso', 'Quitar la última palabra'], ['P', 'Pedir una pista'], ['Esc', 'Cerrar o salir'], ['?', 'Ver esta lista']].map(([k, d]) => '<div><dt>' + d + '</dt><dd><kbd>' + k + '</kbd></dd></div>').join('') + '</dl><div class="row-btn">' + btn('Entendido', 'data-act="closemodal"') + '</div>');

/* ================= eventos de este archivo: devuelve true si ya lo atendió ================= */
const ACT = {
  addsheet: () => addSheet(dQ), addword: addWord, anki, dmore: () => { dN += 120; $('#wlist').innerHTML = dictRows(); },
  fav: d => { const f = CS().fav; if (f[d.id]) delete f[d.id]; else f[d.id] = 1; save(); wordSheet(d.id); refreshDict(); },
  known: d => { const now = Date.now(); CS().words[d.id] = [5, now + 60 * DAY, 1, 0, 60, 3, now]; A.dropMistake('w', d.id); save(); closeModal(); refreshDict(); toast('checkc', 'Anotado', 'Te la preguntaré en dos meses'); },
  delword: d => { const C = CS(); C.mine = C.mine.filter(m => m.id !== d.id); delete C.words[d.id]; delete C.fav[d.id]; C.mist = C.mist.filter(m => m.id !== d.id); delete WMAP[d.id]; save(); closeModal(); A.render(); toast('checkc', 'Palabra eliminada'); },
  conjv: d => conjSheet(d.v || '', d.t || 'pres'), conjgo: () => conjSheet($('#cjv').value), certlock: d => toast('lock', 'Certificación ' + d.lv, 'Se abre al terminar las unidades de ' + d.lv),
  cardflip: flip, cardg: d => cardGrade(+d.g), poenter: poEnter, podel: poDel, pomore: () => { const l = LS(); if (l.after && l.after.length) { l.after = []; } A.closeLesson(); poStart(true); }, poshare: poShare,
  rpause: () => { const l = LS(); l.paused = !l.paused; if (l.paused) A.stopPlay(); else radioPlay(); radioFoot(); }, rnext: radioNext, reload: () => location.reload(), voicehelp: voiceHelp, reminder, bksend: sendBackup, keys: keysHelp,
  nono: d => { S().no = Object.assign(S().no || {}, { [d.k]: Date.now() + (d.k === 'rac' ? 8 * 36e5 : 7 * DAY) }); save(); A.render(); }
};
const refreshDict = () => { const w = $('#wlist'); if (w && A.route() === 'palabras') w.innerHTML = dictRows(); };
function onClick(t, d) {
  hideTip();
  if (d.gl !== undefined) { showTip(t); return true; }
  if (d.word) { wordSheet(d.word); say(WMAP[d.word].fr); return true; }
  if (d.dtab) { dTab = d.dtab; dQ = ''; dN = 60; A.render(); return true; }
  if (d.st !== undefined) { unitSheet(+d.st); return true; }
  if (d.po !== undefined) { poKey(d.po); return true; }
  if (d.prac === 'oculta') { poStart(); return true; }
  if (d.prac === 'radio') { radioStart(); return true; }
  if (d.ln !== undefined && LS() && LS().radio) { LS().ln = +d.ln; LS().paused = false; radioFoot(); radioPlay(); return true; }
  if (d.act && ACT[d.act]) { ACT[d.act](d); return true; }
  return false;
}
function onKey(e) {
  const l = LS(); if (!l || !$('#modal').hidden || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (l.oculta && $('#lfoot').hidden) { if (e.key === 'Enter') { e.preventDefault(); poEnter(); return true; } if (e.key === 'Backspace') { e.preventDefault(); poDel(); return true; } if (/^\p{L}$/u.test(e.key)) { poKey(e.key); return true; } return false; }
  if (l.cur && l.cur.t === 'card' && l.queue) { if (!$('#fcard.on')) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); return true; } } else if (/^[1-4]$/.test(e.key)) { cardGrade(+e.key); return true; } }
  return false;
}
return { glossHTML, regMine, viewPalabras, mountPalabras, mapView, cardLesson, renderCard, noteConf, confs, confItems, confDone, track, skillsCard, coachCard, weekCard, forecastCard, notice, keysHelp, leave, onClick, onKey, hideTip, trusted, meaning, poStart, radioStart, setUpd: () => { UPD = true; } };
};
