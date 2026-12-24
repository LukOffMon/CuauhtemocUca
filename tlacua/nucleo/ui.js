// Piezas de interfaz compartidas. Todo el texto entra como nodo de texto: nada de innerHTML con datos del usuario.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PROPIEDADES = new Set(['value', 'checked', 'disabled', 'selected', 'open']);

export function h(etiqueta, atributos = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'clase') e.className = v;
    else if (PROPIEDADES.has(k)) e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat(3).filter(x => x != null && x !== false));
  return e;
}

const TRAZOS = {
  mas: 'M12 5v14M5 12h14', buscar: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.5 4.5', atras: 'M15 5l-7 7 7 7', cerrar: 'M6 6l12 12M18 6L6 18',
  puntos: 'M5 12h.01M12 12h.01M19 12h.01', enviar: 'M4 12L20 4l-5 16-4-7-7-1z', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4',
  libreta: 'M7 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 3v18', notas: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', repasar: 'M4 8h12v12H4zM8 8V4h12v12h-4',
  fijar: 'M9 3h6l-1 6 4 4H6l4-4zM12 13v8', basura: 'M5 7h14M10 4h4M7 7l1 13h8l1-13', abrir: 'M4 7V5h6l2 2h8v12H4zM12 10v6M9 13l3 3 3-3', reloj: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4l3 2',
  negrita: 'M8 5h5a3.5 3.5 0 0 1 0 7H8zM8 12h6a3.5 3.5 0 0 1 0 7H8z', cursiva: 'M10 5h7M7 19h7M14 5l-4 14', subrayado: 'M7 4v7a5 5 0 0 0 10 0V4M6 20h12', tachado: 'M4 12h16M16 7.5C15 5.5 8 4.500 8 8.500M8 16.500c1 2.500 8 2.500 8-1.500',
  marcador: 'M9 14l8-9 3 3-9 8H9zM9 14l-3 5h5l1-2M4 21h16', titulo: 'M6 5v14M18 5v14M6 12h12', lista: 'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01', numeros: 'M10 6h10M10 12h10M10 18h10M4 5l1.500-1v5M4 15.500c1-1.500 3-.5 2 1L4 19h2.500',
  tareas: 'M4 5h5v5H4zM4 14h5v5H4zM12 7.500h8M12 16.500h8M5 7.500l1 1 2-2', cita: 'M5 5v14M10 8h9M10 12h9M10 16h6', codigo: 'M8 7l-5 5 5 5M16 7l5 5-5 5', imagen: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9h.01',
  tabla: 'M4 5h16v14H4zM4 10h16M4 14.500h16M11 5v14', dibujo: 'M4 20c4 0 3-5 6-5s1 4 4 3 2-8 6-14', enlace: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  micro: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21', alto: 'M7 7h10v10H7z', tocar: 'M8 5l11 7-11 7z', pausa: 'M8 5v14M16 5v14', tapar: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4 4l16 16',
  deshacer: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4', rehacer: 'M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h4', enfoque: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', indice: 'M4 6h16M8 12h12M8 18h12', bajar: 'M12 4v11M7 10.500l5 5 5-5M5 20h14',
  celular: 'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', pc: 'M4 5h16v11H4zM2 20h20', listo: 'M5 12.500l4.500 4.500L19 7', color: 'M12 4c4 5 6 7.500 6 10.500a6 6 0 0 1-12 0C6 11.500 8 9 12 4z', alinear: 'M4 6h16M4 12h10M4 18h13', raya: 'M4 12h16',
  letras: 'M4 18L9 6l5 12M6 14h6M16 18v-5a2.500 2.500 0 0 1 4 0v5M16 15.500h4', instalar: 'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 7v7M9 11.500l3 3 3-3'
};
export function icono(nombre) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('ico');
  p.setAttribute('d', TRAZOS[nombre] || ''); s.append(p); return s;
}
export const pintaIconos = (r = document) => $$('[data-i]', r).forEach(e => { if (!e.querySelector('.ico')) e.prepend(icono(e.dataset.i)); });
export const boton = (texto, onclick, at = {}) => { const { i, ...resto } = at; return h('button', { type: 'button', clase: 'btn', onclick, ...resto }, i && icono(i), texto); };

let avisoT;
export function aviso(texto, { accion, fn, dura = 4500 } = {}) {
  $('#aviso')?.remove(); clearTimeout(avisoT);
  const e = h('div', { id: 'aviso', role: 'status' }, h('span', {}, texto), accion && boton(accion, () => { e.remove(); fn(); }), h('button', { type: 'button', clase: 'solo', 'aria-label': 'Cerrar aviso', onclick: () => e.remove() }, icono('cerrar')));
  /* dentro de un <dialog> abierto, para que no quede debajo de la capa superior */
  ($$('dialog[open]').pop() || document.body).append(e);
  if (dura) avisoT = setTimeout(() => e.remove(), dura);
}

