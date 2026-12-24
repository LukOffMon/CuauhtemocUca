// Word (.docx) y LibreOffice (.odt): leer y crear sin bibliotecas externas.
import { leerZip, crearZip } from './zip.js';
import { esc } from './limpiar.js';
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const xml = u => new DOMParser().parseFromString(typeof u === 'string' ? u : new TextDecoder().decode(u), 'application/xml');
const hijos = (n, ...t) => [...(n?.children || [])].filter(x => t.includes(x.localName));
const uno = (n, t) => hijos(n, t)[0];
const val = (n, a = 'val') => n ? [...n.attributes].find(x => x.localName === a)?.value ?? null : null;
const TIPOS = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
async function dataImg(zip, ruta) { const t = TIPOS[ruta.split('.').pop().toLowerCase()], f = zip.get(ruta); return t && f ? `data:${t};base64,${b64(await f())}` : ''; }
/* renglones de lista con nivel → listas anidadas */
function listas(items) {
  let s = ''; const pila = [];
  for (const { n, tag, html } of items) {
    while (pila.length > n + 1) s += `</li></${pila.pop()}>`;
    if (pila.length === n + 1) { if (pila[n] !== tag) { s += `</li></${pila.pop()}><${tag}>`; pila.push(tag); } else s += '</li>'; }
    else while (pila.length < n + 1) { s += `<${tag}>` + (pila.length < n ? '<li>' : ''); pila.push(tag); }
    s += `<li>${html}`;
  }
  while (pila.length) s += `</li></${pila.pop()}>`; return s;
}
const encendido = n => n && !['0', 'false', 'none'].includes(val(n) ?? '1');

