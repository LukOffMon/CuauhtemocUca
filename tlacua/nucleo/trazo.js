// Dibujo a mano: lápiz, colores, borrador por trazo. Con lápiz óptico ignora la palma.
import { h, boton, dialogo, icono } from './ui.js';
const TINTAS = ['#2C2536', '#1F45C4', '#C2283F', '#1F7A4D'], NOMBRES = ['Negro', 'Azul', 'Rojo', 'Verde'];
export function dibujar() {
  return new Promise(ok => {
    let tr = [], ido = [], act = null, color = TINTAS[0], ancho = 3, borra = false, lapiz = false, sale = null;
    const c = h('canvas', { clase: 'lienzo', 'aria-label': 'Lienzo para dibujar' }), x = c.getContext('2d');
    const pinta = (k, t) => { k.strokeStyle = t.c; k.fillStyle = t.c; k.lineCap = k.lineJoin = 'round'; const p = t.p; if (p.length === 1) { k.beginPath(); k.arc(p[0][0], p[0][1], t.w / 2, 0, 7); k.fill(); return; } for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], z = p[i - 2] || a; k.lineWidth = t.w * (.4 + b[2] * 1.2); k.beginPath(); k.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); k.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); k.stroke(); } };
    const todo = () => { const d = devicePixelRatio || 1, r = c.getBoundingClientRect(); if (c.width !== Math.round(r.width * d)) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, r.width, r.height); tr.forEach(t => pinta(x, t)); };
    const punto = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === 'pen' ? e.pressure || .5 : .5]; };
    const quita = ([a, b]) => { const n = tr.findLastIndex(t => t.p.some(q => Math.hypot(q[0] - a, q[1] - b) < 14)); if (n >= 0) { ido.push(...tr.splice(n, 1)); todo(); } };
    c.onpointerdown = e => { if (e.pointerType === 'pen') lapiz = true; else if (lapiz && e.pointerType === 'touch') return; if (act || e.button) return; c.setPointerCapture(e.pointerId); act = { id: e.pointerId, t: borra ? null : { c: color, w: ancho, p: [punto(e)] } }; if (borra) quita(punto(e)); else { tr.push(act.t); ido = []; todo(); } };
    c.onpointermove = e => { if (act?.id !== e.pointerId) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) if (borra) quita(punto(q)); else act.t.p.push(punto(q)); if (!borra) todo(); };
    c.onpointerup = c.onpointercancel = e => { if (act?.id === e.pointerId) act = null; };
    const marca = () => { barra.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(!borra && b.dataset.c === color))); bor.setAttribute('aria-pressed', String(borra)); };
    const bor = boton('Borrar', () => { borra = !borra; marca(); });
    const barra = h('div', { clase: 'fila' }, TINTAS.map((t, i) => h('button', { type: 'button', clase: 'tinta', 'data-c': t, style: `--c:${t}`, 'aria-label': NOMBRES[i], onclick: () => { color = t; borra = false; marca(); } })),
      h('label', { clase: 'grosor' }, 'Grosor', h('input', { type: 'range', min: 1, max: 14, value: 3, oninput: e => { ancho = +e.target.value; } })), bor,
      h('button', { type: 'button', clase: 'solo', 'aria-label': 'Deshacer trazo', onclick: () => { const t = tr.pop(); if (t) ido.push(t); todo(); } }, icono('deshacer')), h('button', { type: 'button', clase: 'solo', 'aria-label': 'Rehacer trazo', onclick: () => { const t = ido.pop(); if (t) tr.push(t); todo(); } }, icono('rehacer')),
      boton('Poner en la nota', async () => {
        if (!tr.length) return d.close(); const P = tr.flatMap(t => t.p), m = 16, a = Math.min(...P.map(p => p[0])) - m, b = Math.min(...P.map(p => p[1])) - m, w = Math.max(...P.map(p => p[0])) + m - a, al = Math.max(...P.map(p => p[1])) + m - b;
        const k = document.createElement('canvas'); k.width = w * 2; k.height = al * 2; const z = k.getContext('2d'); z.fillStyle = '#fff'; z.fillRect(0, 0, k.width, k.height); z.setTransform(2, 0, 0, 2, -a * 2, -b * 2); tr.forEach(t => pinta(z, t)); sale = await new Promise(r => k.toBlob(r, 'image/png')); d.close();
      }, { clase: 'btn fuerte' }));
    const ob = new ResizeObserver(todo), d = dialogo('Dibujar', [c, barra], { clase: 'grande dibujo', alCerrar: () => { ob.disconnect(); ok(sale); } }); marca(); ob.observe(c);
  });
}
