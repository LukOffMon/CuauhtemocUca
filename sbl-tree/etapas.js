/* 15 etapas de progreso: colocan al atleta y deciden qué ve primero, con qué mirada parte su rutina y qué señal lo lleva a la siguiente.
   Son una guía de entrenador (nivel D): ningún estudio define estas fronteras. */
(function(root){ 'use strict';
const L = (id, name, when, level, lens, feed, aims, avoid, next, links) => ({id, name, when, level, lens, feed, aims, avoid, next, links});
const STAGES = [
  L(1, 'Día uno', 'Todavía no entrenas o llevas unos días', 0, 'universal', 'base', ['Aprende a usar 5 o 6 máquinas.', 'Termina cada serie con 3 o 4 reps de sobra.', 'Ve dos o tres días esta semana.'], 'Rutinas de cinco o seis días.', 'Completaste 6 sesiones.', ['empieza', 'maquinas']),
  L(2, 'Hábito', 'De 1 a 3 meses, aún fallas semanas', 0, 'universal', 'base', ['Repite los mismos ejercicios.', 'Anota peso y reps.', 'Fija días y hora.'], 'Cambiar de rutina cada semana.', 'Un mes sin faltar más de un día.', ['programa', 'aprender']),
  L(3, 'Movimientos firmes', 'De 3 a 6 meses, la técnica ya no te preocupa tanto', 0, 'universal', 'base', ['Baja el peso en 2 segundos.', 'Usa el rango completo.', 'Graba una serie por semana.'], 'Subir peso a costa del rango.', 'Dominas los 12 básicos.', ['aprender', 'biblioteca']),
  L(4, 'Primeras progresiones', 'De 6 a 12 meses, subes casi cada semana', 1, 'universal', 'base', ['Sube reps y luego peso.', 'Llega a 1 o 2 reps del fallo.', 'Cubre cada músculo dos veces por semana.'], 'Agregar técnicas de intensidad.', 'Sabes cuántas reps te sobran y aciertas.', ['programa', 'tronco/volumen']),
  L(5, 'Novato fuerte', 'De 1 a 2 años, progresas cada pocas semanas', 1, 'universal', 'base', ['Cuenta tus series por músculo.', 'Come suficiente proteína.', 'Elige un músculo prioritario.'], 'Subir el volumen de todo a la vez.', 'Tienes 8 semanas seguidas de registro.', ['evaluador', 'disena']),
  L(6, 'Primer estancamiento', 'De 1 a 2 años y varios ejercicios llevan un mes iguales', 1, 'universal', 'medio', ['Revisa sueño, comida y esfuerzo antes de cambiar la rutina.', 'Cambia solo lo estancado.', 'Prueba una semana ligera.'], 'Culpar al ejercicio sin revisar lo demás.', 'Volviste a subir en la mitad de tus ejercicios.', ['coach', 'evaluador']),
  L(7, 'Intermedio en orden', 'De 2 a 3 años, con registro y volumen estable', 2, 'universal', 'medio', ['Ajusta series según tu respuesta.', 'Planea tus descargas.', 'Elige dos ejercicios por músculo.'], 'Copiar el volumen de otra persona.', 'Puedes decir con cuántas series crece cada músculo.', ['tronco/volumen', 'miradas']),
  L(8, 'Intermedio técnico', 'De 2 a 4 años, cuidas el montaje de cada ejercicio', 2, 'tecnico', 'medio', ['Cubre las funciones principales de cada músculo.', 'Alinea la resistencia con el movimiento.', 'Pausa en la parte estirada.'], 'Elegir ejercicios solo por la sensación.', 'Cubres todas las funciones de nivel 1 y 2.', ['funciones', 'nicho']),
  L(9, 'Intermedio alto', 'De 3 a 5 años, el avance se mide en meses', 2, 'tecnico', 'medio', ['Compara bloques, no semanas.', 'Varía el ejercicio que ya no avanza.', 'Mide perímetros cada mes.'], 'Cambiar tres variables a la vez.', 'Puedes nombrar tu músculo más atrasado y por qué.', ['cadenas', 'nicho']),
  L(10, 'Especialista', 'De 4 a 6 años, quieres traer un punto débil', 2, 'tecnico', 'nicho', ['Sube uno o dos músculos y mantén el resto.', 'Trabaja el atrasado 3 veces por semana.', 'Haz bloques de 6 a 8 semanas.'], 'Especializar cinco músculos.', 'Terminaste un bloque de especialización con medidas.', ['enfoque', 'funciones']),
  L(11, 'Avanzado por funciones', 'Más de 5 años, quieres cubrir cada acción articular', 3, 'nicho', 'nicho', ['Una acción, un ejercicio, de 1 a 3 series.', 'Montajes estables que permitan ir al fallo.', 'Prioriza lo que ningún compuesto cubre.'], 'Llenar la sesión de variantes de lo mismo.', 'Tu semana cubre las funciones que elegiste.', ['nicho', 'funciones']),
  L(12, 'Avanzado por regiones', 'Más de 5 años, afinas partes de un mismo músculo', 3, 'nicho', 'nicho', ['Usa los sesgos regionales que sí se midieron: recto femoral, sóleo, tríceps largo.', 'Trata los demás como apuesta.', 'Fotos con la misma luz cada 8 semanas.'], 'Confundir electromiografía con crecimiento.', 'Distingues un sesgo medido de uno teórico.', ['nicho', 'estudios']),
  L(13, 'Avanzado en músculos accesorios', 'Entrenas también cuello, tibial, manguito o rotadores de cadera', 3, 'nicho', 'nicho', ['Agrega un músculo pequeño por bloque.', 'Empieza con la mitad de la carga que crees poder.', 'Deja lo pequeño para el final o en su propia sesión.'], 'Quitarle recuperación a lo grande.', 'Tu músculo pequeño subió de carga 8 semanas.', ['enfoque/cuello', 'nicho']),
  L(14, 'Cerca de tu techo', 'Más de 8 años, ganas poco y muy lento', 3, 'nicho', 'nicho', ['Mantén con cerca de un tercio de las series lo que ya lograste.', 'Usa los bloques para un solo objetivo.', 'Cuida articulaciones y sueño.'], 'Doblar el volumen por desesperación.', 'Aceptas medir en semestres.', ['recientes', 'enfoque']),
  L(15, 'Experimentador', 'Más de 8 años, registras todo y pones a prueba ideas', 3, 'nicho', 'nicho', ['Escribe la hipótesis antes de empezar.', 'Cambia una variable y deja la otra pierna o brazo como control.', 'Decide antes qué resultado te haría abandonar la idea.'], 'Sacar conclusiones de una persona para todos.', 'No hay siguiente: repite con otra pregunta.', ['nicho/no-verificadas', 'estudios']),
];
const QUESTIONS = [
  ['t', '¿Cuánto llevas entrenando en serio?', ['Voy empezando', '1 a 3 meses', '3 a 6 meses', '6 a 12 meses', '1 a 2 años', '2 a 3 años', '3 a 5 años', '5 a 8 años', 'Más de 8 años']],
  ['r', '¿Cada cuánto logras subir peso o reps?', ['Casi cada semana', 'Cada pocas semanas', 'Cada varios meses']],
  ['g', '¿Anotas tus series?', ['No', 'A veces', 'Siempre']],
  ['m', '¿Cómo eliges tus ejercicios?', ['Los que me recomiendan', 'Por el músculo que trabajan', 'Por la función y el montaje']],
  ['n', '¿Qué quieres ver primero?', ['Lo básico que funciona', 'Lo técnico', 'Lo más específico']],
];
const DEFAULTS = {t: 0, r: 1, g: 0, m: 0, n: 0};
/* el tiempo pone la base; registro, forma de elegir y ritmo de avance la mueven. Quien aún sube cada semana no necesita una etapa avanzada */
function place(a){
  a = Object.assign({}, DEFAULTS, a || {}); const t = Math.max(0, Math.min(8, +a.t || 0));
  let s = [1, 2, 3, 4, 5, 7, 8, 11, 13][t];
  if(t === 4 && +a.r === 2) s = 6;
  if(t >= 5) s += (+a.g === 2 ? 1 : 0) + (+a.m === 2 ? 1 : 0);
  if(t === 6 && +a.n === 2) s = Math.max(s, 10);
  if(t >= 7 && +a.n === 2) s = Math.max(s, 12);
  if(t >= 5 && +a.r === 0) s = Math.min(s, 9);
  if(t < 8) s = Math.min(s, [1, 2, 3, 4, 6, 8, 10, 13][t]);
  return STAGES[Math.max(1, Math.min(15, s)) - 1];
}
/* si registra en Astra, la fecha de su primera sesión responde la primera pregunta (como mínimo: pudo entrenar antes) */
function timeFrom(dates, today){
  const d = (dates || []).map(x => +new Date(x)).filter(x => x > 0); if(d.length < 6) return 0;
  const months = ((today ? +new Date(today) : Date.now()) - Math.min(...d)) / 2629800000;
  return months < 1 ? 0 : months < 3 ? 1 : months < 6 ? 2 : months < 12 ? 3 : months < 24 ? 4 : months < 36 ? 5 : months < 60 ? 6 : months < 96 ? 7 : 8;
}
/* qué se muestra primero en el inicio, según el tipo de contenido de la etapa */
const FEED = {
  base: [['programa', 'Entrenar', 'Tu semana, con series y descansos'], ['aprender', 'Aprender los 12 básicos', 'En orden, con video y pasos'], ['maquinas', '¿Qué máquina es esta?', 'Búscala o tómale foto'], ['coach', 'Resolver una duda', 'Respuestas con números y fuentes']],
  medio: [['programa', 'Entrenar', 'Tu semana, con series y descansos'], ['enfoque', 'Rutina por músculo', 'Eliges qué y sale en un toque'], ['nicho', 'Guías de biomecánica', 'Estudios aplicados y sus límites'], ['disena', 'Diseñar una rutina', 'La armas tú y el motor la revisa'], ['maquinas', 'Máquinas de tu gym', 'Marca las que tienes'], ['funciones', 'Mapa de funciones', 'Qué hace cada músculo y con qué']],
  nicho: [['nicho', 'Guías de biomecánica', 'Estudios aplicados y sus límites'], ['enfoque', 'Rutina por músculo', 'Cuello, tibial, lo que quieras'], ['programa', 'Entrenar', 'Tu semana, con series y descansos'], ['funciones', 'Mapa de funciones', 'Cada acción y su evidencia'], ['disena', 'Diseñar una rutina', 'La armas tú y el motor la revisa'], ['maquinas', 'Máquinas de tu gym', 'Marca las que tienes']],
};
const of = id => STAGES[id - 1] || null;
root.SBLEtapas = {STAGES, QUESTIONS, DEFAULTS, FEED, place, timeFrom, of};
})(typeof window !== 'undefined' ? window : globalThis);
