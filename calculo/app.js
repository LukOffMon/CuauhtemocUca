// Guía interactiva · Examen final de Cálculo Diferencial 27-1
(function () {
  const R = String.raw;
  const E = window.Engine, P = window.PROBLEMAS, T = window.TEMAS, PLAN = window.PLAN, PR = window.PRACTICA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main');
  const KEY = 'calc27_v1';
  const pad = (n) => String(n).padStart(2, '0');

  // ── Estado guardado en el navegador ──
  let S = { st: {}, vid: {}, sim: [], last: '' };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  let DUR = {};
  fetch('videos/duraciones.json').then((r) => r.json()).then((d) => { DUR = d; $$('[data-dur]').forEach((n) => (n.textContent = mins(DUR[n.dataset.dur]))); }).catch(() => {});
  const mins = (s) => (s ? `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}` : '');

  const topicOf = (n) => T.find((t) => t.n === n);
  const prob = (n) => P.find((p) => p.n === n);
  const status = (n) => S.st[n] || '';
  const topicPct = (t) => Math.round((100 * t.ps.filter((n) => status(n) === 'ok').length) / t.ps.length);
  const totalOk = () => P.filter((p) => status(p.n) === 'ok').length;

  const icon = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  function videoHTML(id, label) {
    return `<figure class="vid"><video controls preload="none" playsinline poster="videos/${id}.jpg" data-vid="${id}">
      <source src="videos/${id}.mp4" type="video/mp4"><track kind="captions" srclang="es" label="Español" src="videos/${id}.vtt"></video>
      <figcaption><span>${label}</span><span class="speeds">${[1, 1.25, 1.5, 2].map((s) => `<button data-speed="${s}" class="${s === 1 ? 'on' : ''}">${s}×</button>`).join('')}</span></figcaption></figure>`;
  }
  function wireVideos(root) {
    $$('video', root).forEach((v) => {
      v.addEventListener('play', () => { S.vid[v.dataset.vid] = 1; save(); });
      const fig = v.closest('figure');
      $$('[data-speed]', fig).forEach((b) => b.addEventListener('click', () => {
        v.playbackRate = +b.dataset.speed;
        $$('[data-speed]', fig).forEach((x) => x.classList.toggle('on', x === b));
      }));
    });
  }
  const ring = (pct, size = 64, label = '') => {
    const r = size / 2 - 6, c = 2 * Math.PI * r;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${pct}% ${label}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      <text x="50%" y="50%" dy=".35em" text-anchor="middle">${pct}%</text></svg>`;
  };
  const chip = (n) => {
    const s = status(n);
    return `<a class="pchip ${s}" href="#/p/${n}" title="Problema ${n}${s === 'ok' ? ' · dominado' : s === 'help' ? ' · con ayuda' : s === 'no' ? ' · repasar' : ''}">${n}</a>`;
  };

  // ── Vistas ──
  const V = {};

  V.home = () => {
    const ok = totalOk(), pct = Math.round((100 * ok) / 45);
    const pend = P.filter((p) => status(p.n) === 'no' || status(p.n) === 'help');
    const next = P.find((p) => status(p.n) !== 'ok');
    return `
    <section class="hero">
      <div class="hero-txt">
        <p class="kicker">Cálculo Diferencial · Examen final 27-1</p>
        <h1>Domina los 12 temas en 3 días.</h1>
        <p class="lede">Los 45 problemas de la guía, resueltos paso a paso, con un video por tema y un video por problema. Estudia con el método: <b>intenta → revisa → marca</b>.</p>
        <div class="cta-row">
          ${next ? `<a class="btn primary" href="#/p/${next.n}">${S.last && S.last !== '#/' ? 'Continuar' : 'Empezar'} · Problema ${next.n} ${icon.arrow}</a>` : '<a class="btn primary" href="#/simulacro">Hacer el simulacro ' + icon.arrow + '</a>'}
          <a class="btn" href="#/tema/1">${icon.play} Video del tema 1</a>
        </div>
      </div>
      <div class="hero-stat">${ring(pct, 132, 'dominado')}<div><b>${ok}</b> de 45 problemas dominados</div></div>
    </section>

    <section>
      <h2 class="sec">Plan de 3 días</h2>
      <div class="plan">${PLAN.map((d) => `
        <article class="day">
          <header><span class="dnum">Día ${d.day}</span><span class="dh">${d.hours}</span></header>
          <h3>${d.title.replace(/^Día \d · /, '')}</h3>
          <p class="muted">${d.focus}</p>
          <ol class="tlist">${d.temas.map((n) => { const t = topicOf(n); const p = topicPct(t); return `
            <li><a href="#/tema/${n}"><span class="tn">${n}</span><span class="tt">${t.name}<small>${t.ps.length} problema${t.ps.length > 1 ? 's' : ''} · ${t.mins} min</small></span><span class="tp ${p === 100 ? 'done' : ''}">${p === 100 ? icon.check : p + '%'}</span></a></li>`; }).join('')}</ol>
          ${d.day > 1 ? `<p class="rep">Empieza con 15 min de repaso: los problemas en rojo o amarillo del día anterior.</p>` : '<p class="rep">Al terminar, resuelve sin ayuda 1 problema de cada tema.</p>'}
          ${d.day === 3 ? '<a class="btn small" href="#/simulacro">Simulacro final →</a>' : ''}
        </article>`).join('')}</div>
    </section>

    <section class="method">
      <h2 class="sec">Cómo estudiar cada tema</h2>
      <ol class="steps4">
        <li><b>Mira el video del tema</b><span>3 a 4 minutos. Entiende la idea y la receta.</span></li>
        <li><b>Intenta el problema solo</b><span>En papel, sin ver. 5 minutos máximo atorado.</span></li>
        <li><b>Revisa paso a paso</b><span>Destapa un paso a la vez o mira el video del problema.</span></li>
        <li><b>Márcalo con honestidad</b><span><i class="dot ok"></i>Solo · <i class="dot help"></i>Con ayuda · <i class="dot no"></i>No me salió. Repasa los rojos al día siguiente.</span></li>
      </ol>
    </section>

    ${pend.length ? `<section><h2 class="sec">Para repasar (${pend.length})</h2><div class="chips">${pend.map((p) => chip(p.n)).join('')}</div></section>` : ''}

    <section>
      <h2 class="sec">Los 45 problemas</h2>
      <div class="grid45">${T.map((t) => `<div class="g45"><a href="#/tema/${t.n}" class="g45h">${t.n}. ${t.short}</a><div class="chips">${t.ps.map(chip).join('')}</div></div>`).join('')}</div>
      <p class="legend"><i class="dot ok"></i>Dominado <i class="dot help"></i>Con ayuda <i class="dot no"></i>Repasar <i class="dot"></i>Sin intentar</p>
    </section>

    <section class="tools">
      <a href="#/simulacro" class="tool"><b>Simulacro</b><span>12 ejercicios nuevos, uno por tema, con calificación y solución.</span></a>
      <a href="#/formulario" class="tool"><b>Formulario</b><span>Todas las fórmulas en una hoja. Imprímela.</span></a>
      <a href="#/errores" class="tool"><b>Errores que bajan puntos</b><span>Los errores típicos de cada tema.</span></a>
      <a href="#/examen" class="tool"><b>El día del examen</b><span>Estrategia, tiempo y lista de revisión.</span></a>
    </section>`;
  };

  V.tema = (n) => {
    const t = topicOf(+n);
    if (!t) return V.home();
    const prev = topicOf(t.n - 1), nx = topicOf(t.n + 1);
    return `
    <nav class="crumbs"><a href="#/">Inicio</a> / <span>Día ${t.day}</span> / <span>Tema ${t.n}</span></nav>
    <header class="thead">
      <div><p class="kicker">Tema ${t.n} · Día ${t.day} · ${t.mins} min</p><h1>${t.name}</h1><p class="lede">${E.rich(t.goal)}</p></div>
      ${ring(topicPct(t), 84, 'del tema')}
    </header>
    <div class="cols">
      <div class="colmain">
        ${videoHTML('t' + pad(t.n), `Video del tema ${t.n} <span class="muted" data-dur="t${pad(t.n)}">${mins(DUR['t' + pad(t.n)])}</span>`)}
        <h2 class="sec">Lo que tienes que saber</h2>
        <div class="ideas">${t.ideas.map(([h, b], i) => `<div class="idea"><span class="in">${i + 1}</span><div><h3>${E.rich(h)}</h3><p>${E.rich(b)}</p></div></div>`).join('')}</div>
        <h2 class="sec">Explora</h2>
        <div class="explore" id="explore"></div>
        <h2 class="sec">Problemas del tema</h2>
        <div class="plist">${t.ps.map((k) => { const p = prob(k); return `
          <a class="pcard ${status(k)}" href="#/p/${k}"><span class="pn">${k}</span><span class="pq">${E.rich(p.q)}</span><span class="pst">${status(k) === 'ok' ? icon.check : icon.arrow}</span></a>`; }).join('')}</div>
        <div class="practice"><div><b>Práctica infinita</b><span class="muted">Ejercicios nuevos de este tema, con solución.</span></div><button class="btn" id="mkpr">Dame uno nuevo</button></div>
        <div id="prbox"></div>
      </div>
      <aside class="colside">
        <div class="box"><h3>Fórmulas</h3>${t.formulas.map((f) => `<div class="fml">${E.tex(f, true)}</div>`).join('')}</div>
        <div class="box warnbox"><h3>Errores que bajan puntos</h3><ul>${t.errores.map((e) => `<li>${E.rich(e)}</li>`).join('')}</ul></div>
      </aside>
    </div>
    <nav class="pager">${prev ? `<a href="#/tema/${prev.n}">${icon.back} Tema ${prev.n}</a>` : '<span></span>'}${nx ? `<a href="#/tema/${nx.n}">Tema ${nx.n} ${icon.arrow}</a>` : '<a href="#/simulacro">Simulacro ' + icon.arrow + '</a>'}</nav>`;
  };
  V.tema.after = (n) => {
    const t = topicOf(+n);
    if (!t) return;
    explore(t.n, $('#explore'));
    $('#mkpr').addEventListener('click', () => {
      const box = $('#prbox');
      box.innerHTML = '';
      box.appendChild(exercise(PR.gen(t.n), { reveal: true }));
    });
  };

  V.p = (n) => {
    const p = prob(+n);
    if (!p) return V.home();
    const t = topicOf(p.t);
    const prev = prob(p.n - 1), nx = prob(p.n + 1);
    return `
    <nav class="crumbs"><a href="#/">Inicio</a> / <a href="#/tema/${t.n}">Tema ${t.n} · ${t.short}</a> / <span>Problema ${p.n}</span></nav>
    <header class="phead"><span class="bign">${p.n}</span><div><p class="kicker">${t.name}</p><div class="stmt">${E.rich(p.q)}</div></div></header>
    <div class="cols">
      <div class="colmain">
        <div class="attempt" id="attempt">
          <p><b>Primero inténtalo tú.</b> En papel, sin ver la solución. Cuando termines o te atores, destapa los pasos.</p>
          <div class="attempt-row"><button class="btn" id="tmr">Cronómetro 5:00</button><button class="btn primary" id="go">Ver la solución paso a paso</button></div>
        </div>
        <ol class="sol" id="sol">${p.steps.map((s, i) => `
          <li class="step" data-i="${i}">
            <div class="sh"><span class="si">${i + 1}</span>${E.rich(s.h)}</div>
            <div class="sm">${s.sign ? E.signChart(s.sign) : E.tex(s.m, true)}</div>
            <p class="ss">${s.s}</p>
          </li>`).join('')}</ol>
        <div class="solbar" id="solbar" hidden><button class="btn primary" id="nextstep">Siguiente paso</button><button class="btn" id="allsteps">Ver todos</button><span class="muted" id="stepc"></span></div>
        <div class="answer" id="answer" hidden>
          <h3>Respuesta</h3><div class="ansv">${E.tex(p.ans, true)}</div>
          <p class="tip"><b>Truco de examen:</b> ${E.rich(p.tip)}</p>
          <div class="grade"><p>¿Cómo te fue?</p>
            <button data-g="ok" class="g ok ${status(p.n) === 'ok' ? 'on' : ''}">Lo resolví solo</button>
            <button data-g="help" class="g help ${status(p.n) === 'help' ? 'on' : ''}">Con ayuda</button>
            <button data-g="no" class="g no ${status(p.n) === 'no' ? 'on' : ''}">No me salió</button></div>
        </div>
        ${videoHTML('p' + pad(p.n), `Video del problema ${p.n} <span class="muted" data-dur="p${pad(p.n)}">${mins(DUR['p' + pad(p.n)])}</span>`)}
      </div>
      <aside class="colside">
        ${p.fig ? `<div class="box figb">${E.figure(p.fig)}</div>` : ''}
        ${p.g ? '<div class="box plotb" id="plot"></div><p class="muted small">La gráfica se anima con cada paso.</p>' : ''}
        <div class="box"><h3>Fórmulas del tema</h3>${t.formulas.map((f) => `<div class="fml">${E.tex(f, true)}</div>`).join('')}</div>
        <a class="btn block" href="#/tema/${t.n}">${icon.play} Video del tema ${t.n}</a>
      </aside>
    </div>
    <nav class="pager">${prev ? `<a href="#/p/${prev.n}">${icon.back} Problema ${prev.n}</a>` : '<span></span>'}${nx ? `<a href="#/p/${nx.n}">Problema ${nx.n} ${icon.arrow}</a>` : '<a href="#/simulacro">Simulacro ' + icon.arrow + '</a>'}</nav>`;
  };
  V.p.after = (n) => {
    const p = prob(+n);
    if (!p) return;
    let plot, clock = 0;
    if (p.g) {
      plot = new E.Plot($('#plot'), p.g, { w: 560, h: 460, fs: 15 });
      let at = 0;
      for (const a of p.g.show || []) { const it = plot.add(a, at); if (it) at += a.fn ? 0.25 : 0.12; }
      plot.play(0);
      clock = at + 1.5;
    }
    const steps = $$('.step');
    let shown = 0;
    const show = (k) => {
      k = Math.min(k, steps.length);
      for (let i = shown; i < k; i++) {
        steps[i].classList.add('on');
        if (plot && p.steps[i].v) {
          const base = clock;
          let at = 0;
          for (const a of p.steps[i].v) { const it = plot.add(a, base + at); if (it) at += a.dot ? 0.5 : 0.4; }
          clock = base + at + 2.6;
          plot.play(base);
        }
      }
      shown = k;
      $('#stepc').textContent = `${shown} de ${steps.length}`;
      $('#nextstep').hidden = shown >= steps.length;
      $('#allsteps').hidden = shown >= steps.length;
      if (shown >= steps.length) $('#answer').hidden = false;
      steps[shown - 1] && steps[shown - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('#go').addEventListener('click', () => { $('#attempt').classList.add('done'); $('#solbar').hidden = false; show(1); });
    $('#nextstep').addEventListener('click', () => show(shown + 1));
    $('#allsteps').addEventListener('click', () => show(steps.length));
    let tm;
    $('#tmr').addEventListener('click', (e) => {
      clearInterval(tm);
      let left = 300;
      const b = e.currentTarget;
      const upd = () => { b.textContent = left > 0 ? `${Math.floor(left / 60)}:${pad(left % 60)}` : '¡Tiempo! Revisa la solución'; };
      upd();
      tm = setInterval(() => { left--; upd(); if (left <= 0) clearInterval(tm); }, 1000);
      window.addEventListener('hashchange', () => clearInterval(tm), { once: true });
    });
    $$('.grade .g').forEach((b) => b.addEventListener('click', () => {
      S.st[p.n] = b.dataset.g; save();
      $$('.grade .g').forEach((x) => x.classList.toggle('on', x === b));
      toast(b.dataset.g === 'ok' ? '¡Dominado! Sigue con el siguiente.' : b.dataset.g === 'help' ? 'Anotado. Vuelve a intentarlo mañana sin ayuda.' : 'Anotado para repasar. Mira el video y vuelve a intentarlo.');
    }));
  };

  V.formulario = () => `
    <header class="thead"><div><p class="kicker">Para imprimir o repasar antes de dormir</p><h1>Formulario</h1></div><button class="btn" onclick="window.print()">Imprimir</button></header>
    <div class="fgrid">${T.map((t) => `<div class="box"><h3>${t.n}. ${t.name}</h3>${t.formulas.map((f) => `<div class="fml">${E.tex(f, true)}</div>`).join('')}
      <ul class="mini">${t.ideas.slice(0, 3).map(([h, b]) => `<li><b>${E.rich(h)}:</b> ${E.rich(b)}</li>`).join('')}</ul></div>`).join('')}</div>`;

  V.errores = () => `
    <header class="thead"><div><p class="kicker">Lo que más baja calificación</p><h1>Errores típicos</h1><p class="lede">Léelos la noche antes del examen. Cada uno es un punto que no vas a perder.</p></div></header>
    <div class="fgrid">${T.map((t) => `<div class="box warnbox"><h3>${t.n}. ${t.name}</h3><ul>${t.errores.map((e) => `<li>${E.rich(e)}</li>`).join('')}</ul></div>`).join('')}</div>`;

  V.examen = () => `
    <header class="thead"><div><p class="kicker">Para sacar el 100</p><h1>El día del examen</h1></div></header>
    <div class="fgrid">
      <div class="box"><h3>Antes de empezar</h3><ul>
        <li>Lee todo el examen (2 min) y empieza por lo que más dominas: derivadas y límites directos.</li>
        <li>Calculadora en <b>radianes</b>.</li>
        <li>Deja optimización y L'Hôpital para cuando ya tengas puntos asegurados.</li></ul></div>
      <div class="box"><h3>Mientras resuelves</h3><ul>
        <li>Escribe <b>"lím"</b> en cada renglón hasta sustituir.</li>
        <li>Si sale $\\frac00$, <b>escríbelo</b>: es tu justificación para factorizar o usar L'Hôpital.</li>
        <li>Continuidad: escribe las <b>3 condiciones</b>.</li>
        <li>Extremos: tabla de signos y coordenadas $(x,\\ f(x))$.</li>
        <li>Optimización: variable, función, dominio, derivada, justificación y respuesta con unidades.</li></ul></div>
      <div class="box"><h3>Revisión final (5 min)</h3><ul>
        <li>¿Unidades en razón de cambio, velocidad, aceleración y optimización?</li>
        <li>¿Signos al sustituir negativos? Usa paréntesis: $(-3)^3=-27$.</li>
        <li>¿$(\\cos x)'=-\\sin x$?</li>
        <li>¿Multiplicaste por la derivada de adentro (cadena)?</li>
        <li>¿Respondiste <b>todo</b> lo que pedía cada inciso?</li></ul></div>
    </div>`;

  // ── Simulacro ──
  let SIM = null;
  V.simulacro = () => `
    <header class="thead"><div><p class="kicker">Ejercicios nuevos cada vez · uno por tema</p><h1>Simulacro</h1>
      <p class="lede">12 ejercicios parecidos a los del examen, con números nuevos. Resuélvelos en papel y escribe tu respuesta. Fracciones como <code>20/7</code>, infinito como <code>inf</code>.</p></div>
      <div class="simtop"><span id="simclock" class="clock">0:00</span><button class="btn" id="simnew">Nuevo simulacro</button></div></header>
    ${S.sim.length ? `<p class="muted">Tus intentos anteriores: ${S.sim.slice(-6).map((s) => `<b>${s}/12</b>`).join(' · ')}</p>` : ''}
    <div id="simlist"></div>
    <div class="simend"><button class="btn primary" id="simgrade">Calificar</button><div id="simres"></div></div>`;
  V.simulacro.after = () => {
    const list = $('#simlist');
    const start = () => {
      SIM = { items: T.map((t) => PR.gen(t.n)), t0: Date.now(), done: false };
      list.innerHTML = '';
      SIM.items.forEach((g, i) => list.appendChild(exercise(g, { idx: i + 1 })));
      $('#simres').innerHTML = '';
    };
    start();
    $('#simnew').addEventListener('click', start);
    const clk = setInterval(() => {
      if (!$('#simclock')) return clearInterval(clk);
      if (SIM.done) return;
      const s = Math.floor((Date.now() - SIM.t0) / 1000);
      $('#simclock').textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    }, 1000);
    $('#simgrade').addEventListener('click', () => {
      let score = 0;
      const weak = [];
      $$('.ex', list).forEach((ex, i) => { const ok = ex._grade(); if (ok) score++; else weak.push(SIM.items[i].t); });
      SIM.done = true;
      S.sim.push(score); save();
      $('#simres').innerHTML = `<div class="score ${score >= 11 ? 'great' : score >= 8 ? 'good' : 'low'}"><b>${score}/12</b> ${score === 12 ? '¡Perfecto! Estás listo.' : score >= 10 ? 'Muy bien. Repasa lo que falló.' : 'Repasa estos temas y vuelve a intentarlo:'}</div>` +
        (weak.length ? `<div class="chips">${[...new Set(weak)].map((n) => `<a class="tchip" href="#/tema/${n}">Tema ${n} · ${topicOf(n).short}</a>`).join('')}</div>` : '');
      $('#simres').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  // Un ejercicio generado: enunciado, gráfica opcional, campos y solución
  function exercise(g, o = {}) {
    const d = document.createElement('div');
    d.className = 'ex';
    const t = topicOf(g.t);
    d.innerHTML = `<div class="exh">${o.idx ? `<span class="exn">${o.idx}</span>` : ''}<span class="kicker">Tema ${t.n} · ${t.short}</span></div>
      <div class="exq">${E.rich(g.q)}</div>${g.g ? '<div class="exg"></div>' : ''}
      <div class="exf">${g.fields.map((f, i) => `<label><span>${/\\/.test(f.lab) ? E.tex(f.lab) : f.lab}</span><input inputmode="text" autocomplete="off" spellcheck="false" data-i="${i}" placeholder="tu respuesta"></label>`).join('')}
      ${o.reveal ? '<button class="btn primary small chk">Revisar</button>' : ''}</div>
      <div class="exs" hidden><p class="exv"></p>${g.sol.map((s) => `<div class="fml">${E.tex(s, true)}</div>`).join('')}</div>`;
    if (g.g) {
      const pl = new E.Plot($('.exg', d), g.g, { w: 560, h: 380, fs: 15 });
      (g.g.show || []).forEach((a) => pl.add(a, 0));
      pl.render(99);
    }
    d._grade = () => {
      let all = true;
      $$('input', d).forEach((inp, i) => {
        const v = PR.parse(inp.value), ok = PR.same(v, g.fields[i].ans);
        inp.classList.toggle('good', ok); inp.classList.toggle('bad', !ok);
        if (!ok) all = false;
      });
      const s = $('.exs', d);
      s.hidden = false;
      $('.exv', d).innerHTML = all ? '<b class="okt">Correcto.</b> Así se resuelve:' : '<b class="badt">Revisa:</b> respuesta correcta y solución:';
      d.classList.toggle('right', all); d.classList.toggle('wrong', !all);
      return all;
    };
    const c = $('.chk', d);
    if (c) c.addEventListener('click', d._grade);
    $$('input', d).forEach((inp) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && c) d._grade(); }));
    return d;
  }

  // ── Exploradores interactivos por tema ──
  function slider(host, lab, min, max, step, val, fmt, on) {
    const w = document.createElement('label');
    w.className = 'sl';
    w.innerHTML = `<span>${lab}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output></output>`;
    const inp = $('input', w), out = $('output', w);
    const upd = () => { out.innerHTML = fmt(+inp.value); on(+inp.value); };
    inp.addEventListener('input', upd);
    host.appendChild(w);
    setTimeout(upd);
    return inp;
  }
  function plotInto(host, spec, actions, o = {}) {
    host.innerHTML = '';
    const pl = new E.Plot(host, spec, Object.assign({ w: 640, h: 400, fs: 15 }, o));
    actions.forEach((a) => pl.add(a, 0));
    pl.render(99);
    return pl;
  }
  const f3 = (v) => (Math.round(v * 1000) / 1000).toString().replace('-', '−');

  function explore(n, host) {
    host.innerHTML = '<div class="xg"></div><div class="xc"></div><div class="xr"></div>';
    const G = $('.xg', host), C = $('.xc', host), Rr = $('.xr', host);
    const tx = (s) => E.tex(s);
    if (n === 1 || n === 2 || n === 12) {
      const cfg = {
        1: { f: (x) => (x < 3 ? 1 + 0.5 * x : 4 - 0.3 * (x - 4) ** 2), a: 3, x: [-1, 7], y: [-0.5, 5], pts: [{ pt: [3, 2.5], o: 1 }, { pt: [3, 3.7] }], fns: { A: { f: (x) => 1 + 0.5 * x, d: [-1, 3] }, B: { f: (x) => 4 - 0.3 * (x - 4) ** 2, d: [3, 7] } }, txt: 'Acerca x a 3 por los dos lados: por la izquierda llega a 2.5 y por la derecha a 3.7. El límite no existe y f(3) = 3.7.' },
        2: { f: (x) => (x * x - 4) / (x - 2), a: 2, x: [-1, 5], y: [-1, 7], pts: [{ pt: [2, 4], o: 1 }], fns: { A: { f: (x) => x + 2, d: [-1, 5] } }, txt: R`$\frac{x^2-4}{x-2}$ no existe en $x=2$, pero los valores se acercan a 4: el límite es 4.` },
        12: { f: (x) => Math.sin(x) / x, a: 0, x: [-7, 7], y: [-0.5, 1.4], pts: [{ pt: [0, 1], o: 1 }], fns: { A: { f: (x) => Math.sin(x) / x, d: [-7, 7] } }, txt: R`$\frac{\sin x}{x}$ da $\frac00$ en 0, pero se acerca a 1. L'Hôpital: $\frac{\cos x}{1}\to1$.` },
      }[n];
      const spec = { x: cfg.x, y: cfg.y, fns: cfg.fns };
      C.innerHTML = '';
      slider(C, 'distancia h a ' + cfg.a, 0.01, 2, 0.01, 1.5, (h) => 'h = ' + f3(h), (h) => {
        const xl = cfg.a - h, xr = cfg.a + h;
        const fl = cfg.fns.A.d[1] >= xl ? 'A' : 'B';
        const fr = cfg.fns.B && cfg.fns.B.d[0] <= xr ? 'B' : 'A';
        plotInto(G, spec, [...Object.keys(cfg.fns).map((k) => ({ fn: k })), ...cfg.pts, { pt: [xl, cfg.fns[fl].f(xl)], c: 'a' }, { pt: [xr, cfg.fns[fr].f(xr)], c: 'b' }]);
        Rr.innerHTML = `<table class="vt"><tr><th>x</th><td class="ca">${f3(xl)}</td><td class="cb">${f3(xr)}</td></tr><tr><th>f(x)</th><td class="ca">${f3(cfg.f(xl))}</td><td class="cb">${f3(cfg.f(xr))}</td></tr></table><p>${E.rich(cfg.txt)}</p>`;
      });
      return;
    }
    if (n === 3) {
      const f = (x) => (3 * x * x + 2 * x) / (2 * x * x + 5);
      slider(C, 'x', 1, 1000, 1, 5, (x) => 'x = ' + x, (x) => {
        plotInto(G, { x: [0, Math.max(10, x * 1.15)], y: [0, 1.8], fns: { A: { f, d: [0, Math.max(10, x * 1.15)] } } }, [{ fn: 'A' }, { hl: 1.5, c: 'a', lab: 'y = 3/2' }, { pt: [x, f(x)], c: 'b' }]);
        Rr.innerHTML = `<p>${tx(R`\frac{3x^2+2x}{2x^2+5}`)} con $x=${x}$ vale <b>${f3(f(x))}</b>.</p><p>Mientras más grande es $x$, más cerca de ${tx(R`\frac32=1.5`)}: solo importan $3x^2$ y $2x^2$.</p>`.replace(/\$([^$]+)\$/g, (_, s) => tx(s));
      });
      return;
    }
    if (n === 4 || n === 7) {
      const f = (x) => x ** 3 / 3 - x, fp = (x) => x * x - 1;
      slider(C, 'x₀', -2.4, 2.4, 0.05, 1.6, (x) => 'x₀ = ' + f3(x), (x0) => {
        plotInto(G, { x: [-3, 3], y: [-3, 3], fns: { A: { f, d: [-3, 3] } } }, [{ fn: 'A' }, { line: { x0, y0: f(x0), m: fp(x0) }, c: 'a' }, { pt: [x0, f(x0)], c: 'a' }]);
        const m = fp(x0), b = f(x0) - m * x0;
        Rr.innerHTML = `<p>${tx(R`f(x)=\tfrac{x^3}{3}-x,\quad f'(x)=x^2-1`)}</p><p>Punto ${tx(`(${f3(x0)},\\ ${f3(f(x0))})`)} · pendiente ${tx(`m=f'(${f3(x0)})=${f3(m)}`)}</p><p>Tangente: ${tx(`y=${f3(m)}x${b >= 0 ? '+' : ''}${f3(b)}`)}</p><p class="muted">${Math.abs(m) < 0.05 ? '¡Pendiente 0! Tangente horizontal: máximo o mínimo.' : m > 0 ? 'Pendiente positiva: la curva sube.' : 'Pendiente negativa: la curva baja.'}</p>`;
      });
      return;
    }
    if (n === 6) {
      const f = (x) => x * x - 2 * x + 5;
      slider(C, 'h (ancho del intervalo)', 0.05, 4, 0.05, 4, (h) => 'h = ' + f3(h), (h) => {
        const a = 1, b = 1 + h, m = (f(b) - f(a)) / h;
        plotInto(G, { x: [0, 6], y: [0, 26], fns: { A: { f, d: [0, 6] } } }, [{ fn: 'A' }, { line: { x0: a, y0: f(a), m }, c: 'a' }, { pt: [a, f(a)] }, { pt: [b, f(b)], c: 'a' }]);
        Rr.innerHTML = `<p>RCP en ${tx(`[1,\\ ${f3(b)}]`)}: ${tx(R`\frac{f(${f3(b)})-f(1)}{${f3(h)}}=${f3(m)}`)}</p><p>Cuando el intervalo se hace pequeño, la secante se convierte en la <b>tangente</b> y la pendiente tiende a ${tx("f'(1)=0")}: así nace la derivada.</p>`;
      });
      return;
    }
    if (n === 9) {
      const s = (t) => 2 * t ** 3 - 12 * t * t + 18 * t, v = (t) => 6 * t * t - 24 * t + 18, a = (t) => 12 * t - 24;
      slider(C, 't (s)', 0, 4, 0.02, 0.5, (t) => 't = ' + f3(t) + ' s', (t) => {
        plotInto(G, { x: [-0.2, 4.2], y: [-10, 26], fns: { S: { f: s, d: [0, 4.2] }, V: { f: v, d: [0, 4.2] } } }, [{ fn: 'S' }, { fn: 'V', c: 'b', dash: 1 }, { pt: [t, s(t)] }, { pt: [t, v(t)], c: 'b' }, { txt: [3.7, 23, 's(t)'] }, { txt: [3.7, 8, 'v(t)'], c: 'b' }]);
        const vv = v(t), aa = a(t);
        Rr.innerHTML = `<p>${tx('s(t)=2t^3-12t^2+18t')} (problema 35)</p><table class="vt"><tr><th>s</th><td>${f3(s(t))} m</td></tr><tr><th>v</th><td class="cb">${f3(vv)} m/s</td></tr><tr><th>a</th><td>${f3(aa)} m/s²</td></tr></table><p class="muted">${Math.abs(vv) < 0.3 ? '¡Se detiene! (v ≈ 0)' : vv > 0 ? 'Avanza' : 'Retrocede'}${Math.abs(vv) >= 0.3 ? (vv * aa > 0 ? ' y acelera.' : ' y frena.') : ''}</p>`;
      });
      return;
    }
    if (n === 10) {
      const f = (x) => x ** 3 - 6 * x * x + 9 * x + 4, fp = (x) => 3 * x * x - 12 * x + 9;
      slider(C, 'x', -0.4, 4.6, 0.02, 0.4, (x) => 'x = ' + f3(x), (x0) => {
        plotInto(G, { x: [-0.6, 4.8], y: [-1, 12], fns: { A: { f, d: [-0.4, 4.6] } } }, [{ band: [-0.6, 1], c: 'g' }, { band: [1, 3], c: 'c' }, { band: [3, 4.8], c: 'g' }, { fn: 'A' }, { line: { x0, y0: f(x0), m: fp(x0) }, c: 'a' }, { pt: [x0, f(x0)], c: 'a' }, { pt: [1, 8], lab: 'máx' }, { pt: [3, 4], lab: 'mín' }]);
        const m = fp(x0);
        Rr.innerHTML = `<p>${tx(`f'(${f3(x0)})=${f3(m)}`)} → <b class="${m > 0.05 ? 'okt' : m < -0.05 ? 'badt' : ''}">${m > 0.05 ? 'positiva: f crece' : m < -0.05 ? 'negativa: f decrece' : 'cero: punto crítico'}</b></p><p class="muted">Verde = crece, rojo = decrece (problema 36).</p>`;
      });
      return;
    }
    if (n === 11) {
      const V = (x) => x * (24 - 2 * x) ** 2;
      slider(C, 'x (recorte, cm)', 0.2, 11.8, 0.1, 2, (x) => 'x = ' + f3(x) + ' cm', (x) => {
        plotInto(G, { x: [0, 12.5], y: [-100, 1200], fns: { V: { f: V, d: [0, 12] } } }, [{ fn: 'V' }, { pt: [x, V(x)], c: 'a' }, { vl: 4, c: 'd', lab: 'x = 4' }]);
        const b = 24 - 2 * x;
        Rr.innerHTML = `<div class="boxviz"><div class="bx" style="--b:${(b / 24) * 120}px;--h:${(x / 12) * 120}px"></div></div><p>Base ${f3(b)} × ${f3(b)} cm, altura ${f3(x)} cm</p><p>Volumen: <b>${f3(V(x))} cm³</b> ${Math.abs(x - 4) < 0.05 ? '<b class="okt">← el máximo</b>' : ''}</p><p class="muted">Muévelo: el volumen máximo (1024 cm³) está en x = 4 (problema 39).</p>`;
      });
      return;
    }
    // Temas 5 y 8: tarjetas de memoria
    const cards = n === 5
      ? [[R`x^5`, R`5x^4`, R`20x^3`], [R`3x^4-2x`, R`12x^3-2`, R`36x^2`], [R`x^{-1}`, R`-x^{-2}`, R`2x^{-3}`], [R`\sqrt x`, R`\tfrac12x^{-1/2}`, R`-\tfrac14x^{-3/2}`], [R`\sin x`, R`\cos x`, R`-\sin x`], [R`e^{2x}`, R`2e^{2x}`, R`4e^{2x}`]]
      : [[R`\sin x`, R`\cos x`], [R`\cos x`, R`-\sin x`], [R`e^{x}`, R`e^{x}`], [R`\ln x`, R`\tfrac1x`], [R`x^2\sin x`, R`2x\sin x+x^2\cos x`], [R`\frac{x}{x+1}`, R`\frac{1}{(x+1)^2}`], [R`(3x+1)^4`, R`12(3x+1)^3`], [R`e^{x^2}`, R`2xe^{x^2}`], [R`\ln(5x)`, R`\tfrac1x`], [R`\sqrt{x^2+1}`, R`\frac{x}{\sqrt{x^2+1}}`], [R`\sin(3x)`, R`3\cos(3x)`], [R`\cos(x^2)`, R`-2x\sin(x^2)`]];
    G.innerHTML = `<p class="muted">Tarjetas de memoria: piensa la respuesta y toca la tarjeta para voltearla.</p><div class="flash">${cards.map((c) => `<button class="fc"><span class="f1">${tx(n === 5 ? `f=${c[0]}` : `\\frac{d}{dx}\\left[${c[0]}\\right]`)}</span><span class="f2">${n === 5 ? tx(`f'=${c[1]}`) + '<br>' + tx(`f''=${c[2]}`) : tx(c[1])}</span></button>`).join('')}</div>`;
    $$('.fc', G).forEach((b) => b.addEventListener('click', () => b.classList.toggle('flip')));
    C.remove(); Rr.remove();
  }

  function toast(msg) {
    let t = $('#toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
  }

  // ── Enrutador ──
  function route() {
    const h = location.hash || '#/';
    const [, view, arg] = h.match(/^#\/?([a-z]*)\/?(\w*)/) || [];
    const fn = V[view || 'home'] || V.home;
    main.innerHTML = fn(arg);
    if (fn.after) fn.after(arg);
    wireVideos(main);
    // KaTeX dentro de vistas con $...$ literales (examen)
    $$('.box li, .lede', main).forEach((n) => { if (n.innerHTML.includes('$')) n.innerHTML = E.rich(n.innerHTML); });
    $$('.tabs a').forEach((a) => a.classList.toggle('on', h === a.getAttribute('href') || !!(a.dataset.m && h.startsWith(a.dataset.m))));
    S.last = h; save();
    window.scrollTo(0, 0);
    document.title = (view === 'p' ? `Problema ${arg} · ` : view === 'tema' ? `Tema ${arg} · ` : '') + 'Guía Cálculo Diferencial';
  }
  window.addEventListener('hashchange', route);
  route();

  // Tema claro/oscuro
  const th = $('#theme');
  const apply = (m) => { if (m) document.documentElement.dataset.theme = m; else delete document.documentElement.dataset.theme; };
  try { apply(localStorage.getItem('calc27_theme')); } catch (e) {}
  th.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const m = dark ? 'light' : 'dark';
    apply(m);
    try { localStorage.setItem('calc27_theme', m); } catch (e) {}
  });
})();