export async function leerDocx(buf) {
  const zip = leerZip(buf), dame = async r => zip.has(r) ? xml(await zip.get(r)()) : null;
  const doc = await dame('word/document.xml'); if (!doc) throw new Error('Este .docx no tiene documento adentro');
  const est = {}, rel = {}, nums = {}, abst = {};
  for (const s of (await dame('word/styles.xml'))?.getElementsByTagNameNS(W, 'style') || []) est[val(s, 'styleId')] = { nombre: (val(uno(s, 'name')) || '').toLowerCase(), num: val(uno(uno(uno(s, 'pPr'), 'numPr'), 'numId')), base: val(uno(s, 'basedOn')) };
  for (const r of (await dame('word/_rels/document.xml.rels'))?.documentElement.children || []) rel[r.getAttribute('Id')] = r.getAttribute('Target');
  const num = await dame('word/numbering.xml');
  if (num) { for (const a of num.getElementsByTagNameNS(W, 'abstractNum')) abst[val(a, 'abstractNumId')] = hijos(a, 'lvl').map(l => val(uno(l, 'numFmt'))); for (const n of num.getElementsByTagNameNS(W, 'num')) nums[val(n, 'numId')] = abst[val(uno(n, 'abstractNumId'))]; }
  const corrida = async r => {
    let s = ''; const pr = uno(r, 'rPr');
    for (const x of r.children) {
      if (x.localName === 't') s += esc(x.textContent); else if (x.localName === 'tab') s += ' '; else if (x.localName === 'br' || x.localName === 'cr') s += val(x, 'type') === 'page' ? '' : '<br>'; else if (x.localName === 'noBreakHyphen') s += '-';
      else if (x.localName === 'drawing' || x.localName === 'pict' || x.localName === 'AlternateContent') { const vistos = new Set(); for (const b of x.getElementsByTagName('*')) { const id = b.localName === 'blip' ? val(b, 'embed') : b.localName === 'imagedata' ? val(b, 'id') : null; if (!id || vistos.has(id) || !rel[id]) continue; vistos.add(id); const d = await dataImg(zip, rel[id].startsWith('/') ? rel[id].slice(1) : 'word/' + rel[id]); if (d) s += `<img src="${d}" alt="">`; } }
    }
    if (!s || !pr) return s;
    if (encendido(uno(pr, 'b'))) s = `<b>${s}</b>`; if (encendido(uno(pr, 'i'))) s = `<i>${s}</i>`; if (encendido(uno(pr, 'u'))) s = `<u>${s}</u>`; if (encendido(uno(pr, 'strike'))) s = `<s>${s}</s>`;
    const va = val(uno(pr, 'vertAlign')); if (va === 'superscript') s = `<sup>${s}</sup>`; if (va === 'subscript') s = `<sub>${s}</sub>`;
    const m = val(uno(pr, 'highlight')), sh = val(uno(pr, 'shd'), 'fill');
    if (m && m !== 'none') s = `<mark data-c="${/green/i.test(m) ? 3 : /cyan|blue/i.test(m) ? 4 : /magenta|red/i.test(m) ? 2 : 1}">${s}</mark>`;
    else if (sh && /^[0-9a-f]{6}$/i.test(sh) && !/^f{6}$/i.test(sh)) s = `<span style="background-color:#${sh}">${s}</span>`;
    return s;
  };
  const interior = async p => {
    let s = '';
    for (const x of p.children) {
      if (x.localName === 'r') s += await corrida(x);
      else if (x.localName === 'hyperlink') { const u = rel[val(x, 'id')]; const t = await interior(x); s += u ? `<a href="${esc(u)}">${t}</a>` : t; }
      else if (['ins', 'smartTag', 'sdt', 'sdtContent', 'fldSimple'].includes(x.localName)) s += await interior(x);
      else if (x.localName === 'oMath' || x.localName === 'oMathPara') s += esc(x.textContent);
    }
    return s;
  };
  const nivel = e => { for (let i = 0; e && i < 6; i++, e = est[e.base]) { const m = /^heading (\d)/.exec(e.nombre); if (m) return Math.min(3, +m[1]); if (e.nombre === 'title') return 1; } return 0; };
  const cuerpo = async n => {
    let s = '', it = []; const vacia = () => { if (it.length) s += listas(it); it = []; };
    for (const x of n.children) {
      if (x.localName === 'p') {
        const pr = uno(x, 'pPr'), idE = val(uno(pr, 'pStyle')), e = est[idE] || { nombre: '' }, h = nivel(e), t = await interior(x), np = uno(pr, 'numPr'), id = val(uno(np, 'numId')) ?? e.num;
        if (!h && id && id !== '0') { const n = Math.min(8, +(val(uno(np, 'ilvl')) || 0)); it.push({ n, tag: ['bullet', 'none', undefined, null].includes(nums[id]?.[n]) ? 'ul' : 'ol', html: t }); continue; }
        vacia(); if (!t.trim()) continue;
        const al = val(uno(pr, 'jc')), a = al === 'center' || al === 'right' ? ` style="text-align:${al}"` : '';
        s += h ? `<h${h}${a}>${t}</h${h}>` : /quote|cita/.test(e.nombre) ? `<blockquote>${t}</blockquote>` : /code|código|preformatted/.test(e.nombre) ? `<pre>${t}</pre>` : `<p${a}>${t}</p>`;
      } else if (x.localName === 'tbl') { vacia(); s += '<table>'; for (const f of hijos(x, 'tr')) { s += '<tr>'; for (const c of hijos(f, 'tc')) s += `<td>${await cuerpo(c)}</td>`; s += '</tr>'; } s += '</table>'; }
      else if (x.localName === 'sdt') { vacia(); s += await cuerpo(uno(x, 'sdtContent') || x); }
    }
    vacia(); return s;
  };
  return (await cuerpo(uno(doc.documentElement, 'body'))).replace(/<\/pre><pre>/g, '\n');
}

