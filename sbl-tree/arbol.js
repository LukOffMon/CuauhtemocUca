/* El árbol de AstraTree. Crece por colonización del espacio (Runions, 2007): las ramas buscan puntos de luz dentro de
   la copa y se engrosan hacia el tronco. Cada lóbulo de la copa es un músculo, ordenado como el cuerpo: cuello arriba,
   pantorrillas abajo. Las hojas claras son los ejercicios de la base, una por ejercicio.
   Con una rutina guardada, el árbol la muestra: el músculo con poco trabajo tiene menos hojas y de color ocre. */
(function(root){
'use strict';
/* músculo: [altura en la copa 0..1, ejercicios en la base]. Una prueba comprueba que coincida con el motor. */
const LOBES = {cuello: [1, 16], deltoides: [0.9, 26], manguito: [0.82, 5], pecho: [0.76, 25], 'espalda-media': [0.72, 22], dorsales: [0.64, 22], serrato: [0.6, 5], biceps: [0.56, 21], triceps: [0.52, 22], abdomen: [0.44, 17], erectores: [0.4, 2], antebrazo: [0.36, 18], gluteos: [0.3, 19], cadera: [0.25, 3], aductores: [0.2, 7], cuadriceps: [0.14, 25], isquios: [0.07, 18], pantorrillas: [0, 11]};
const KEYS = Object.keys(LOBES);
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const STEP = .021, REACH = .2, KILL = .034;

function build(){
  const R = rng(11), lobes = KEYS.map((k, i) => { const [h, n] = LOBES[k], a = i * 2.39996 + .5, w = .37 * Math.sqrt(Math.max(.05, 1 - Math.pow((h - .3) / .78, 2)));
    return {k, n, x: Math.cos(a) * w * 1.16, y: .4 + h * .47, z: Math.sin(a) * w, s: .105 + .011 * Math.sqrt(n)}; });
  const pts = []; for(const [i, l] of lobes.entries()) for(let j = 0; j < 86; j++){ const u = R() * 2 - 1, t = R() * 6.283, q = Math.cbrt(R()) * l.s, c = Math.sqrt(1 - u * u); pts.push({x: l.x + q * c * Math.cos(t) * 1.2, y: l.y + q * u * .8, z: l.z + q * c * Math.sin(t), i, on: true}); }
  /* tronco con una curva leve; de ahí salen las ramas */
  const N = [{x: 0, y: 0, z: 0, p: -1, l: -1}]; while(N[N.length - 1].y < .3){ const y = N[N.length - 1].y + STEP; N.push({x: .028 * Math.sin(y * 9) - y * .05, y, z: .02 * Math.sin(y * 7 + 1), p: N.length - 1, l: -1}); }
  /* cada punto recuerda su rama más cercana y solo se compara con las nuevas */
  for(const q of pts){ q.b = -1; q.d = 99; }
  for(let it = 0, from = 8; it < 90; it++){
    const pull = new Map(), to = N.length; let live = 0;
    for(const q of pts){ if(!q.on) continue; live++;
      for(let m = from; m < to; m++){ const n = N[m], d = (n.x - q.x) ** 2 + (n.y - q.y) ** 2 + (n.z - q.z) ** 2; if(d < q.d){ q.d = d; q.b = m; } }
      if(q.d < KILL * KILL){ q.on = false; if(N[q.b].l < 0) N[q.b].l = q.i; continue; }
      if(it >= 14 && q.d > REACH * REACH) continue;
      const n = N[q.b], d = Math.sqrt(q.d), v = pull.get(q.b) || [0, 0, 0, q.i]; v[0] += (q.x - n.x) / d; v[1] += (q.y - n.y) / d; v[2] += (q.z - n.z) / d; pull.set(q.b, v); }
    from = to; if(!live || !pull.size) break;
    for(const [m, v] of pull){ const n = N[m], g = N[n.p] || n; let x = v[0] + (n.x - g.x) * 14 + (R() - .5) * .5, y = v[1] + (n.y - g.y) * 14 + (R() - .5) * .5, z = v[2] + (n.z - g.z) * 14 + (R() - .5) * .5; const d = Math.hypot(x, y, z) || 1; N.push({x: n.x + x / d * STEP, y: n.y + y / d * STEP, z: n.z + z / d * STEP, p: m, l: v[3]}); }
  }
  /* grosor: cada rama carga con las que salen de ella */
  const kids = N.map(() => []); N.forEach((n, i) => n.p >= 0 && kids[n.p].push(i));
  for(let i = N.length - 1; i >= 0; i--){ const n = N[i]; n.a = kids[i].length ? kids[i].reduce((t, k) => t + N[k].a, 0) : 1; n.r = .00105 * Math.pow(n.a, .47); }
  let far = 0; N.forEach((n, i) => { n.t = n.p < 0 ? 0 : N[n.p].t + 1; far = Math.max(far, n.t); }); N.forEach(n => { n.t /= far; if(n.y < .1) n.r *= 1 + Math.pow((.1 - n.y) / .1, 2.4) * 1.5; });
  /* ramas: cada una sigue por su hijo más grueso, así se dibujan como una sola curva */
  const limbs = [], walk = (from, k) => { const L = from >= 0 ? [from] : []; while(k >= 0){ L.push(k); const c = kids[k].slice().sort((a, b) => N[b].a - N[a].a); for(const o of c.slice(1)) walk(k, o); k = c.length ? c[0] : -1; } limbs.push(L); };
  walk(-1, 0);
  const leaves = [], mark = lobes.map(l => l.n);
  N.forEach((n, i) => { if(n.a > 7 || n.y < .3) return; const l = lobes[Math.max(0, n.l)], m = n.a < 3 ? 4 : 2;
    for(let j = 0; j < m; j++){ const x = n.x + (R() - .5) * .058, y = n.y + (R() - .5) * .046, z = n.z + (R() - .5) * .058;
      const nx = (x - l.x) / l.s, ny = (y - l.y) / l.s, nz = (z - l.z) / l.s, up = (y - .62) / .3;
      leaves.push({x, y, z, i: Math.max(0, n.l), t: n.t, s: .7 + R() * .6, v: R() * 4 | 0, h: R(), lit: clamp(.46 - nx * .2 + ny * .27 + nz * .1 + up * .1 - x * .2 + (R() - .5) * .2, 0, .999), ex: false}); } });
  /* una hoja clara por ejercicio, repartidas en la cara que se ve */
  lobes.forEach((l, i) => { const L = leaves.filter(f => f.i === i).sort((a, b) => (b.z + b.lit * .25) - (a.z + a.lit * .25)), s = Math.max(1, L.length * .6 / mark[i]); for(let k = 0; k < mark[i]; k++){ const f = L[Math.floor(k * s)]; if(f) f.ex = true; } });
  return {N, limbs, leaves, lobes};
}

const PAL = {
  light: {sky: ['#dbe9e6', '#eef3e6', '#f7f4e8'], hill: ['#c9dcd3', '#aecabb', '#8db39d'], ground: '#6f9a72', ground2: '#47714f', shade: 'rgba(24,52,38,.34)', bark: ['#2e241b', '#5b4632', '#a18560'], leaf: ['#173f2b', '#1f5435', '#2b6b3f', '#3d8349', '#5b9b52', '#82b35c', '#acc96d'], dry: ['#5d3a1c', '#7d4d20', '#9c6526', '#b97f30', '#cf9a41', '#dfb35a', '#eccb7c'], ex: '#e9e58c', sun: 'rgba(255,241,196,.95)'},
  dark: {sky: ['#08130f', '#0e211a', '#183229'], hill: ['#14302a', '#0f2620', '#0b1d17'], ground: '#123024', ground2: '#0a1b14', shade: 'rgba(0,0,0,.5)', bark: ['#0d0c0a', '#2c261f', '#77705f'], leaf: ['#06160f', '#0a2318', '#103324', '#184732', '#246045', '#3a7f5d', '#6aae88'], dry: ['#23150b', '#38220f', '#523317', '#704820', '#8e602c', '#ad7c3d', '#cda05a'], ex: '#f0d98a', sun: 'rgba(150,205,182,.2)'}
};
const SP = {};
function sprites(mode){ if(SP[mode]) return SP[mode]; const P = PAL[mode], R = rng(5);
  const clump = (c, dark, one) => { const k = document.createElement('canvas'); k.width = k.height = 44; const g = k.getContext('2d'); g.translate(22, 22);
    for(let i = 0; i < (one ? 2 : 7); i++){ g.save(); g.rotate(R() * 6.28); g.translate(one ? 2 : 4 + R() * 7, 0); const L = one ? 15 : 9 + R() * 4, w = one ? 5.5 : 3.4 + R() * 1.4; g.fillStyle = i % 3 ? c : dark; g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, -w, L / 2 + 2, 0); g.quadraticCurveTo(0, w, -L / 2, 0); g.fill(); g.restore(); } return k; };
  const set = L => L.map((c, i) => [0, 1, 2, 3].map(() => clump(c, L[Math.max(0, i - 1)])));
  return SP[mode] = {leaf: set(P.leaf), dry: set(P.dry), ex: [0, 1, 2, 3].map(() => clump(P.ex, P.ex, true))}; }

let T = null, cv = null, cx = null, W = 0, H = 0, D = 1, yaw = 0, want = 0, grow = 1, t0 = 0, raf = 0, hot = -1, seen = true, bg = null, bgKey = '', onPick = null, state = null;
const still = () => root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
const mode = () => { const t = document.documentElement.dataset.theme; return t ? (t === 'dark' ? 'dark' : 'light') : matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark'; };
/* en pantalla ancha el árbol va a la derecha del texto; en el teléfono, centrado arriba */
const place = () => { const wide = W > 760; return {cx: wide ? W * .7 : W * .5, gy: H - (wide ? 84 : 78), s: wide ? Math.min(H * .87, W * .5) : Math.min(H * .56, W * .86)}; };

function backdrop(m){ const key = [m, W, H, D].join(); if(bgKey === key) return bg; bgKey = key; bg = document.createElement('canvas'); bg.width = W * D; bg.height = H * D;
  const g = bg.getContext('2d'), P = PAL[m], q = place(); g.scale(D, D);
  let f = g.createLinearGradient(0, 0, 0, q.gy); P.sky.forEach((c, i) => f.addColorStop(i / 2, c)); g.fillStyle = f; g.fillRect(0, 0, W, H);
  const sx = q.cx - q.s * .42, sy = H * .2; f = g.createRadialGradient(sx, sy, 0, sx, sy, q.s * .8); f.addColorStop(0, P.sun); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H);
  P.hill.forEach((c, i) => { const y = q.gy - H * (.2 - i * .065), a = H * (.055 - i * .01); g.beginPath(); g.moveTo(0, H); for(let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(x / (210 - i * 40) + i * 2.1) * a + Math.sin(x / (67 - i * 9) + i) * a * .28 - (i === 1 ? Math.abs(Math.sin(x * .19) * Math.sin(x * .071)) * 7 : 0)); g.lineTo(W, H); g.closePath();
    f = g.createLinearGradient(0, y - a, 0, y + H * .16); f.addColorStop(0, c); f.addColorStop(1, P.sky[2]); g.fillStyle = f; g.fill(); });
  /* suelo con pasto y la sombra del árbol */
  g.beginPath(); g.moveTo(0, H); for(let x = 0; x <= W + 8; x += 8) g.lineTo(x, q.gy - 4 + Math.pow((x - q.cx) / W, 2) * H * .07); g.lineTo(W, H); g.closePath(); f = g.createLinearGradient(0, q.gy - 6, 0, H); f.addColorStop(0, P.ground); f.addColorStop(1, P.ground2); g.fillStyle = f; g.fill();
  g.save(); g.beginPath(); g.rect(0, q.gy - 3, W, H); g.clip(); g.translate(q.cx + q.s * .14, q.gy + H * .03); g.scale(1, .1); f = g.createRadialGradient(0, 0, 0, 0, 0, q.s * .52); f.addColorStop(0, P.shade); f.addColorStop(.6, P.shade); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(-W, -W, W * 2, W * 2); g.restore();
  const R = rng(3); for(let i = 0; i < W * .9; i++){ const x = R() * W, y = q.gy - 4 + Math.pow((x - q.cx) / W, 2) * H * .07 + Math.pow(R(), 2) * (H - q.gy), h = 3 + R() * 7; g.strokeStyle = R() > .5 ? P.ground2 : P.leaf[3 + (R() * 2 | 0)]; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x, y - h * .5, x + (R() - .5) * 7, y - h); g.stroke(); } g.globalAlpha = 1;
  return bg; }
