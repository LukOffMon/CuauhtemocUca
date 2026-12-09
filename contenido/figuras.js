/* Rellena cada <div data-fig="Nombre del ejercicio"> con la figura SBL (motor y figuras de SBL~Tree).
   data-m opcional (músculo); si falta, se toma de la biblioteca. Se usa la pose final (sin animación). */
(function(){
  const E = window.SBLEngine, F = window.SBLFigures;
  document.querySelectorAll('[data-fig]').forEach(el => {
    const n = el.dataset.fig, L = E && E.libOf(n), m = el.dataset.m || (L ? L.m : E.guessMuscle(n));
    el.innerHTML = F.staticSVG(L ? L.n : n, m, {w: 200, h: 196});
    /* recorte al contenido: la figura llena su recuadro */
    const svg = el.querySelector('svg'); svg.removeAttribute('width'); svg.removeAttribute('height');
    /* sin la línea del piso (cruza todo el ancho): la caja se ajusta al cuerpo, la máquina y la flecha */
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    svg.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon').forEach(g => {
      if(g.closest('defs,marker')) return; const b = g.getBBox();
      if(g.tagName === 'line' && b.height < 1 && b.width > 100) return;
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
    const pad = 8; svg.setAttribute('viewBox', `${x0 - pad} ${y0 - pad} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2}`);
  });
})();
