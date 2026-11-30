// Escena de video: arma la lista de "beats" de un video (problema o tema), recibe la duración
// del audio de cada beat y luego dibuja cualquier instante t de forma determinista (seek).
(function () {
  const E = window.Engine;
  const { clamp, ease, easeOut } = E;
  const P = window.PROBLEMAS, T = window.TEMAS;
  const id = new URLSearchParams(location.search).get('v') || 'p01';
  const isTopic = id[0] === 't';
  const num = parseInt(id.slice(1), 10);
  const $ = (s) => document.querySelector(s);

  const LEAD = 0.35;      // el audio empieza 0.35 s después de que aparece el renglón
  const TAIL = 0.6;       // pausa después de cada frase
  const REVEAL = 0.9;     // escritura de un renglón
  const SCROLL = 0.6;

  // ── 1. Guion ──
  const beats = [];
  let topic, prob;
  if (isTopic) {
    topic = T.find((t) => t.n === num);
    beats.push({ type: 'intro', say: `Tema ${topic.n}: ${topic.name}. ${topic.gs}` });
    let page = null;
    for (const b of topic.video) {
      if (b.page) { page = { title: b.page, g: b.g, rows: [] }; beats.push({ type: 'page', page }); continue; }
      beats.push({ type: 'row', page, row: b, say: b.s, v: b.v });
    }
    const ps = topic.ps;
    const lista = ps.length > 1 ? ps.slice(0, -1).join(', ') + ' y ' + ps[ps.length - 1] : String(ps[0]);
    beats.push({ type: 'outro', say: `Ahora ve a ${ps.length > 1 ? 'los problemas' : 'el problema'} ${lista}. Intenta resolver cada uno antes de ver la solución.` });
  } else {
    prob = P.find((p) => p.n === num);
    topic = T.find((t) => t.n === prob.t);
    beats.push({ type: 'intro', say: `Problema ${prob.n}. ${prob.qs}` });
    const page = { title: null, g: prob.g, fig: prob.fig, stmt: prob.q, rows: [] };
    beats.push({ type: 'page', page, silent: true });
    for (const s of prob.steps) beats.push({ type: 'row', page, row: s, say: s.s, v: s.v });
    beats.push({ type: 'outro', say: 'Ahora pausa el video y resuélvelo tú solo, sin mirar. Si te sale igual, ya lo dominas.' });
  }

  // ── 2. DOM ──
  $('#chip').textContent = `Tema ${topic.n} · ${topic.name}`;
  $('#hright').innerHTML = isTopic ? `Video del tema <b>${topic.n}</b> / 12` : `Problema <b>${prob.n}</b> / 45`;

  const intro = $('#intro'), outro = $('#outro');
  if (isTopic) {
    intro.innerHTML = `<div class="k">Video del tema · Día ${topic.day}</div><h1>Tema ${topic.n}<br><span>${topic.name}</span></h1><div class="q">${E.rich(topic.goal)}</div><div class="bar"></div>`;
    outro.innerHTML = `<div class="k">Ahora practica</div><h1>${topic.ps.length > 1 ? 'Problemas' : 'Problema'}</h1><div class="plist">${topic.ps.map((n) => `<span>#${n}</span>`).join('')}</div><div class="cta">Intenta cada uno antes de ver su video de solución.</div>`;
  } else {
    intro.innerHTML = `<div class="k">Tema ${topic.n} · ${topic.name}</div><h1>Problema <span>${prob.n}</span></h1><div class="q">${E.rich(prob.q)}</div><div class="bar"></div>`;
    outro.innerHTML = `<div class="k">Respuesta · Problema ${prob.n}</div><div class="ansbox">${E.tex(prob.ans, true)}</div><div class="tipbox"><span class="ic">!</span><div>${E.rich(prob.tip)}</div></div><div class="cta">Pausa y resuélvelo tú solo, sin mirar.</div>`;
  }

  const pagesEl = $('#pages');
  const pages = [];
  for (const b of beats) {
    if (b.type !== 'page') continue;
    const pg = b.page;
    const div = document.createElement('div');
    const hasSide = !!(pg.g || pg.fig);
    div.className = 'page' + (pg.title ? ' has-title' : '') + (hasSide ? '' : ' solo');
    div.innerHTML = (pg.title ? `<div class="page-title">${pg.title}</div>` : '') +
      `<div class="board">${pg.stmt ? `<div class="stmt">${E.rich(pg.stmt)}</div>` : ''}<div class="viewport"><div class="rows"></div></div></div>` +
      (hasSide ? `<div class="side">${pg.fig ? `<div class="figbox">${E.figure(pg.fig)}</div>` : ''}${pg.g ? '<div class="plotbox"></div>' : ''}</div>` : '');
    pagesEl.appendChild(div);
    pg.el = div;
    pg.rowsEl = div.querySelector('.rows');
    pg.vp = div.querySelector('.viewport');
    if (pg.g) {
      const box = div.querySelector('.plotbox');
      pg.plot = new E.Plot(box, pg.g, { w: 740, h: pg.fig ? 470 : 740, fs: 19 });
    }
    pages.push(pg);
  }

  function rowHTML(r) {
    if (r.kind === 'key' || r.kind === 'warn') {
      return `<div class="row call ${r.kind}"><span class="ic">${r.kind === 'key' ? '★' : '!'}</span><div class="tx2">${E.rich(r.txt)}</div></div>`;
    }
    if (r.kind === 'list') {
      return `<div class="row list"><ol>${r.items.map((it, i) => `<li><span class="n">${i + 1}</span><span>${E.rich(it.replace(/^\d\)\s*/, ''))}</span></li>`).join('')}</ol></div>`;
    }
    if (r.sign) return `<div class="row"><div class="tag">${r.h}</div><div class="tx">${E.signChart(r.sign)}</div></div>`;
    return `<div class="row">${r.h ? `<div class="tag">${r.h}</div>` : ''}<div class="tx">${E.tex(r.m, true)}</div></div>`;
  }
  for (const b of beats) {
    if (b.type !== 'row') continue;
    const wrap = document.createElement('div');
    wrap.innerHTML = rowHTML(b.row);
    b.el = wrap.firstChild;
    b.page.rowsEl.appendChild(b.el);
    b.page.rows.push(b);
  }

  // ── 3. Tiempos (cuando se conocen las duraciones de audio) ──
  let total = 0;
  function layout() {
    // ajustar matemáticas demasiado anchas
    for (const b of beats) {
      if (b.type !== 'row') continue;
      const tx = b.el.querySelector('.tx');
      if (!tx || b.row.sign) continue;
      const max = b.page.rowsEl.clientWidth - 50;
      let fs = 48;
      while (tx.scrollWidth > max && fs > 22) { fs -= 2; tx.style.fontSize = fs + 'px'; }
    }
    for (const pg of pages) {
      const vh = pg.vp.clientHeight;
      let off = 0;
      pg.rows.forEach((b) => {
        const bottom = b.el.offsetTop + b.el.offsetHeight + 14 + 12;
        off = Math.max(off, bottom - vh);
        b.off = off;
      });
    }
  }

  function setup(durs) {
    layout();
    let t = 0;
    const frames = [];
    beats.forEach((b, i) => {
      b.start = t;
      const ad = durs[i] || 0;
      let anim = 0;
      if (b.type === 'intro') anim = 1.2;
      if (b.type === 'page') anim = 0.7;
      if (b.type === 'outro') anim = 1.0;
      if (b.type === 'row') {
        anim = REVEAL + (b.row.kind === 'list' ? 0.3 * b.row.items.length : 0);
        if (b.v && b.page.plot) {
          let at = 0.35;
          for (const a of b.v) {
            const it = b.page.plot.add(a, t + at);
            if (it) { anim = Math.max(anim, at + it.dur); at += a.dot ? 0.5 : 0.45; }
          }
        }
      }
      b.anim = anim;
      let dur = ad > 0 ? ad + LEAD + TAIL : anim + 0.2;
      if (b.type === 'page' && !b.silent) dur = 1.1;
      if (b.type === 'page' && b.silent) dur = 0.8;
      if (b.type === 'intro') dur = Math.max(dur, 3.2);
      if (b.type === 'outro') dur = Math.max(dur + 0.8, 4.5);
      dur = Math.max(dur, anim + 0.25);
      b.dur = dur;
      b.audioAt = t + LEAD;
      t += dur;
    });
    // acciones iniciales de cada gráfica (al abrir la página)
    for (const b of beats) {
      if (b.type !== 'page' || !b.page.plot || !b.page.g.show) continue;
      let at = 0.15;
      for (const a of b.page.g.show) {
        const it = b.page.plot.add(a, b.start + at);
        if (it) { b.anim = Math.max(b.anim, at + it.dur); at += a.fn ? 0.25 : 0.12; }
      }
    }
    // la página de un problema arranca durante la introducción: su animación se ve al entrar
    total = t;
    // lista de cuadros: animación a 30 fps y luego un cuadro fijo
    const FPS = 30;
    beats.forEach((b, i) => {
      const animEnd = Math.min(b.dur, b.anim + 0.1);
      const n = Math.ceil(animEnd * FPS);
      for (let k = 0; k < n; k++) frames.push({ t: b.start + k / FPS, d: 1 / FPS });
      const rest = b.dur - n / FPS;
      if (rest > 0.0005) frames.push({ t: b.start + n / FPS, d: rest });
    });
    return { total, frames, audio: beats.map((b) => ({ at: b.audioAt, say: b.say || '' })) };
  }

  // ── 4. Dibujar el instante t ──
  function seek(t) {
    let cur = 0;
    for (let i = 0; i < beats.length; i++) if (beats[i].start <= t + 1e-6) cur = i;
    const B = beats[cur];
    const N = beats.length;

    // barra de progreso
    const prevW = cur / N, curW = (cur + 1) / N;
    $('#prog').style.width = (100 * (prevW + (curW - prevW) * ease(clamp((t - B.start) / 0.5, 0, 1)))) + '%';

    // tarjetas
    const ib = beats[0], ob = beats[N - 1];
    const inEnd = ib.start + ib.dur;
    let io = 1;
    if (t >= inEnd - 0.01) io = 0; else if (t > inEnd - 0.5) io = (inEnd - t) / 0.5;
    intro.style.opacity = io;
    const ip = clamp((t - ib.start) / 1.1, 0, 1);
    intro.querySelector('h1').style.transform = `translateY(${30 * (1 - easeOut(ip))}px)`;
    intro.querySelector('.q').style.opacity = clamp((t - 0.35) / 0.6, 0, 1);
    intro.querySelector('.bar').style.transform = `scaleX(${easeOut(clamp((t - 0.5) / 0.7, 0, 1))})`;
    const oo = t >= ob.start ? easeOut(clamp((t - ob.start) / 0.6, 0, 1)) : 0;
    outro.style.opacity = oo;
    outro.style.transform = `scale(${0.98 + 0.02 * oo})`;

    // páginas
    let activePage = null;
    for (const b of beats) if (b.type === 'page' && b.start <= t + 1e-6) activePage = b;
    for (const pg of pages) pg.el.style.opacity = 0;
    if (activePage) {
      const pg = activePage.page;
      const p = clamp((t - activePage.start) / 0.5, 0, 1);
      pg.el.style.opacity = easeOut(p);
      pg.el.style.transform = `translateY(${18 * (1 - easeOut(p))}px)`;
      // renglones
      let curRow = -1;
      pg.rows.forEach((b, k) => { if (b.start <= t + 1e-6) curRow = k; });
      pg.rows.forEach((b, k) => {
        const e = b.el;
        if (k > curRow) { e.style.opacity = 0; return; }
        const q = clamp((t - b.start) / REVEAL, 0, 1);
        const isCur = k === curRow;
        let op = 1;
        if (!isCur) {
          const nb = pg.rows[k + 1];
          const dq = clamp((t - nb.start) / 0.4, 0, 1);
          op = 1 - 0.5 * dq;
        }
        e.style.opacity = op * clamp(q * 3, 0, 1);
        e.style.setProperty('--cur', isCur ? 1 : 0);
        const tx = e.querySelector('.tx, .tx2, ol');
        if (tx) tx.style.clipPath = `inset(-20px ${100 - 100 * ease(q)}% -20px -10px)`;
        e.style.transform = `translateX(${16 * (1 - easeOut(q))}px)`;
        if (b.row.kind === 'list') {
          e.querySelectorAll('li').forEach((li, j) => {
            const lq = clamp((t - b.start - 0.3 * j) / 0.5, 0, 1);
            li.style.opacity = lq; li.style.transform = `translateX(${20 * (1 - easeOut(lq))}px)`;
          });
          if (tx) tx.style.clipPath = 'none';
        }
      });
      // desplazamiento
      let off = 0;
      if (curRow >= 0) {
        const b = pg.rows[curRow];
        const prev = curRow > 0 ? pg.rows[curRow - 1].off : 0;
        off = prev + (b.off - prev) * ease(clamp((t - b.start) / SCROLL, 0, 1));
      }
      pg.rowsEl.style.transform = `translateY(${-off}px)`;
      if (pg.plot) pg.plot.render(t);
    }

    // subtítulo
    const cap = $('#cap');
    const say = B.say && B.type !== 'intro' ? B.say : '';
    if (cap.textContent !== say) cap.textContent = say;
    cap.style.opacity = say ? clamp((t - B.start) / 0.25, 0, 1) : 0;
  }

  window.SCENE = {
    id,
    says: beats.map((b) => b.say || ''),
    setup,
    seek,
    ready: document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 50))),
  };
})();
