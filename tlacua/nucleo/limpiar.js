// Limpia HTML ajeno (pegado, importado, recibido por enlace). Construye un documento nuevo solo con lo permitido:
// lo que no está en la lista no pasa. El modelo queda plano: bloques hoja (p, h1-h3, blockquote, pre), listas y tablas.
const LINEA = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', INS: 'u', S: 's', STRIKE: 's', DEL: 's', MARK: 'mark', CODE: 'code', KBD: 'code', SAMP: 'code', TT: 'code', SUB: 'sub', SUP: 'sup' };
const BLOQUES = 'ADDRESS ARTICLE ASIDE BLOCKQUOTE BODY CENTER DD DIV DL DT FIGCAPTION FIGURE FOOTER FORM H1 H2 H3 H4 H5 H6 HEADER HR LI MAIN NAV OL P PRE SECTION TABLE TBODY TD TFOOT TH THEAD TR UL DETAILS SUMMARY EN-NOTE EN-TODO'.split(' ');
const ES_BLOQUE = new Set(BLOQUES);
const FUERA = new Set('SCRIPT STYLE TEMPLATE IFRAME OBJECT EMBED SVG MATH LINK META TITLE HEAD NOSCRIPT INPUT BUTTON SELECT TEXTAREA AUDIO VIDEO CANVAS COL COLGROUP CAPTION'.split(' '));
export const TINTAS = ['roja', 'azul', 'verde', 'gris'];
export const TONOS = ['idea', 'ojo', 'duda'];
const IMG = /^data:image\/(png|jpeg|gif|webp|bmp|avif);base64,[a-z0-9+/=\s]+$/i;
const IDM = /^[\w-]{4,40}$/;

