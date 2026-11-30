// Guía del examen final · Cálculo Diferencial 27-1
// Los 45 problemas resueltos paso a paso. De aquí salen los videos y la guía web.
// Cada paso: h = etiqueta, m = matemática (TeX), s = narración (lo que dice la voz), v = acciones en la gráfica.
(function (root) {
  const R = String.raw;
  const sq = (x) => x * x;

  const P = [];
  const add = (p) => P.push(p);

  /* ───────────────────────── Tema 1 · Límites y continuidad a partir de gráficas ───────────────────────── */
  add({
    n: 1, t: 1,
    q: 'Lee la gráfica. <b>a)</b> Calcula los límites laterales cuando $x$ se acerca a $-2$. <b>b)</b> Determina el valor de $f(-2)$. <b>c)</b> Decide si $f$ es continua en $x=1$. Justifica.',
    g: {
      x: [-6, 6], y: [-1.5, 4.8],
      fns: {
        L: { f: (x) => 1 + 0.18 * sq(x + 2), d: [-5.6, -2] },
        M: { f: (x) => 3 - sq(x + 2) / 9, d: [-2, 1] },
        D: { f: (x) => 3 - 0.25 * sq(x - 3), d: [1, 5.6] },
      },
      show: [{ fn: 'L' }, { fn: 'M' }, { fn: 'D' }, { pt: [-2, 1], o: 1 }, { pt: [-2, 3] }],
    },
    steps: [
      { h: 'Plan', m: R`\text{Leer: }\ \lim_{x\to a^-},\ \ \lim_{x\to a^+},\ \ f(a)`,
        s: 'En los problemas de gráficas siempre leemos tres cosas: hacia dónde va la curva por la izquierda, hacia dónde va por la derecha, y dónde está el punto relleno, que es el valor de la función.' },
      { h: 'a) Por la izquierda', m: R`\lim_{x\to -2^-} f(x) = 1`,
        s: 'Nos acercamos a menos 2 desde la izquierda, con valores como menos 2.5, menos 2.1, menos 2.01. La curva baja hacia el círculo abierto, que está a la altura 1. El límite por la izquierda es 1.',
        v: [{ dot: 'L', from: -5, to: -2.03, c: 'a' }, { hl: 1, c: 'a', lab: 'y=1' }] },
      { h: 'a) Por la derecha', m: R`\lim_{x\to -2^+} f(x) = 3`,
        s: 'Ahora desde la derecha, con valores como menos 1.5, menos 1.9, menos 1.99. La curva llega a la altura 3. El límite por la derecha es 3.',
        v: [{ dot: 'M', from: 0.5, to: -1.97, c: 'b' }, { hl: 3, c: 'b', lab: 'y=3' }] },
      { h: 'Observa', m: R`1 \neq 3 \;\Rightarrow\; \lim_{x\to -2} f(x)\ \text{no existe}`,
        s: 'Como los dos límites laterales son distintos, el límite bilateral en menos 2 no existe. Es un salto. No lo piden, pero en el examen suma puntos decirlo.' },
      { h: 'b) Valor de la función', m: R`f(-2) = 3`,
        s: 'El valor de la función es el punto relleno. En x igual a menos 2, el punto relleno está a la altura 3. Entonces f de menos 2 es 3. El círculo abierto no cuenta como valor.',
        v: [{ ring: [-2, 3], c: 'a' }] },
      { h: 'c) Las 3 condiciones', m: R`\text{1) } f(1)\text{ existe} \quad \text{2) } \lim_{x\to1} f(x)\text{ existe} \quad \text{3) son iguales}`,
        s: 'Para decidir continuidad revisamos tres condiciones: que la función exista en el punto, que el límite exista, y que los dos sean iguales.',
        v: [{ vl: 1, c: 'd', lab: 'x=1' }] },
      { h: 'c) Revisamos', m: R`f(1)=2,\qquad \lim_{x\to1^-}f(x)=\lim_{x\to1^+}f(x)=2`,
        s: 'En x igual a 1 la curva pasa por la altura 2, sin hoyo y sin salto. Por la izquierda llega a 2 y por la derecha sale de 2.',
        v: [{ dot: 'M', from: -0.5, to: 0.97, c: 'a' }, { dot: 'D', from: 2.5, to: 1.03, c: 'b' }, { ring: [1, 2], c: 'g' }] },
      { h: 'c) Conclusión', m: R`\lim_{x\to1}f(x)=f(1)=2 \;\Rightarrow\; f \text{ es continua en } x=1`,
        s: 'Se cumplen las tres condiciones, así que f es continua en x igual a 1. Ojo: ahí hay un pico, pero un pico no rompe la continuidad. Solo hace que no exista la derivada.' },
    ],
    ans: R`\lim_{x\to-2^-}f=1,\ \lim_{x\to-2^+}f=3;\quad f(-2)=3;\quad \text{continua en } x=1`,
    tip: 'Un pico (esquina) NO rompe la continuidad. Solo la rompen hoyos, saltos o asíntotas.',
  });

  add({
    n: 2, t: 1,
    q: 'Lee la gráfica. <b>a)</b> Calcula $\\lim_{x\\to 3} f(x)$ y determina $f(3)$. <b>b)</b> Decide si $f$ es continua en $x=3$. <b>c)</b> Propón un valor para $f(3)$ que haga continua a la función en ese punto.',
    g: {
      x: [-6, 6], y: [-2.5, 4.5],
      fns: { A: { f: (x) => 2 - 0.04 * sq(x - 3), d: [-5.6, 5.6] } },
      show: [{ fn: 'A' }, { pt: [3, 2], o: 1 }, { pt: [3, -1] }],
    },
    steps: [
      { h: 'a) Límite', m: R`\lim_{x\to3^-}f(x)=2=\lim_{x\to3^+}f(x)\;\Rightarrow\;\lim_{x\to3}f(x)=2`,
        s: 'Nos acercamos a 3 por los dos lados. Por la izquierda la curva llega a la altura 2. Por la derecha también llega a 2. Como coinciden, el límite es 2.',
        v: [{ dot: 'A', from: 0, to: 2.97, c: 'a' }, { dot: 'A', from: 5.5, to: 3.03, c: 'b' }, { hl: 2, c: 'a', lab: 'y=2' }] },
      { h: 'a) Valor', m: R`f(3) = -1`,
        s: 'Pero el valor de la función es el punto relleno, que está abajo, en menos 1. El hoyo en altura 2 no es el valor. Entonces f de 3 es menos 1.',
        v: [{ ring: [3, -1], c: 'c' }] },
      { h: 'b) Continuidad', m: R`\lim_{x\to3}f(x)=2 \;\neq\; f(3)=-1`,
        s: 'El límite existe y la función existe, pero no son iguales. Falla la tercera condición.' },
      { h: 'b) Conclusión', m: R`f \text{ NO es continua en } x=3\ \ (\text{discontinuidad removible})`,
        s: 'Por lo tanto f no es continua en x igual a 3. Este tipo se llama discontinuidad removible, porque se arregla moviendo un solo punto.' },
      { h: 'c) Cómo arreglarla', m: R`f(3) = \lim_{x\to3}f(x) = 2`,
        s: 'Para que sea continua, el valor de la función tiene que ser igual al límite. Proponemos f de 3 igual a 2. Así el punto rellena el hoyo y la curva queda sin cortes.',
        v: [{ move: [3, -1, 3, 2], c: 'g' }] },
    ],
    ans: R`\lim_{x\to3}f(x)=2,\ f(3)=-1;\ \text{no es continua};\ \text{propuesta: } f(3)=2`,
    tip: 'Límite = a dónde va la curva. Valor = dónde está el punto relleno. Pueden ser distintos.',
  });

  add({
    n: 3, t: 1,
    q: 'Lee la gráfica. <b>a)</b> Identifica los puntos de discontinuidad de $f$ entre $x=-4$ y $x=4$. <b>b)</b> Determina el límite bilateral en cada uno de esos puntos. Justifica. <b>c)</b> Indica si el valor de $f$ está definido en cada uno de esos puntos.',
    g: {
      x: [-6, 6], y: [-1.2, 5.6],
      fns: {
        L: { f: (x) => 2 * Math.exp((Math.LN2 / 3) * (x + 1)), d: [-5.6, 2] },
        D: { f: (x) => 1 + 2 * Math.sqrt(Math.max(0, x - 2) / 3.5), d: [2, 5.6] },
      },
      show: [{ fn: 'L' }, { fn: 'D' }, { pt: [-1, 2], o: 1 }, { pt: [2, 4], o: 1 }, { pt: [2, 1] }],
    },
    steps: [
      { h: 'a) Dónde se rompe', m: R`\text{Discontinuidades: } x=-1 \ \text{ y } \ x=2`,
        s: 'Recorremos la gráfica de menos 4 a 4 buscando hoyos o saltos. Hay un hoyo en x igual a menos 1, y un salto en x igual a 2. Esos son los dos puntos de discontinuidad.',
        v: [{ band: [-4, 4], c: 'd' }, { ring: [-1, 2], c: 'a' }, { ring: [2, 4], c: 'c' }] },
      { h: 'b) En x = −1', m: R`\lim_{x\to-1^-}f(x)=2=\lim_{x\to-1^+}f(x)\;\Rightarrow\;\lim_{x\to-1}f(x)=2`,
        s: 'En menos 1, por la izquierda y por la derecha la curva llega a la misma altura, 2. Como los laterales coinciden, el límite bilateral existe y vale 2.',
        v: [{ dot: 'L', from: -4, to: -1.03, c: 'a' }, { dot: 'L', from: 1, to: -0.97, c: 'b' }] },
      { h: 'b) En x = 2', m: R`\lim_{x\to2^-}f(x)=4,\quad \lim_{x\to2^+}f(x)=1`,
        s: 'En 2, por la izquierda la curva sube hasta 4. Por la derecha sale desde 1.',
        v: [{ dot: 'L', from: 0, to: 1.97, c: 'a' }, { dot: 'D', from: 4.5, to: 2.03, c: 'b' }] },
      { h: 'b) Conclusión en x = 2', m: R`4\neq 1\;\Rightarrow\;\lim_{x\to2}f(x)\ \text{no existe}`,
        s: 'Como 4 es distinto de 1, el límite bilateral en 2 no existe. Es una discontinuidad de salto.' },
      { h: 'c) ¿Está definida?', m: R`f(-1)\ \text{no está definida (solo hay hoyo)}`,
        s: 'En menos 1 solo hay un círculo abierto y ningún punto relleno arriba ni abajo. Entonces f de menos 1 no está definida.',
        v: [{ ring: [-1, 2], c: 'c' }] },
      { h: 'c) ¿Está definida?', m: R`f(2) = 1 \ \ (\text{punto relleno})`,
        s: 'En 2 sí hay un punto relleno, a la altura 1. Entonces f de 2 está definida y vale 1. El círculo abierto en 4 no cuenta.',
        v: [{ ring: [2, 1], c: 'g' }] },
    ],
    ans: R`x=-1:\ \lim=2,\ f(-1)\text{ no definida};\qquad x=2:\ \lim\text{ no existe},\ f(2)=1`,
    tip: 'Busca hoyos, saltos y asíntotas. En cada uno di: límite izquierdo, límite derecho y valor.',
  });

  /* ───────────────────────── Tema 2 · Límites en un punto ───────────────────────── */
  add({
    n: 4, t: 2,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to 2}\\,(3x^4 - x^2 + 1)$',
    steps: [
      { h: 'Identifica', m: R`3x^4 - x^2 + 1 \ \text{ es un polinomio}`,
        s: 'Es un polinomio. Los polinomios son continuos en todos lados, así que basta con sustituir directamente.' },
      { h: 'Sustituye x = 2', m: R`\lim_{x\to2}(3x^4-x^2+1)=3(2)^4-(2)^2+1`,
        s: 'Cambiamos cada equis por 2.' },
      { h: 'Potencias primero', m: R`=3(16)-4+1`,
        s: 'Dos a la cuarta es 16, y dos al cuadrado es 4.' },
      { h: 'Resultado', m: R`=48-4+1=\boxed{45}`,
        s: '3 por 16 es 48. Menos 4 es 44. Más 1 es 45. El límite es 45.' },
    ],
    ans: R`45`,
    tip: 'Siempre empieza sustituyendo. Si sale un número, ya terminaste.',
  });

  add({
    n: 5, t: 2,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to 5/2}\\frac{4x^2-25}{2x^2-3x-5}$',
    g: {
      x: [-1, 6], y: [-1, 6],
      fns: { A: { f: (x) => (2 * x + 5) / (x + 1), d: [-0.6, 6] } },
      show: [{ fn: 'A' }, { pt: [2.5, 20 / 7], o: 1 }],
    },
    steps: [
      { h: 'Sustituye', m: R`\frac{4(5/2)^2-25}{2(5/2)^2-3(5/2)-5}=\frac{25-25}{\frac{25}{2}-\frac{15}{2}-5}=\frac{0}{0}`,
        s: 'Primero sustituimos 5 medios. Arriba queda 25 menos 25, que es cero. Abajo, 25 medios menos 15 medios menos 5, también cero. Sale cero entre cero: indeterminación. Hay que factorizar.' },
      { h: 'Numerador: diferencia de cuadrados', m: R`4x^2-25=(2x-5)(2x+5)`,
        s: 'Arriba hay una diferencia de cuadrados: 2 equis al cuadrado menos 5 al cuadrado. Se factoriza como 2 equis menos 5, por 2 equis más 5.' },
      { h: 'Denominador: trinomio', m: R`2x^2-3x-5=(2x-5)(x+1)`,
        s: 'Abajo, como sabemos que 5 medios es raíz, uno de los factores tiene que ser 2 equis menos 5. El otro es equis más 1. Comprobamos: 2 equis al cuadrado, más 2 equis menos 5 equis, menos 5. Correcto.' },
      { h: 'Cancela el factor común', m: R`\lim_{x\to5/2}\frac{\cancel{(2x-5)}(2x+5)}{\cancel{(2x-5)}(x+1)}=\lim_{x\to5/2}\frac{2x+5}{x+1}`,
        s: 'Cancelamos el factor 2 equis menos 5. Se puede, porque en el límite equis se acerca a 5 medios pero nunca es igual.' },
      { h: 'Sustituye otra vez', m: R`=\frac{2(5/2)+5}{5/2+1}=\frac{10}{7/2}=\boxed{\frac{20}{7}}`,
        s: 'Arriba, 5 más 5 es 10. Abajo, 5 medios más 1 es 7 medios. 10 entre 7 medios es 20 séptimos. El límite es 20 séptimos, aproximadamente 2.86.',
        v: [{ dot: 'A', from: 0.6, to: 2.47, c: 'a' }, { dot: 'A', from: 5, to: 2.53, c: 'b' }, { hl: 20 / 7, c: 'a', lab: 'y=20/7' }] },
    ],
    ans: R`\frac{20}{7}`,
    tip: 'Si x→a da 0/0, entonces (x−a), o un múltiplo como (2x−5), es factor arriba y abajo.',
  });

  add({
    n: 6, t: 2,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to 5}\\left(2\\sqrt{x+4}-x\\right)$',
    steps: [
      { h: 'Revisa el dominio', m: R`x+4\ge0 \ \text{ y en } x=5:\ 5+4=9>0`,
        s: 'Hay una raíz cuadrada, así que primero revisamos que lo de adentro no sea negativo. En 5, queda 9, que es positivo. La función es continua ahí, así que sustituimos.' },
      { h: 'Sustituye x = 5', m: R`\lim_{x\to5}\left(2\sqrt{x+4}-x\right)=2\sqrt{9}-5`,
        s: 'Cambiamos equis por 5: 2 por raíz de 9, menos 5.' },
      { h: 'Resultado', m: R`=2(3)-5=\boxed{1}`,
        s: 'Raíz de 9 es 3. 2 por 3 es 6, menos 5 es 1. El límite es 1.' },
    ],
    ans: R`1`,
    tip: 'Con raíces, revisa que lo de adentro sea ≥ 0 y luego sustituye.',
  });

  add({
    n: 7, t: 2,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to 5}\\frac{x^2-8x+15}{x^2+2x-35}$',
    g: {
      x: [-1, 9], y: [-0.8, 0.6],
      fns: { A: { f: (x) => (x - 3) / (x + 7), d: [-1, 9] } },
      show: [{ fn: 'A' }, { pt: [5, 1 / 6], o: 1 }],
    },
    steps: [
      { h: 'Sustituye', m: R`\frac{25-40+15}{25+10-35}=\frac{0}{0}`,
        s: 'Sustituimos 5. Arriba: 25 menos 40 más 15, cero. Abajo: 25 más 10 menos 35, cero. Indeterminación cero entre cero. Factorizamos.' },
      { h: 'Factoriza arriba', m: R`x^2-8x+15=(x-3)(x-5)`,
        s: 'Arriba buscamos dos números que multiplicados den 15 y sumados den menos 8: menos 3 y menos 5.' },
      { h: 'Factoriza abajo', m: R`x^2+2x-35=(x+7)(x-5)`,
        s: 'Abajo, dos números que multiplicados den menos 35 y sumados den 2: 7 y menos 5.' },
      { h: 'Cancela', m: R`\lim_{x\to5}\frac{(x-3)\cancel{(x-5)}}{(x+7)\cancel{(x-5)}}=\lim_{x\to5}\frac{x-3}{x+7}`,
        s: 'El factor equis menos 5 aparece arriba y abajo. Lo cancelamos.' },
      { h: 'Resultado', m: R`=\frac{5-3}{5+7}=\frac{2}{12}=\boxed{\frac{1}{6}}`,
        s: 'Sustituimos de nuevo: 2 entre 12, que simplificado es un sexto.',
        v: [{ dot: 'A', from: 2, to: 4.96, c: 'a' }, { dot: 'A', from: 8, to: 5.04, c: 'b' }, { hl: 1 / 6, c: 'a', lab: 'y=1/6' }] },
    ],
    ans: R`\frac{1}{6}`,
    tip: 'Si x→5 da 0/0, (x−5) es factor de arriba y de abajo. Úsalo para factorizar más rápido.',
  });

  add({
    n: 8, t: 2,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to 0}\\left(2\\cos x-\\sin x\\right)$',
    steps: [
      { h: 'Identifica', m: R`\cos x \ \text{ y } \ \sin x \ \text{ son continuas}`,
        s: 'Seno y coseno son continuas en todos los números reales. Sustituimos directo.' },
      { h: 'Valores clave', m: R`\cos 0 = 1,\qquad \sin 0 = 0`,
        s: 'Recuerda: coseno de cero es 1, y seno de cero es cero.' },
      { h: 'Resultado', m: R`\lim_{x\to0}(2\cos x-\sin x)=2(1)-0=\boxed{2}`,
        s: '2 por 1, menos cero: el límite es 2.' },
    ],
    ans: R`2`,
    tip: 'cos 0 = 1 y sen 0 = 0. Usa la calculadora en RADIANES si la necesitas.',
  });

  add({
    n: 9, t: 2,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to 0}\\frac{3x^2+6x}{x^2-4x}$',
    g: {
      x: [-3, 2.5], y: [-8, 2],
      fns: { A: { f: (x) => (3 * (x + 2)) / (x - 4), d: [-3, 2.5] } },
      show: [{ fn: 'A' }, { pt: [0, -1.5], o: 1 }],
    },
    steps: [
      { h: 'Sustituye', m: R`\frac{3(0)^2+6(0)}{0^2-4(0)}=\frac{0}{0}`,
        s: 'Sustituimos cero: cero entre cero. Indeterminación.' },
      { h: 'Factor común', m: R`\frac{3x^2+6x}{x^2-4x}=\frac{3x(x+2)}{x(x-4)}`,
        s: 'Sacamos factor común. Arriba: 3 equis por equis más 2. Abajo: equis por equis menos 4.' },
      { h: 'Cancela x', m: R`\lim_{x\to0}\frac{3\cancel{x}(x+2)}{\cancel{x}(x-4)}=\lim_{x\to0}\frac{3(x+2)}{x-4}`,
        s: 'Cancelamos la equis de arriba con la de abajo.' },
      { h: 'Resultado', m: R`=\frac{3(2)}{-4}=\frac{6}{-4}=\boxed{-\frac{3}{2}}`,
        s: 'Sustituimos cero: 3 por 2 es 6, entre menos 4. Simplificado: menos 3 medios.',
        v: [{ dot: 'A', from: -2.5, to: -0.04, c: 'a' }, { dot: 'A', from: 2.5, to: 0.04, c: 'b' }, { hl: -1.5, c: 'a', lab: 'y=−3/2' }] },
    ],
    ans: R`-\frac{3}{2}`,
    tip: 'Cuando x→0 y hay x en todos los términos, saca factor común x.',
  });

  /* ───────────────────────── Tema 3 · Límites al infinito ───────────────────────── */
  add({
    n: 10, t: 3,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to+\\infty}\\frac{3x^5-2x^2+1}{6x^5+x^3-4}$',
    g: {
      x: [0, 12], y: [-0.2, 1],
      fns: { A: { f: (x) => (3 * x ** 5 - 2 * x * x + 1) / (6 * x ** 5 + x ** 3 - 4), d: [1.3, 12] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: 'Compara grados', m: R`\text{grado arriba}=5,\qquad \text{grado abajo}=5`,
        s: 'En límites al infinito de cocientes de polinomios, comparamos el grado de arriba con el de abajo. Aquí los dos son de grado 5. Son iguales.' },
      { h: 'Divide entre x⁵', m: R`\lim_{x\to\infty}\frac{3-\frac{2}{x^3}+\frac{1}{x^5}}{6+\frac{1}{x^2}-\frac{4}{x^5}}`,
        s: 'Para justificarlo, dividimos todo entre la mayor potencia, equis a la quinta. Cada término con equis abajo tiende a cero cuando equis crece.' },
      { h: 'Los términos chicos → 0', m: R`=\frac{3-0+0}{6+0-0}=\frac{3}{6}`,
        s: 'Solo quedan los coeficientes principales: 3 entre 6.' },
      { h: 'Resultado', m: R`=\boxed{\frac{1}{2}}`,
        s: 'El límite es un medio. En la gráfica, la curva se acerca a la recta y igual a un medio: es una asíntota horizontal.',
        v: [{ hl: 0.5, c: 'a', lab: 'y=1/2' }, { dot: 'A', from: 2, to: 11.8, c: 'a' }] },
    ],
    ans: R`\frac{1}{2}`,
    tip: 'Grados iguales → cociente de coeficientes principales.',
  });

  add({
    n: 11, t: 3,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to-\\infty}\\frac{5x^2+6}{2x^4-x+5}$',
    g: {
      x: [-10, 0], y: [-0.5, 2.5],
      fns: { A: { f: (x) => (5 * x * x + 6) / (2 * x ** 4 - x + 5), d: [-10, 0] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: 'Compara grados', m: R`\text{grado arriba}=2\ <\ \text{grado abajo}=4`,
        s: 'Arriba el grado es 2, abajo es 4. El denominador crece mucho más rápido.' },
      { h: 'Divide entre x⁴', m: R`\lim_{x\to-\infty}\frac{\frac{5}{x^2}+\frac{6}{x^4}}{2-\frac{1}{x^3}+\frac{5}{x^4}}`,
        s: 'Dividimos todo entre equis a la cuarta. Aunque equis va a menos infinito, cada fracción con equis abajo tiende a cero.' },
      { h: 'Resultado', m: R`=\frac{0+0}{2-0+0}=\boxed{0}`,
        s: 'Queda cero entre 2, que es cero. Que equis vaya a menos infinito no cambia nada aquí: el límite es cero.',
        v: [{ hl: 0, c: 'a', lab: 'y=0' }, { dot: 'A', from: -1.5, to: -9.8, c: 'a' }] },
    ],
    ans: R`0`,
    tip: 'Grado de arriba menor → el límite es 0 (vaya a +∞ o a −∞).',
  });

  add({
    n: 12, t: 3,
    q: 'Calcula el límite: $\\displaystyle\\lim_{x\\to+\\infty}\\frac{4x^3-x}{2x^2+1}$',
    g: {
      x: [0, 8], y: [-1, 18],
      fns: { A: { f: (x) => (4 * x ** 3 - x) / (2 * x * x + 1), d: [0, 8] }, B: { f: (x) => 2 * x, d: [0, 8] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: 'Compara grados', m: R`\text{grado arriba}=3\ >\ \text{grado abajo}=2`,
        s: 'Arriba grado 3, abajo grado 2. El numerador le gana al denominador: el límite va a ser infinito. Solo falta saber el signo.' },
      { h: 'Términos dominantes', m: R`\frac{4x^3-x}{2x^2+1}\approx\frac{4x^3}{2x^2}=2x`,
        s: 'Cuando equis es enorme, solo importan los términos de mayor grado. 4 equis al cubo entre 2 equis al cuadrado es 2 equis.' },
      { h: 'Signo', m: R`x\to+\infty \;\Rightarrow\; 2x\to+\infty`,
        s: 'Si equis va a más infinito, 2 equis también va a más infinito.',
        v: [{ fn: 'B', c: 'd', dash: 1 }, { dot: 'A', from: 1, to: 7.8, c: 'a' }] },
      { h: 'Resultado', m: R`\lim_{x\to+\infty}\frac{4x^3-x}{2x^2+1}=\boxed{+\infty}`,
        s: 'El límite es más infinito. Formalmente el límite no existe como número, pero se escribe más infinito para decir que crece sin cota.' },
    ],
    ans: R`+\infty`,
    tip: 'Grado de arriba mayor → ±∞. El signo sale de los términos dominantes.',
  });

  /* ───────────────────────── Tema 4 · Derivadas de primer orden ───────────────────────── */
  add({
    n: 13, t: 4,
    q: "Halla $f'(x)$: $\\ f(x)=6x^3-4x^2+2x-9$",
    steps: [
      { h: 'Regla de la potencia', m: R`\frac{d}{dx}x^n=nx^{n-1},\qquad \frac{d}{dx}c=0`,
        s: 'Usamos la regla de la potencia: el exponente baja multiplicando y se le resta 1. La derivada de una constante es cero.' },
      { h: 'Término por término', m: R`f'(x)=6\cdot3x^2-4\cdot2x+2\cdot1-0`,
        s: '6 equis al cubo: baja el 3 y queda 18 equis al cuadrado. Menos 4 equis al cuadrado: baja el 2 y queda menos 8 equis. 2 equis da 2. Y menos 9 es constante, da cero.' },
      { h: 'Resultado', m: R`\boxed{f'(x)=18x^2-8x+2}`,
        s: 'f prima de equis es 18 equis al cuadrado, menos 8 equis, más 2.' },
    ],
    ans: R`f'(x)=18x^2-8x+2`,
    tip: 'Baja el exponente, réstale 1. Las constantes sueltas desaparecen.',
  });

  add({
    n: 14, t: 4,
    q: "Halla $f'(x)$: $\\ f(x)=4\\sqrt{x}+3x^2,\\quad x>0$",
    steps: [
      { h: 'Reescribe la raíz', m: R`f(x)=4x^{1/2}+3x^2`,
        s: 'Antes de derivar, escribimos la raíz como potencia: raíz de equis es equis a la un medio.' },
      { h: 'Deriva', m: R`f'(x)=4\cdot\tfrac{1}{2}x^{-1/2}+3\cdot2x`,
        s: 'Baja el un medio y se le resta 1: un medio menos 1 es menos un medio. Y 3 equis al cuadrado da 6 equis.' },
      { h: 'Simplifica', m: R`f'(x)=2x^{-1/2}+6x`,
        s: '4 por un medio es 2.' },
      { h: 'Resultado', m: R`\boxed{f'(x)=\frac{2}{\sqrt{x}}+6x}`,
        s: 'Equis a la menos un medio es uno entre raíz de equis. f prima es 2 entre raíz de equis, más 6 equis.' },
    ],
    ans: R`f'(x)=\frac{2}{\sqrt{x}}+6x`,
    tip: '√x = x^{1/2}, y su derivada es 1/(2√x). Memorízala.',
  });

  add({
    n: 15, t: 4,
    q: "Halla $f'(x)$: $\\ f(x)=5x^{-3}-2x^4,\\quad x\\neq0$",
    steps: [
      { h: 'Exponente negativo', m: R`\frac{d}{dx}x^{-3}=-3x^{-4}`,
        s: 'Con exponentes negativos la regla es la misma. Cuidado con la resta: menos 3 menos 1 es menos 4.' },
      { h: 'Deriva', m: R`f'(x)=5(-3)x^{-4}-2(4)x^{3}`,
        s: '5 por menos 3 da menos 15, con equis a la menos 4. Y 2 equis a la cuarta da 8 equis al cubo.' },
      { h: 'Resultado', m: R`\boxed{f'(x)=-15x^{-4}-8x^3=-\frac{15}{x^4}-8x^3}`,
        s: 'f prima es menos 15 entre equis a la cuarta, menos 8 equis al cubo.' },
    ],
    ans: R`f'(x)=-\frac{15}{x^4}-8x^3`,
    tip: 'Error típico: −3 − 1 = −4, no −2.',
  });

  /* ───────────────────────── Tema 5 · Derivadas de orden superior ───────────────────────── */
  add({
    n: 16, t: 5,
    q: "Obtén $g''(x)$: $\\ g(x)=7x^3-2x^2+5x-1$",
    steps: [
      { h: 'Primera derivada', m: R`g'(x)=21x^2-4x+5`,
        s: 'Primero la primera derivada: 7 por 3 es 21 equis al cuadrado, menos 4 equis, más 5. La constante desaparece.' },
      { h: 'Segunda derivada', m: R`g''(x)=21\cdot2x-4+0`,
        s: 'Ahora derivamos otra vez: 21 por 2 es 42 equis. Menos 4 equis da menos 4. El 5 desaparece.' },
      { h: 'Resultado', m: R`\boxed{g''(x)=42x-4}`,
        s: 'g biprima es 42 equis menos 4.' },
    ],
    ans: R`g''(x)=42x-4`,
    tip: 'La segunda derivada es solo derivar dos veces. Escribe g′ completa antes de seguir.',
  });

  add({
    n: 17, t: 5,
    q: "Obtén $g''(x)$: $\\ g(x)=2x^6-3x^4+8x$",
    steps: [
      { h: 'Primera derivada', m: R`g'(x)=12x^5-12x^3+8`,
        s: 'Primera derivada: 2 por 6, 12 equis a la quinta. 3 por 4, menos 12 equis al cubo. Y 8 equis da 8.' },
      { h: 'Segunda derivada', m: R`g''(x)=12\cdot5x^4-12\cdot3x^2+0`,
        s: 'Segunda: 12 por 5 es 60 equis a la cuarta. 12 por 3 es 36 equis al cuadrado. El 8 desaparece.' },
      { h: 'Resultado', m: R`\boxed{g''(x)=60x^4-36x^2}`,
        s: 'g biprima es 60 equis a la cuarta menos 36 equis al cuadrado.' },
    ],
    ans: R`g''(x)=60x^4-36x^2`,
    tip: 'El término lineal (8x) desaparece en la segunda derivada.',
  });

  add({
    n: 18, t: 5,
    q: "Obtén $g''(x)$: $\\ g(x)=x^4+5x^{-2},\\quad x\\neq0$",
    steps: [
      { h: 'Primera derivada', m: R`g'(x)=4x^3+5(-2)x^{-3}=4x^3-10x^{-3}`,
        s: 'Primera derivada: 4 equis al cubo. Y 5 por menos 2 da menos 10, con equis a la menos 3.' },
      { h: 'Segunda derivada', m: R`g''(x)=12x^2-10(-3)x^{-4}`,
        s: 'Segunda: 4 por 3, 12 equis al cuadrado. Y menos 10 por menos 3 da más 30, con equis a la menos 4. Menos por menos es más.' },
      { h: 'Resultado', m: R`\boxed{g''(x)=12x^2+30x^{-4}=12x^2+\frac{30}{x^4}}`,
        s: 'g biprima es 12 equis al cuadrado más 30 entre equis a la cuarta.' },
    ],
    ans: R`g''(x)=12x^2+\frac{30}{x^4}`,
    tip: 'Cuida los signos: (−10)(−3) = +30.',
  });

  /* ───────────────────────── Tema 6 · Razón de cambio promedio ───────────────────────── */
  add({
    n: 19, t: 6,
    q: 'La altura de una planta se registró a los 2, 5 y 9 días. Las alturas fueron 8, 14 y 20 centímetros, respectivamente. Determina en cuál de los intervalos $[2,5]$ y $[5,9]$ fue mayor la razón de cambio promedio. Incluye unidades.',
    g: {
      x: [0, 10], y: [0, 23],
      fns: { S1: { f: (x) => 8 + 2 * (x - 2), d: [2, 5] }, S2: { f: (x) => 14 + 1.5 * (x - 5), d: [5, 9] } },
      show: [{ pt: [2, 8], lab: '(2, 8)' }, { pt: [5, 14], lab: '(5, 14)' }, { pt: [9, 20], lab: '(9, 20)' }],
    },
    steps: [
      { h: 'Fórmula', m: R`\text{RCP}=\frac{\Delta h}{\Delta t}=\frac{h(t_2)-h(t_1)}{t_2-t_1}`,
        s: 'La razón de cambio promedio es cuánto cambió la altura dividido entre cuánto tiempo pasó. Es la pendiente de la recta que une los dos puntos.' },
      { h: 'Intervalo [2, 5]', m: R`\frac{14-8}{5-2}=\frac{6}{3}=2\ \text{cm/día}`,
        s: 'De 2 a 5 días, la planta creció de 8 a 14: 6 centímetros en 3 días. Son 2 centímetros por día.',
        v: [{ fn: 'S1', c: 'a' }] },
      { h: 'Intervalo [5, 9]', m: R`\frac{20-14}{9-5}=\frac{6}{4}=1.5\ \text{cm/día}`,
        s: 'De 5 a 9 días, creció de 14 a 20: otra vez 6 centímetros, pero ahora en 4 días. Son 1.5 centímetros por día.',
        v: [{ fn: 'S2', c: 'b' }] },
      { h: 'Compara', m: R`2\ \text{cm/día} > 1.5\ \text{cm/día}`,
        s: 'Comparamos: 2 es mayor que 1.5.' },
      { h: 'Conclusión', m: R`\boxed{\text{Fue mayor en } [2,5]:\ 2\ \text{cm/día}}`,
        s: 'La razón de cambio promedio fue mayor en el intervalo de 2 a 5 días, con 2 centímetros por día. En la gráfica, ese segmento es más inclinado. Y no olvides las unidades: centímetros por día.' },
    ],
    ans: R`[2,5]:\ 2\ \text{cm/día} \ > \ [5,9]:\ 1.5\ \text{cm/día}`,
    tip: 'Unidades = (unidad de y) / (unidad de x). Aquí: cm/día.',
  });

  add({
    n: 20, t: 6,
    q: 'La temperatura de una muestra es $T(t)=t^2-8t+30$ grados Celsius, con $t$ en minutos. Calcula la razón de cambio promedio de $t=1$ a $t=3$ e interpreta el signo de tu resultado.',
    g: {
      x: [0, 8], y: [0, 32],
      fns: { T: { f: (t) => t * t - 8 * t + 30, d: [0, 8] }, S: { f: (t) => 23 - 4 * (t - 1), d: [1, 3] } },
      show: [{ fn: 'T' }],
    },
    steps: [
      { h: 'Evalúa T(1)', m: R`T(1)=1-8+30=23\ ^\circ\text{C}`,
        s: 'Evaluamos al inicio: T de 1 es 1 menos 8 más 30: 23 grados.',
        v: [{ pt: [1, 23], lab: '(1, 23)' }] },
      { h: 'Evalúa T(3)', m: R`T(3)=9-24+30=15\ ^\circ\text{C}`,
        s: 'Y al final: T de 3 es 9 menos 24 más 30: 15 grados.',
        v: [{ pt: [3, 15], lab: '(3, 15)' }] },
      { h: 'Razón de cambio promedio', m: R`\frac{T(3)-T(1)}{3-1}=\frac{15-23}{2}=\frac{-8}{2}`,
        s: 'La razón de cambio promedio es 15 menos 23, entre 3 menos 1. Menos 8 entre 2.',
        v: [{ fn: 'S', c: 'c' }] },
      { h: 'Resultado', m: R`\boxed{-4\ ^\circ\text{C/min}}`,
        s: 'Menos 4 grados Celsius por minuto.' },
      { h: 'Interpreta el signo', m: R`\text{Negativo} \Rightarrow \text{la temperatura bajó, en promedio } 4\ ^\circ\text{C por minuto}`,
        s: 'El signo es negativo. Eso significa que entre el minuto 1 y el minuto 3 la temperatura disminuyó, en promedio 4 grados por cada minuto.' },
    ],
    ans: R`-4\ ^\circ\text{C/min: la temperatura baja en promedio 4 °C cada minuto}`,
    tip: 'Signo + → aumenta; signo − → disminuye. Siempre interprétalo con palabras y unidades.',
  });

  /* ───────────────────────── Tema 7 · Recta tangente ───────────────────────── */
  add({
    n: 21, t: 7,
    q: 'Halla la ecuación de la recta tangente a $y=2x^2-x+3$ en el punto de abscisa $x=-2$.',
    g: {
      x: [-4.5, 2.5], y: [-2, 26],
      fns: { A: { f: (x) => 2 * x * x - x + 3, d: [-4.5, 2.5] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: 'Receta', m: R`y-y_0=m(x-x_0),\qquad m=f'(x_0)`,
        s: 'Para la recta tangente necesitamos dos cosas: el punto de tangencia y la pendiente, que es la derivada evaluada en ese punto. Luego usamos punto pendiente.' },
      { h: '1) El punto', m: R`y_0=2(-2)^2-(-2)+3=8+2+3=13 \Rightarrow (-2,\,13)`,
        s: 'Abscisa significa el valor de equis. Sustituimos menos 2 en la función original: 2 por 4 es 8, más 2, más 3: 13. El punto es menos 2, 13.',
        v: [{ pt: [-2, 13], lab: '(−2, 13)' }] },
      { h: '2) La derivada', m: R`y'=4x-1`,
        s: 'Derivamos: 4 equis menos 1.' },
      { h: '3) La pendiente', m: R`m=y'(-2)=4(-2)-1=-9`,
        s: 'Evaluamos la derivada en menos 2: menos 8 menos 1, menos 9. La pendiente es menos 9.' },
      { h: '4) Punto-pendiente', m: R`y-13=-9(x+2)`,
        s: 'En punto pendiente: y menos 13 igual a menos 9 por equis más 2.',
        v: [{ line: { x0: -2, y0: 13, m: -9 }, c: 'a' }] },
      { h: 'Resultado', m: R`y=-9x-18+13 \;\Rightarrow\; \boxed{y=-9x-5}`,
        s: 'Despejamos: menos 9 equis menos 18 más 13. La recta tangente es y igual a menos 9 equis menos 5.' },
    ],
    ans: R`y=-9x-5`,
    tip: 'El punto sale de f(x₀); la pendiente sale de f′(x₀). No los mezcles.',
  });

  add({
    n: 22, t: 7,
    q: 'Encuentra la pendiente y la ecuación de la tangente a $f(x)=2x^3-6x$ en $x=1$.',
    g: {
      x: [-2.5, 2.5], y: [-6, 6],
      fns: { A: { f: (x) => 2 * x ** 3 - 6 * x, d: [-2.5, 2.5] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: '1) El punto', m: R`f(1)=2(1)^3-6(1)=-4 \Rightarrow (1,\,-4)`,
        s: 'El punto: f de 1 es 2 menos 6, menos 4. El punto es 1, menos 4.',
        v: [{ pt: [1, -4], lab: '(1, −4)' }] },
      { h: '2) La derivada', m: R`f'(x)=6x^2-6`,
        s: 'Derivamos: 6 equis al cuadrado menos 6.' },
      { h: '3) La pendiente', m: R`m=f'(1)=6-6=\boxed{0}`,
        s: 'Evaluamos en 1: 6 menos 6, cero. La pendiente es cero: la tangente es horizontal. Estamos en un mínimo local de la curva.' },
      { h: '4) La ecuación', m: R`y-(-4)=0(x-1)\;\Rightarrow\;\boxed{y=-4}`,
        s: 'Con pendiente cero, la recta es y igual a menos 4. Una recta horizontal.',
        v: [{ line: { x0: 1, y0: -4, m: 0 }, c: 'a' }] },
    ],
    ans: R`m=0,\quad y=-4`,
    tip: 'Pendiente 0 → tangente horizontal y = y₀. Pasa en máximos y mínimos.',
  });

  add({
    n: 23, t: 7,
    q: 'Determina la ecuación de la recta tangente a $f(x)=x^{-1}$ en $x=2$.',
    g: {
      x: [0, 5], y: [-0.5, 3],
      fns: { A: { f: (x) => 1 / x, d: [0.34, 5] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: '1) El punto', m: R`f(2)=2^{-1}=\tfrac{1}{2}\Rightarrow\left(2,\,\tfrac12\right)`,
        s: 'El punto: f de 2 es 2 a la menos 1, que es un medio. El punto es 2, un medio.',
        v: [{ pt: [2, 0.5], lab: '(2, ½)' }] },
      { h: '2) La derivada', m: R`f'(x)=-1\cdot x^{-2}=-\frac{1}{x^2}`,
        s: 'Derivamos: baja el menos 1 y queda equis a la menos 2. Es menos uno entre equis al cuadrado.' },
      { h: '3) La pendiente', m: R`m=f'(2)=-\frac{1}{4}`,
        s: 'Evaluamos en 2: menos un cuarto.' },
      { h: '4) Punto-pendiente', m: R`y-\tfrac12=-\tfrac14(x-2)`,
        s: 'Punto pendiente: y menos un medio igual a menos un cuarto por equis menos 2.',
        v: [{ line: { x0: 2, y0: 0.5, m: -0.25 }, c: 'a' }] },
      { h: 'Resultado', m: R`y=-\tfrac14x+\tfrac12+\tfrac12\;\Rightarrow\;\boxed{y=-\tfrac14x+1}`,
        s: 'Repartimos: menos un cuarto de equis, más un medio, más un medio. La tangente es y igual a menos un cuarto de equis, más 1.' },
    ],
    ans: R`y=-\tfrac{1}{4}x+1`,
    tip: 'x⁻¹ = 1/x y su derivada es −1/x². Muy preguntada.',
  });

  /* ───────────────────────── Tema 8 · Reglas de derivación ───────────────────────── */
  add({
    n: 24, t: 8,
    q: 'Deriva: $\\ f(x)=(x^2-4)\\sin x$',
    steps: [
      { h: 'Regla del producto', m: R`(uv)'=u'v+uv'`,
        s: 'Es un producto de dos funciones, así que usamos la regla del producto: la derivada de la primera por la segunda, más la primera por la derivada de la segunda.' },
      { h: 'Identifica', m: R`u=x^2-4,\ u'=2x;\qquad v=\sin x,\ v'=\cos x`,
        s: 'u es equis al cuadrado menos 4, su derivada es 2 equis. v es seno de equis, su derivada es coseno de equis.' },
      { h: 'Arma', m: R`f'(x)=\boxed{2x\sin x+(x^2-4)\cos x}`,
        s: 'Armamos: 2 equis por seno de equis, más equis al cuadrado menos 4, por coseno de equis.' },
    ],
    ans: R`f'(x)=2x\sin x+(x^2-4)\cos x`,
    tip: 'Producto: "derivo la primera, dejo la segunda; más dejo la primera, derivo la segunda".',
  });

  add({
    n: 25, t: 8,
    q: 'Deriva: $\\ g(t)=\\dfrac{3t-5}{t^2+1}$',
    steps: [
      { h: 'Regla del cociente', m: R`\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}`,
        s: 'Es un cociente. La regla: la derivada de arriba por la de abajo, menos la de arriba por la derivada de abajo, todo entre la de abajo al cuadrado. El orden importa por el signo menos.' },
      { h: 'Identifica', m: R`u=3t-5,\ u'=3;\qquad v=t^2+1,\ v'=2t`,
        s: 'Arriba, u es 3 t menos 5, y u prima es 3. Abajo, v es t al cuadrado más 1, y v prima es 2 t.' },
      { h: 'Sustituye', m: R`g'(t)=\frac{3(t^2+1)-(3t-5)(2t)}{(t^2+1)^2}`,
        s: 'Sustituimos en la fórmula.' },
      { h: 'Desarrolla', m: R`=\frac{3t^2+3-6t^2+10t}{(t^2+1)^2}`,
        s: 'Desarrollamos arriba: 3 t al cuadrado más 3. Y menos 3 t menos 5 por 2 t da menos 6 t al cuadrado, más 10 t. Cuidado con el signo.' },
      { h: 'Resultado', m: R`\boxed{g'(t)=\frac{-3t^2+10t+3}{(t^2+1)^2}}`,
        s: 'Juntamos: menos 3 t al cuadrado, más 10 t, más 3, entre t al cuadrado más 1, al cuadrado.' },
    ],
    ans: R`g'(t)=\frac{-3t^2+10t+3}{(t^2+1)^2}`,
    tip: 'Pon el segundo producto entre paréntesis: −(3t−5)(2t). Ahí se pierden los signos.',
  });

  add({
    n: 26, t: 8,
    q: 'Deriva: $\\ h(u)=2e^{5u+4}$',
    steps: [
      { h: 'Regla de la exponencial', m: R`\frac{d}{du}e^{g(u)}=e^{g(u)}\cdot g'(u)`,
        s: 'La derivada de e a la algo es la misma e a la algo, multiplicada por la derivada del exponente. Eso es la regla de la cadena.' },
      { h: 'Derivada del exponente', m: R`g(u)=5u+4\;\Rightarrow\;g'(u)=5`,
        s: 'El exponente es 5 u más 4. Su derivada es 5.' },
      { h: 'Resultado', m: R`h'(u)=2\cdot e^{5u+4}\cdot5=\boxed{10e^{5u+4}}`,
        s: '2 por e a la 5 u más 4, por 5. Resultado: 10 e a la 5 u más 4.' },
    ],
    ans: R`h'(u)=10e^{5u+4}`,
    tip: 'eˣ se queda igual; solo multiplica por la derivada del exponente.',
  });

  add({
    n: 27, t: 8,
    q: 'Deriva: $\\ y=(x^3+1)\\cos x$',
    steps: [
      { h: 'Producto', m: R`u=x^3+1,\ u'=3x^2;\qquad v=\cos x,\ v'=-\sin x`,
        s: 'Otro producto. u es equis al cubo más 1, su derivada es 3 equis al cuadrado. v es coseno, y su derivada es menos seno. Ese menos es el error más común.' },
      { h: 'Arma', m: R`y'=3x^2\cos x+(x^3+1)(-\sin x)`,
        s: 'u prima por v, más u por v prima.' },
      { h: 'Resultado', m: R`\boxed{y'=3x^2\cos x-(x^3+1)\sin x}`,
        s: 'Resultado: 3 equis al cuadrado por coseno, menos equis al cubo más 1, por seno.' },
    ],
    ans: R`y'=3x^2\cos x-(x^3+1)\sin x`,
    tip: '(cos x)′ = −sen x. El signo menos es del coseno, no del seno.',
  });

  add({
    n: 28, t: 8,
    q: 'Deriva: $\\ f(x)=\\dfrac{x^2+2x}{4x-1}$',
    steps: [
      { h: 'Identifica', m: R`u=x^2+2x,\ u'=2x+2;\qquad v=4x-1,\ v'=4`,
        s: 'Cociente. Arriba u es equis al cuadrado más 2 equis, su derivada es 2 equis más 2. Abajo v es 4 equis menos 1, su derivada es 4.' },
      { h: 'Sustituye', m: R`f'(x)=\frac{(2x+2)(4x-1)-(x^2+2x)(4)}{(4x-1)^2}`,
        s: 'Aplicamos la fórmula del cociente.' },
      { h: 'Desarrolla', m: R`=\frac{8x^2-2x+8x-2-4x^2-8x}{(4x-1)^2}`,
        s: 'Primer producto: 8 equis al cuadrado, menos 2 equis, más 8 equis, menos 2. Segundo: menos 4 equis al cuadrado menos 8 equis.' },
      { h: 'Resultado', m: R`\boxed{f'(x)=\frac{4x^2-2x-2}{(4x-1)^2}},\quad x\neq\tfrac14`,
        s: 'Juntamos términos semejantes: 4 equis al cuadrado, menos 2 equis, menos 2. Entre 4 equis menos 1 al cuadrado. Para equis distinta de un cuarto.' },
    ],
    ans: R`f'(x)=\frac{4x^2-2x-2}{(4x-1)^2}`,
    tip: 'Desarrolla ordenado: primero todo el producto 1, luego réstale todo el producto 2.',
  });

  add({
    n: 29, t: 8,
    q: 'Deriva: $\\ g(t)=(5t+2)^3$',
    steps: [
      { h: 'Regla de la cadena', m: R`\frac{d}{dt}[u]^n=n[u]^{n-1}\cdot u'`,
        s: 'Es algo elevado a una potencia. Regla de la cadena: baja el exponente, el paréntesis se queda igual con un exponente menos, y multiplicas por la derivada de lo de adentro.' },
      { h: 'Aplica', m: R`g'(t)=3(5t+2)^2\cdot5`,
        s: 'Baja el 3, queda 5 t más 2 al cuadrado, y multiplicamos por la derivada de adentro, que es 5.' },
      { h: 'Resultado', m: R`\boxed{g'(t)=15(5t+2)^2}`,
        s: '3 por 5 es 15. Resultado: 15 por 5 t más 2, al cuadrado.' },
    ],
    ans: R`g'(t)=15(5t+2)^2`,
    tip: 'No desarrolles el cubo. La cadena es más rápida y con menos errores.',
  });

  add({
    n: 30, t: 8,
    q: 'Deriva: $\\ h(u)=(2u+5)\\ln u$',
    steps: [
      { h: 'Producto', m: R`p=2u+5,\ p'=2;\qquad q=\ln u,\ q'=\frac1u`,
        s: 'Producto. La primera es 2 u más 5, con derivada 2. La segunda es logaritmo natural de u, con derivada uno entre u.' },
      { h: 'Arma', m: R`h'(u)=2\ln u+(2u+5)\cdot\frac{1}{u}`,
        s: 'Derivada de la primera por la segunda: 2 por logaritmo de u. Más la primera por la derivada de la segunda: 2 u más 5 entre u.' },
      { h: 'Resultado', m: R`\boxed{h'(u)=2\ln u+\frac{2u+5}{u}}=2\ln u+2+\frac5u,\quad u>0`,
        s: 'Se puede dejar así, o simplificar: 2 logaritmo de u, más 2, más 5 entre u. Para u mayor que cero.' },
    ],
    ans: R`h'(u)=2\ln u+2+\frac{5}{u}`,
    tip: '(ln u)′ = 1/u. Dominio de ln: u > 0.',
  });

  add({
    n: 31, t: 8,
    q: 'Deriva: $\\ y=\\dfrac{\\sin x}{x-1}$',
    steps: [
      { h: 'Identifica', m: R`u=\sin x,\ u'=\cos x;\qquad v=x-1,\ v'=1`,
        s: 'Cociente. Arriba seno de equis, con derivada coseno. Abajo equis menos 1, con derivada 1.' },
      { h: 'Sustituye', m: R`y'=\frac{\cos x\,(x-1)-\sin x\,(1)}{(x-1)^2}`,
        s: 'Derivada de arriba por abajo: coseno por equis menos 1. Menos arriba por derivada de abajo: seno por 1.' },
      { h: 'Resultado', m: R`\boxed{y'=\frac{(x-1)\cos x-\sin x}{(x-1)^2}},\quad x\neq1`,
        s: 'Resultado: equis menos 1 por coseno, menos seno, entre equis menos 1 al cuadrado. Para equis distinta de 1.' },
    ],
    ans: R`y'=\frac{(x-1)\cos x-\sin x}{(x-1)^2}`,
    tip: 'El denominador nunca se deriva "por dentro" al final: solo se eleva al cuadrado.',
  });

  add({
    n: 32, t: 8,
    q: 'Deriva: $\\ f(x)=\\sqrt{4x+9}$',
    steps: [
      { h: 'Reescribe', m: R`f(x)=(4x+9)^{1/2}`,
        s: 'Escribimos la raíz como potencia un medio.' },
      { h: 'Cadena', m: R`f'(x)=\tfrac12(4x+9)^{-1/2}\cdot4`,
        s: 'Baja el un medio, el exponente queda menos un medio, y multiplicamos por la derivada de adentro, que es 4.' },
      { h: 'Resultado', m: R`\boxed{f'(x)=\frac{2}{\sqrt{4x+9}}},\quad x>-\tfrac94`,
        s: 'Un medio por 4 es 2. Resultado: 2 entre raíz de 4 equis más 9. Para equis mayor que menos 9 cuartos.' },
    ],
    ans: R`f'(x)=\frac{2}{\sqrt{4x+9}}`,
    tip: 'Atajo: (√u)′ = u′ / (2√u).',
  });

  /* ───────────────────────── Tema 9 · Velocidad y aceleración ───────────────────────── */
  add({
    n: 33, t: 9,
    q: 'Una esfera rueda en línea recta y su posición es $s(t)=t^3-3t^2+5t$ (metros, segundos). Halla la velocidad y la aceleración cuando $t=1$. Incluye unidades.',
    steps: [
      { h: 'La cadena del movimiento', m: R`v(t)=s'(t),\qquad a(t)=v'(t)=s''(t)`,
        s: 'La velocidad es la derivada de la posición. La aceleración es la derivada de la velocidad, o sea la segunda derivada de la posición.' },
      { h: 'Velocidad', m: R`v(t)=3t^2-6t+5`,
        s: 'Derivamos la posición: 3 t al cuadrado, menos 6 t, más 5.' },
      { h: 'Evalúa v(1)', m: R`v(1)=3-6+5=\boxed{2\ \text{m/s}}`,
        s: 'En t igual a 1: 3 menos 6 más 5, 2 metros por segundo.' },
      { h: 'Aceleración', m: R`a(t)=6t-6`,
        s: 'Derivamos la velocidad: 6 t menos 6.' },
      { h: 'Evalúa a(1)', m: R`a(1)=6-6=\boxed{0\ \text{m/s}^2}`,
        s: 'En t igual a 1, la aceleración es cero metros por segundo al cuadrado. En ese instante la velocidad no está cambiando.' },
    ],
    ans: R`v(1)=2\ \text{m/s},\quad a(1)=0\ \text{m/s}^2`,
    tip: 'Unidades: s en m, v en m/s, a en m/s². No las olvides: valen puntos.',
  });

  add({
    n: 34, t: 9,
    q: 'La posición de una pieza sobre una banda se modela con $s(t)=-t^3+8t^2+3$ (metros, segundos). Determina la velocidad y la aceleración cuando $t=3$.',
    steps: [
      { h: 'Velocidad', m: R`v(t)=s'(t)=-3t^2+16t`,
        s: 'Velocidad: derivamos. Menos 3 t al cuadrado, más 16 t. El 3 desaparece.' },
      { h: 'Evalúa v(3)', m: R`v(3)=-3(9)+16(3)=-27+48=\boxed{21\ \text{m/s}}`,
        s: 'En t igual a 3: menos 27 más 48, 21 metros por segundo.' },
      { h: 'Aceleración', m: R`a(t)=v'(t)=-6t+16`,
        s: 'Aceleración: derivamos otra vez. Menos 6 t más 16.' },
      { h: 'Evalúa a(3)', m: R`a(3)=-18+16=\boxed{-2\ \text{m/s}^2}`,
        s: 'En t igual a 3: menos 18 más 16, menos 2 metros por segundo al cuadrado.' },
      { h: 'Interpreta', m: R`v>0,\ a<0 \;\Rightarrow\; \text{avanza, pero frenando}`,
        s: 'La velocidad es positiva y la aceleración negativa: la pieza avanza, pero cada vez más despacio.' },
    ],
    ans: R`v(3)=21\ \text{m/s},\quad a(3)=-2\ \text{m/s}^2`,
    tip: 'v y a con signos opuestos → el objeto frena.',
  });

  add({
    n: 35, t: 9,
    q: 'La posición de un móvil es $s(t)=2t^3-12t^2+18t$ (metros, segundos). Determina en qué instantes se detiene para $t\\ge0$ y calcula su aceleración en esos instantes.',
    g: {
      x: [-0.3, 4.5], y: [-8, 22],
      fns: { V: { f: (t) => 6 * t * t - 24 * t + 18, d: [0, 4.5] } },
      show: [{ fn: 'V' }, { txt: [3.9, 18, 'v(t)'] }],
    },
    steps: [
      { h: 'Se detiene ⇔ v = 0', m: R`v(t)=s'(t)=6t^2-24t+18`,
        s: 'Se detiene significa que la velocidad es cero. Primero derivamos: 6 t al cuadrado, menos 24 t, más 18.' },
      { h: 'Iguala a cero', m: R`6t^2-24t+18=0\;\Rightarrow\;6(t^2-4t+3)=0`,
        s: 'Igualamos a cero y sacamos factor común 6.' },
      { h: 'Factoriza', m: R`6(t-1)(t-3)=0\;\Rightarrow\;\boxed{t=1\ \text{s}\ \text{ y }\ t=3\ \text{s}}`,
        s: 'Dos números que multiplicados den 3 y sumados den menos 4: menos 1 y menos 3. El móvil se detiene en t igual a 1 segundo y en t igual a 3 segundos. Los dos son mayores o iguales a cero.',
        v: [{ pt: [1, 0], c: 'a', lab: 't=1' }, { pt: [3, 0], c: 'a', lab: 't=3' }] },
      { h: 'Aceleración', m: R`a(t)=v'(t)=12t-24`,
        s: 'La aceleración es la derivada de la velocidad: 12 t menos 24.' },
      { h: 'Evalúa', m: R`a(1)=\boxed{-12\ \text{m/s}^2},\qquad a(3)=\boxed{12\ \text{m/s}^2}`,
        s: 'En t igual a 1: 12 menos 24, menos 12 metros por segundo al cuadrado. En t igual a 3: 36 menos 24, más 12 metros por segundo al cuadrado.' },
      { h: 'Interpreta', m: R`t=1:\ \text{se detiene y regresa};\quad t=3:\ \text{se detiene y vuelve a avanzar}`,
        s: 'En t igual a 1 se detiene y empieza a regresar. En t igual a 3 se detiene otra vez y vuelve a avanzar. En la gráfica de la velocidad, se ve cómo cruza el cero en esos dos instantes.' },
    ],
    ans: R`t=1\ \text{s}:\ a=-12\ \text{m/s}^2;\qquad t=3\ \text{s}:\ a=12\ \text{m/s}^2`,
    tip: '"Se detiene" = v(t) = 0. "Velocidad máxima/mínima" = a(t) = 0.',
  });

  /* ───────────────────────── Tema 10 · Crecimiento, decrecimiento y extremos relativos ───────────────────────── */
  add({
    n: 36, t: 10,
    q: 'Usa el criterio de la primera derivada para hallar los valores críticos, determinar los intervalos de crecimiento y decrecimiento, y clasificar los extremos relativos (con coordenadas): $\\ f(x)=x^3-6x^2+9x+4$',
    g: {
      x: [-0.6, 4.8], y: [-1, 12],
      fns: { A: { f: (x) => x ** 3 - 6 * x * x + 9 * x + 4, d: [-0.4, 4.6] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: '1) Deriva', m: R`f'(x)=3x^2-12x+9`,
        s: 'Paso 1: derivamos. 3 equis al cuadrado, menos 12 equis, más 9.' },
      { h: '2) Valores críticos', m: R`3(x^2-4x+3)=3(x-1)(x-3)=0\;\Rightarrow\;x=1,\ x=3`,
        s: 'Paso 2: igualamos a cero. Factor común 3, y luego equis menos 1 por equis menos 3. Los valores críticos son 1 y 3.',
        v: [{ vl: 1, c: 'd' }, { vl: 3, c: 'd' }] },
      { h: '3) Tabla de signos', sign: { c: ['1', '3'], s: ['+', '−', '+'], p: ['0', '2', '4'], f: "f'(x)" },
        s: 'Paso 3: probamos un valor en cada intervalo. En cero, f prima vale 9: positivo. En 2, vale menos 3: negativo. En 4, vale 9: positivo.' },
      { h: '4) Intervalos', m: R`\text{Crece: }(-\infty,1)\cup(3,\infty)\qquad\text{Decrece: }(1,3)`,
        s: 'Donde f prima es positiva, la función crece: de menos infinito a 1 y de 3 a infinito. Donde es negativa, decrece: de 1 a 3.',
        v: [{ band: [-0.6, 1], c: 'g' }, { band: [1, 3], c: 'c' }, { band: [3, 4.8], c: 'g' }] },
      { h: '5) Coordenadas', m: R`f(1)=1-6+9+4=8,\qquad f(3)=27-54+27+4=4`,
        s: 'Paso 5: evaluamos en la función original. f de 1 es 8. f de 3 es 4.' },
      { h: '6) Clasifica', m: R`\boxed{\text{Máx. rel. } (1,\,8)}\qquad\boxed{\text{Mín. rel. } (3,\,4)}`,
        s: 'En 1 el signo cambia de más a menos: sube y luego baja, es un máximo relativo en 1, 8. En 3 cambia de menos a más: baja y luego sube, es un mínimo relativo en 3, 4.',
        v: [{ pt: [1, 8], c: 'a', lab: 'máx (1, 8)' }, { pt: [3, 4], c: 'b', lab: 'mín (3, 4)' }] },
    ],
    ans: R`\text{Crece }(-\infty,1)\cup(3,\infty);\ \text{decrece }(1,3);\ \text{máx }(1,8);\ \text{mín }(3,4)`,
    tip: '+ → − es máximo. − → + es mínimo. Evalúa en f, NO en f′, para la coordenada y.',
  });

  add({
    n: 37, t: 10,
    q: 'Criterio de la primera derivada (valores críticos, intervalos, extremos con coordenadas): $\\ g(x)=-x^3-3x^2+9x+2$',
    g: {
      x: [-5.5, 3.2], y: [-30, 14],
      fns: { A: { f: (x) => -(x ** 3) - 3 * x * x + 9 * x + 2, d: [-5.3, 3] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: '1) Deriva', m: R`g'(x)=-3x^2-6x+9`,
        s: 'Derivamos: menos 3 equis al cuadrado, menos 6 equis, más 9.' },
      { h: '2) Valores críticos', m: R`-3(x^2+2x-3)=-3(x+3)(x-1)=0\;\Rightarrow\;x=-3,\ x=1`,
        s: 'Igualamos a cero. Sacamos factor común menos 3: queda equis al cuadrado más 2 equis menos 3, que es equis más 3 por equis menos 1. Los críticos son menos 3 y 1.',
        v: [{ vl: -3, c: 'd' }, { vl: 1, c: 'd' }] },
      { h: '3) Tabla de signos', sign: { c: ['−3', '1'], s: ['−', '+', '−'], p: ['−4', '0', '2'], f: "g'(x)" },
        s: 'Probamos valores. En menos 4: menos 48 más 24 más 9, menos 15, negativo. En cero: 9, positivo. En 2: menos 12 menos 12 más 9, menos 15, negativo. Como el coeficiente es negativo, la parábola de g prima abre hacia abajo.' },
      { h: '4) Intervalos', m: R`\text{Decrece: }(-\infty,-3)\cup(1,\infty)\qquad\text{Crece: }(-3,1)`,
        s: 'Decrece de menos infinito a menos 3, y de 1 a infinito. Crece de menos 3 a 1.',
        v: [{ band: [-5.5, -3], c: 'c' }, { band: [-3, 1], c: 'g' }, { band: [1, 3.2], c: 'c' }] },
      { h: '5) Coordenadas', m: R`g(-3)=27-27-27+2=-25,\qquad g(1)=-1-3+9+2=7`,
        s: 'Evaluamos en la original. Cuidado: menos menos 3 al cubo es más 27. g de menos 3 es menos 25. g de 1 es 7.' },
      { h: '6) Clasifica', m: R`\boxed{\text{Mín. rel. } (-3,\,-25)}\qquad\boxed{\text{Máx. rel. } (1,\,7)}`,
        s: 'En menos 3 cambia de menos a más: mínimo relativo en menos 3, menos 25. En 1 cambia de más a menos: máximo relativo en 1, 7.',
        v: [{ pt: [-3, -25], c: 'b', lab: 'mín (−3, −25)' }, { pt: [1, 7], c: 'a', lab: 'máx (1, 7)' }] },
    ],
    ans: R`\text{Decrece }(-\infty,-3)\cup(1,\infty);\ \text{crece }(-3,1);\ \text{mín }(-3,-25);\ \text{máx }(1,7)`,
    tip: '−(−3)³ = −(−27) = +27. Usa paréntesis siempre al sustituir negativos.',
  });

  add({
    n: 38, t: 10,
    q: 'Criterio de la primera derivada (valores críticos, intervalos, extremos con coordenadas): $\\ h(x)=x^3-3x^2-24x+1$',
    g: {
      x: [-4.5, 7], y: [-95, 45],
      fns: { A: { f: (x) => x ** 3 - 3 * x * x - 24 * x + 1, d: [-4.2, 6.9] } },
      show: [{ fn: 'A' }],
    },
    steps: [
      { h: '1) Deriva', m: R`h'(x)=3x^2-6x-24`,
        s: 'Derivamos: 3 equis al cuadrado, menos 6 equis, menos 24.' },
      { h: '2) Valores críticos', m: R`3(x^2-2x-8)=3(x-4)(x+2)=0\;\Rightarrow\;x=-2,\ x=4`,
        s: 'Factor común 3. Luego dos números que multiplicados den menos 8 y sumados den menos 2: menos 4 y 2. Críticos: menos 2 y 4.',
        v: [{ vl: -2, c: 'd' }, { vl: 4, c: 'd' }] },
      { h: '3) Tabla de signos', sign: { c: ['−2', '4'], s: ['+', '−', '+'], p: ['−3', '0', '5'], f: "h'(x)" },
        s: 'En menos 3: 27 más 18 menos 24, 21, positivo. En cero: menos 24, negativo. En 5: 75 menos 30 menos 24, 21, positivo.' },
      { h: '4) Intervalos', m: R`\text{Crece: }(-\infty,-2)\cup(4,\infty)\qquad\text{Decrece: }(-2,4)`,
        s: 'Crece de menos infinito a menos 2 y de 4 a infinito. Decrece de menos 2 a 4.',
        v: [{ band: [-4.5, -2], c: 'g' }, { band: [-2, 4], c: 'c' }, { band: [4, 7], c: 'g' }] },
      { h: '5) Coordenadas', m: R`h(-2)=-8-12+48+1=29,\qquad h(4)=64-48-96+1=-79`,
        s: 'h de menos 2: menos 8, menos 12, más 48, más 1: 29. h de 4: 64 menos 48 menos 96 más 1: menos 79.' },
      { h: '6) Clasifica', m: R`\boxed{\text{Máx. rel. } (-2,\,29)}\qquad\boxed{\text{Mín. rel. } (4,\,-79)}`,
        s: 'En menos 2 pasa de más a menos: máximo relativo en menos 2, 29. En 4 pasa de menos a más: mínimo relativo en 4, menos 79.',
        v: [{ pt: [-2, 29], c: 'a', lab: 'máx (−2, 29)' }, { pt: [4, -79], c: 'b', lab: 'mín (4, −79)' }] },
    ],
    ans: R`\text{Crece }(-\infty,-2)\cup(4,\infty);\ \text{decrece }(-2,4);\ \text{máx }(-2,29);\ \text{mín }(4,-79)`,
    tip: 'Comprueba la factorización multiplicando: (x−4)(x+2) = x² − 2x − 8 ✓.',
  });

  /* ───────────────────────── Tema 11 · Optimización ───────────────────────── */
  add({
    n: 39, t: 11,
    q: 'Se fabrica una caja sin tapa a partir de una lámina cuadrada de 24 cm de lado. Se recorta un cuadrado del mismo tamaño en cada esquina y se doblan los lados. Determina cuánto debe medir el lado de cada recorte para que el volumen sea máximo.',
    fig: 'caja24',
    g: {
      x: [0, 12.5], y: [-100, 1200],
      fns: { V: { f: (x) => x * sq(24 - 2 * x), d: [0, 12] } },
      show: [],
    },
    steps: [
      { h: '1) Variable', m: R`x=\text{lado del recorte (cm)},\qquad 0<x<12`,
        s: 'Paso 1: nombramos la variable. Sea equis el lado del cuadrado que recortamos. Tiene que ser mayor que cero y menor que 12, porque si no, no queda lámina.' },
      { h: '2) Dimensiones', m: R`\text{base}=(24-2x)\times(24-2x),\qquad \text{altura}=x`,
        s: 'Al recortar equis de cada lado, la base queda de 24 menos 2 equis por cada lado. Al doblar, la altura de la caja es equis.' },
      { h: '3) Función a optimizar', m: R`V(x)=x(24-2x)^2`,
        s: 'El volumen es base por altura: equis por 24 menos 2 equis al cuadrado.',
        v: [{ fn: 'V' }] },
      { h: '4) Deriva', m: R`V'(x)=(24-2x)^2+x\cdot2(24-2x)(-2)=(24-2x)(24-6x)`,
        s: 'Derivamos con producto y cadena. Factorizamos 24 menos 2 equis, y adentro queda 24 menos 2 equis menos 4 equis, que es 24 menos 6 equis.' },
      { h: '5) Críticos', m: R`V'(x)=0\;\Rightarrow\;x=12\ (\text{no sirve})\ \text{ o }\ x=4`,
        s: 'Igualamos a cero. 24 menos 2 equis da equis igual a 12, que no sirve porque la caja tendría volumen cero. 24 menos 6 equis da equis igual a 4.' },
      { h: '6) Justifica', sign: { c: ['4'], s: ['+', '−'], p: ['1', '6'], f: "V'(x)", l: ['0', '12'] },
        s: 'Justificamos con la primera derivada. Antes de 4, por ejemplo en 1, V prima es positiva. Después, en 6, es negativa. Cambia de más a menos: es un máximo.',
        v: [{ vl: 4, c: 'd' }] },
      { h: 'Resultado', m: R`\boxed{x=4\ \text{cm}},\qquad V(4)=4(16)^2=1024\ \text{cm}^3`,
        s: 'El recorte debe medir 4 centímetros. La caja queda de 16 por 16 por 4, con un volumen máximo de 1024 centímetros cúbicos.',
        v: [{ pt: [4, 1024], c: 'a', lab: 'máx (4, 1024)' }] },
    ],
    ans: R`x=4\ \text{cm}\ \ (V_{\max}=1024\ \text{cm}^3)`,
    tip: 'Siempre escribe el dominio (0 < x < 12) y descarta los críticos que lo violen.',
  });

  add({
    n: 40, t: 11,
    q: 'Un recipiente sin tapa, de base cuadrada, debe contener $108\\ \\text{cm}^3$. Determina el lado de la base y la altura que permiten usar la menor superficie de material.',
    fig: 'recipiente',
    g: {
      x: [0, 14], y: [0, 250],
      fns: { S: { f: (x) => x * x + 432 / x, d: [1.8, 14] } },
      show: [],
    },
    steps: [
      { h: '1) Variables', m: R`x=\text{lado de la base},\quad h=\text{altura}\ \ (\text{cm})`,
        s: 'Dos variables: equis, el lado de la base cuadrada, y h, la altura.' },
      { h: '2) Restricción', m: R`x^2h=108\;\Rightarrow\;h=\frac{108}{x^2}`,
        s: 'El volumen tiene que ser 108: equis al cuadrado por h igual a 108. Despejamos h: 108 entre equis al cuadrado.' },
      { h: '3) Función a optimizar', m: R`S=\underbrace{x^2}_{\text{base}}+\underbrace{4xh}_{\text{4 lados}}=x^2+4x\cdot\frac{108}{x^2}=x^2+\frac{432}{x}`,
        s: 'La superficie: la base, equis al cuadrado, más 4 caras laterales de equis por h. Sin tapa, no se suma otra base. Sustituimos h y queda equis al cuadrado más 432 entre equis.',
        v: [{ fn: 'S' }] },
      { h: '4) Deriva e iguala', m: R`S'(x)=2x-\frac{432}{x^2}=0\;\Rightarrow\;2x^3=432\;\Rightarrow\;x^3=216`,
        s: 'Derivamos: 2 equis menos 432 entre equis al cuadrado. Igualamos a cero y multiplicamos por equis al cuadrado: 2 equis al cubo igual a 432. Equis al cubo es 216.' },
      { h: '5) Resuelve', m: R`x=\sqrt[3]{216}=6\ \text{cm},\qquad h=\frac{108}{36}=3\ \text{cm}`,
        s: 'Raíz cúbica de 216 es 6. Entonces la altura es 108 entre 36, que es 3.',
        v: [{ vl: 6, c: 'd' }, { pt: [6, 108], c: 'a', lab: 'mín (6, 108)' }] },
      { h: '6) Justifica', m: R`S''(x)=2+\frac{864}{x^3}>0 \;\Rightarrow\; \text{mínimo}`,
        s: 'Justificamos con la segunda derivada: 2 más 864 entre equis al cubo. Es positiva para equis positiva, así que la curva es cóncava hacia arriba: es un mínimo.' },
      { h: 'Resultado', m: R`\boxed{\text{lado}=6\ \text{cm},\ \ \text{altura}=3\ \text{cm}}\quad(S_{\min}=108\ \text{cm}^2)`,
        s: 'El lado de la base debe medir 6 centímetros y la altura 3 centímetros. Se usan 108 centímetros cuadrados de material.' },
    ],
    ans: R`\text{lado } 6\ \text{cm},\ \text{altura } 3\ \text{cm}\ \ (S=108\ \text{cm}^2)`,
    tip: 'Sin tapa = 1 base + 4 lados. Con tapa = 2 bases + 4 lados.',
  });

  add({
    n: 41, t: 11,
    q: 'La suma de dos números no negativos es 36. Encuentra los valores de ambos números que maximizan el producto del cuadrado del primero por el segundo.',
    g: {
      x: [0, 37], y: [-300, 7600],
      fns: { P: { f: (x) => x * x * (36 - x), d: [0, 36] } },
      show: [],
    },
    steps: [
      { h: '1) Variables', m: R`x+y=36,\quad x,y\ge0\;\Rightarrow\;y=36-x,\quad 0\le x\le36`,
        s: 'Sea equis el primero e y el segundo. Suman 36, así que y es 36 menos equis. Como no son negativos, equis va de cero a 36.' },
      { h: '2) Función a optimizar', m: R`P(x)=x^2y=x^2(36-x)=36x^2-x^3`,
        s: 'El producto del cuadrado del primero por el segundo: equis al cuadrado por 36 menos equis. Desarrollado: 36 equis al cuadrado menos equis al cubo.',
        v: [{ fn: 'P' }] },
      { h: '3) Deriva e iguala', m: R`P'(x)=72x-3x^2=3x(24-x)=0\;\Rightarrow\;x=0,\ x=24`,
        s: 'Derivamos: 72 equis menos 3 equis al cuadrado. Factorizamos: 3 equis por 24 menos equis. Críticos: cero y 24.' },
      { h: '4) Compara', m: R`P(0)=0,\qquad P(24)=576\cdot12=6912,\qquad P(36)=0`,
        s: 'Como el dominio es cerrado, comparamos los críticos y los extremos. P de cero es cero. P de 36 es cero. P de 24 es 576 por 12: 6912. El mayor es en 24.',
        v: [{ pt: [24, 6912], c: 'a', lab: 'máx (24, 6912)' }, { pt: [0, 0], c: 'c' }, { pt: [36, 0], c: 'c' }] },
      { h: 'Resultado', m: R`\boxed{x=24,\quad y=12}\qquad(P_{\max}=6912)`,
        s: 'Los números son 24 y 12. El primero, el que va al cuadrado, es 24. El producto máximo es 6912.' },
    ],
    ans: R`24\ \text{y}\ 12\ \ (P_{\max}=6912)`,
    tip: 'Dominio cerrado [0, 36] → compara críticos Y extremos del intervalo.',
  });

  /* ───────────────────────── Tema 12 · Regla de L'Hôpital ───────────────────────── */
  add({
    n: 42, t: 12,
    q: "Calcula con la regla de L'Hôpital (justifica cada aplicación): $\\displaystyle\\lim_{x\\to1}\\frac{\\ln x}{x-1}$",
    g: {
      x: [0, 3], y: [0, 2.2],
      fns: { A: { f: (x) => Math.log(x) / (x - 1), d: [0.15, 3] } },
      show: [{ fn: 'A' }, { pt: [1, 1], o: 1 }],
    },
    steps: [
      { h: 'Justifica: forma 0/0', m: R`\ln 1=0,\quad 1-1=0\;\Rightarrow\;\frac{0}{0}`,
        s: 'Primero justificamos. Sustituimos 1: logaritmo de 1 es cero, y 1 menos 1 es cero. Es la forma cero entre cero. Por eso se puede usar L Hôpital.' },
      { h: "Aplica L'Hôpital", m: R`\lim_{x\to1}\frac{\ln x}{x-1}\overset{L'H}{=}\lim_{x\to1}\frac{(\ln x)'}{(x-1)'}=\lim_{x\to1}\frac{1/x}{1}`,
        s: 'Derivamos arriba y abajo por separado. Ojo: no es la regla del cociente. Arriba queda uno entre equis, abajo queda 1.' },
      { h: 'Sustituye', m: R`=\frac{1/1}{1}=\boxed{1}`,
        s: 'Sustituimos 1 y obtenemos 1. El límite es 1.',
        v: [{ dot: 'A', from: 0.3, to: 0.97, c: 'a' }, { dot: 'A', from: 2.7, to: 1.03, c: 'b' }, { hl: 1, c: 'a', lab: 'y=1' }] },
    ],
    ans: R`1`,
    tip: "L'Hôpital: derivas arriba y abajo POR SEPARADO. No es la regla del cociente.",
  });

  add({
    n: 43, t: 12,
    q: "Calcula con la regla de L'Hôpital (justifica cada aplicación): $\\displaystyle\\lim_{x\\to0}\\frac{\\sin x-x}{x^2}$",
    g: {
      x: [-3, 3], y: [-0.6, 0.6],
      fns: { A: { f: (x) => (Math.sin(x) - x) / (x * x), d: [-3, 3] } },
      show: [{ fn: 'A' }, { pt: [0, 0], o: 1 }],
    },
    steps: [
      { h: 'Justifica: 0/0', m: R`\sin0-0=0,\quad 0^2=0\;\Rightarrow\;\frac00`,
        s: 'Sustituimos cero: arriba seno de cero menos cero, cero. Abajo, cero. Forma cero entre cero. Aplicamos L Hôpital.' },
      { h: "1ª aplicación", m: R`\overset{L'H}{=}\lim_{x\to0}\frac{\cos x-1}{2x}`,
        s: 'Derivamos arriba: coseno de equis menos 1. Abajo: 2 equis.' },
      { h: 'Justifica otra vez', m: R`\cos0-1=0,\quad 2(0)=0\;\Rightarrow\;\frac00`,
        s: 'Sustituimos otra vez: coseno de cero menos 1 es cero, y 2 por cero es cero. Sigue siendo cero entre cero, así que se justifica aplicar la regla otra vez.' },
      { h: "2ª aplicación", m: R`\overset{L'H}{=}\lim_{x\to0}\frac{-\sin x}{2}`,
        s: 'Derivamos de nuevo: arriba menos seno de equis, abajo 2.' },
      { h: 'Resultado', m: R`=\frac{-\sin0}{2}=\frac{0}{2}=\boxed{0}`,
        s: 'Sustituimos: menos seno de cero entre 2, cero. El límite es cero.',
        v: [{ dot: 'A', from: -2.5, to: -0.05, c: 'a' }, { dot: 'A', from: 2.5, to: 0.05, c: 'b' }] },
    ],
    ans: R`0`,
    tip: 'Antes de CADA aplicación vuelve a comprobar 0/0 o ∞/∞, y escríbelo.',
  });

  add({
    n: 44, t: 12,
    q: "Calcula con la regla de L'Hôpital (justifica cada aplicación): $\\displaystyle\\lim_{x\\to0}\\frac{\\sqrt{1+x}-1-\\frac{x}{2}}{x^2}$",
    g: {
      x: [-0.9, 3], y: [-0.4, 0.1],
      fns: { A: { f: (x) => (Math.sqrt(1 + x) - 1 - x / 2) / (x * x), d: [-0.9, 3] } },
      show: [{ fn: 'A' }, { pt: [0, -0.125], o: 1 }],
    },
    steps: [
      { h: 'Justifica: 0/0', m: R`\sqrt{1}-1-0=0,\quad 0^2=0\;\Rightarrow\;\frac00`,
        s: 'Sustituimos cero: raíz de 1 menos 1 menos cero, es cero. Abajo, cero. Forma cero entre cero.' },
      { h: "1ª aplicación", m: R`\overset{L'H}{=}\lim_{x\to0}\frac{\frac{1}{2}(1+x)^{-1/2}-\frac12}{2x}`,
        s: 'Derivamos arriba: la raíz de 1 más equis da un medio por 1 más equis a la menos un medio. El menos 1 desaparece. Y menos equis medios da menos un medio. Abajo, 2 equis.' },
      { h: 'Justifica otra vez', m: R`\frac12(1)-\frac12=0,\quad 2(0)=0\;\Rightarrow\;\frac00`,
        s: 'Sustituimos cero: un medio menos un medio, cero. Abajo, cero. Otra vez cero entre cero.' },
      { h: "2ª aplicación", m: R`\overset{L'H}{=}\lim_{x\to0}\frac{-\frac14(1+x)^{-3/2}}{2}`,
        s: 'Derivamos otra vez. Un medio por menos un medio es menos un cuarto, con exponente menos 3 medios. La constante menos un medio desaparece. Abajo, 2.' },
      { h: 'Resultado', m: R`=\frac{-\frac14(1)}{2}=\boxed{-\frac18}`,
        s: 'Sustituimos cero: 1 más cero, a cualquier potencia, es 1. Queda menos un cuarto entre 2: menos un octavo.',
        v: [{ dot: 'A', from: -0.8, to: -0.02, c: 'a' }, { dot: 'A', from: 2.5, to: 0.02, c: 'b' }, { hl: -0.125, c: 'a', lab: 'y=−1/8' }] },
    ],
    ans: R`-\frac{1}{8}`,
    tip: '(1+x)^{−1/2} → derivada: −½(1+x)^{−3/2}. Resta 1 al exponente con cuidado.',
  });

  add({
    n: 45, t: 12,
    q: "Calcula con la regla de L'Hôpital (justifica cada aplicación): $\\displaystyle\\lim_{x\\to0}\\frac{x\\sin x}{1-\\cos(2x)}$",
    g: {
      x: [-1.4, 1.4], y: [0, 1],
      fns: { A: { f: (x) => (x * Math.sin(x)) / (1 - Math.cos(2 * x)), d: [-1.4, 1.4] } },
      show: [{ fn: 'A' }, { pt: [0, 0.5], o: 1 }],
    },
    steps: [
      { h: 'Justifica: 0/0', m: R`0\cdot\sin0=0,\quad 1-\cos0=0\;\Rightarrow\;\frac00`,
        s: 'Sustituimos cero: arriba cero por seno de cero, cero. Abajo, 1 menos coseno de cero, 1 menos 1, cero. Forma cero entre cero.' },
      { h: "1ª aplicación", m: R`\overset{L'H}{=}\lim_{x\to0}\frac{\sin x+x\cos x}{2\sin(2x)}`,
        s: 'Arriba hay un producto: derivada de equis por seno, más equis por coseno. Abajo: la derivada de menos coseno de 2 equis es seno de 2 equis por 2, por la cadena.' },
      { h: 'Justifica otra vez', m: R`\frac{0+0}{2\sin0}=\frac00`,
        s: 'Sustituimos cero: arriba cero más cero, abajo cero. Sigue siendo cero entre cero.' },
      { h: "2ª aplicación", m: R`\overset{L'H}{=}\lim_{x\to0}\frac{\cos x+\cos x-x\sin x}{4\cos(2x)}`,
        s: 'Derivamos de nuevo. Arriba: coseno, más coseno menos equis seno, por el producto. Abajo: 2 por coseno de 2 equis por 2, que es 4 coseno de 2 equis.' },
      { h: 'Resultado', m: R`=\frac{1+1-0}{4(1)}=\frac24=\boxed{\frac12}`,
        s: 'Sustituimos cero: 1 más 1 menos cero, entre 4. Dos cuartos: un medio.',
        v: [{ dot: 'A', from: -1.2, to: -0.03, c: 'a' }, { dot: 'A', from: 1.2, to: 0.03, c: 'b' }, { hl: 0.5, c: 'a', lab: 'y=1/2' }] },
    ],
    ans: R`\frac{1}{2}`,
    tip: 'Dentro de L\'Hôpital puedes necesitar producto y cadena. Deriva con calma.',
  });

  root.PROBLEMAS = P;
  if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
