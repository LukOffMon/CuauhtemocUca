// La silueta es la referencia. La luz sube desde la base hasta la meta.
function tempano(total, meta) {
  const avance = total ? Math.max(0, total.kcal / Math.max(1, meta.kcal)) : 1;
  const calado = .5 + .5 * Math.min(1, avance);
  const nivel = 200 + 169 * calado * (1 - Math.min(1, avance)) - 165 * Math.min(1, Math.max(0,avance-1));
  const proporcion = (v, t) => Math.min(1, Math.max(0, v / Math.max(1,t)));
  const [p,c,g] = total ? [proporcion(total.p,meta.protein), proporcion(total.c,meta.carbs), proporcion(total.f,meta.fat)] : [1,1,1];
  // La cima crece con lo registrado: proteína a la izquierda, carbohidratos al centro y grasa a la derecha.
  // La parte sumergida crece con las calorías. Las zonas se mezclan para que la silueta no se quiebre.
  const alto = x => { const z = [[120,p],[300,c],[470,g]].map(([m,v]) => [1/(1+((x-m)/62)**4),v]); return .42 + .58 * z.reduce((t,[w,v]) => t+w*v,0)/z.reduce((t,[w]) => t+w,0); };
  const cima = [[32,200],[61,154],[98,146],[139,108-19*p],[166,105-20*p],[185,120],[221,82],[252,71],[291,63-28*c],[325,53-21*c],[372,92],[397,106],[420,148],[457,136-16*g],[491,153],[514,157],[558,200]].map(([x,y]) => [x, 200-(200-y)*alto(x)]);
  const borde = [[32,200],[62,200],[92,200],[132,200],[159,200],[171,200],[202,200],[263,200],[298,200],[351,200],[390,200],[408,200],[429,200],[482,200],[507,200],[525,200],[558,200]];
  const fondo = [[32,200],[63,242],[85,245],[126,287],[154,272],[187,294],[218,310],[239,342],[291,369],[316,347],[355,334],[390,285],[434,301],[466,259],[500,254],[537,224],[558,200]].map(([x,y]) => [x, 200+(y-200)*calado]);
  const nieve = ['fcffff','d3f6ff','a2e7fc','68c6ea','3c9ad4','2278b6','175789','113e73'];
  const hielo = ['8efbff','48dcee','20b4d4','128cb6','10669a','145281','0a3968','082a51'];
  let semilla = 194;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  function caras(perfil, colores, tonos) {
    let dibujo = '';
    const arista = perfil.map(([x,y],i) => [x + (azar()-.55)*38, y+(200-y)*(.22+.47*azar())]);
    arista[0]=perfil[0]; arista[16]=perfil[16];
    function cara(a,b,d,t) {
      const color = '#' + colores[Math.min(7,Math.max(0,t))];
      dibujo += `<polygon points="${a} ${b} ${d}" fill="${color}" stroke="${color}" stroke-width=".65"/>`;
    }
    tonos.forEach((t,i) => {
      const a=perfil[i], b=perfil[i+1], l=arista[i], r=arista[i+1];
      cara(a,b,l,t-1); cara(l,b,r,t+(i%3===0?1:0));
      cara(l,r,borde[i],t+1); cara(r,borde[i],borde[i+1],t+2);
      const q = [a[0]*.87+b[0]*.13,a[1]*.87+b[1]*.13];
      cara(a,q,l,t-2);
      const filo = [l[0]*.6+r[0]*.4,l[1]*.6+r[1]*.4];
      dibujo += `<path d="M${b} L${filo} L${r}Z" fill="#efffff" opacity=".11"/>
        <path d="M${a} L${b} L${r}" fill="none" stroke="white" opacity=".25" stroke-width=".8"/>`;
    });
    return dibujo;
  }
  const masa = caras(cima,nieve,[1,3,1,2,5,2,3,1,2,5,6,4,2,4,3,5]) +
    caras(fondo,hielo,[4,3,5,2,4,3,2,4,5,3,6,4,5,2,4,3]);
  const repetir = (n,fn) => Array.from({length:n},fn).join('');
  const olas = repetir(110,()=>`<path d="M${azar()*1100-250} ${198+azar()**3*54}h${2+azar()*55}" stroke="white" opacity="${azar()*.7}"/>`);
  const motas = repetir(130,()=>`<circle cx="${azar()*860-130}" cy="${azar()*394}" r="${azar()*1.5}" fill="white" opacity="${azar()*.8}"/>`);
  const horizonte = repetir(2,(_,i)=>{
    let puntos = '';
    for(let x=-1300;x<1900;x+=13){
      const y = 193-(1+Math.sin(x/70))*azar()*12-azar()*9+i*10;
      puntos+=` ${x},${y}`;
    }
    return `<polygon points="-1300,200 ${puntos} 1900,200" fill="var(--sierra)" opacity="${.28+i*.24}"/>`;
  });
  return `<svg class="paisaje" viewBox="0 0 600 400" aria-hidden="true">
    <defs>
      <linearGradient id="rayos" x2="0" y2="1"><stop stop-color="#6cfafa"/><stop offset="1" stop-color="#6cfafa" stop-opacity="0"/></linearGradient>
      <linearGradient id="profundidad" x2="0" y2="1"><stop stop-color="#7bffff"/><stop offset="1" stop-color="#073057"/></linearGradient>
      <clipPath id="contorno"><polygon points="${cima.concat([...fondo].reverse()).join(' ')}"/></clipPath>
      <clipPath id="nivel"><rect x="0" y="${nivel}" width="600" height="400"/></clipPath>
      <g id="masa">${masa}</g>
    </defs>
    ${horizonte}
    <circle cx="449" cy="95" r="42" fill="var(--sol)"/>
    <path fill="url(#rayos)" opacity=".15" d="M73 200H450L176 400H-65ZM472 200H545L352 400H299Z"/>
    ${motas}
    <g class="emerge">
      <use href="#masa" opacity="${total ? .6 : 1}"/>
      <use href="#masa" clip-path="url(#nivel)"/>
      <polygon points="${fondo.join(' ')}" fill="url(#profundidad)" opacity=".34"/>
      ${total && avance>0 ? `<path d="M0 ${nivel}H600" clip-path="url(#contorno)" stroke="#aaffff" stroke-width="2.5"/>` : ''}
    </g>
    <g class="ondas">${olas}
      <path d="M-1500 200H1900" stroke="#dfffff" stroke-width="2"/>
      <path d="M-36 201Q106 196 246 200T613 200" fill="none" stroke="white" stroke-width="3"/>
    </g>
  </svg>`;
}