export function enlaceSeguro(u) {
  u = String(u || '').trim();
  if (/^#nota:[\w-]{4,40}$/.test(u)) return u;
  try { const x = new URL(u); return ['http:', 'https:', 'mailto:', 'tel:'].includes(x.protocol) ? x.href : ''; } catch { return ''; }
}

export function limpiar(html, { propio = false } = {}) {
  const origen = new DOMParser().parseFromString(String(html || ''), 'text/html').body;
  const doc = document.implementation.createHTMLDocument(''), raiz = doc.createElement('div');
  const c = { doc, propio };
  bloques(origen, raiz, c);
  if (!raiz.firstChild) raiz.append(p(doc));
  return raiz.innerHTML;
}
const p = doc => { const e = doc.createElement('p'); e.append(doc.createElement('br')); return e; };
const tieneBloques = n => [...n.childNodes].some(x => x.nodeType === 1 && (ES_BLOQUE.has(x.tagName.toUpperCase()) || (!LINEA[x.tagName] && x.tagName !== 'A' && x.tagName !== 'IMG' && tieneBloques(x)) || (LINEA[x.tagName] && tieneBloques(x))));

function marcas(de, a) {
  if (/^\d{1,6}$/.test(de.dataset.s || '') && IDM.test(de.dataset.a || '')) { a.dataset.s = de.dataset.s; a.dataset.a = de.dataset.a; }
  const al = de.dataset.al || de.style?.textAlign; if (al === 'center' || al === 'right') a.dataset.al = al;
}
function bloques(n, destino, c) {
  let suelto = null;
  const cierra = () => { if (suelto) { recorta(suelto, c); if (suelto.textContent.trim() || suelto.querySelector('img') || (c.propio && suelto.firstChild)) destino.append(suelto); suelto = null; } };
  for (const x of n.childNodes) {
    if (x.nodeType === 3) { if (suelto || x.data.trim()) { suelto ||= c.doc.createElement('p'); linea(x, suelto, c); } continue; }
    if (x.nodeType !== 1) continue;
    const t = x.tagName.toUpperCase();
    if (FUERA.has(t)) continue;
    if (!ES_BLOQUE.has(t) && !tieneBloques(x)) { if (t === 'BR' && !suelto) continue; suelto ||= c.doc.createElement('p'); linea(x, suelto, c); continue; }
    cierra();
    if (t === 'HR') destino.append(c.doc.createElement('hr'));
    else if (t === 'UL' || t === 'OL') lista(x, destino, c);
    else if (t === 'TABLE') tabla(x, destino, c);
    else if (t === 'PRE') { const e = c.doc.createElement('pre'); x.querySelectorAll('br').forEach(b => b.replaceWith('\n')); e.textContent = x.textContent.replace(/\n$/, ''); marcas(x, e); if (!e.firstChild) e.append(c.doc.createElement('br')); destino.append(e); }
    else if (t === 'BLOCKQUOTE') { const e = hoja('blockquote', x, c); if (TONOS.includes(x.dataset.tono)) e.dataset.tono = x.dataset.tono; if (e.firstChild) destino.append(e); }
    else if (/^H[1-6]$/.test(t)) { const e = hoja('h' + Math.min(3, +t[1]), x, c); if (e.textContent.trim() || c.propio) { marcas(x, e); destino.append(e); } }
    else if (t === 'EN-TODO') continue;
    else if (tieneBloques(x)) bloques(x, destino, c);
    else {
      const e = hoja('p', x, c); marcas(x, e);
      /* los párrafos vacíos del propio editor se conservan; los ajenos se quitan */
      if (e.textContent.trim() || e.querySelector('img')) destino.append(e); else if (c.propio) destino.append(p(c.doc));
    }
  }
  cierra();
}
/* contenido en línea de un bloque; los bloques de adentro se vuelven saltos de línea */
function hoja(tag, x, c) { const e = c.doc.createElement(tag); interior(x, e, c); recorta(e, c); if (!e.firstChild && c.propio) e.append(c.doc.createElement('br')); return e; }
function interior(x, e, c) {
  for (const y of x.childNodes) {
    if (y.nodeType === 1 && (y.tagName === 'UL' || y.tagName === 'OL')) continue;
    if (y.nodeType === 1 && ES_BLOQUE.has(y.tagName.toUpperCase())) { if (e.textContent.trim() && e.lastChild?.nodeName !== 'BR') e.append(c.doc.createElement('br')); interior(y, e, c); }
    else linea(y, e, c);
  }
}
function linea(x, destino, c) {
  if (x.nodeType === 3) {
    let t = x.data.replace(/\u200B/g, ''); if (!c.propio) { t = t.replace(/[ \t\r\n\f]+/g, ' '); if (!destino.textContent && destino.parentNode === null) t = t.replace(/^ /, ''); }
    if (t) destino.append(t); return;
  }
  if (x.nodeType !== 1) return;
  const t = x.tagName.toUpperCase(); if (FUERA.has(t)) return;
  if (t === 'BR') { destino.append(c.doc.createElement('br')); return; }
  if (t === 'IMG') {
    const e = c.doc.createElement('img'), src = x.getAttribute('src') || '';
    if (c.propio && IDM.test(x.dataset.m || '')) e.dataset.m = x.dataset.m; else if (IMG.test(src)) e.setAttribute('src', src); else return;
    e.setAttribute('alt', (x.getAttribute('alt') || '').slice(0, 300)); if (['33', '66'].includes(x.dataset.an)) e.dataset.an = x.dataset.an;
    destino.append(e); return;
  }
  let d = destino; const mete = (tag, at) => { const e = c.doc.createElement(tag); Object.assign(e.dataset, at); d.append(e); d = e; };
  const st = x.style || {}, peso = st.fontWeight;
  /* Google Docs envuelve todo en <b style="font-weight:normal"> */
  if (LINEA[t] && !(LINEA[t] === 'b' && /^(normal|[1-4]00)$/.test(peso)) && !(LINEA[t] === 'i' && st.fontStyle === 'normal')) mete(LINEA[t], t === 'MARK' && /^[1-4]$/.test(x.dataset.c || '') ? { c: x.dataset.c } : t === 'MARK' ? { c: '1' } : {});
  else if (t === 'A') { const u = enlaceSeguro(x.getAttribute('href')); if (u) { mete('a', {}); d.setAttribute('href', u); if (!u.startsWith('#')) { d.setAttribute('rel', 'noopener noreferrer'); d.setAttribute('target', '_blank'); } } }
  else if (t === 'SPAN' || t === 'FONT') {
    if (TINTAS.includes(x.dataset.tinta)) mete('span', { tinta: x.dataset.tinta });
    if (/^(bold|bolder|[6-9]00)$/.test(peso || '')) mete('b', {});
    if (st.fontStyle === 'italic') mete('i', {});
    const deco = (st.textDecoration || '') + (st.textDecorationLine || ''); if (/underline/.test(deco)) mete('u', {}); if (/line-through/.test(deco)) mete('s', {});
    if (st.verticalAlign === 'super') mete('sup', {}); if (st.verticalAlign === 'sub') mete('sub', {});
    if (!c.propio && resalta(st.backgroundColor || st.background)) mete('mark', { c: resalta(st.backgroundColor || st.background) });
  }
  for (const y of x.childNodes) linea(y, d, c);
  if (d !== destino && !d.firstChild) { let e = d; while (e !== destino && !e.firstChild) { const q = e.parentNode; e.remove(); e = q; } }
}
/* un fondo de color vivo cuenta como marcador; blanco, negro y grises no */
function resalta(color) {
  const m = /rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?/.exec(color || ''); if (!m || m[4] === '0') return '';
  const [r, g, b] = m.slice(1, 4).map(Number); if (Math.max(r, g, b) - Math.min(r, g, b) < 40) return '';
  return r > 200 && g > 180 ? '1' : r >= g && r >= b ? '2' : g >= b ? '3' : '4';
}
function lista(x, destino, c) {
  const e = c.doc.createElement(x.tagName.toLowerCase());
  const tareas = x.dataset.tipo === 'tareas' || !!x.querySelector(':scope > li > input[type=checkbox], :scope > li > p > input[type=checkbox], :scope > li > label > input[type=checkbox]') || x.querySelector(':scope > li[role=checkbox]');
  if (tareas && x.tagName === 'UL') e.dataset.tipo = 'tareas';
  let ult = null;
  for (const y of x.children) {
    if (y.tagName === 'UL' || y.tagName === 'OL') { if (!ult) { ult = c.doc.createElement('li'); e.append(ult); } lista(y, ult, c); continue; }
    if (y.tagName !== 'LI') continue;
    const li = hoja('li', y, c); marcas(y, li);
    const caja = y.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox], :scope > label > input[type=checkbox]');
    if (e.dataset.tipo && (y.dataset.hecho === '1' || caja?.hasAttribute('checked') || y.getAttribute('aria-checked') === 'true')) li.dataset.hecho = '1';
    if (!li.firstChild) li.append(c.doc.createElement('br'));
    for (const z of y.querySelectorAll('ul,ol')) if (z.parentElement.closest('li') === y) lista(z, li, c);
    e.append(li); ult = li;
  }
  if (e.firstChild) destino.append(e);
}
function tabla(x, destino, c) {
  const e = c.doc.createElement('table'), cuerpo = c.doc.createElement('tbody'); e.append(cuerpo);
  for (const f of x.rows) {
    if (f.closest('table') !== x) continue;
    const tr = c.doc.createElement('tr');
    for (const y of f.cells) { const d = hoja(y.tagName === 'TH' ? 'th' : 'td', y, c); if (!d.firstChild) d.append(c.doc.createElement('br')); tr.append(d); }
    if (tr.firstChild) cuerpo.append(tr);
  }
  const ancho = Math.max(0, ...[...cuerpo.rows].map(f => f.cells.length));
  for (const f of cuerpo.rows) while (f.cells.length < ancho) { const d = c.doc.createElement('td'); d.append(c.doc.createElement('br')); f.append(d); }
  if (cuerpo.firstChild) destino.append(e);
}
function recorta(e, c) {
  if (c.propio) return;
  while (e.lastChild && (e.lastChild.nodeName === 'BR' || (e.lastChild.nodeType === 3 && !e.lastChild.data.trim()))) e.lastChild.remove();
  while (e.firstChild?.nodeName === 'BR') e.firstChild.remove();
  if (e.lastChild?.nodeType === 3) e.lastChild.data = e.lastChild.data.replace(/ +$/, '');
  if (e.firstChild?.nodeType === 3) e.firstChild.data = e.firstChild.data.replace(/^ +/, '');
}
export const esc = s => String(s).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));

