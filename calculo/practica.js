// Generadores de ejercicios nuevos (uno por tema) para el simulacro y la práctica infinita.
// Cada generador devuelve { t, q, g?, fields:[{lab, ans}], sol:[tex...] }.
(function (root) {
  const R = String.raw;
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const nz = (a, b) => { let v = 0; while (v === 0) v = ri(a, b); return v; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  function frac(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1; n /= g; d /= g;
    if (d === 1) return String(n);
    return (n < 0 ? '-' : '') + R`\frac{${Math.abs(n)}}{${d}}`;
  }
  // polinomio en TeX a partir de coeficientes [an, ..., a0]
  function poly(cs, v = 'x') {
    const deg = cs.length - 1;
    let s = '';
    cs.forEach((c, i) => {
      const p = deg - i;
      if (c === 0) return;
      const sign = c < 0 ? '-' : s ? '+' : '';
      const a = Math.abs(c);
      const coef = a === 1 && p > 0 ? '' : String(a);
      const vv = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
      s += sign + coef + vv;
    });
    return s || '0';
  }
  const num = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000));
  const par = (v) => (v < 0 ? `(${v})` : String(v));
  const fac = (v, x = 'x') => (v === 0 ? x : v < 0 ? `${x}+${-v}` : `${x}-${v}`);

  const G = {
    1() {
      const a = ri(-2, 2), L = ri(0, 4);
      const hole = Math.random() < 0.45;
      const Rv = hole ? L : pick([0, 1, 2, 3, 4].filter((v) => v !== L));
      const V = hole ? pick([0, 1, 2, 3, 4, 5].filter((v) => v !== L)) : Rv;
      const m1 = pick([-0.6, -0.4, 0.4, 0.6]), m2 = pick([-0.5, -0.3, 0.3, 0.5]);
      const g = {
        x: [a - 4.5, a + 4.5], y: [-1.5, 6.5],
        fns: { L: { f: (x) => L + m1 * (x - a) - 0.05 * (x - a) * (x - a), d: [a - 4.5, a] }, D: { f: (x) => Rv + m2 * (x - a), d: [a, a + 4.5] } },
        show: [{ fn: 'L' }, { fn: 'D' }, { pt: [a, L], o: 1 }].concat(hole ? [{ pt: [a, V] }] : [{ pt: [a, Rv] }]),
      };
      return {
        t: 1, g,
        q: `Lee la gráfica y responde para $x=${a}$.`,
        fields: [{ lab: R`\lim_{x\to ${a}^-}f(x)`, ans: L }, { lab: R`\lim_{x\to ${a}^+}f(x)`, ans: Rv }, { lab: `f(${a})`, ans: V }],
        sol: [R`\lim_{x\to${a}^-}f(x)=${L}\ \ (\text{altura a la que llega por la izquierda})`, R`\lim_{x\to${a}^+}f(x)=${Rv}`, R`f(${a})=${V}\ \ (\text{punto relleno})`,
          L === Rv && V !== L ? R`\text{El límite existe }(=${L})\text{ pero }\neq f(${a}):\ \text{discontinuidad removible}` : R`${L}\neq${Rv}:\ \text{el límite no existe (salto)}`],
      };
    },
    2() {
      const a = pick([1, 2, 3, -1, -2, 4]);
      let b = nz(-5, 5), c = nz(-5, 5);
      while (b === a) b = nz(-5, 5);
      while (c === a || c === b) c = nz(-5, 5);
      const N = [1, -(a + b), a * b], D = [1, -(a + c), a * c];
      return {
        t: 2,
        q: R`Calcula $\displaystyle\lim_{x\to ${a}}\frac{${poly(N)}}{${poly(D)}}$`,
        fields: [{ lab: 'Límite', ans: (a - b) / (a - c) }],
        sol: [R`\text{Sustituir: }\tfrac00`, R`\frac{(${fac(a)})(${fac(b)})}{(${fac(a)})(${fac(c)})}`,
          R`\lim_{x\to${a}}\frac{${fac(b)}}{${fac(c)}}=\frac{${a}-${par(b)}}{${a}-${par(c)}}=${frac(a - b, a - c)}`],
      };
    },
    3() {
      const n = ri(2, 4), d = ri(2, 4);
      const an = nz(-6, 6), ad = nz(1, 6) * pick([1, -1]);
      const toNeg = Math.random() < 0.4;
      const N = [an]; for (let i = 0; i < n; i++) N.push(i === n - 1 ? ri(-9, 9) : ri(-5, 5));
      const D = [ad]; for (let i = 0; i < d; i++) D.push(i === d - 1 ? nz(-9, 9) : ri(-5, 5));
      let ans, why;
      if (n < d) { ans = 0; why = R`\text{grado arriba}<\text{grado abajo}\Rightarrow0`; }
      else if (n === d) { ans = an / ad; why = R`\text{grados iguales}\Rightarrow\frac{${an}}{${ad}}=${frac(an, ad)}`; }
      else {
        const s = Math.sign(an / ad) * (toNeg && (n - d) % 2 === 1 ? -1 : 1);
        ans = s * Infinity;
        why = R`\text{grado arriba}>\text{abajo}:\ \frac{${an}x^{${n}}}{${ad}x^{${d}}}=${frac(an, ad)}x^{${n - d}}\to${s > 0 ? '+' : '-'}\infty`;
      }
      return {
        t: 3,
        q: R`Calcula $\displaystyle\lim_{x\to ${toNeg ? '-' : '+'}\infty}\frac{${poly(N)}}{${poly(D)}}$ <small>(escribe <code>inf</code> o <code>-inf</code> si es infinito)</small>`,
        fields: [{ lab: 'Límite', ans }],
        sol: [why],
      };
    },
    4() {
      const a = nz(-5, 5), b = ri(-6, 6), c = ri(-9, 9), d = ri(-9, 9), x0 = ri(-2, 3);
      const fp = 3 * a * x0 * x0 + 2 * b * x0 + c;
      return {
        t: 4,
        q: R`Si $f(x)=${poly([a, b, c, d])}$, calcula $f'(${x0})$.`,
        fields: [{ lab: `f'(${x0})`, ans: fp }],
        sol: [R`f'(x)=${poly([3 * a, 2 * b, c])}`, R`f'(${x0})=${3 * a}${par(x0)}^2${2 * b >= 0 ? '+' : ''}${2 * b}${par(x0)}${c >= 0 ? '+' : ''}${c}=${fp}`],
      };
    },
    5() {
      const a = nz(-4, 4), b = ri(-5, 5), c = ri(-6, 6), e = ri(-9, 9), x0 = ri(-2, 2);
      const g2 = 12 * a * x0 * x0 + 6 * b * x0 + 2 * c;
      return {
        t: 5,
        q: R`Si $g(x)=${poly([a, b, c, e, 0])}$, calcula $g''(${x0})$.`,
        fields: [{ lab: `g''(${x0})`, ans: g2 }],
        sol: [R`g'(x)=${poly([4 * a, 3 * b, 2 * c, e])}`, R`g''(x)=${poly([12 * a, 6 * b, 2 * c])}`, R`g''(${x0})=${g2}`],
      };
    },
    6() {
      const b = ri(-9, 4), c = ri(10, 40), t1 = ri(0, 3), t2 = t1 + ri(1, 4);
      const T = (t) => t * t + b * t + c;
      const r = (T(t2) - T(t1)) / (t2 - t1);
      return {
        t: 6,
        q: R`La temperatura es $T(t)=${poly([1, b, c], 't')}$ °C ($t$ en minutos). Calcula la razón de cambio promedio de $t=${t1}$ a $t=${t2}$.`,
        fields: [{ lab: '°C/min', ans: r }],
        sol: [R`T(${t1})=${T(t1)},\quad T(${t2})=${T(t2)}`, R`\frac{${T(t2)}-${par(T(t1))}}{${t2}-${t1}}=${num(r)}\ ^\circ\text{C/min}`, r < 0 ? R`\text{Negativo: la temperatura baja en promedio}` : r > 0 ? R`\text{Positivo: la temperatura sube en promedio}` : R`\text{Cero: terminó igual}`],
      };
    },
    7() {
      const a = nz(-3, 3), b = ri(-5, 5), c = ri(-6, 6), x0 = ri(-2, 2);
      const y0 = a * x0 * x0 + b * x0 + c, m = 2 * a * x0 + b, k = y0 - m * x0;
      return {
        t: 7,
        q: R`Recta tangente a $y=${poly([a, b, c])}$ en $x=${x0}$. Escríbela como $y=mx+b$.`,
        fields: [{ lab: 'm', ans: m }, { lab: 'b', ans: k }],
        sol: [R`y_0=${y0}\ \Rightarrow\ (${x0},\,${y0})`, R`y'=${poly([2 * a, b])},\quad m=y'(${x0})=${m}`, R`y-${par(y0)}=${m}(x-${par(x0)})\Rightarrow y=${poly([m, k])}`],
      };
    },
    8() {
      if (Math.random() < 0.5) {
        const p = ri(-4, 4), q = nz(-4, 4), r = ri(-5, 5), x0 = ri(-2, 2);
        const d = 2 * x0 * (q * x0 + r) + q * (x0 * x0 + p);
        return {
          t: 8,
          q: R`Si $f(x)=(${poly([1, 0, p])})(${poly([q, r])})$, calcula $f'(${x0})$ con la regla del producto.`,
          fields: [{ lab: `f'(${x0})`, ans: d }],
          sol: [R`f'(x)=2x(${poly([q, r])})+${par(q)}(${poly([1, 0, p])})`, R`f'(${x0})=${d}`],
        };
      }
      const a = nz(-5, 5), b = ri(-6, 6), c = nz(-4, 4);
      let x0 = ri(-2, 3); while (x0 + c === 0) x0 = ri(-2, 3);
      const nn = a * c - b, dd = (x0 + c) * (x0 + c);
      return {
        t: 8,
        q: R`Si $f(x)=\dfrac{${poly([a, b])}}{${poly([1, c])}}$, calcula $f'(${x0})$ con la regla del cociente.`,
        fields: [{ lab: `f'(${x0})`, ans: nn / dd }],
        sol: [R`f'(x)=\frac{${a}(${poly([1, c])})-(${poly([a, b])})(1)}{(${poly([1, c])})^2}=\frac{${nn}}{(${poly([1, c])})^2}`, R`f'(${x0})=\frac{${nn}}{${dd}}=${frac(nn, dd)}`],
      };
    },
    9() {
      const b = ri(-6, 3), c = ri(-5, 9), t0 = ri(1, 4);
      const v = 3 * t0 * t0 + 2 * b * t0 + c, ac = 6 * t0 + 2 * b;
      return {
        t: 9,
        q: R`La posición es $s(t)=${poly([1, b, c, 0], 't')}$ (m, s). Halla $v(${t0})$ y $a(${t0})$.`,
        fields: [{ lab: `v(${t0}) m/s`, ans: v }, { lab: `a(${t0}) m/s²`, ans: ac }],
        sol: [R`v(t)=${poly([3, 2 * b, c], 't')},\quad v(${t0})=${v}\ \text{m/s}`, R`a(t)=${poly([6, 2 * b], 't')},\quad a(${t0})=${ac}\ \text{m/s}^2`],
      };
    },
    10() {
      let r1 = ri(-4, 2), r2 = r1 + 2 * ri(1, 3);
      const B = (-3 * (r1 + r2)) / 2, C = 3 * r1 * r2, D = ri(-5, 5);
      return {
        t: 10,
        q: R`Para $f(x)=${poly([1, B, C, D])}$, encuentra la $x$ del máximo relativo y la $x$ del mínimo relativo.`,
        fields: [{ lab: 'x del máximo', ans: r1 }, { lab: 'x del mínimo', ans: r2 }],
        sol: [R`f'(x)=${poly([3, 2 * B, C])}=3(${fac(r1)})(${fac(r2)})`, R`\text{Signos: }+\ |\ -\ |\ +`, R`\text{Máx. en }x=${r1},\quad\text{mín. en }x=${r2}`],
      };
    },
    11() {
      const k = ri(0, 2);
      if (k === 0) {
        const L = pick([12, 18, 30, 36]);
        return { t: 11, q: `De una lámina cuadrada de ${L} cm se recortan cuadrados de lado $x$ en las esquinas para hacer una caja sin tapa. ¿Qué $x$ maximiza el volumen?`,
          fields: [{ lab: 'x (cm)', ans: L / 6 }],
          sol: [R`V=x(${L}-2x)^2,\ 0<x<${L / 2}`, R`V'=(${L}-2x)(${L}-6x)=0`, R`x=${L / 6}\ \text{cm}\ (x=${L / 2}\text{ no sirve}),\quad V_{\max}=${(L / 6) * Math.pow((2 * L) / 3, 2)}\ \text{cm}^3`] };
      }
      if (k === 1) {
        const S = pick([30, 45, 60, 90]);
        return { t: 11, q: `Dos números no negativos suman ${S}. ¿Cuáles maximizan el cuadrado del primero por el segundo?`,
          fields: [{ lab: 'primero', ans: (2 * S) / 3 }, { lab: 'segundo', ans: S / 3 }],
          sol: [R`P=x^2(${S}-x)`, R`P'=${2 * S}x-3x^2=3x(${(2 * S) / 3}-x)=0`, R`x=${(2 * S) / 3},\ y=${S / 3}`] };
      }
      const [V0, x, h] = pick([[32, 4, 2], [500, 10, 5], [4000, 20, 10], [256, 8, 4]]);
      return { t: 11, q: `Un recipiente sin tapa de base cuadrada debe contener ${V0} cm³. ¿Qué lado de la base y qué altura usan el menor material?`,
        fields: [{ lab: 'lado (cm)', ans: x }, { lab: 'altura (cm)', ans: h }],
        sol: [R`h=\frac{${V0}}{x^2},\quad S=x^2+\frac{${4 * V0}}{x}`, R`S'=2x-\frac{${4 * V0}}{x^2}=0\Rightarrow x^3=${2 * V0}`, R`x=${x}\ \text{cm},\ h=${h}\ \text{cm}`] };
    },
    12() {
      const k = nz(1, 6), m = nz(1, 5);
      const v = ri(0, 3);
      const forms = [
        [R`\frac{\sin(${k}x)}{${m}x}`, k / m, R`\frac{${k}\cos(${k}x)}{${m}}\to\frac{${k}}{${m}}`],
        [R`\frac{e^{${k}x}-1}{${m}x}`, k / m, R`\frac{${k}e^{${k}x}}{${m}}\to\frac{${k}}{${m}}`],
        [R`\frac{\ln(1+${k}x)}{${m}x}`, k / m, R`\frac{\frac{${k}}{1+${k}x}}{${m}}\to\frac{${k}}{${m}}`],
        [R`\frac{1-\cos(${k}x)}{x^2}`, (k * k) / 2, R`\frac{${k}\sin(${k}x)}{2x}\overset{\frac00}{\to}\frac{${k * k}\cos(${k}x)}{2}\to\frac{${k * k}}{2}`],
      ];
      const [e, ans, s] = forms[v];
      return { t: 12, q: R`Calcula con L'Hôpital: $\displaystyle\lim_{x\to0}${e}$`, fields: [{ lab: 'Límite', ans }],
        sol: [R`\text{Sustituir: }\tfrac00\ \Rightarrow\ \text{L'Hôpital}`, s, R`=${v === 3 ? frac(k * k, 2) : frac(k, m)}`] };
    },
  };

  // Interpreta una respuesta escrita: "20/7", "-1.5", "inf", "−∞", "3/2"
  function parse(s) {
    s = String(s || '').trim().toLowerCase().replace(/−/g, '-').replace(/,/g, '.').replace(/\s+/g, '');
    if (!s) return NaN;
    if (/^\+?(inf|infinito|∞|oo)$/.test(s)) return Infinity;
    if (/^-(inf|infinito|∞|oo)$/.test(s)) return -Infinity;
    const m = s.match(/^([+-]?\d*\.?\d+)\/([+-]?\d*\.?\d+)$/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    return /^[+-]?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  const same = (a, b) => (!isFinite(b) ? a === b : Math.abs(a - b) < 0.011 + 1e-3 * Math.abs(b));

  root.PRACTICA = { gen: (t) => G[t](), parse, same };
})(typeof window !== 'undefined' ? window : globalThis);
