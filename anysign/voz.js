/* AnySign · dictado. Envuelve el reconocimiento de voz del navegador, que falla distinto en cada teléfono:
   - Android repite lo ya dicho en cada resultado  → AnyVoz.juntar quita lo repetido.
   - iPhone instalado puede no arrancar o no avisar que terminó → hay relojes que cierran el dictado de todos modos.
   - Una pausa a media frase («mañana a las…») espera más que una frase completa → AnyVoz.pausa.
   AnyVoz.crear({movil, largo, alTexto, alCerrar, alEsperar}) → {parar, cancelar} */
(function(root, make){ const V = make(root); if(typeof module === 'object' && module.exports) module.exports = V; else root.AnyVoz = V; })(globalThis, function(root){ 'use strict';

const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,;:¿?¡!]/g, '').replace(/\s+/g, ' ').trim();

/* une los pedazos que entrega el navegador; `acumula` = cada pedazo puede traer también lo anterior (Chrome en Android) */
function juntar(partes, acumula){
  let out = '';
  for(const p of partes){
    const t = String(p || '').replace(/\s+/g, ' ').trim(); if(!t) continue;
    if(!out){ out = t; continue; }
    if(acumula){
      const a = plano(out), b = plano(t);
      if(b === a || b.startsWith(a + ' ')){ out = t; continue; }
      if(a.startsWith(b + ' ') && b.split(' ').length > 1) continue;
    }
    out += ' ' + t;
  }
  return out;
}

/* cuánto silencio hay que esperar antes de guardar, según si la frase quedó a medias */
const A_MEDIAS = /(?:^|\s)(?:y|e|o|a|al|de|del|la|las|el|los|en|con|para|por|que|un|una|mi|tambien|luego|despues|recuerdame|alarma|cada|como|este|eh+|mm+|pero|antes)$/;
const pausa = (texto, largo) => (largo ? 3200 : 2000) + (A_MEDIAS.test(plano(texto)) ? 1500 : 0);

const Rec = () => root.SpeechRecognition || root.webkitSpeechRecognition;

function crear(o){
  const C = Rec(); if(!C) return null;
  let texto = '', error = '', oyo = false, vivo = true, reloj = 0, cierre = 0, r;
  const fin = motivo => { if(!vivo) return; vivo = false; clearTimeout(reloj); clearTimeout(cierre); try{ r.onresult = r.onend = r.onerror = r.onspeechstart = () => {}; r.abort(); }catch(e){} o.alCerrar({texto: motivo === 'cancelado' ? '' : texto, error, oyo, cancelado: motivo === 'cancelado'}); };
  /* hay navegadores que nunca avisan que terminaron: a los 1.5 s se cierra con lo que haya */
  const parar = () => { if(!vivo) return; clearTimeout(reloj); clearTimeout(cierre); cierre = setTimeout(() => fin('reloj'), 1500); try{ r.stop(); }catch(e){ fin('reloj'); } };
  const espera = ms => { clearTimeout(reloj); reloj = setTimeout(parar, ms); if(o.alEsperar) o.alEsperar(texto ? ms : 0); };
  const armar = lang => {
    r = new C(); r.lang = lang; r.interimResults = true; r.maxAlternatives = 1; r.continuous = !o.movil || !!o.largo;
    r.onresult = e => { const p = []; for(let i = 0; i < e.results.length; i++) p.push(e.results[i][0].transcript); const t = juntar(p, o.android); if(!t) return; texto = t; o.alTexto(texto); espera(pausa(texto, o.movil && o.largo)); };
    r.onspeechstart = () => { oyo = true; };
    r.onerror = e => { error = e.error || 'desconocido'; };
    r.onend = () => { if(error === 'language-not-supported' && lang === 'es-MX' && vivo){ error = ''; try{ armar('es-ES'); return; }catch(e){} } fin('fin'); };
    r.start();
  };
  try{ armar('es-MX'); }catch(e){ return null; }
  espera(7000);
  return {parar, cancelar: () => fin('cancelado')};
}
return {crear, juntar, pausa, hay: () => !!Rec()};
});