export function dialogo(titulo, contenido, { clase = '', alCerrar } = {}) {
  const d = h('dialog', { clase: 'hoja ' + clase, 'aria-label': titulo },
    h('header', {}, h('h2', {}, titulo), h('button', { type: 'button', clase: 'solo', 'aria-label': 'Cerrar', onclick: () => d.close() }, icono('cerrar'))),
    h('div', { clase: 'cuerpo' }, contenido));
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { d.remove(); alCerrar?.(); });
  document.body.append(d); d.showModal(); return d;
}
export const confirmar = (titulo, texto, si) => new Promise(ok => {
  let r = false;
  const d = dialogo(titulo, [h('p', {}, texto), h('div', { clase: 'fila fin' }, boton('Cancelar', () => d.close()), boton(si, () => { r = true; d.close(); }, { clase: 'btn fuerte' }))], { clase: 'chica', alCerrar: () => ok(r) });
});
export const preguntar = (titulo, etiqueta, valor = '', { tipo = 'text', si = 'Aceptar', extra } = {}) => new Promise(ok => {
  let r = null;
  const campo = h('input', { type: tipo, value: valor, autocomplete: 'off', maxlength: 300 });
  const f = h('form', { onsubmit: e => { e.preventDefault(); r = campo.value; d.close(); } }, h('label', { clase: 'campo' }, etiqueta, campo), extra, h('div', { clase: 'fila fin' }, boton('Cancelar', () => d.close()), h('button', { clase: 'btn fuerte' }, si)));
  const d = dialogo(titulo, f, { clase: 'chica', alCerrar: () => ok(r) }); campo.focus(); campo.select();
});

let menuAbierto;
export function cierraMenu() { menuAbierto?.remove(); menuAbierto = null; }
/* opciones: [{texto, i, fn, activo, muestra}] ; ancla: elemento o rectángulo */
export function menu(ancla, opciones, { titulo } = {}) {
  cierraMenu();
  const m = h('div', { clase: 'menu', role: 'menu', 'aria-label': titulo || 'Opciones' }, titulo && h('p', { clase: 'menu-t' }, titulo),
    opciones.filter(Boolean).map(o => h('button', { type: 'button', role: 'menuitem', clase: o.activo ? 'activo' : '', onmousedown: e => e.preventDefault(), onclick: () => { cierraMenu(); o.fn(); } },
      o.muestra ? h('i', { clase: 'muestra ' + o.muestra }) : o.i && icono(o.i), h('span', {}, o.texto), o.nota && h('small', {}, o.nota))));
  ($$('dialog[open]').pop() || document.body).append(m); menuAbierto = m; coloca(m, ancla);
  if (ancla instanceof Element && ancla.matches(':focus-visible')) m.querySelector('button')?.focus();
  return m;
}
export function coloca(m, ancla) {
  const r = ancla.getBoundingClientRect ? ancla.getBoundingClientRect() : ancla, v = window.visualViewport, alto = (v ? v.height + v.offsetTop : innerHeight), a = m.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - a.width - 8)) + 'px';
  const abajo = r.bottom + 6 + a.height < alto - 8;
  m.style.top = (abajo ? r.bottom + 6 : Math.max(8, r.top - a.height - 6)) + 'px';
}
addEventListener('pointerdown', e => { if (menuAbierto && !menuAbierto.contains(e.target)) { const m = menuAbierto; setTimeout(() => { if (menuAbierto === m) cierraMenu(); }, 0); } }, true);
addEventListener('keydown', e => {
  if (!menuAbierto) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cierraMenu(); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const b = $$('button', menuAbierto), i = b.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); }
}, true);

export function descargar(archivo) {
  const u = URL.createObjectURL(archivo), a = h('a', { href: u, download: archivo.name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
const DIA = 864e5, inicio = t => new Date(t).setHours(0, 0, 0, 0);
export function cuando(t) {
  const d = Math.round((inicio(Date.now()) - inicio(t)) / DIA), f = new Date(t);
  if (d === 0) return f.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
  if (d === 1) return 'Ayer';
  if (d > 1 && d < 7) return f.toLocaleDateString('es-MX', { weekday: 'long' });
  return f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', ...(f.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
}
export const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const peso = b => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
