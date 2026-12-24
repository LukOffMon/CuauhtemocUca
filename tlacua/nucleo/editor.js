// Editor de texto sobre contenteditable, con historial propio.
// Modelo plano: p, h1-h3, blockquote, pre, hr, table, ul/ol (con li anidados). Lo que se guarda pasa siempre por limpiar().
import { limpiar, enlaceSeguro } from './limpiar.js';
import { pintaImagenes, absorber } from './medios.js';
import { reloj } from './ui.js';

const HOJAS = 'p,h1,h2,h3,blockquote,pre,li,td,th';
const el = (t, ...h) => { const e = document.createElement(t); e.append(...h); return e; };
const vacio = () => el('p', el('br'));
const esLista = n => n?.nodeName === 'UL' || n?.nodeName === 'OL';

export class Editor {
  /* op: {cambio, estado, archivos(files), tocaEnlace(a,e), tocaImagen(img), tiempo() → {a,s}|null, irA(a,s), sugerir({tipo,texto,rect}), teclaSugerencia(e)} */
  constructor(raiz, op) {
    this.r = raiz; this.op = op; this.hist = []; this.pos = -1; this.ult = null;
    raiz.contentEditable = 'true'; raiz.spellcheck = true;
    document.execCommand('defaultParagraphSeparator', false, 'p');
    const oye = (n, f) => raiz.addEventListener(n, f.bind(this));
    oye('beforeinput', this.antes); oye('input', this.entrada); oye('keydown', this.tecla); oye('paste', this.pega); oye('drop', this.suelta);
    oye('copy', this.copia); oye('cut', e => { this.copia(e); if (e.defaultPrevented) { this.toma(); this.borraSeleccion(); this.listo(); } });
    oye('mousedown', e => { if (this.enCaja(e)) e.preventDefault(); }); oye('click', this.toque);
    oye('dragover', e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
    oye('blur', () => this.registra());
    document.addEventListener('selectionchange', () => { const r = this.sel(); if (r) { this.ult = r.cloneRange(); cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.op.estado?.()); } });
  }
  carga(html) {
    this.r.innerHTML = limpiar(html, { propio: true }); this.asegura(); this.horas(); pintaImagenes(this.r);
    this.hist = []; this.pos = -1; this.ult = null; this.registra(); this.op.estado?.();
  }
  valor() { const k = this.r.cloneNode(true); k.querySelectorAll('img').forEach(i => i.removeAttribute('src')); return limpiar(k.innerHTML, { propio: true }); }
  estaVacio() { return !this.r.textContent.replace(/\u200B/g, '').trim() && !this.r.querySelector('img,table,hr'); }
  asegura() {
    for (const n of [...this.r.childNodes]) if (n.nodeType === 3 || n.nodeName === 'BR') { if (n.nodeType === 3 && !n.data.trim()) { n.remove(); continue; } const p = el('p'); n.replaceWith(p); p.append(n); if (n.nodeType === 3 && this.ult?.startContainer === n) this.cursor(n, n.length); }
    if (!this.r.firstChild) this.r.append(vacio());
    if (/^(TABLE|PRE|HR|BLOCKQUOTE)$/.test(this.r.lastElementChild.nodeName) || this.r.lastElementChild.querySelector?.(':scope > img:last-child')) this.r.append(vacio());
    this.r.classList.toggle('vacio', this.r.children.length === 1 && this.r.firstChild.nodeName === 'P' && !this.r.textContent && !this.r.querySelector('img'));
  }
  horas() { this.r.querySelectorAll('[data-s]').forEach(e => { e.dataset.r = reloj(+e.dataset.s); }); }

