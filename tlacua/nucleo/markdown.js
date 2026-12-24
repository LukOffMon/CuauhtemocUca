// Markdown ⇄ HTML. mdAHtml no toca el DOM (se prueba en Node); lo que produce pasa después por limpiar().
const esc = s => s.replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
function linea(s) {
  const guarda = []; const g = h => `\u0001${guarda.push(h) - 1}\u0002`;
  s = s.replace(/[\u0001\u0002]/g, '').replace(/\\([\\`*_{}[\]()#+\-.!~=>|])/g, (_, c) => g(esc(c)));
  s = s.replace(/(`+)(.+?)\1(?!`)/g, (_, a, t) => g(`<code>${esc(t.trim())}</code>`));
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;.*?&quot;)?\)/g, (_, a, u) => g(`<img src="${u}" alt="${a}">`));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;.*?&quot;)?\)/g, (_, a, u) => g(`<a href="${u}">`) + a + g('</a>'));
  s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, (_, u) => g(`<a href="${u}">${u}</a>`));
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)\u0001]+[^\s<).,;:\u0001])/g, (_, a, u) => a + g(`<a href="${u}">${u}</a>`));
  s = s.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<b>$1</b>').replace(/(^|[^\w])__(?=\S)(.+?)(?<=\S)__(?!\w)/g, '$1<b>$2</b>');
  s = s.replace(/\*(?=[^\s*])(.+?)(?<=[^\s*])\*/g, '<i>$1</i>').replace(/(^|[^\w])_(?=\S)(.+?)(?<=\S)_(?!\w)/g, '$1<i>$2</i>');
  s = s.replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/==(.+?)==/g, '<mark>$1</mark>');
  s = s.replace(/&lt;(\/?(?:u|sub|sup|mark))&gt;/g, '<$1>').replace(/&lt;br ?\/?&gt;/g, '<br>');
  for (let i = 0; i < 3; i++) s = s.replace(/\u0001(\d+)\u0002/g, (_, n) => guarda[n]);
  return s;
}
const LI = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/, SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const celdas = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(x => linea(x.trim().replace(/\\\|/g, '|')));

export function mdAHtml(md) {
  const L = md.replace(/\r\n?/g, '\n').replace(/^\uFEFF?---\n[\s\S]*?\n---\n/, '').split('\n'), r = []; let i = 0;
  while (i < L.length) {
    const l = L[i]; let m;
    if (!l.trim()) { i++; continue; }
    if ((m = /^\s*(```+|~~~+)/.exec(l))) { const t = []; i++; while (i < L.length && !L[i].trim().startsWith(m[1])) t.push(L[i++]); i++; r.push(`<pre>${esc(t.join('\n'))}</pre>`); continue; }
    if ((m = /^(#{1,6})\s+(.*?)\s*#*$/.exec(l))) { r.push(`<h${Math.min(3, m[1].length)}>${linea(m[2])}</h${Math.min(3, m[1].length)}>`); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { r.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)) {
      const t = []; while (i < L.length && /^\s*>/.test(L[i])) t.push(L[i++].replace(/^\s*>\s?/, '')); let tono = '';
      if ((m = /^\[!(\w+)\]\s*(.*)/.exec(t[0]))) { tono = { TIP: 'idea', NOTE: 'idea', IMPORTANT: 'ojo', WARNING: 'ojo', CAUTION: 'ojo', QUESTION: 'duda' }[m[1].toUpperCase()] || ''; t[0] = m[2]; if (!t[0]) t.shift(); }
      r.push(`<blockquote${tono && ` data-tono="${tono}"`}>${t.map(linea).join('<br>')}</blockquote>`); continue;
    }
    if (l.includes('|') && SEP.test(L[i + 1] || '')) {
      let t = `<table><tr>${celdas(l).map(x => `<th>${x}</th>`).join('')}</tr>`; i += 2;
      while (i < L.length && L[i].includes('|') && L[i].trim()) t += `<tr>${celdas(L[i++]).map(x => `<td>${x}</td>`).join('')}</tr>`;
      r.push(t + '</table>'); continue;
    }
    if (LI.test(l)) {
      const pila = []; let s = '';
      while (i < L.length) {
        m = LI.exec(L[i]);
        if (!m) { if (L[i].trim() && /^\s+/.test(L[i]) && pila.length) { s += '<br>' + linea(L[i].trim()); i++; continue; } if (!L[i].trim() && LI.test(L[i + 1] || '')) { i++; continue; } break; }
        const s0 = m[1].replace(/\t/g, '    ').length, tag = /\d/.test(m[2]) ? 'ol' : 'ul', tarea = /^\[([ xX])\]\s+(.*)/.exec(m[3]);
        while (pila.length && s0 < pila.at(-1).s) s += `</li></${pila.pop().tag}>`;
        if (!pila.length || s0 > pila.at(-1).s + 1) { pila.push({ s: s0, tag }); s += `<${tag}${tarea ? ' data-tipo="tareas"' : ''}>`; }
        else if (pila.at(-1).tag !== tag) { s += `</li></${pila.pop().tag}><${tag}${tarea ? ' data-tipo="tareas"' : ''}>`; pila.push({ s: s0, tag }); }
        else s += '</li>';
        s += `<li${tarea && tarea[1] !== ' ' ? ' data-hecho="1"' : ''}>${linea(tarea ? tarea[2] : m[3])}`; i++;
      }
      while (pila.length) s += `</li></${pila.pop().tag}>`; r.push(s); continue;
    }
    const t = [l]; i++;
    while (i < L.length && L[i].trim() && !/^\s*(#{1,6}\s|>|```|~~~)/.test(L[i]) && !LI.test(L[i])) {
      if (/^\s*(=+|-+)\s*$/.test(L[i])) { r.push(`<h${L[i].includes('=') ? 1 : 2}>${t.map(linea).join(' ')}</h${L[i].includes('=') ? 1 : 2}>`); t.length = 0; i++; break; }
      t.push(L[i++]);
    }
    if (t.length) r.push(`<p>${t.map(x => linea(x.trim())).join('<br>')}</p>`);
  }
  return r.join('');
}

/* HTML propio (ya limpio) a Markdown. Necesita DOM. */
export function htmlAMd(html) {
  const b = new DOMParser().parseFromString(html, 'text/html').body;
  const env = (t, a, c = a) => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t); return m[2] ? m[1] + a + m[2] + c + m[3] : t; };
  const inl = n => [...n.childNodes].map(x => {
    if (x.nodeType === 3) return x.data.replace(/\u200B/g, '').replace(/([\\`*_[\]])/g, '\\$1');
    const t = inl(x);
    switch (x.nodeName) {
      case 'BR': return '\n'; case 'B': return env(t, '**'); case 'I': return env(t, '*'); case 'S': return env(t, '~~'); case 'MARK': return env(t, '=='); case 'U': return env(t, '<u>', '</u>'); case 'SUB': return `<sub>${t}</sub>`; case 'SUP': return `<sup>${t}</sup>`;
      case 'CODE': return '`' + x.textContent + '`'; case 'A': return x.getAttribute('href').startsWith('#nota:') ? `[[${x.textContent}]]` : `[${t}](${x.getAttribute('href')})`;
      case 'IMG': return `![${x.alt}](${x.getAttribute('src') || ''})`; case 'UL': case 'OL': return ''; default: return t;
    }
  }).join('');
  const li = (l, s) => [...l.children].map((x, i) => s + (l.dataset.tipo ? `- [${x.dataset.hecho ? 'x' : ' '}] ` : l.tagName === 'OL' ? `${i + 1}. ` : '- ') + inl(x).replace(/\n+$/, '').replace(/\n/g, `\n${s}  `) + [...x.children].filter(y => /^[UO]L$/.test(y.tagName)).map(y => '\n' + li(y, s + '    ')).join('')).join('\n');
  return [...b.children].map(x => {
    const t = () => inl(x).replace(/\n+$/, '');
    switch (x.tagName) {
      case 'H1': case 'H2': case 'H3': return '#'.repeat(+x.tagName[1]) + ' ' + t().replace(/\n/g, ' ');
      case 'HR': return '---'; case 'PRE': return '```\n' + x.textContent + '\n```';
      case 'BLOCKQUOTE': return (x.dataset.tono ? `> [!${{ idea: 'TIP', ojo: 'IMPORTANT', duda: 'QUESTION' }[x.dataset.tono]}]\n` : '') + t().split('\n').map(y => '> ' + y).join('\n');
      case 'UL': case 'OL': return li(x, '');
      case 'TABLE': { const f = [...x.rows].map(r => '| ' + [...r.cells].map(c => inl(c).replace(/\n+$/, '').replace(/\n/g, '<br>').replace(/\|/g, '\\|')).join(' | ') + ' |'); f.splice(1, 0, '|' + ' --- |'.repeat(x.rows[0].cells.length)); return f.join('\n'); }
      default: return t().replace(/^(\s*)([-+#>]|\d+[.)])(\s)/, '$1\\$2$3').replace(/\n/g, '  \n');
    }
  }).filter(Boolean).join('\n\n') + '\n';
}
