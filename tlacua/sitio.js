// Sitio de Tlacua: elegir versión, hoja de prueba y nota de ejemplo.
import { ES_MOVIL, registra } from './nucleo/instalar.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], mio = ES_MOVIL ? 'movil' : 'pc';
/* un enlace con una nota adentro va directo a la versión de este dispositivo; el # no llega a ningún servidor */
if (/^#n=/.test(location.hash)) location.replace(`${mio}/${location.hash}`);

$$('.elegir [data-va]').forEach(a => { if (a.dataset.va === mio) a.parentNode.prepend(a); else a.classList.add('otro'); });
$$('.version').forEach(a => { const si = a.dataset.va === mio; a.classList.toggle('mio', si); a.querySelector('.aqui').hidden = !si; });
$('#qr').hidden = ES_MOVIL;

// La hoja de la portada: lo escrito llega a la app como primera nota
const t = $('#prueba'), msg = $('#pruebaMsg'), ojos = $('#ojos');
const guarda = () => { try { if (t.value.trim()) localStorage.setItem('tlacua-sitio', t.value); else localStorage.removeItem('tlacua-sitio'); return true; } catch { return false; } };
const mira = () => { const l = t.value.slice(0, t.selectionStart).split('\n'), col = Math.min(1, (l.at(-1).length % 44) / 40), f = Math.min(1, l.length / 8); ojos.style.transform = `translate(${(col * 14 - 7).toFixed(1)}px, ${(3 + f * 5).toFixed(1)}px)`; };
try { t.value = localStorage.getItem('tlacua-sitio') || ''; } catch { /* sin localStorage */ }
t.addEventListener('input', () => { msg.textContent = guarda() && t.value.trim() ? 'Guardado. Elige tu versión y sigue escribiendo ahí.' : 'Lo que escribas te espera dentro de la app.'; mira(); });
['keyup', 'click', 'focus'].forEach(e => t.addEventListener(e, mira)); t.addEventListener('blur', () => { ojos.style.transform = ''; });

// Nota de ejemplo
const demo = $('.demo'), carta = $('.carta'), CARTAS = [['El ____ guarda el ADN.', 'núcleo'], ['Mitosis', 'División que da dos células iguales.'], ['La ____ produce energía en forma de ____.', 'mitocondria, ATP']]; let n = 0, vuelta = false;
const pintaCarta = () => { carta.querySelector('.cara').textContent = CARTAS[n][vuelta ? 1 : 0]; carta.querySelector('.pista').textContent = vuelta ? 'Toca para la siguiente' : 'Toca para ver la respuesta'; };
$$('.modos button').forEach(b => b.addEventListener('click', () => { demo.dataset.modo = b.dataset.modo; $$('.modos button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $$('.ejemplo .visto, .ejemplo .suena').forEach(x => x.classList.remove('visto', 'suena')); carta.hidden = b.dataset.modo !== 'repasar'; n = 0; vuelta = false; pintaCarta(); if (b.dataset.modo === 'oir') $('.ejemplo p').classList.add('suena'); }));
carta.addEventListener('click', () => { if (vuelta) n = (n + 1) % CARTAS.length; vuelta = !vuelta; pintaCarta(); });
$('.ejemplo').addEventListener('click', e => { if (demo.dataset.modo === 'tapar') e.target.closest('mark')?.classList.toggle('visto'); if (demo.dataset.modo === 'oir') { const p = e.target.closest('p'); if (p) $$('.ejemplo p').forEach(x => x.classList.toggle('suena', x === p)); } });
$('.ejemplo p').classList.add('suena');

registra(activa => { if (!t.value.trim()) activa(); });