  // ── selección
  sel() { const s = getSelection(); if (!s.rangeCount) return null; const r = s.getRangeAt(0); return this.r.contains(r.commonAncestorContainer) ? r : null; }
  toma() {
    let r = this.sel(); if (r) return r;
    this.r.focus({ preventScroll: true });
    if (this.ult && this.r.contains(this.ult.startContainer) && this.r.contains(this.ult.endContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(this.ult); return s.getRangeAt(0); }
    this.alFinal(); return this.sel();
  }
  alFinal() { const u = this.r.lastElementChild, h = u?.matches(HOJAS) ? u : [...(u?.querySelectorAll(HOJAS) || [])].pop(); this.r.focus({ preventScroll: true }); if (h) this.cursor(h, h.childNodes.length && h.lastChild.nodeName === 'BR' ? h.childNodes.length - 1 : h.childNodes.length); }
  cursor(n, i = 0) { const s = getSelection(), r = document.createRange(); r.setStart(n, Math.min(i, n.nodeType === 3 ? n.length : n.childNodes.length)); r.collapse(true); s.removeAllRanges(); s.addRange(r); this.ult = r.cloneRange(); }
  hoja(n) { n = n?.nodeType === 1 ? n : n?.parentElement; const h = n?.closest(HOJAS); return h && this.r.contains(h) && h !== this.r ? h : null; }
  arriba(n) { while (n && n.parentNode !== this.r) n = n.parentNode; return n; }
  hojas() {
    const r = this.toma(); if (!r) return []; const una = this.hoja(r.startContainer);
    if (r.collapsed) return una ? [una] : [];
    const fin = this.hoja(r.endContainer), alIni = fin && fin !== una && this.antesDe(fin, r.endContainer, r.endOffset) === '';
    const l = [...this.r.querySelectorAll(HOJAS)].filter(b => { if (b === fin && alIni) return false; if (b.nodeName !== 'LI') return r.intersectsNode(b); return b === una || b === fin || [...b.childNodes].some(x => !esLista(x) && r.intersectsNode(x)); });
    return l.length ? l : una ? [una] : [];
  }
  antesDe(h, n, i) { const r = document.createRange(); r.setStart(h, 0); try { r.setEnd(n, i); } catch { return ''; } return r.toString().replace(/\u200B/g, ''); }
  alInicio(r, h) { return r.collapsed && this.antesDe(h, r.startContainer, r.startOffset) === '' && !this.trae(h, r); }
  trae(h, r) { const x = document.createRange(); x.setStart(h, 0); x.setEnd(r.startContainer, r.startOffset); return !!x.cloneContents().querySelector('img,br'); }
  camino(n, i) { const c = [i]; while (n && n !== this.r) { c.unshift([...n.parentNode.childNodes].indexOf(n)); n = n.parentNode; } return c; }
  nodo(c) { let n = this.r; for (const i of c.slice(0, -1)) { if (!n.childNodes[i]) break; n = n.childNodes[i]; } return [n, Math.min(c.at(-1), n.nodeType === 3 ? n.length : n.childNodes.length)]; }

  // ── historial: fotos del contenido, así cualquier cambio se puede deshacer igual
  foto() { const r = this.sel() || this.ult; const ok = r && this.r.contains(r.startContainer) && this.r.contains(r.endContainer); return { html: this.r.innerHTML, sel: ok ? [this.camino(r.startContainer, r.startOffset), this.camino(r.endContainer, r.endOffset)] : null }; }
  registra() {
    clearTimeout(this.tH); this.tH = 0; const f = this.foto();
    if (this.pos >= 0 && this.hist[this.pos].html === f.html) { this.hist[this.pos].sel = f.sel || this.hist[this.pos].sel; return; }
    this.hist.length = this.pos + 1; this.hist.push(f); if (this.hist.length > 250) this.hist.shift(); this.pos = this.hist.length - 1;
  }
  vuelve(d) {
    this.registra(); const f = this.hist[this.pos + d]; if (!f) return false; this.pos += d; this.r.innerHTML = f.html; pintaImagenes(this.r);
    if (f.sel) { this.r.focus({ preventScroll: true }); const s = getSelection(), r = document.createRange(); try { r.setStart(...this.nodo(f.sel[0])); r.setEnd(...this.nodo(f.sel[1])); s.removeAllRanges(); s.addRange(r); } catch { /* la posición ya no existe */ } }
    this.asegura(); this.op.cambio(); this.op.estado?.(); return true;
  }
  deshacer() { return this.vuelve(-1); }
  rehacer() { return this.vuelve(1); }
  /* cierra un cambio hecho por la app: una sola entrada en el historial */
  listo() { this.asegura(); this.horas(); this.registra(); this.op.cambio(); this.op.estado?.(); }
  haz(fn) { this.registra(); this.toma(); fn(); this.listo(); }

  // ── bloques
  cambia(b, tag) { const n = el(tag); n.append(...b.childNodes); for (const a of ['s', 'a', 'al']) if (b.dataset[a]) n.dataset[a] = b.dataset[a]; if (!n.firstChild) n.append(el('br')); b.replaceWith(n); return n; }
  guardaSel(fn) { const r = this.toma(), a = [r.startContainer, r.startOffset, r.endContainer, r.endOffset]; fn(); const [n, i, m, j] = a; if (this.r.contains(n) && this.r.contains(m)) { const s = getSelection(), q = document.createRange(); q.setStart(n, Math.min(i, n.nodeType === 3 ? n.length : n.childNodes.length)); q.setEnd(m, Math.min(j, m.nodeType === 3 ? m.length : m.childNodes.length)); s.removeAllRanges(); s.addRange(q); } }
  /* saca un renglón de su lista; si está anidado, sube un nivel */
  saca(li) {
    const l = li.parentElement, sup = l.parentElement; const resto = []; for (let n = li.nextElementSibling; n; n = n.nextElementSibling) resto.push(n);
    if (sup.nodeName === 'LI') { if (resto.length) { let sub = [...li.children].find(esLista); if (!sub) { sub = l.cloneNode(false); li.append(sub); } sub.append(...resto); } sup.after(li); if (!l.children.length) l.remove(); if (sup.parentElement.dataset.tipo !== 'tareas') delete li.dataset.hecho; return li; }
    const p = el('p'), subs = [...li.children].filter(esLista); subs.forEach(s => s.remove()); p.append(...li.childNodes); if (!p.firstChild) p.append(el('br')); if (li.dataset.s) { p.dataset.s = li.dataset.s; p.dataset.a = li.dataset.a; }
    l.after(p); let ult = p; subs.forEach(s => { ult.after(s); ult = s; });
    if (resto.length) { const k = l.cloneNode(false); k.append(...resto); ult.after(k); } li.remove(); if (!l.children.length) l.remove(); return p;
  }
  tipo(tag, tono) {
    this.haz(() => {
      const hs = this.hojas().filter(h => !/^T[DH]$/.test(h.nodeName)); if (!hs.length) return;
      const igual = hs.every(h => h.nodeName.toLowerCase() === tag && (h.dataset.tono || '') === (tono || ''));
      const f = hs[0]; let uno = null;
      this.guardaSel(() => { for (let h of hs) { while (h.nodeName === 'LI') h = this.saca(h); const n = this.cambia(h, igual ? 'p' : tag); if (tono && !igual) n.dataset.tono = tono; uno ||= n; } });
      if (!this.sel() || (!f.isConnected && uno && !uno.textContent)) this.cursor(uno, 0);
    });
  }
  lista(tipo) {
    this.haz(() => {
      const hs = this.hojas().filter(h => !/^T[DH]$/.test(h.nodeName)); if (!hs.length) return;
      const es = l => l.dataset.tipo ? 'tareas' : l.nodeName.toLowerCase(), pinta = (l) => { if (es(l) === tipo) return l; const n = el(tipo === 'ol' ? 'ol' : 'ul'); if (tipo === 'tareas') n.dataset.tipo = 'tareas'; else l.querySelectorAll(':scope > li[data-hecho]').forEach(x => delete x.dataset.hecho); n.append(...l.children); l.replaceWith(n); return n; };
      let uno;
      this.guardaSel(() => {
        if (hs.every(h => h.nodeName === 'LI' && es(h.parentElement) === tipo)) { for (const h of hs) if (h.isConnected) uno = this.saca(h); return; }
        for (const h of hs) {
          if (h.nodeName === 'LI') { pinta(h.parentElement); uno ||= h; continue; }
          const li = this.cambia(h, 'li'); uno ||= li; delete li.dataset.al; const ant = li.previousElementSibling;
          if (esLista(ant) && es(ant) === tipo) ant.append(li); else { const l = el(tipo === 'ol' ? 'ol' : 'ul'); if (tipo === 'tareas') l.dataset.tipo = 'tareas'; li.replaceWith(l); l.append(li); }
          const l = li.parentElement, sig = l.nextElementSibling; if (esLista(sig) && es(sig) === tipo) { l.append(...sig.children); sig.remove(); }
        }
      });
      if (uno && !uno.textContent) this.cursor(uno, 0);
    });
  }
  sangra(d) {
    const hs = this.hojas(); if (!hs.length || hs[0].nodeName !== 'LI') return false;
    this.haz(() => this.guardaSel(() => { for (const li of hs) { if (li.nodeName !== 'LI' || !li.isConnected) continue; if (d < 0) { if (li.parentElement.parentElement.nodeName === 'LI') this.saca(li); continue; } const a = li.previousElementSibling; if (!a) continue; let s = [...a.children].find(esLista); if (!s) { s = li.parentElement.cloneNode(false); a.append(s); } s.append(li); } }));
    return true;
  }
  alinea(v) { this.haz(() => this.hojas().forEach(h => { if (/^(P|H\d)$/.test(h.nodeName)) { if (v) h.dataset.al = v; else delete h.dataset.al; } })); }

  // ── formato de letra
  comando(c) { this.haz(() => { document.execCommand('styleWithCSS', false, false); document.execCommand(c); this.quitaEstilos(); }); }
  quitaEstilos() { this.r.querySelectorAll('[style]').forEach(e => e.removeAttribute('style')); }
  textos(r) {
    if (r.endContainer.nodeType === 3 && r.endOffset < r.endContainer.length) r.endContainer.splitText(r.endOffset);
    if (r.startContainer.nodeType === 3 && r.startOffset > 0) { const n = r.startContainer.splitText(r.startOffset); r.setStart(n, 0); }
    const w = document.createTreeWalker(this.r, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) if (w.currentNode.data && r.intersectsNode(w.currentNode) && this.hoja(w.currentNode)) l.push(w.currentNode); return l;
  }
  /* pone o quita una marca (marcador, tinta, código, sub y superíndice); marca = '' solo quita */
  envuelve(tag, clave, marca) {
    this.haz(() => {
      let r = this.toma();
      if (r.collapsed) { if (r.startContainer.nodeType !== 3) return; const t = r.startContainer.data, i = r.startOffset; let a = i, b = i; while (a > 0 && /[\p{L}\p{N}]/u.test(t[a - 1])) a--; while (b < t.length && /[\p{L}\p{N}]/u.test(t[b])) b++; if (a === b) return; r = r.cloneRange(); r.setStart(r.startContainer, a); r.setEnd(r.startContainer, b); }
      const l = this.textos(r); if (!l.length) return; const ya = n => { const e = n.parentElement.closest(tag); return e && this.r.contains(e) && (!clave || e.dataset[clave]) ? e : null; };
      const quita = marca === '' || l.every(n => { const e = ya(n); return e && (!clave || e.dataset[clave] === marca); });
      for (const n of l) {
        const e = ya(n);
        if (e) { /* parte la marca en antes, elegido y después */
          const cadena = []; for (let x = n; x !== e; x = x.parentNode) cadena.push(x);
          const alto = cadena.at(-1), ant = e.cloneNode(false), des = e.cloneNode(false); while (e.firstChild !== alto) ant.append(e.firstChild); while (alto.nextSibling) des.append(alto.nextSibling);
          if (ant.firstChild) e.before(ant); if (des.firstChild) e.after(des); e.replaceWith(alto);
        }
        if (!quita) { const w = el(tag); if (clave) w.dataset[clave] = marca; n.replaceWith(w); w.append(n); }
      }
      const s = getSelection(), q = document.createRange(); q.setStart(l[0], 0); q.setEnd(l.at(-1), l.at(-1).length); s.removeAllRanges(); s.addRange(q);
    });
  }
  limpiaFormato() { for (const [t, c] of [['mark'], ['span', 'tinta'], ['code'], ['sub'], ['sup']]) this.envuelve(t, c, ''); this.comando('removeFormat'); }
  enlaza(url) {
    url = enlaceSeguro(/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(url) ? 'https://' + url : url); if (!url) return false;
    const r = this.toma(); if (r.collapsed) this.inserta(`<a href="${url.replace(/"/g, '%22').replace(/&/g, '&amp;')}">${url.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</a>`); else this.haz(() => document.execCommand('createLink', false, url)); return true;
  }

  // ── insertar
  borraSeleccion() {
    const r = this.toma(); if (r.collapsed) return; const a = this.hoja(r.startContainer), b = this.hoja(r.endContainer); r.deleteContents();
    if (a && b && a !== b && a.isConnected && b.isConnected && !/^T[DH]$/.test(a.nodeName + b.nodeName)) { const subs = [...a.children].find(esLista); for (const n of [...b.childNodes]) if (!esLista(n) && n.nodeName !== 'BR') subs ? subs.before(n) : a.append(n); const l = b.parentElement; if (![...b.children].some(esLista)) { b.remove(); if (esLista(l) && !l.children.length) l.remove(); } }
    if (a && a.isConnected && !a.firstChild) { a.append(el('br')); this.cursor(a, 0); }
  }
  /* html ya limpio. Un solo párrafo entra en el renglón; varios parten el bloque */
  inserta(html) {
    this.haz(() => {
      this.borraSeleccion(); const t = document.createElement('template'); t.innerHTML = html; const f = t.content; if (!f.firstChild) return;
      const r = this.toma(), h = this.hoja(r.startContainer), solo = f.childNodes.length === 1 && f.firstChild.nodeName === 'P' ? f.firstChild : null, enLinea = ![...f.childNodes].some(n => /^(P|H\d|UL|OL|TABLE|PRE|HR|BLOCKQUOTE)$/.test(n.nodeName));
      if (h?.nodeName === 'PRE') { const x = document.createTextNode([...f.childNodes].map(n => n.textContent).join('\n')); r.insertNode(x); this.cursor(x, x.length); return; }
      if (solo || enLinea || (h && /^(TD|TH)$/.test(h.nodeName))) {
        const m = document.createDocumentFragment(); if (enLinea) m.append(f); else [...f.childNodes].forEach((n, i) => { if (i) m.append(el('br')); if (esLista(n) || n.nodeName === 'TABLE') m.append(n.textContent); else m.append(...n.childNodes); });
        const br = h && h.childNodes.length === 1 && h.firstChild.nodeName === 'BR' ? h.firstChild : null, u = m.lastChild; if (!u) return; r.insertNode(m); br?.remove();
        const s = document.createRange(); s.setStartAfter(u); s.collapse(true); const q = getSelection(); q.removeAllRanges(); q.addRange(s); this.ult = s.cloneRange(); return;
      }
      let b = h ? this.arriba(h) : this.r.lastElementChild; const u = f.lastElementChild;
      if (h && h === b && h.textContent) { const c = document.createRange(); c.setStart(r.startContainer, r.startOffset); c.setEndAfter(h.lastChild); const resto = c.extractContents(); if (resto.textContent) { const n = h.cloneNode(false); delete n.dataset.s; delete n.dataset.a; n.append(resto); h.after(n); } if (!h.textContent && !h.querySelector('img')) h.replaceChildren(el('br')); }
      b.after(f); if (b.nodeName === 'P' && !b.textContent && !b.querySelector('img')) b.remove();
      this.asegura(); const d = /^(TABLE|HR)$/.test(u.nodeName) || u.querySelector(':scope > img') ? u.nextElementSibling : u; const z = u.nodeName === 'TABLE' ? u.rows[0].cells[0] : d?.matches(HOJAS) ? d : [...(d?.querySelectorAll(HOJAS) || [])].pop(); if (z) this.cursor(z, u.nodeName === 'TABLE' || d !== u ? 0 : z.childNodes.length);
    });
    pintaImagenes(this.r); this.aLaVista();
  }
  texto(t) { this.haz(() => { this.borraSeleccion(); const r = this.toma(), h = this.hoja(r.startContainer), x = document.createTextNode(t); if (h?.childNodes.length === 1 && h.firstChild.nodeName === 'BR') h.replaceChildren(x); else r.insertNode(x); this.cursor(x, x.length); }); }
  rect() { const r = this.sel() || this.ult; if (!r) return this.r.getBoundingClientRect(); const c = r.getClientRects()[0]; if (c && (c.width || c.height)) return c; return (this.hoja(r.startContainer) || this.r).getBoundingClientRect(); }
  aLaVista() { const h = this.sel() && this.hoja(this.sel().startContainer); h?.scrollIntoView({ block: 'nearest' }); }
  tabla(accion) {
    const r = this.toma(), c = this.hoja(r.startContainer)?.closest('td,th'); if (!c) return; const f = c.parentElement, t = f.closest('table'), i = c.cellIndex, cel = () => el('td', el('br'));
    this.haz(() => {
      if (accion === 'fila') { const n = el('tr', ...[...f.cells].map(cel)); f.after(n); this.cursor(n.cells[i], 0); }
      if (accion === 'columna') for (const x of t.rows) x.cells[i].after(x.cells[i].nodeName === 'TH' ? el('th', el('br')) : cel());
      if (accion === 'quitaFila') { const s = f.nextElementSibling || f.previousElementSibling; f.remove(); if (s) this.cursor(s.cells[i], 0); else t.remove(); }
      if (accion === 'quitaColumna') { for (const x of [...t.rows]) x.cells[i].remove(); if (!t.rows[0]?.cells.length) t.remove(); else this.cursor(t.rows[0].cells[Math.max(0, i - 1)], 0); }
      if (accion === 'quitaTabla') { const p = vacio(); t.replaceWith(p); this.cursor(p, 0); }
    });
  }

  // ── eventos
  antes(e) {
    if (e.inputType === 'historyUndo') { e.preventDefault(); return void this.deshacer(); }
    if (e.inputType === 'historyRedo') { e.preventDefault(); return void this.rehacer(); }
    const f = { formatBold: 'bold', formatItalic: 'italic', formatUnderline: 'underline', formatStrikeThrough: 'strikeThrough' }[e.inputType]; if (f) { e.preventDefault(); return this.comando(f); }
    if (!this.tH) this.registra();
    const r = this.sel(); if (!r) return; const h = this.hoja(r.startContainer); if (!h) return;
    if ((e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') && h.nodeName === 'PRE') {
      e.preventDefault(); const t = h.textContent; if (e.inputType === 'insertParagraph' && r.collapsed && /\n\n?$/.test(t) && this.antesDe(h, r.startContainer, r.startOffset).length >= t.replace(/\n$/, '').length && t.trim()) { this.haz(() => { h.textContent = t.replace(/\n+$/, ''); const p = vacio(); h.after(p); this.cursor(p, 0); }); return; }
      this.haz(() => { r.deleteContents(); const alFin = this.antesDe(h, r.startContainer, r.startOffset).length >= h.textContent.length, n = document.createTextNode(alFin && !h.textContent.endsWith('\n') ? '\n\n' : '\n'); h.querySelectorAll('br').forEach(b => b.remove()); r.insertNode(n); this.cursor(n, 1); h.normalize(); }); return;
    }
    if (e.inputType === 'insertParagraph' && r.collapsed) {
      const nada = !h.textContent.replace(/\u200B/g, '').trim() && !h.querySelector('img');
      if (h.nodeName === 'LI' && ![...h.childNodes].some(n => !esLista(n) && (n.nodeName === 'IMG' || n.textContent.trim()))) { e.preventDefault(); return this.haz(() => { const n = this.saca(h); this.cursor(n, 0); }); }
      if (h.nodeName === 'P' && /^(---|\*\*\*|___)$/.test(h.textContent)) { e.preventDefault(); return this.haz(() => { const l = document.createElement('hr'), p = vacio(); h.replaceWith(l); l.after(p); this.cursor(p, 0); }); }
      if (h.nodeName === 'P' && /^```\w*$/.test(h.textContent)) { e.preventDefault(); return this.haz(() => { const p = el('pre', el('br')); h.replaceWith(p); this.cursor(p, 0); }); }
      if (h.nodeName === 'BLOCKQUOTE') {
        e.preventDefault(); const alFin = this.antesDe(h, r.startContainer, r.startOffset).length >= h.textContent.replace(/\u200B/g, '').length;
        return this.haz(() => { if (nada) { const p = this.cambia(h, 'p'); this.cursor(p, 0); return; }
          [...h.childNodes].forEach(x => { if (x.nodeType === 3 && !x.data) x.remove(); }); const u = [...h.childNodes].slice(-2); if (alFin && u.length === 2 && u.every(n => n.nodeName === 'BR')) { u.forEach(n => n.remove()); const p = vacio(); h.after(p); this.cursor(p, 0); return; }
          const b = el('br'); r.insertNode(b); if (b.nextSibling?.nodeType === 3 && !b.nextSibling.data) b.nextSibling.remove(); if (alFin && !(b.nextSibling?.nodeName === 'BR')) b.after(el('br')); const q = document.createRange(); q.setStartAfter(b); q.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(q); });
      }
      if (/^T[DH]$/.test(h.nodeName)) { e.preventDefault(); document.execCommand('insertLineBreak'); return; }
    }
    if (e.inputType === 'deleteContentBackward' && this.alInicio(r, h)) {
      if (h.nodeName === 'LI') { e.preventDefault(); return this.haz(() => { const n = this.saca(h); this.cursor(n, 0); }); }
      if (/^(H\d|BLOCKQUOTE|PRE)$/.test(h.nodeName)) { e.preventDefault(); return this.haz(() => { const n = this.cambia(h, 'p'); this.cursor(n, 0); }); }
      if (/^T[DH]$/.test(h.nodeName)) { e.preventDefault(); return; }
      const a = h.previousElementSibling; if (a?.nodeName === 'HR') { e.preventDefault(); return this.haz(() => a.remove()); }
      if (a?.nodeName === 'TABLE') { e.preventDefault(); const c = a.rows[a.rows.length - 1].cells; return this.cursor(c[c.length - 1], 0); }
    }
  }
  entrada(e) {
    if (e.isComposing && e.inputType === 'insertCompositionText') { this.programa(); this.sella(); this.op.cambio(); this.sugiere(); return; }
    if (e.inputType === 'insertParagraph') { const h = this.sel() && this.hoja(this.sel().startContainer); if (h) { const antes = h.nodeName === 'LI' ? h.previousElementSibling : null; if (antes && h.dataset.hecho) delete h.dataset.hecho; if (!h.textContent.trim()) { delete h.dataset.s; delete h.dataset.a; delete h.dataset.r; if (/^H\d$/.test(h.nodeName)) { const n = this.cambia(h, 'p'); this.cursor(n, 0); } } } }
    if (/^delete/.test(e.inputType) || e.inputType === 'insertFromDrop') this.quitaEstilos();
    this.asegura(); this.sella();
    if (/^insert/.test(e.inputType) && this.atajo()) return;
    this.programa(); this.op.cambio(); this.sugiere();
  }
  programa() { if (!this.tH) this.tH = setTimeout(() => this.registra(), 700); }
  /* mientras se graba, cada renglón recuerda en qué segundo se empezó */
  sella() { const t = this.op.tiempo?.(); if (!t) return; const h = this.sel() && this.hoja(this.sel().startContainer); if (h && !/^T[DH]$/.test(h.nodeName) && !h.dataset.s && h.textContent.trim()) { h.dataset.a = t.a; h.dataset.s = t.s; h.dataset.r = reloj(t.s); } }
  /* Markdown al vuelo */
  atajo() {
    const r = this.sel(); if (!r?.collapsed || r.startContainer.nodeType !== 3) return false; const n = r.startContainer, i = r.startOffset, h = this.hoja(n); if (!h || h.nodeName === 'PRE' || n.parentElement.closest('code')) return false;
    if (h.nodeName === 'P' && /\s/.test(n.data[i - 1])) {
      const t = this.antesDe(h, n, i).replace(/\u00a0/g, ' '), m = /^(#{1,3}|[-*+•]|1[.)]|\[ ?\]|\[[xX]\]|>) $/.exec(t);
      if (m) {
        this.registra(); const q = document.createRange(); q.setStart(h, 0); q.setEnd(n, i); q.deleteContents(); if (!h.textContent) h.replaceChildren(el('br')); this.cursor(h, 0); const k = m[1];
        if (k[0] === '#') this.tipo('h' + k.length); else if (k === '>') this.tipo('blockquote'); else if (k[0] === '[') { this.lista('tareas'); if (/x/i.test(k)) this.hoja(this.toma().startContainer).dataset.hecho = '1'; } else this.lista(/\d/.test(k) ? 'ol' : 'ul'); return true;
      }
    }
    const antes = n.data.slice(0, i);
    for (const [re, tag] of [[/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*$/, 'b'], [/==([^=\s](?:[^=]*[^=\s])?)==$/, 'mark'], [/~~([^~\s](?:[^~]*[^~\s])?)~~$/, 's'], [/`([^`]+)`$/, 'code']]) {
      const m = re.exec(antes); if (!m) continue; this.registra(); const q = document.createRange(); q.setStart(n, m.index); q.setEnd(n, i); q.deleteContents(); const x = el(tag, m[1]); if (tag === 'mark') x.dataset.c = '1'; const z = document.createTextNode('\u200B'); q.insertNode(z); q.insertNode(x); this.cursor(z, 1); this.listo(); return true;
    }
    return false;
  }
  sugiere() {
    const r = this.sel(); if (!r?.collapsed || r.startContainer.nodeType !== 3 || this.hoja(r.startContainer)?.nodeName === 'PRE') return this.op.sugerir?.(null);
    const t = r.startContainer.data.slice(0, r.startOffset); let m;
    if ((m = /\[\[([^\][]{0,60})$/.exec(t))) return this.op.sugerir?.({ tipo: 'nota', texto: m[1], largo: m[0].length, rect: this.rect() });
    if ((m = /(?:^|[\s\u200B])\/([\p{L}\d]{0,20})$/u.exec(t))) return this.op.sugerir?.({ tipo: 'menu', texto: m[1], largo: m[1].length + 1, rect: this.rect() });
    this.op.sugerir?.(null);
  }
  /* borra lo escrito para llamar al menú (por ejemplo «/tab») */
  borraAntes(n) { const r = this.toma(); if (r.startContainer.nodeType !== 3) return; this.registra(); const q = document.createRange(), h = this.hoja(r.startContainer); q.setStart(r.startContainer, Math.max(0, r.startOffset - n)); q.setEnd(r.startContainer, r.startOffset); q.deleteContents(); if (h && !h.textContent && !h.querySelector('br,img')) { h.append(el('br')); this.cursor(h, 0); } this.ult = this.sel()?.cloneRange() || this.ult; }
  tecla(e) {
    if (this.op.teclaSugerencia?.(e)) return;
    const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (c && !e.altKey && k === 'z') { e.preventDefault(); return void (e.shiftKey ? this.rehacer() : this.deshacer()); }
    if (c && !e.shiftKey && !e.altKey && k === 'y') { e.preventDefault(); return void this.rehacer(); }
    if (e.key === 'Tab' && !c && !e.altKey) {
      const h = this.sel() && this.hoja(this.sel().startContainer); if (!h) return;
      if (/^T[DH]$/.test(h.nodeName)) { e.preventDefault(); const l = [...h.closest('table').querySelectorAll('td,th')], n = l[l.indexOf(h) + (e.shiftKey ? -1 : 1)]; if (n) this.cursor(n, 0); else if (!e.shiftKey) this.tabla('fila'); return; }
      if (h.nodeName === 'LI') { e.preventDefault(); this.sangra(e.shiftKey ? -1 : 1); return; }
      if (h.nodeName === 'PRE' && !e.shiftKey) { e.preventDefault(); this.texto('  '); }
    }
  }
  enCaja(e) { const li = e.target.closest?.('ul[data-tipo] > li'); if (!li || !this.r.contains(li)) return null; const x = e.clientX - li.getBoundingClientRect().left, y = e.clientY - li.getBoundingClientRect().top; return x >= -4 && x < 30 && y < 34 ? li : null; }
  toque(e) {
    const li = this.enCaja(e); if (li) { this.registra(); if (li.dataset.hecho) delete li.dataset.hecho; else li.dataset.hecho = '1'; this.listo(); return; }
    const s = e.target.closest('[data-s]'); if (s && e.clientX > s.getBoundingClientRect().right - 2) { this.op.irA?.(s.dataset.a, +s.dataset.s); return; }
    if (e.target.nodeName === 'IMG') return this.op.tocaImagen?.(e.target);
    const a = e.target.closest('a'); if (a) { e.preventDefault(); return this.op.tocaEnlace?.(a, e); }
    if (e.target === this.r && e.clientY > this.r.lastElementChild.getBoundingClientRect().bottom) { if (this.r.lastElementChild.nodeName !== 'P' || this.r.lastElementChild.textContent) { this.r.append(vacio()); } this.alFinal(); }
  }
  copia(e) {
    const r = this.sel(); if (!r || r.collapsed || !e.clipboardData) return; const d = el('div'); d.append(r.cloneContents()); if (!d.querySelector('[data-s],[data-m],mark')) return;
    d.querySelectorAll('img').forEach(i => { if (i.dataset.m) i.dataset.copia = i.dataset.m; }); d.querySelectorAll('[data-s]').forEach(x => { delete x.dataset.s; delete x.dataset.a; delete x.dataset.r; });
    e.preventDefault(); e.clipboardData.setData('text/html', d.innerHTML); e.clipboardData.setData('text/plain', r.toString().replace(/\u200B/g, ''));
  }
  async pega(e) {
    e.preventDefault(); const d = e.clipboardData; if (!d) return; const html = d.getData('text/html'), t = d.getData('text/plain'), fs = [...d.files];
    if (fs.length && !html.replace(/<img[^>]*>|<\/?(meta|html|body|!--)[^>]*>/gi, '').trim()) return this.op.archivos?.(fs);
    const h = this.sel() && this.hoja(this.sel().startContainer);
    if (h?.nodeName === 'PRE' || (!html && t && !t.includes('\n'))) { if (/^https?:\/\/\S+$/.test(t.trim())) return void this.enlaza(t.trim()); return this.texto(t.replace(/\r\n?/g, '\n')); }
    if (html) { const propias = /data-copia="/.test(html); let l = limpiar(propias ? html.replace(/ data-m="[^"]*"/g, '').replace(/data-copia=/g, 'data-m=') : html, { propio: propias }); l = await absorber(l); return this.inserta(l); }
    if (t) { const { mdAHtml } = await import('./markdown.js'), md = /^(#{1,3} |[-*+] |\d+[.)] |> |```)|\*\*\S/m.test(t); const { textoAHtml } = await import('./archivos.js'); this.inserta(limpiar(md ? mdAHtml(t) : textoAHtml(t.trim()), { propio: !md })); }
  }
  suelta(e) { const fs = [...(e.dataTransfer?.files || [])]; if (!fs.length) return; e.preventDefault(); e.stopPropagation(); const p = document.caretPositionFromPoint?.(e.clientX, e.clientY), r = p ? null : document.caretRangeFromPoint?.(e.clientX, e.clientY); if (p && this.r.contains(p.offsetNode)) this.cursor(p.offsetNode, p.offset); else if (r && this.r.contains(r.startContainer)) this.cursor(r.startContainer, r.startOffset); this.op.archivos?.(fs); }

  // ── consulta para la barra
  activo() {
    const r = this.sel() || this.ult, h = r && this.r.contains(r.startContainer) ? this.hoja(r.startContainer) : null; if (!h) return {};
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement, q = s => { try { return document.queryCommandState(s); } catch { return false; } };
    return { b: q('bold') && !/^H\d$/.test(h.nodeName), i: q('italic'), u: q('underline') && !n.closest('a'), s: q('strikeThrough'), mark: n.closest('mark')?.dataset.c || '', tinta: n.closest('[data-tinta]')?.dataset.tinta || '', code: !!n.closest('code'), tipo: h.nodeName.toLowerCase(), tono: h.dataset.tono || '', lista: h.nodeName === 'LI' ? (h.parentElement.dataset.tipo || h.parentElement.nodeName.toLowerCase()) : '', tabla: !!h.closest('table'), al: h.dataset.al || '' };
  }
}
