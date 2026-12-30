/* Empieza aquí: de 6 respuestas sale un perfil para el motor, las primeras 4 semanas y qué aprender después.
   Todo es práctica alineada con las fichas de AstraTree; cada paso enlaza a su tema, donde están el nivel de evidencia y las fuentes. */
(function(root){ 'use strict';
const LEVELS = [
  {id: 0, name: 'Nunca he entrenado, o menos de 6 meses', short: 'Desde cero', goal: 'Aprender los movimientos y crear el hábito. Con poco volumen ya creces.', maxDays: 4, next: ['Aprende los 12 básicos', 'aprender'],
    weeks: [
      ['Semana 1 · Conoce los movimientos', ['Haz las sesiones con peso ligero: debes sentir que te sobran unas 4 reps.', 'Mira el video y los 5 pasos de cada ejercicio antes de hacerlo.', 'Anota peso y reps de cada serie.']],
      ['Semana 2 · Repite y ajusta', ['Usa los mismos ejercicios: repetirlos es lo que enseña la técnica.', 'Sube un poco el peso donde te sobraron más de 4 reps.', 'Descansa 2–3 min en los ejercicios grandes y 1–2 en los chicos.']],
      ['Semana 3 · Acércate al esfuerzo', ['Termina cada serie cuando te sobren 2–3 reps.', 'Baja el peso en 2 segundos en todas las reps.', 'Come proteína en cada comida.']],
      ['Semana 4 · Empieza a progresar', ['Cuando completes el máximo de reps en todas las series, sube el peso lo mínimo posible.', 'Compara tus notas con la semana 1: ese es tu avance.', 'Sigue con la misma rutina 4–8 semanas más.']]]},
  {id: 1, name: 'Entreno desde hace 6 meses a 2 años', short: 'Con bases', goal: 'Progresar con orden: esfuerzo real, volumen suficiente y registro.', maxDays: 6, next: ['Entiende el volumen', 'tronco/volumen'],
    weeks: [
      ['Semana 1 · Tu punto de partida', ['Haz el plan con pesos que dejen 2–3 reps de reserva.', 'Anota todas las series.', 'Graba una serie de tus dos ejercicios más pesados.']],
      ['Semana 2 · Calibra el esfuerzo', ['Lleva una serie de máquina al fallo para saber cómo se siente.', 'Compara cuántas reps creías tener con las que hiciste.', 'Baja controlado y usa el rango completo.']],
      ['Semana 3 · Suma', ['Agrega 1 rep o el mínimo de peso donde puedas.', 'Termina los ejercicios chicos con 0–2 reps de reserva.', 'Revisa que cada músculo aparezca 2 veces por semana.']],
      ['Semana 4 · Revisa', ['Mira qué ejercicios subieron y cuáles no.', 'Cambia solo lo que duele o lleva semanas igual.', 'Si llegas muy cansado, haz una semana ligera.']]]},
  {id: 2, name: 'Entreno desde hace 2 a 5 años', short: 'Intermedio', goal: 'Ajustar volumen y ejercicios a tu respuesta, no a la moda.', maxDays: 6, next: ['Evalúa tu rutina actual', 'evaluador'],
    weeks: [
      ['Semana 1 · Línea base', ['Registra peso, reps y reps en reserva de cada serie.', 'Elige un músculo prioritario, no tres.', 'Mide ese músculo y tu peso corporal.']],
      ['Semana 2 · Calidad', ['Pon pausa en la parte estirada de los ejercicios chicos.', 'Lleva los aislamientos a 0–1 reps de reserva.', 'Mantén los compuestos a 1–2.']],
      ['Semana 3 · Volumen', ['Suma 1 serie semanal a tu músculo prioritario si progresas.', 'No subas todos los músculos a la vez.', 'Cuida el sueño: 7–9 horas.']],
      ['Semana 4 · Decide con datos', ['Compara tus marcas con la semana 1.', 'Mantén lo que progresa y ajusta lo estancado.', 'Planea tu descarga para la semana 5 a 8, según tu fatiga.']]]},
  {id: 3, name: 'Entreno desde hace más de 5 años', short: 'Avanzado', goal: 'Especializar, medir y cambiar una variable a la vez.', maxDays: 6, next: ['Abre el nivel técnico', 'tecnico'],
    weeks: [
      ['Semana 1 · Hipótesis', ['Escribe qué músculo quieres mejorar y con qué cambio.', 'Fija el resto en volumen de mantenimiento si hace falta recuperar.', 'Mide: perímetro, foto y 2 ejercicios de referencia.']],
      ['Semana 2 · Ejecución', ['Repite montaje, rango y tempo exactos.', 'Usa técnicas de intensidad solo en la última serie de aislamientos.', 'Registra reps en reserva por serie.']],
      ['Semana 3 · Carga', ['Sube volumen solo en el músculo especializado.', 'Vigila rendimiento, sueño y dolor articular.', 'No cambies otra variable todavía.']],
      ['Semana 4 · Lectura', ['Compara la tendencia, no un solo día.', 'Completa 6–8 semanas antes de concluir.', 'Descarga cuando el rendimiento caiga en varias sesiones.']]]},
];
const GOALS = {hipertrofia: 'Ganar músculo', mixto: 'Músculo y fuerza', fuerza: 'Ser más fuerte', salud: 'Salud y verme mejor'};
const DEFAULTS = {level: 0, goal: 'hipertrofia', days: 3, minutes: 60, equip: 'gym', pain: ''};
/* perfil para SBLEngine.generate; respeta las claves del perfil guardado que no se preguntan aquí */
function profile(a, base){
  a = Object.assign({}, DEFAULTS, a || {}); const L = LEVELS[+a.level] || LEVELS[0], novice = L.id === 0;
  const days = Math.min(L.maxDays, Math.max(2, +a.days || 3)), health = a.goal === 'salud';
  const defaults = {school: 'sbl', prefer: 'maquinas', rep: 'sbl', warm: '1', vol: 'mav', rirm: 'std'};
  const split = base && +base.days === days ? {} : {split: '', mysplit: ''};
  return Object.assign(defaults, base || {}, split, {level: L.id, days, goal: health ? 'hipertrofia' : GOALS[a.goal] ? a.goal : 'hipertrofia', minutes: +a.minutes || 60, equip: a.equip === 'casa' ? 'casa' : 'gym', pain: String(a.pain || '')},
    health ? {vol: 'mev'} : {}, novice ? {rirm: 'cons', tech: '', ss: '', prio: '', prio2: ''} : {});
}
/* Las respuestas de Empieza y la etapa de lectura se conservan aparte del plan aceptado. */
const active = p => LEVELS[+p.level] || LEVELS[0];
function proposal(p, stage){ return Object.assign({}, p, {level: stage.level, lens: stage.lens}); }
root.SBLStart = {active, proposal, LEVELS, GOALS, DEFAULTS, profile};
})(typeof window !== 'undefined' ? window : globalThis);