/* matas delante del tronco: lo asientan en el suelo */
function tufts(P, q){ const R = rng(21); cx.lineWidth = 1.3; for(let i = 0; i < 70; i++){ const x = q.cx + (R() + R() - 1) * q.s * .15, y = q.gy + 3 + R() * 7, h = q.s * (.012 + R() * .022); cx.strokeStyle = i % 3 ? P.ground2 : P.leaf[4]; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x, y - h * .6, x + (R() - .5) * 9, y - h); cx.stroke(); } }

function draw(){ if(!cx || !W) return; const m = mode(), P = PAL[m], S = sprites(m), q = place(), c = Math.cos(yaw), s = Math.sin(yaw), k = q.s;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(backdrop(m), 0, 0); cx.setTransform(D, 0, 0, D, 0, 0);
  const X = (x, z) => q.cx + (x * c + z * s) * k, Y = y => q.gy - y * k, Z = (x, z) => z * c - x * s, g = grow * 1.45;
  const leaf = f => { const a = ease((g - .32 - f.t * .78) / .24); if(a <= 0) return; const st = state ? state[f.i] : 1; if(f.h > .3 + st * .7) return; const z = f.Z, off = hot >= 0 && f.i !== hot, w = k * .039 * f.s * a * (1 + z * .25) * (f.ex ? .95 : 1);
    let n = clamp(Math.floor((f.lit + z * .3) * 7), 0, 6); if(hot >= 0) n = off ? Math.max(0, n - 2) : Math.min(6, n + 1);
    cx.globalAlpha = off ? .5 : 1; cx.drawImage(f.ex && !off && st === 1 ? S.ex[f.v] : (st < 1 && f.h * 1.35 > st * .5 ? S.dry : S.leaf)[n][f.v], X(f.x, f.z) - w / 2, Y(f.y) - w / 2, w, w); };
  for(const f of T.leaves) f.Z = Z(f.x, f.z); const L = T.leaves.sort((a, b) => a.Z - b.Z), cut = L.findIndex(f => f.Z > -.02);
  for(let i = 0; i < cut; i++) leaf(L[i]); cx.globalAlpha = 1;
  /* ramas: silueta afilada, luego la luz del lado izquierdo */
  for(const B of T.limbs){ const Q = []; for(const i of B){ const n = T.N[i], a = clamp((g - n.t * .95) / .3, 0, 1); if(a <= 0) break; Q.push([X(n.x, n.z), Y(n.y), Math.max(.35, n.r * k * ease(a))]); } if(Q.length < 2) continue; if(B.length > 1 && B[0] !== 0) Q[0][2] = Math.min(Q[0][2], Q[1][2] * 1.25);
    const side = (d, w) => Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy) || 1; return [p[0] + dy / h * p[2] * d * w, p[1] - dx / h * p[2] * d * w]; });
    const path = (A, C) => { cx.beginPath(); A.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); for(let i = C.length - 1; i >= 0; i--) cx.lineTo(C[i][0], C[i][1]); cx.closePath(); cx.fill(); };
    cx.fillStyle = P.bark[0]; path(side(1, 1), side(-1, 1)); if(Q[0][2] < 1.1) continue;
    cx.fillStyle = P.bark[1]; path(side(1, .92), side(-1, .28)); cx.globalAlpha = .6; cx.fillStyle = P.bark[2]; path(side(1, .84), side(1, .38)); cx.globalAlpha = 1;
    if(Q[0][2] > 7){ const R = rng(9); cx.lineWidth = .9; for(let j = 0; j < 46; j++){ const o = R() * 1.8 - .9, a = R() * Q.length * .8 | 0, E = Q.slice(a, a + 3 + R() * 7); if(E.length < 3) continue; cx.strokeStyle = R() > .45 ? P.bark[0] : P.bark[2]; cx.globalAlpha = .42; cx.beginPath(); E.forEach((p, i) => { const x = p[0] + o * p[2] + Math.sin(i * 1.7 + j) * .9; i ? cx.lineTo(x, p[1]) : cx.moveTo(x, p[1]); }); cx.stroke(); } cx.globalAlpha = 1; } }
  for(let i = Math.max(0, cut); i < L.length; i++) leaf(L[i]); cx.globalAlpha = 1; tufts(P, q);
}
function tick(now){ raf = 0; if(!cv || !cv.isConnected || !seen) return; if(grow < 1) grow = t0 ? clamp((now - t0) / 1900, 0, 1) : 1; yaw += (want - yaw) * .09; draw(); if(grow < 1 || Math.abs(want - yaw) > .0015) run(); }
const run = () => { if(!raf) raf = requestAnimationFrame(tick); };
function size(){ if(!cv) return; const r = cv.parentElement.getBoundingClientRect(); if(!r.width || Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return; W = Math.round(r.width); H = Math.round(r.height); D = Math.min(W > 760 ? 1.5 : 2, root.devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; draw(); }
/* qué músculo hay bajo el dedo */
function at(e){ const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, q = place(), c = Math.cos(yaw), s = Math.sin(yaw); let b = -1, bd = Infinity;
  T.lobes.forEach((l, i) => { const dx = (x - q.cx) / q.s - (l.x * c + l.z * s), dy = (q.gy - y) / q.s - l.y, z = l.z * c - l.x * s, d = Math.hypot(dx / 1.2, dy) / l.s; if(d < 1.15 && d - z * 1.6 < bd){ bd = d - z * 1.6; b = i; } }); return b; }
function light(i){ if(i === hot) return; hot = i; cv.style.cursor = i >= 0 ? 'pointer' : ''; cv.dispatchEvent(new CustomEvent('rama', {bubbles: true, detail: i < 0 ? null : {m: KEYS[i], n: LOBES[KEYS[i]][1]}})); run(); }
/* el mismo lienzo sobrevive a los cambios de vista: la entrada y el inicio son una sola pieza */
function mount(box, pick){ if(!box) return; onPick = pick || onPick; T = T || build();
  if(!cv){ cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; cx = cv.getContext('2d');
    let first = true; try{ first = !sessionStorage.getItem('sbl-arbol'); sessionStorage.setItem('sbl-arbol', '1'); }catch(e){}
    if(first && !still()){ grow = 0; t0 = performance.now(); }
    cv.addEventListener('pointermove', e => { if(e.pointerType === 'touch') return; const r = cv.getBoundingClientRect(); if(!still()) want = ((e.clientX - r.left) / r.width - .5) * .5; light(at(e)); run(); });
    cv.addEventListener('pointerleave', () => { want = 0; light(-1); run(); });
    cv.addEventListener('click', e => { if(grow < 1){ grow = 1; return run(); } const i = at(e); light(i); if(i >= 0 && onPick) onPick(KEYS[i]); });
    new ResizeObserver(size).observe(cv); new IntersectionObserver(l => { seen = l[0].isIntersecting; if(seen) run(); }).observe(cv);
    new MutationObserver(draw).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']}); matchMedia('(prefers-color-scheme:light)').addEventListener('change', draw); }
  if(cv.parentElement !== box) box.prepend(cv); size(); run(); }
/* vida: {músculo: 0..1}, o null para el árbol completo */
function life(v){ state = v ? KEYS.map(k => v[k] ?? 1) : null; run(); }
root.SBLArbol = {mount, build, life, LOBES, show: m => cv && light(KEYS.indexOf(m))};
})(typeof window !== 'undefined' ? window : globalThis);
