/* AstraTree · capa visual: estudios con números, gráficas y plan maestro de 34 pasos.
   Extiende window.SBL (data.js) sin tocarlo. Los números de CHARTS son los publicados por cada estudio;
   donde el estudio solo da dirección (no cifras) la gráfica lo dice y no inventa valores. */
'use strict';
(() => {
const S = window.SBL; if(!S) return;
const pm = q => 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(q);
Object.assign(S.SOURCES, {
  kinoshita2023: {t: 'Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training', a: 'Kinoshita, Maeo, Kobayashi, et al.', y: 2023, j: 'Front Physiol 14:1272106', tema: 'ejercicios', url: 'https://pubmed.ncbi.nlm.nih.gov/38156065/', pob: '14 adultos sin entrenar, 12 semanas, resonancia', res: 'De pie creció más el gastrocnemio y el tríceps sural completo (5.6 frente a 2.1 %); el sóleo, similar.', uso: 'Pantorrilla con la rodilla extendida.'},
  kikuchi2017: {t: 'Low-load bench press and push-up induce similar muscle hypertrophy and strength gain', a: 'Kikuchi, Nakazato', y: 2017, j: 'J Exerc Sci Fit', pmid: '29541130', doi: '10.1016/j.jesf.2017.06.003', url: 'https://pubmed.ncbi.nlm.nih.gov/29541130/'},
  pedrosa2025curl: {t: 'Distinct muscle growth and strength adaptations after preacher and incline biceps curls', a: 'Kassiano et al.', y: 2025, j: 'Int J Sports Med', pmid: '39809454', doi: '10.1055/a-2517-0509', url: 'https://pubmed.ncbi.nlm.nih.gov/39809454/'},
  regional2023: {t: 'Regional Hypertrophy: The Effect of Exercises at Long and Short Muscle Lengths in Recreationally Trained Women', a: 'Zabaleta-Korta et al.', y: 2023, j: 'J Hum Kinet', pmid: '37559762', doi: '10.5114/jhk/163561', url: 'https://pubmed.ncbi.nlm.nih.gov/37559762/'},
  legext2024: {t: 'The effects of hip flexion angle on quadriceps femoris muscle hypertrophy in the leg extension exercise', a: 'Larsen et al.', y: 2025, j: 'J Sports Sci', pmid: '39699974', doi: '10.1080/02640414.2024.2444713', url: 'https://doi.org/10.1080/02640414.2024.2444713', online: '2024-12-19'},
  halperin2022: {t: 'Accuracy in Predicting Repetitions to Task Failure in Resistance Exercise: A Scoping Review and Exploratory Meta-analysis', a: 'Halperin, Malleron, Horowitz, et al.', y: 2022, j: 'Sports Med', pmid: '34542869', doi: '10.1007/s40279-021-01559-x', url: 'https://pubmed.ncbi.nlm.nih.gov/34542869/', online: '2021-09-20'},
});

/* ---- Gráficas con datos publicados ---- */
const CHARTS = [
  {id: 'g-volumen', title: 'Más series semanales → más músculo (con rendimientos decrecientes)', kind: 'bars', unit: '% de crecimiento', ev: 'A', src: ['schoenfeld2017vol', 'pelland2025'],
    data: [['< 5 series/sem', 5.4], ['5–9 series/sem', 6.6], ['10+ series/sem', 9.8]],
    read: 'Metaanálisis de 15 estudios: cada serie extra suma, pero cada vez menos. Pelland 2025 (67 estudios) confirma la curva: el crecimiento sigue subiendo más allá de 10 series, la fuerza se aplana antes.', so: 'Empieza en ~10 series por músculo y sube de 2 en 2 solo si dejas de progresar y te recuperas.'},
  {id: 'g-sentadilla', title: 'Sentadilla profunda vs media: dónde crece (Kubo 2019, RM)', kind: 'pairs', unit: '% de volumen muscular', ev: 'B', src: ['kubo2019'], legend: ['Completa (140°)', 'Media (90°)'],
    data: [['Glúteo mayor', 6.7, 2.2], ['Aductores', 6.2, 2.7], ['Cuádriceps', 4.9, 4.6], ['Isquios', 0, 0]],
    read: '17 hombres, 10 semanas. Con más profundidad, el glúteo creció unas 3 veces más y los aductores unas 2.3. El cuádriceps creció parecido. En isquios no se detectó un cambio claro: el 0 marca eso, no un cero medido.', so: 'Baja hasta donde controles. Para isquios necesitas curl femoral o bisagra: la sentadilla no basta.'},
  {id: 'g-femoral', title: 'Curl femoral sentado vs acostado (Maeo 2021, RM)', kind: 'pairs', unit: '% de volumen muscular', ev: 'B', src: ['maeo2021'], legend: ['Sentado (cadera flexionada)', 'Acostado'],
    data: [['Isquios completos', 14, 9], ['Monoarticular (bíceps corto)', 10, 9]],
    read: '20 adultos, 12 semanas, una pierna en cada máquina (diseño intra-sujeto). La diferencia viene de los biarticulares, que se estiran más con la cadera flexionada.', so: 'Elige el curl sentado como curl principal; el acostado queda como variante.'},
  {id: 'g-pantorrilla', title: 'Talones de pie vs sentado (Kinoshita 2023, RM)', kind: 'pairs', unit: '% de volumen muscular', ev: 'B', src: ['kinoshita2023'], legend: ['De pie (rodilla recta)', 'Sentado (rodilla 90°)'],
    data: [['Gemelo lateral', 12.4, 1.7], ['Gemelo medial', 9.2, 0.6], ['Sóleo', 2.1, 2.9], ['Tríceps sural total', 5.6, 2.1]],
    read: '14 adultos, 12 semanas, 5×10 dos veces por semana. Sentado, el gemelo casi no creció (no significativo); el sóleo creció igual en las dos.', so: 'Base de pie; sentado solo como extra para sóleo.'},
  {id: 'g-triceps', title: 'Tríceps sobre la cabeza vs pushdown (Maeo 2023, RM)', kind: 'ratio', unit: 'veces más crecimiento', ev: 'B', src: ['maeo2023'],
    data: [['Cabeza larga', 1.5], ['Cabezas lateral + medial', 1.4]],
    read: 'Mismo volumen, 12 semanas, brazo de cada lado. Sobre la cabeza creció más en todas las cabezas, aunque se levantó menos peso.', so: 'Tu primer ejercicio de tríceps va con el brazo arriba.'},
  {id: 'g-sueno', title: 'Una noche sin dormir frena la síntesis de proteína (Lamon 2021)', kind: 'bars', unit: '% de síntesis muscular vs dormir normal', ev: 'B', src: ['lamon2021'],
    data: [['Sueño normal', 100], ['Una noche sin dormir', 82]],
    read: 'Bajó 18 % la síntesis de proteína muscular, subió el cortisol y bajó la testosterona en una sola noche.', so: 'Dormir 7–9 h es parte del programa, no un extra.'},
  {id: 'g-fallo', title: 'Fallo vs 1–2 repeticiones en reserva', kind: 'note', ev: 'A', src: ['refalo2024', 'robinson2024'],
    data: [['Crecimiento', 'similar'], ['Fatiga', 'mayor al fallo'], ['Fuerza', 'sin relación con la cercanía']],
    read: 'Refalo 2024 (entrenados, 8 semanas): crecimiento similar al fallo y con 1–2 RIR. Robinson 2024 (metarregresión): el crecimiento sube al acercarse al fallo; la fuerza no depende de eso.', so: '0–2 RIR en aislados y máquinas; 1–3 en compuestos pesados.'},
  {id: 'g-carga', title: 'Cargas ligeras vs pesadas', kind: 'note', ev: 'A', src: ['schoenfeld2017load'],
    data: [['Crecimiento', 'igual (≥30 % 1RM, cerca del fallo)'], ['Fuerza máxima', 'mejor con pesado']],
    read: 'Metaanálisis: el crecimiento es similar entre rangos si llegas cerca del fallo; la fuerza 1RM mejora más con cargas altas.', so: 'Usa 5–30 repeticiones según el ejercicio; fuerza: 1–6.'},
  {id: 'g-rango', title: 'Parciales en estiramiento ≥ rango completo', kind: 'note', ev: 'B', src: ['wolf2023', 'pedrosa2022', 'kassiano2023'],
    data: [['Parcial largo vs completo', 'igual o algo mejor'], ['Parcial corto vs completo', 'peor']],
    read: 'Wolf 2023: el rango completo gana al parcial corto; el parcial en la parte larga empata o gana. Pedrosa 2022: más crecimiento distal del cuádriceps con parciales largos.', so: 'Rango completo por defecto; al final de la serie, parciales en la parte estirada.'},
];

/* ---- Plan maestro de 34 pasos ---- */
const P = (f, t, obj, como, met, tool, ev, src) => ({f, t, obj, como, met, tool, ev, src});
const PLAN = [
  P('Base', 'Define tu meta y tu punto de partida', 'Saber qué optimizas: músculo, fuerza o ambos.', 'Escribe una meta a 12 semanas. Mide peso, cintura, 3 fotos (frente, lado, espalda) y tus marcas en 4–6 ejercicios.', 'Registro inicial completo.', 'Astra: Medidas y fotos', 'D', []),
  P('Base', 'Calcula tu tiempo real', 'Que el programa quepa en tu semana.', 'Cuenta días y minutos que puedes sostener 3 meses, no los ideales. 3 días de 60 min ganan a 6 días que abandonas.', 'Días × minutos fijos.', 'AstraTree: Tu rutina', 'A', ['pelland2025']),
  P('Base', 'Elige el split por frecuencia', 'Entrenar cada músculo 2 veces por semana.', 'Con 2–3 días: cuerpo completo. 4 días: torso/pierna. 5–6: PPL o híbrido. La frecuencia importa poco si igualas volumen; úsala para repartir series.', 'Cada músculo aparece ≥2 días.', 'AstraTree: Frutos (splits)', 'A', ['pelland2025', 'schoenfeld2019freq']),
  P('Base', 'Fija el volumen inicial', 'Partir de una dosis eficaz y recuperable.', '10 series semanales por músculo grande; 6–8 para los que ya reciben trabajo indirecto (tríceps, bíceps, deltoide frontal).', 'Series/músculo/semana anotadas.', 'AstraTree: Evalúa una rutina', 'A', ['schoenfeld2017vol', 'pelland2025']),
  P('Base', 'Reparte series por sesión', 'Que cada serie sea de calidad.', 'Cuenta todas las series. Si baja la calidad, reparte el trabajo en otro día.', 'Revisa la fatiga.', 'AstraTree: Evalúa una rutina', 'B', ['remmert2025']),
  P('Selección', 'Escoge el primer ejercicio de cada cadena', 'Usar el mejor estímulo por músculo.', 'Abre "Cadenas": toma el #1 de cada músculo que puedas hacer en tu gimnasio. Está ordenado por tensión en estiramiento, curva, estabilidad y estudios.', '1 ejercicio top por músculo.', 'AstraTree: Cadenas', 'B', ['maeo2023', 'maeo2021', 'kinoshita2023']),
  P('Selección', 'Agrega un compuesto pesado por patrón', 'Cubrir empuje, jalón, rodilla y cadera con carga progresable.', 'Uno de cada: press (banca/inclinado), jalón o remo, sentadilla/hack/prensa, bisagra (rumano). Son la base de la fuerza.', '4 patrones cubiertos.', 'AstraTree: Cadenas', 'A', ['kubo2019']),
  P('Selección', 'Completa regiones con el segundo ejercicio', 'Crecimiento regional (proximal/distal, cabezas).', 'Bíceps: inclinado + predicador. Cuádriceps: sentadilla + extensión reclinada. Tríceps: sobre la cabeza + pushdown. Dorsal: jalón + remo.', 'Músculos grandes con 2 ángulos.', 'AstraTree: Ejercicios', 'B', ['pedrosa2025curl', 'legext2024']),
  P('Selección', 'Haz casi todo en máquinas y poleas', 'Más estabilidad = más tensión en el músculo objetivo y fallo seguro.', 'Este método entrena casi todo en máquinas y poleas: tensión constante, curva ajustada al estiramiento, sin límite de equilibrio y fallo sin riesgo. Deja el peso libre para lo que no tenga máquina o si compites en fuerza (banca, sentadilla, peso muerto).', '≥80 % de ejercicios en máquina o polea.', 'AstraTree: Cadenas · Frutos (prioriza máquinas)', 'B', ['haugen2023']),
  P('Selección', 'Revisa la curva de resistencia', 'Que la parte difícil caiga en el estiramiento.', 'Mira la curva de cada ejercicio en la biblioteca: "pesado abajo" es lo ideal para crecer. Si todo es "arriba", cambia uno.', '≥1 ejercicio "estirado" por músculo.', 'AstraTree: Ejercicios (curva)', 'B', ['wolf2023']),
  P('Selección', 'Ordena por prioridad', 'Lo importante, fresco.', 'El músculo que más quieres mejorar va primero en la sesión; el orden cambia lo que crece más.', 'Músculo prioridad = ejercicio 1.', 'Astra: reordenar', 'B', ['nunes2021order']),
  P('Ejecución', 'Aprende la técnica con la figura', 'Ejecutar sin dudas.', 'Mira la animación: posición inicial (sombra) y final (sólida), el músculo marcado y la flecha del movimiento. Lee la clave de técnica.', 'Puedes describir inicio, fin y clave.', 'AstraTree: Ejercicios · Astra: Ver ejecución', 'D', []),
  P('Ejecución', 'Controla la bajada', 'Tensión en la parte larga sin rebote.', 'Bajada de 2–3 s, pausa breve en el estiramiento, subida decidida. El tempo extremo no suma.', 'Ninguna repetición con rebote.', 'AstraTree: Ejercicios', 'B', ['schoenfeld2015tempo']),
  P('Ejecución', 'Usa el rango completo', 'Máximo estímulo por repetición.', 'Rango completo controlado; si al final ya no completas, haz parciales en la parte estirada.', 'Rango igual de la 1.ª a la última repetición.', 'AstraTree: Tronco · rango', 'B', ['wolf2023', 'pedrosa2022']),
  P('Ejecución', 'Calibra tu RIR', 'Saber cuánto te queda de verdad.', 'Una vez por ejercicio, lleva una serie al fallo y compara con lo que creías. La mayoría subestima lo que le queda.', 'Error de RIR ≤1.', 'Astra: RPE/RIR por serie', 'B', ['halperin2022']),
  P('Ejecución', 'Entrena cerca del fallo', 'La dosis que más crecimiento da por serie.', '0–2 RIR en aislados y máquinas; 1–3 en compuestos pesados. La última serie puede ir al fallo.', 'Media de RIR ≤2.', 'Astra: RPE', 'A', ['robinson2024', 'refalo2024']),
  P('Ejecución', 'Elige el rango de repeticiones', 'Estímulo igual con menos riesgo y fatiga.', '6–10 en compuestos, 8–15 en aislados, 12–20 en pantorrillas y laterales. Todo crece si llegas cerca del fallo.', 'Rango anotado por ejercicio.', 'AstraTree: Tablas maestras', 'A', ['schoenfeld2017load']),
  P('Ejecución', 'Descansa lo suficiente', 'Que la siguiente serie no pierda calidad.', '2–3 min en compuestos, 1–2 min en aislados. Para ahorrar tiempo, usa superseries de músculos antagonistas.', 'Rendimiento estable entre series.', 'Astra: temporizador', 'B', []),
  P('Ejecución', 'Calienta corto y específico', 'Rendir desde la primera serie efectiva.', '2–3 series de aproximación (50 %, 70 %, 85 %) solo en el primer ejercicio de cada patrón.', 'Calentamiento ≤8 min.', 'Astra: calentamiento', 'C', []),
  P('Progresión', 'Aplica doble progresión', 'Progresar sin adivinar.', 'Llega al techo del rango en todas las series → sube 2–5 % de carga y vuelve al piso del rango.', 'Carga o repeticiones suben cada 1–2 semanas.', 'Astra: sugerencia de carga', 'A', []),
  P('Progresión', 'Registra cada serie', 'Ver la progresión real, no la percibida.', 'Peso, repeticiones y RIR de cada serie. Sin registro no hay sobrecarga progresiva verificable.', '100 % de sesiones registradas.', 'Astra: Bitácora', 'D', []),
  P('Progresión', 'Revisa la semana', 'Detectar problemas en 5 minutos.', 'Cada domingo: series por músculo, marcas, sueño y cómo te sentiste.', 'Resumen semanal revisado.', 'Astra: resumen semanal', 'D', []),
  P('Progresión', 'Detecta estancamientos', 'Actuar antes de perder semanas.', 'Si un ejercicio no progresa en 3 sesiones: primero revisa sueño y comida; luego +1–2 series o cambia a la siguiente variante de la cadena.', 'Ningún ejercicio estancado >3 sesiones.', 'Astra: estancado · AstraTree: Cadenas', 'D', []),
  P('Progresión', 'Ajusta el volumen por respuesta', 'Encontrar tu dosis.', 'Si progresas y te recuperas: mantén. Si no progresas y te recuperas: +2 series. Si no te recuperas: −2 series.', 'Volumen ajustado cada 4–6 semanas.', 'AstraTree: Tronco · volumen', 'B', ['pelland2025']),
  P('Progresión', 'Descarga cuando haga falta', 'Disipar fatiga sin perder músculo.', 'Cada 6–10 semanas o al acumular fatiga: una semana con la mitad de series y 3–4 RIR.', 'Marcas iguales o mejores tras la descarga.', 'Astra: descarga', 'C', []),
  P('Recuperación', 'Duerme 7–9 horas', 'Proteger la síntesis de proteína.', 'Horario fijo, cuarto oscuro y fresco, sin pantallas 30 min antes. Una noche mala resta ~18 % de síntesis.', 'Promedio ≥7 h.', 'Astra: sueño', 'B', ['lamon2021']),
  P('Recuperación', 'Come proteína suficiente', 'El material para construir.', window.SBL.proteinText('ganar'), 'g/kg diarios cumplidos 6/7 días.', 'AstraTree: Calculadoras', 'A', ['morton2018', 'trommelen2023']),
  P('Recuperación', 'Ajusta las calorías a la meta', 'Crecer sin grasa extra o perder grasa sin músculo.', 'Volumen: +5–10 % de mantenimiento (~0,25–0,5 % de peso/semana). Definición: ejemplo de 10–15 % menos con un máximo práctico de 500 kcal.', 'Cambio de peso dentro del rango.', 'AstraTree: Calculadoras', 'B', []),
  P('Recuperación', 'Toma creatina', 'El suplemento con más evidencia.', '3–5 g de monohidrato al día, a cualquier hora, sin carga.', 'Toma diaria.', 'AstraTree: Nutrición', 'A', []),
  P('Recuperación', 'Gestiona el cardio', 'Salud sin interferir.', 'Cardio moderado separado de pierna por ≥6 h o en otro día; prefiere bici a correr si te preocupa la interferencia.', '2–3 sesiones de cardio sin bajar marcas.', 'AstraTree: Recuperación', 'B', []),
  P('Ajuste fino', 'Revisa medidas cada 4 semanas', 'Saber si crece lo que buscas.', 'Mismas condiciones: perímetros, peso medio semanal y fotos. Compara contra el registro inicial.', 'Medidas en tendencia correcta.', 'Astra: Medidas', 'D', []),
  P('Ajuste fino', 'Especializa un músculo rezagado', 'Llevar atrás lo que se queda.', '4–8 semanas: +4–6 series para ese músculo, primero en la sesión; quita volumen de los que ya van bien.', 'Medida del músculo sube.', 'AstraTree: Músculos', 'C', []),
  P('Ajuste fino', 'Rota variantes con criterio', 'Variedad sin perder progreso.', 'Cambia como máximo 1–2 ejercicios por bloque y a la variante vecina de la cadena; mantén los compuestos.', 'Marcas comparables tras el cambio.', 'AstraTree: Cadenas · Astra: cambiar', 'C', []),
  P('Ajuste fino', 'Repite el ciclo con datos', 'Mejorar cada bloque.', 'Cada 12 semanas: repite el paso 1, compara y genera la siguiente rutina con lo aprendido.', 'Bloque nuevo con cambios justificados.', 'Astra + AstraTree', 'D', []),
];

Object.assign(S, {CHARTS, PLAN});
})();