export async function leerOdt(buf) {
  const zip = leerZip(buf); if (!zip.has('content.xml')) throw new Error('Este .odt no tiene documento adentro');
  const doc = xml(await zip.get('content.xml')()), est = {}, ord = {};
  const at = (n, a) => [...n.attributes].find(x => x.localName === a)?.value;
  for (const s of doc.getElementsByTagName('*')) {
    if (s.localName === 'style') { const t = uno(s, 'text-properties'); est[at(s, 'name')] = { b: t && at(t, 'font-weight') === 'bold', i: t && at(t, 'font-style') === 'italic', u: t && !['none', undefined].includes(at(t, 'text-underline-style')), s: t && !['none', undefined].includes(at(t, 'text-line-through-style')), f: t && at(t, 'background-color') }; }
    if (s.localName === 'list-style') ord[at(s, 'name')] = s.children[0]?.localName === 'list-level-style-number';
  }
  const inl = async n => {
    let s = '';
    for (const x of n.childNodes) {
      if (x.nodeType === 3) { s += esc(x.data); continue; } if (x.nodeType !== 1) continue;
      const l = x.localName;
      if (l === 's') s += ' '; else if (l === 'tab') s += ' '; else if (l === 'line-break') s += '<br>';
      else if (l === 'a') s += `<a href="${esc(at(x, 'href') || '')}">${await inl(x)}</a>`;
      else if (l === 'image') { const d = await dataImg(zip, at(x, 'href') || ''); if (d) s += `<img src="${d}" alt="">`; }
      else if (l === 'annotation' || l === 'note' || l === 'desc' || l === 'title') continue;
      else { let t = await inl(x); if (l === 'span') { const e = est[at(x, 'style-name')] || {}; for (const k of 'bius') if (e[k]) t = `<${k}>${t}</${k}>`; if (e.f && e.f !== 'transparent') t = `<span style="background-color:${esc(e.f)}">${t}</span>`; } s += t; }
    }
    return s;
  };
  const blo = async (n, orden) => {
    let s = '';
    for (const x of n.children) {
      const l = x.localName;
      if (l === 'h') { const k = Math.min(3, +(at(x, 'outline-level') || 1)); s += `<h${k}>${await inl(x)}</h${k}>`; }
      else if (l === 'p') s += `<p>${await inl(x)}</p>`;
      else if (l === 'list') { const o = at(x, 'style-name') ? ord[at(x, 'style-name')] : orden, t = o ? 'ol' : 'ul'; s += `<${t}>`; for (const y of hijos(x, 'list-item', 'list-header')) s += `<li>${await blo(y, o)}</li>`; s += `</${t}>`; }
      else if (l === 'table') { s += '<table>'; for (const f of x.getElementsByTagName('*')) if (f.localName === 'table-row') { s += '<tr>'; for (const c of hijos(f, 'table-cell')) s += `<td>${await blo(c)}</td>`; s += '</tr>'; } s += '</table>'; }
      else if (l === 'section' || l === 'text-box' || l === 'frame') s += await blo(x);
    }
    return s;
  };
  const t = [...doc.getElementsByTagName('*')].find(x => x.localName === 'text' && x.parentNode.localName === 'body'); return t ? blo(t) : '';
}

