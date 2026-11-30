// Motor compartido entre la guía y los videos: gráficas SVG animadas por tiempo,
// tabla de signos, figuras de optimización y render de TeX.
// Todo se dibuja en función de t (segundos): render(t) produce siempre el mismo cuadro.
(function (root) {
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const easeOut = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  const DUR = { fn: 1.3, pt: 0.45, ring: 0.8, dot: 2.4, hl: 0.8, vl: 0.8, line: 1.1, band: 0.6, txt: 0.4, move: 1.4 };

  // ── TeX: "texto con $inline$" → HTML ──
  function tex(src, display) {
    if (!root.katex) return src;
    return root.katex.renderToString(src, { displayMode: !!display, throwOnError: false, strict: 'ignore', trust: false });
  }
  function rich(html) {
    if (!root.katex) return html;
    return html.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_, d, i) => tex(d || i, !!d));
  }

  function niceStep(range, target) {
    const raw = range / target;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const n = raw / mag;
    return (n < 1.5 ? 1 : n < 3.2 ? 2 : n < 7.5 ? 5 : 10) * mag;
  }
  const fmt = (v) => {
    const r = Math.round(v * 1000) / 1000;
    return (r < 0 ? '−' : '') + String(Math.abs(r));
  };

  // ── Gráfica ──
  class Plot {
    constructor(host, spec, o = {}) {
      this.spec = spec;
      this.W = o.w || 740;
      this.H = o.h || 560;
      this.pad = { l: 58, r: 22, t: 22, b: 44 };
      this.fs = o.fs || 17;
      this.svg = el('svg', { viewBox: `0 0 ${this.W} ${this.H}`, class: 'plot', role: 'img', 'aria-label': o.label || 'Gráfica' });
      host.appendChild(this.svg);
      this.items = [];
      const [x0, x1] = spec.x, [y0, y1] = spec.y;
      const pw = this.W - this.pad.l - this.pad.r, ph = this.H - this.pad.t - this.pad.b;
      this.X = (x) => this.pad.l + ((x - x0) / (x1 - x0)) * pw;
      this.Y = (y) => this.pad.t + ((y1 - y) / (y1 - y0)) * ph;
      this.drawAxes();
      const cid = 'clip' + Math.random().toString(36).slice(2, 8);
      const defs = el('defs', {}, this.svg);
      const cp = el('clipPath', { id: cid }, defs);
      el('rect', { x: this.pad.l, y: this.pad.t, width: pw, height: ph }, cp);
      this.bandLayer = el('g', { 'clip-path': `url(#${cid})` }, this.svg);
      this.lineLayer = el('g', { 'clip-path': `url(#${cid})` }, this.svg);
      this.fnLayer = el('g', { 'clip-path': `url(#${cid})` }, this.svg);
      this.topLayer = el('g', {}, this.svg);
      this.paths = {};
    }
    drawAxes() {
      const { x: [x0, x1], y: [y0, y1] } = this.spec;
      const g = el('g', { class: 'axes' }, this.svg);
      const sx = this.spec.sx || niceStep(x1 - x0, 7), sy = this.spec.sy || niceStep(y1 - y0, 6);
      const top = this.pad.t, bot = this.H - this.pad.b, lef = this.pad.l, rig = this.W - this.pad.r;
      for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) {
        el('line', { x1: this.X(v), x2: this.X(v), y1: top, y2: bot, class: 'grid' }, g);
      }
      for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) {
        el('line', { x1: lef, x2: rig, y1: this.Y(v), y2: this.Y(v), class: 'grid' }, g);
      }
      const ax = clamp(0, y0, y1), ay = clamp(0, x0, x1);
      el('line', { x1: lef, x2: rig, y1: this.Y(ax), y2: this.Y(ax), class: 'axis' }, g);
      el('line', { x1: this.X(ay), x2: this.X(ay), y1: top, y2: bot, class: 'axis' }, g);
      const fs = this.fs;
      for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) {
        if (Math.abs(v) < 1e-9 && x0 < 0) continue;
        const t = el('text', { x: this.X(v), y: Math.min(bot, this.Y(ax)) + fs + 6, class: 'tick', 'text-anchor': 'middle', 'font-size': fs }, g);
        t.textContent = fmt(v);
      }
      for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) {
        if (Math.abs(v) < 1e-9) continue;
        const t = el('text', { x: Math.max(lef, this.X(ay)) - 8, y: this.Y(v) + fs * 0.35, class: 'tick', 'text-anchor': 'end', 'font-size': fs }, g);
        t.textContent = fmt(v);
      }
    }
    fnPath(f, a, b) {
      const { y: [y0, y1] } = this.spec;
      const span = y1 - y0, N = 420;
      let d = '', pen = false;
      for (let i = 0; i <= N; i++) {
        const x = a + ((b - a) * i) / N;
        let y = f(x);
        if (!isFinite(y) || y > y1 + span * 2 || y < y0 - span * 2) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + this.X(x).toFixed(2) + ' ' + this.Y(y).toFixed(2);
        pen = true;
      }
      return d;
    }
    color(c) { return 'var(--c-' + (c || 'f') + ')'; }
    // Acción → elemento con función update(p) (p = progreso 0..1)
    add(a, t0) {
      const it = { a, t0, dur: a.dur || DUR[Object.keys(a).find((k) => DUR[k])] || 0.5 };
      const S = this.spec, col = this.color(a.c);
      if (a.fn) {
        const F = S.fns[a.fn];
        const d = this.fnPath(F.f, F.d[0], F.d[1]);
        const p = el('path', { d, class: 'fn', stroke: a.c ? col : 'var(--c-f)', fill: 'none' }, this.fnLayer);
        if (a.dash) p.setAttribute('stroke-dasharray', '10 9');
        this.paths[a.fn] = p;
        let L = 0;
        try { L = p.getTotalLength(); } catch (e) { L = 3000; }
        it.up = (q) => {
          if (a.dash) { p.style.opacity = q > 0 ? Math.min(1, q * 2) : 0; return; }
          p.style.strokeDasharray = L + ' ' + L;
          p.style.strokeDashoffset = L * (1 - ease(q));
          p.style.opacity = q > 0 ? 1 : 0;
        };
      } else if (a.pt) {
        const [x, y] = a.pt;
        const g = el('g', {}, this.topLayer);
        const c = el('circle', { cx: this.X(x), cy: this.Y(y), r: 8, class: a.o ? 'pt open' : 'pt', stroke: a.c ? col : 'var(--c-f)', fill: a.o ? 'var(--plot-bg)' : (a.c ? col : 'var(--c-f)') }, g);
        let lab;
        if (a.lab) {
          const right = this.X(x) < this.W * 0.7;
          lab = el('text', { x: this.X(x) + (right ? 14 : -14), y: this.Y(y) - 12, class: 'plab', 'text-anchor': right ? 'start' : 'end', 'font-size': this.fs + 2, fill: a.c ? col : 'var(--ink)' }, g);
          lab.textContent = a.lab;
        }
        it.up = (q) => {
          const s = easeOut(q);
          c.setAttribute('r', 8 * (q >= 1 ? 1 : 0.2 + 1.1 * s - (s > 0.85 ? (s - 0.85) * 2 : 0)));
          g.style.opacity = q > 0 ? 1 : 0;
          if (lab) lab.style.opacity = clamp((q - 0.4) / 0.6, 0, 1);
        };
      } else if (a.ring) {
        const [x, y] = a.ring;
        const c = el('circle', { cx: this.X(x), cy: this.Y(y), r: 20, class: 'ring', stroke: col, fill: 'none' }, this.topLayer);
        it.up = (q) => {
          c.style.opacity = q > 0 ? 1 : 0;
          c.setAttribute('r', 40 - 22 * easeOut(q));
          c.style.strokeWidth = 2 + 2 * easeOut(q);
        };
      } else if (a.dot) {
        const F = S.fns[a.dot];
        const g = el('g', {}, this.topLayer);
        const trail = el('path', { class: 'trail', stroke: col, fill: 'none' }, this.fnLayer);
        const vx = el('line', { class: 'proj', stroke: col }, g);
        const hy = el('line', { class: 'proj', stroke: col }, g);
        const c = el('circle', { r: 9, fill: col, class: 'mdot' }, g);
        const xl = el('text', { class: 'plab', 'font-size': this.fs, fill: col, 'text-anchor': 'middle' }, g);
        const ax = this.Y(clamp(0, S.y[0], S.y[1])), ay = this.X(clamp(0, S.x[0], S.x[1]));
        it.up = (q) => {
          g.style.opacity = q > 0 ? 1 : 0;
          trail.style.opacity = q > 0 ? 0.55 : 0;
          const e = ease(q);
          const x = a.from + (a.to - a.from) * e, y = F.f(x);
          const X = this.X(x), Y = this.Y(y);
          c.setAttribute('cx', X); c.setAttribute('cy', Y);
          vx.setAttribute('x1', X); vx.setAttribute('x2', X); vx.setAttribute('y1', Y); vx.setAttribute('y2', ax);
          hy.setAttribute('x1', X); hy.setAttribute('x2', ay); hy.setAttribute('y1', Y); hy.setAttribute('y2', Y);
          xl.setAttribute('x', X); xl.setAttribute('y', ax + (Y > ax ? -12 : this.fs + 26));
          xl.textContent = 'x = ' + fmt(Math.round(x * 100) / 100);
          xl.style.opacity = q >= 1 ? 0 : 1;
          trail.setAttribute('d', this.fnPath(F.f, Math.min(a.from, x), Math.max(a.from, x)));
        };
      } else if (a.hl !== undefined || a.vl !== undefined) {
        const h = a.hl !== undefined;
        const v = h ? a.hl : a.vl;
        const ln = h
          ? el('line', { x1: this.pad.l, x2: this.W - this.pad.r, y1: this.Y(v), y2: this.Y(v), class: 'guide', stroke: col }, this.lineLayer)
          : el('line', { y1: this.pad.t, y2: this.H - this.pad.b, x1: this.X(v), x2: this.X(v), class: 'guide', stroke: col }, this.lineLayer);
        let lab;
        if (a.lab) {
          lab = h
            ? el('text', { x: this.W - this.pad.r - 6, y: this.Y(v) - 10, 'text-anchor': 'end', class: 'plab', fill: col, 'font-size': this.fs + 1 }, this.topLayer)
            : el('text', { x: this.X(v) + 8, y: this.pad.t + this.fs + 4, class: 'plab', fill: col, 'font-size': this.fs + 1 }, this.topLayer);
          lab.textContent = a.lab;
        }
        const Ltot = h ? this.W : this.H;
        it.up = (q) => {
          ln.style.opacity = q > 0 ? 1 : 0;
          ln.style.strokeDasharray = `9 8`;
          const len = Ltot * ease(q);
          if (h) ln.setAttribute('x2', this.pad.l + len); else ln.setAttribute('y2', this.pad.t + len);
          if (lab) lab.style.opacity = clamp((q - 0.5) * 2, 0, 1);
        };
      } else if (a.line) {
        const { x0, y0, m } = a.line;
        const [xa, xb] = S.x;
        const ln = el('line', { class: 'tan', stroke: col }, this.lineLayer);
        it.up = (q) => {
          ln.style.opacity = q > 0 ? 1 : 0;
          const e = ease(q), wa = (x0 - xa) * e, wb = (xb - x0) * e;
          ln.setAttribute('x1', this.X(x0 - wa)); ln.setAttribute('y1', this.Y(y0 - m * wa));
          ln.setAttribute('x2', this.X(x0 + wb)); ln.setAttribute('y2', this.Y(y0 + m * wb));
        };
      } else if (a.band) {
        const [b0, b1] = a.band;
        const r = el('rect', { x: this.X(b0), width: this.X(b1) - this.X(b0), y: this.pad.t, height: this.H - this.pad.t - this.pad.b, fill: col, class: 'band' }, this.bandLayer);
        it.up = (q) => { r.style.opacity = 0.16 * easeOut(q); };
      } else if (a.txt) {
        const [x, y, s] = a.txt;
        const t = el('text', { x: this.X(x), y: this.Y(y), class: 'plab', 'font-size': this.fs + 3, fill: a.c ? col : 'var(--ink)', 'text-anchor': 'middle' }, this.topLayer);
        t.textContent = s;
        it.up = (q) => { t.style.opacity = easeOut(q); };
      } else if (a.move) {
        const [xa, ya, xb, yb] = a.move;
        const c = el('circle', { r: 8, fill: col, class: 'pt' }, this.topLayer);
        it.hideAt = { x: xa, y: ya };
        it.up = (q) => {
          c.style.opacity = q > 0 ? 1 : 0;
          const e = ease(q);
          c.setAttribute('cx', this.X(xa + (xb - xa) * e)); c.setAttribute('cy', this.Y(ya + (yb - ya) * e));
        };
      } else return;
      this.items.push(it);
      return it;
    }
    // Movimiento de un punto: oculta el punto relleno original al empezar
    render(t) {
      for (const it of this.items) {
        const q = it.dur > 0 ? clamp((t - it.t0) / it.dur, 0, 1) : t >= it.t0 ? 1 : 0;
        it.up(t < it.t0 ? 0 : Math.max(q, 1e-6));
        if (it.hideAt && t >= it.t0) {
          for (const o of this.items) if (o.a.pt && !o.a.o && o.a.pt[0] === it.hideAt.x && o.a.pt[1] === it.hideAt.y) o.up(0);
        }
      }
    }
    // Para la guía: animación en tiempo real
    play(from = 0) {
      const start = performance.now() - from * 1000;
      const end = Math.max(0, ...this.items.map((i) => i.t0 + i.dur)) + 0.1;
      cancelAnimationFrame(this._raf);
      const tick = (now) => {
        const t = (now - start) / 1000;
        this.render(t);
        if (t < end) this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }
  }

  // ── Tabla de signos ──
  function signChart(sg) {
    const segs = sg.s.length;
    const cells = [];
    const bounds = sg.l || ['−∞', '∞'];
    cells.push(`<div class="sc-row sc-axis"><span class="sc-lab">x</span><div class="sc-line"><span class="sc-end">${bounds[0]}</span>` +
      sg.c.map((c, i) => `<span class="sc-crit" style="left:${((i + 1) / segs) * 100}%">${c}</span>`).join('') +
      `<span class="sc-end r">${bounds[1]}</span></div></div>`);
    cells.push(`<div class="sc-row"><span class="sc-lab">prueba</span><div class="sc-line">` +
      sg.p.map((p, i) => `<span class="sc-test" style="left:${((i + 0.5) / segs) * 100}%">x=${p}</span>`).join('') + '</div></div>');
    cells.push(`<div class="sc-row"><span class="sc-lab">${sg.f}</span><div class="sc-line">` +
      sg.s.map((s, i) => `<span class="sc-sign ${s === '+' ? 'pos' : 'neg'}" style="left:${((i + 0.5) / segs) * 100}%">${s}</span>`).join('') + '</div></div>');
    cells.push(`<div class="sc-row"><span class="sc-lab">${sg.f.replace(/['′].*$/, '')}</span><div class="sc-line">` +
      sg.s.map((s, i) => `<span class="sc-arrow ${s === '+' ? 'pos' : 'neg'}" style="left:${((i + 0.5) / segs) * 100}%">${s === '+' ? '↗ crece' : '↘ decrece'}</span>`).join('') + '</div></div>');
    return `<div class="signchart">${cells.join('')}</div>`;
  }

  // ── Figuras de optimización (SVG estático) ──
  function figure(name) {
    if (name === 'caja24') {
      return `<svg viewBox="0 0 520 300" class="fig" role="img" aria-label="Lámina de 24 cm con cuadrados de lado x recortados en las esquinas, y la caja que se forma">
        <g transform="translate(20,20)">
          <rect x="0" y="0" width="240" height="240" class="fig-sheet"/>
          ${[[0, 0], [190, 0], [0, 190], [190, 190]].map(([x, y]) => `<rect x="${x}" y="${y}" width="50" height="50" class="fig-cut"/>`).join('')}
          <line x1="50" y1="50" x2="190" y2="50" class="fig-fold"/><line x1="50" y1="190" x2="190" y2="190" class="fig-fold"/>
          <line x1="50" y1="50" x2="50" y2="190" class="fig-fold"/><line x1="190" y1="50" x2="190" y2="190" class="fig-fold"/>
          <text x="25" y="31" class="fig-t" text-anchor="middle">x</text><text x="215" y="31" class="fig-t" text-anchor="middle">x</text>
          <text x="120" y="275" class="fig-t" text-anchor="middle">24 cm</text>
          <text x="120" y="126" class="fig-t" text-anchor="middle">24 − 2x</text>
        </g>
        <g transform="translate(300,70)">
          <polygon points="0,60 140,60 190,20 50,20" class="fig-top"/>
          <polygon points="0,60 140,60 140,170 0,170" class="fig-front"/>
          <polygon points="140,60 190,20 190,130 140,170" class="fig-side"/>
          <text x="70" y="195" class="fig-t" text-anchor="middle">24 − 2x</text>
          <text x="202" y="82" class="fig-t">x</text>
        </g></svg>`;
    }
    if (name === 'recipiente') {
      return `<svg viewBox="0 0 420 300" class="fig" role="img" aria-label="Recipiente sin tapa de base cuadrada x por x y altura h">
        <g transform="translate(90,40)">
          <polygon points="0,70 160,70 220,25 60,25" class="fig-top" style="fill:none;stroke-dasharray:6 6"/>
          <polygon points="0,70 160,70 160,210 0,210" class="fig-front"/>
          <polygon points="160,70 220,25 220,165 160,210" class="fig-side"/>
          <text x="80" y="238" class="fig-t" text-anchor="middle">x</text>
          <text x="205" y="208" class="fig-t">x</text>
          <text x="-18" y="145" class="fig-t">h</text>
          <text x="110" y="15" class="fig-t" text-anchor="middle">sin tapa</text>
        </g></svg>`;
    }
    return '';
  }

  root.Engine = { Plot, signChart, figure, tex, rich, ease, easeOut, clamp, DUR };
})(typeof window !== 'undefined' ? window : globalThis);