function portada(total, meta, fecha=''){
  const saldo = total && meta.kcal-total.kcal;
  return `<section class="polar ${total?'diario':'bienvenida'}">
    ${tempano(total,meta)}
    <div class="cielo">${total ? `${fecha}<h1><strong>${Math.abs(saldo).toLocaleString('es-MX')}</strong> kcal ${saldo<0?'de más':'restantes'}</h1>` :
      `<h1>Tu día en macros<span class="sr-only"> · Calculadora de macros</span></h1>
      <p>Calcula tus metas y registra lo que comes. Cada comida da forma a tu témpano.</p>`}</div>
    <div class="mar">${total ? `<div class="balance"><b>${total.kcal.toLocaleString('es-MX')} kcal</b> consumidas<br>${Math.round(total.kcal*100/Math.max(1,meta.kcal))} % de tu meta de ${meta.kcal.toLocaleString('es-MX')} kcal</div>
      <a class="btn" href="#agregar">Agregar comida <span aria-hidden="true">+</span></a>` :
      `<button class="btn" type="button" id="empezar">Calcular mis metas <span aria-hidden="true">↓</span></button>`}</div>
  </section>`;
}

// La entrada pertenece a la vista y nunca intercepta los controles.
function iniciarPolar(){
  const escena = document.querySelector('.polar');
  if(!escena || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if(sessionStorage.getItem('articfit-entrada')) return;
    sessionStorage.setItem('articfit-entrada','1');
  } catch { return; }
  escena.classList.add('entrada');
  function terminar(){
    escena.classList.remove('entrada');
    removeEventListener('pointerdown',terminar);
    removeEventListener('keydown',terminar);
    document.removeEventListener('visibilitychange',terminar);
  }
  addEventListener('pointerdown',terminar);
  addEventListener('keydown',terminar);
  document.addEventListener('visibilitychange',terminar);
  setTimeout(terminar,1650);
}