/* imagen a PNG o JPEG con medidas: Word no abre WebP */
async function paraWord(src) {
  const b = await (await fetch(src)).blob(), m = await createImageBitmap(b); let u = b;
  if (!/png|jpeg/.test(b.type)) { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); u = await new Promise(ok => c.toBlob(ok, 'image/png')); }
  return { dato: new Uint8Array(await u.arrayBuffer()), ext: u.type === 'image/jpeg' ? 'jpeg' : 'png', w: m.width, h: m.height };
}
/* imagen(id) devuelve una URL que se pueda leer */
export async function crearDocx(titulo, html, imagen) {
  const b = new DOMParser().parseFromString(html, 'text/html').body, rels = [], medios = [], ords = []; let nImg = 0;
  const x = s => esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b]/g, '');
  const COLOR = { roja: 'C2283F', azul: '1F45C4', verde: '1F7A4D', gris: '6B6575' };
  const corrida = (t, f) => {
    const pr = (f.code ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>' : '') + (f.b ? '<w:b/>' : '') + (f.i ? '<w:i/>' : '') + (f.s ? '<w:strike/>' : '') + (f.tinta ? `<w:color w:val="${COLOR[f.tinta]}"/>` : f.a ? '<w:color w:val="1F45C4"/>' : '') + (f.mark ? `<w:highlight w:val="${['yellow', 'magenta', 'green', 'cyan'][f.mark - 1]}"/>` : '') + (f.u || f.a ? '<w:u w:val="single"/>' : '') + (f.sup ? '<w:vertAlign w:val="superscript"/>' : f.sub ? '<w:vertAlign w:val="subscript"/>' : '');
    return `<w:r>${pr && `<w:rPr>${pr}</w:rPr>`}${t.split('\n').map((y, i) => (i ? '<w:br/>' : '') + (y ? `<w:t xml:space="preserve">${x(y)}</w:t>` : '')).join('')}</w:r>`;
  };
  const inl = async (n, f = {}) => {
    let s = '';
    for (const y of n.childNodes) {
      if (y.nodeType === 3) { if (y.data) s += corrida(y.data, f); continue; }
      const t = y.nodeName.toLowerCase();
      if (t === 'br') { if (y.nextSibling && !/^[UO]L$/.test(y.nextSibling.nodeName)) s += '<w:r><w:br/></w:r>'; continue; } if (t === 'ul' || t === 'ol') continue;
      if (t === 'img') {
        try {
          const m = await paraWord(await imagen(y)), id = ++nImg, tope = 5760000 * (({ 33: .33, 66: .66 })[y.dataset.an] || 1), k = Math.min(1, tope / (m.w * 9525)), cx = Math.round(m.w * 9525 * k), cy = Math.round(m.h * 9525 * k);
          medios.push([`word/media/i${id}.${m.ext}`, m.dato]); rels.push(`<Relationship Id="img${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/i${id}.${m.ext}"/>`);
          s += `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Imagen ${id}" descr="${x(y.alt || '')}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="Imagen ${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
        } catch { s += corrida('[imagen]', f); } continue;
      }
      const g = { ...f }; if (['b', 'i', 'u', 's', 'sub', 'sup', 'code'].includes(t)) g[t] = true; if (t === 'mark') g.mark = +(y.dataset.c || 1); if (y.dataset?.tinta) g.tinta = y.dataset.tinta;
      if (t === 'a' && /^(https?|mailto|tel):/.test(y.getAttribute('href') || '')) { const id = `en${rels.length}`; rels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${x(y.getAttribute('href'))}" TargetMode="External"/>`); s += `<w:hyperlink r:id="${id}">${await inl(y, { ...g, a: true })}</w:hyperlink>`; } else s += await inl(y, g);
    }
    return s;
  };
  const p = async (n, pr = '') => { const al = n.dataset?.al; return `<w:p><w:pPr>${pr}${al ? `<w:jc w:val="${al}"/>` : ''}</w:pPr>${await inl(n)}</w:p>`; };
  const lista = async (l, nv = 0) => {
    let s = '', id = 1; if (l.tagName === 'OL') { id = ords.length + 2; ords.push(id); }
    for (const y of l.children) {
      const c = l.dataset.tipo ? corrida(y.dataset.hecho ? '☑ ' : '☐ ', {}) : '';
      s += `<w:p><w:pPr>${c ? `<w:ind w:left="${360 * (nv + 1)}"/>` : `<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="${Math.min(8, nv)}"/><w:numId w:val="${id}"/></w:numPr>`}</w:pPr>${c}${await inl(y)}</w:p>`;
      for (const z of y.children) if (/^[UO]L$/.test(z.tagName)) s += await lista(z, nv + 1);
    }
    return s;
  };
  let c = titulo ? `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr>${corrida(titulo, {})}</w:p>` : '';
  for (const y of b.children) {
    const t = y.tagName;
    if (/^H[1-3]$/.test(t)) c += await p(y, `<w:pStyle w:val="Heading${t[1]}"/>`); else if (t === 'UL' || t === 'OL') c += await lista(y);
    else if (t === 'BLOCKQUOTE') c += await p(y, '<w:pStyle w:val="Quote"/>'); else if (t === 'PRE') c += await p(y, '<w:pStyle w:val="Code"/>');
    else if (t === 'HR') c += '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="8D8797"/></w:pBdr></w:pPr></w:p>';
    else if (t === 'TABLE') {
      const n = y.rows[0]?.cells.length || 1, bor = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(k => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="8D8797"/>`).join('');
      c += `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${bor}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${Math.floor(9026 / n)}"/>`.repeat(n)}</w:tblGrid>`;
      for (const f of y.rows) { c += '<w:tr>'; for (const d of f.cells) c += `<w:tc><w:tcPr><w:tcW w:w="${Math.floor(9026 / n)}" w:type="dxa"/></w:tcPr><w:p>${await inl(d, d.tagName === 'TH' ? { b: true } : {})}</w:p></w:tc>`; c += '</w:tr>'; }
      c += '</w:tbl><w:p/>';
    } else c += await p(y);
  }
  const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006';
  const est = (id, nom, pr, rp) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nom}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${pr}</w:pPr><w:rPr>${rp}</w:rPr></w:style>`;
  const niveles = (f, t) => [...Array(9).keys()].map(i => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${f}"/><w:lvlText w:val="${t(i)}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + 360 * i}" w:hanging="360"/></w:pPr></w:lvl>`).join('');
  return crearZip([
    ['[Content_Types].xml', `${CAB}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>${[['document', 'document.main'], ['styles', 'styles'], ['numbering', 'numbering']].map(([a, t]) => `<Override PartName="/word/${a}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${CAB}<Relationships xmlns="${P}/relationships"><Relationship Id="r1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', `${CAB}<w:document xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${c}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ['word/_rels/document.xml.rels', `${CAB}<Relationships xmlns="${P}/relationships"><Relationship Id="st" Type="${R}/styles" Target="styles.xml"/><Relationship Id="nu" Type="${R}/numbering" Target="numbering.xml"/>${rels.join('')}</Relationships>`],
    ['word/styles.xml', `${CAB}<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="23"/><w:lang w:val="es-MX"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${est('Title', 'Title', '', '<w:b/><w:sz w:val="52"/>')}${[34, 28, 25].map((s, i) => est('Heading' + (i + 1), 'heading ' + (i + 1), `<w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="${i}"/>`, `<w:b/><w:sz w:val="${s}"/>`)).join('')}${est('Quote', 'Quote', '<w:pBdr><w:left w:val="single" w:sz="18" w:space="10" w:color="F7A3B5"/></w:pBdr><w:ind w:left="360"/>', '')}${est('Code', 'Code', '<w:shd w:val="clear" w:color="auto" w:fill="EEF2F8"/>', '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="20"/>')}${est('ListParagraph', 'List Paragraph', '<w:ind w:left="720"/><w:contextualSpacing/>', '')}</w:styles>`],
    ['word/numbering.xml', `${CAB}<w:numbering xmlns:w="${W}"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="multilevel"/>${niveles('bullet', () => '•')}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="multilevel"/>${niveles('decimal', i => `%${i + 1}.`)}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${ords.map(i => `<w:num w:numId="${i}"><w:abstractNumId w:val="1"/>${[...Array(9).keys()].map(n => `<w:lvlOverride w:ilvl="${n}"><w:startOverride w:val="1"/></w:lvlOverride>`).join('')}</w:num>`).join('')}</w:numbering>`],
    ...medios
  ]);
}