/* texto simple con un renglón por bloque: sirve para buscar, contar y exportar .txt */
export function aTexto(html, { marcas = false } = {}) {
  const b = new DOMParser().parseFromString(html, 'text/html').body, r = [];
  const txt = n => { const k = n.cloneNode(true); k.querySelectorAll('ul,ol').forEach(x => x.remove()); k.querySelectorAll('br').forEach(x => x.replaceWith('\n')); return k.textContent.replace(/\u200B/g, '').replace(/\n$/, ''); };
  const li = (l, prof) => [...l.children].forEach((x, i) => { r.push('  '.repeat(marcas ? prof : 0) + (!marcas ? '' : l.dataset.tipo ? (x.dataset.hecho ? '[x] ' : '[ ] ') : l.tagName === 'OL' ? `${i + 1}. ` : '- ') + txt(x)); [...x.children].filter(y => /^[UO]L$/.test(y.tagName)).forEach(y => li(y, prof + 1)); });
  for (const x of b.children) { if (/^[UO]L$/.test(x.tagName)) li(x, 0); else if (x.tagName === 'TABLE') for (const f of x.rows) r.push([...f.cells].map(txt).join('\t')); else if (x.tagName === 'HR') { if (marcas) r.push('----------'); } else r.push(txt(x)); }
  return r.join('\n');
}
