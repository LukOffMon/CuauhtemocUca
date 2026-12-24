// RTF (WordPad, TextEdit): texto con negritas, cursivas y subrayado.
const esc = s => s.replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[x]));
const FUERA = /^(fonttbl|colortbl|stylesheet|info|pict|header|footer|headerl|headerr|footerl|footerr|object|themedata|datastore|listtable|listoverridetable|rsidtbl|generator|xmlnstbl|fldinst|filetbl|latentstyles|expandedcolortbl)$/;
const SIMB = { par: '\n', line: '\u2028', tab: '\t', emdash: '—', endash: '–', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”', bullet: '•', cell: '\t', row: '\n', '~': '\u00a0', _: '-' };
export function rtfAHtml(r) {
  const re = /\\([a-z]+)(-?\d+)? ?|\\'([0-9a-f]{2})|\\([^a-z0-9])|([{}])|[\r\n]+|([^\\{}\r\n]+)/gi, pila = []; let e = { b: 0, i: 0, u: 0, x: 0, uc: 1 }, salta = 0, p = '', s = '', m;
  const cp = new TextDecoder('windows-1252');
  const pon = t => { if (e.x || !t) return; if (salta) { const n = Math.min(salta, t.length); t = t.slice(n); salta -= n; if (!t) return; } t = esc(t); if (e.u) t = `<u>${t}</u>`; if (e.i) t = `<i>${t}</i>`; if (e.b) t = `<b>${t}</b>`; p += t; };
  const fin = () => { for (const k of 'biu') p = p.replaceAll(`</${k}><${k}>`, ''); if (p.trim()) s += `<p>${p}</p>`; p = ''; };
  while ((m = re.exec(r))) {
    const [, w, n, hx, sim, ll, t] = m;
    if (ll === '{') pila.push({ ...e }); else if (ll === '}') { e = pila.pop() || e; salta = 0; }
    else if (hx) pon(cp.decode(new Uint8Array([parseInt(hx, 16)])));
    else if (sim) { if (sim === '*') e.x = 1; else if (sim === '\n' || sim === '\r') { if (!e.x) fin(); } else pon(SIMB[sim] || sim); }
    else if (w) {
      if (FUERA.test(w)) e.x = 1; else if (w === 'par' || w === 'row') { if (!e.x) fin(); } else if (w === 'line') { if (!e.x) p += '<br>'; }
      else if (w === 'b' || w === 'i') e[w] = n === '0' ? 0 : 1; else if (w === 'ul') e.u = n === '0' ? 0 : 1; else if (w === 'ulnone') e.u = 0; else if (w === 'plain') e.b = e.i = e.u = 0; else if (w === 'uc') e.uc = +n;
      else if (w === 'u') { salta = 0; pon(String.fromCharCode(+n < 0 ? +n + 65536 : +n)); salta = e.uc; } else if (SIMB[w]) pon(SIMB[w]);
    } else if (t) pon(t);
  }
  fin(); return s;
}
