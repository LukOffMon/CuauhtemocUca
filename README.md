# CuauhtemocUca

## Mi Horario Escolar (v4)

App web de un solo archivo, sin servidor, que se usa directo desde GitHub Pages:
**https://lukoffmon.github.io/CuauhtemocUca/Mi%20Horario%20Escolar.html**

- `Mi Horario Escolar.html` — la app completa (horario, exámenes, tareas de Moodle/ALEKS, estudio, herramientas).
- `mi-horario-sw.js`, `mi-horario.webmanifest`, `mi-horario-icon*` — permiten instalarla como app y abrirla sin internet.

Los datos se guardan en el navegador de cada dispositivo. Para pasarlos a otro: Ajustes → *Pasar a otro dispositivo* (enlace o QR, opcionalmente con contraseña) o un respaldo `.json` (también cifrado).

Para actualizar el horario, edita los bloques `SEED_CLASSES`, `SEED_EXAMS`, `SEED_PERIODS` y `SEED_TASKS` al inicio del script: los cambios llegan solos a la app sin borrar lo que el alumno editó desde ella.

## Ecología · Expedición al Jardín Botánico UAA

`ecologia/index.html`: reporte en conjunto (Luka Santiago Macías Lara y Mauricio Alférez Herrera) de la expedición del 28 de octubre de 2026, con animación de entrada (maceta, gota y planta). Mobile first.
**https://lukoffmon.github.io/CuauhtemocUca/ecologia/**

- `ecologia/img/`: fotos del recorrido, de la Colección Zoológica y de los frijoles, reducidas para el celular.
- Los reportes individuales van en el PDF que se entrega aparte; ese PDF enlaza a esta página.

## Fotografía · «Lo que no posa»

`fotografia/index.html`: museo virtual con las 3 mejores fotografías del semestre (proyecto integrador de Fotografía). Puertas de entrada animadas, una sala por obra con luz que se enciende al llegar, cédula museográfica completa (ficha técnica, texto curatorial, análisis, opinión del curador), visor con acercamiento, audioguía y tienda con descargas.
**https://lukoffmon.github.io/CuauhtemocUca/fotografia/**

- `fotografia/descargas/`: los archivos originales, sin volver a comprimir, más un ZIP con las tres.
- `fotografia/img/`: copias para web (1600 px, ya giradas).
- Textos de cada obra: arreglo `OBRAS` en el script de `index.html`.

## Cálculo Diferencial · Guía del examen final 27-1

`calculo/`: guía interactiva para dominar el examen final en 3 días.
**https://lukoffmon.github.io/CuauhtemocUca/calculo/**

- 12 temas y los 45 problemas de la guía, resueltos paso a paso (se destapan uno por uno y la gráfica se anima con cada paso).
- 57 videos narrados con subtítulos: uno por tema (`videos/t01`–`t12`) y uno por problema (`videos/p01`–`p45`).
- Plan de 3 días, progreso por problema (solo / con ayuda / no me salió), exploradores interactivos por tema, simulacro con ejercicios nuevos y calificación, formulario imprimible, errores típicos y estrategia del día del examen.
- Contenido en `data-problemas.js` y `data-temas.js`: de ahí salen la guía y los videos.
- Volver a producir los videos: `cd calculo/produccion && node render.js all` (Playwright, ffmpeg, `espeak-ng` + `mbrola-mx2`). `node render.js p05 t02` produce solo esos.
- KaTeX 0.16.11 (MIT) en `vendor/katex/`. Fuentes Archivo y JetBrains Mono (OFL) en `fonts/`.

## Playlist → MP3

`playlist-mp3/`: página para convertir una playlist de YouTube a MP3 en un ZIP. Corre en tu computadora (`python3 server.py`); ver `playlist-mp3/README.md`.

## Astra Hik's

`astra-hiks/index.html`: bitácora de entrenamiento (ejercicios, series, peso en kg, lb, placas o indf). Sin cuentas: todo se guarda en el dispositivo.
**https://lukoffmon.github.io/CuauhtemocUca/astra-hiks/**

- Rutinas base: viene con **full Body x3**; al empezarla carga tus últimos números de cada ejercicio. Se pueden crear, editar, exportar y pegar rutinas.
- Notas por ejercicio (UNI, altura H12, agarre…), siempre visibles y copiadas a cada sesión.
- Retro al terminar cada sesión (mejoró / igual / bajó) y resumen de la semana contra la anterior.
- PDF detallado por sesión con retro y calendario del mes (asistencia y duración).
- Archivo `.hiks` (texto simple) para exportar, editar fuera y volver a importar; también acepta pegar listas tipo "• Ejercicio / 143Lb x 8".
- Récords personales en la retro y en el PDF; pestaña *Progreso* con la evolución de cada ejercicio.
- En el celular, el PDF y los `.hiks` se abren en *Compartir* (Archivos, WhatsApp, Drive…). Borrar se puede deshacer.
- Animación de entrada (nebulosa) solo al abrir la app.
- **3.3**: la Bitácora y el Perfil abren ~40× más rápido con mucho historial (caché por dibujado e índice por ejercicio), Bitácora paginada, revisión de integridad de datos, registro de errores, aviso de espacio lleno y mejoras de accesibilidad.
- **3.2**: plantillas verificadas (full body semi-maximalista y minimalista), análisis SBL de cada rutina, técnica por ejercicio, cambiar ejercicio, calentamiento automático, discos, aviso de estancamiento y de descarga, mesociclo, volumen de 4 semanas y medidas corporales.
- **3.1 · Rutina SBL**: asistente que usa el motor de SBL~Tree (`sbl-tree/engine.js`, también guardado para usarse sin internet) para calcular el volumen por músculo y el RIR según experiencia, edad, sueño, estrés y dieta, y crear las rutinas de un split ya hecho (2 a 6 días). Se agregan aparte de la rutina base full Body, que no se toca. La semana muestra el volumen por músculo contra tu objetivo.
- **3.0**: lo que cambias en una sesión (orden, nombres, notas, ejercicios nuevos o quitados) se guarda en su rutina al terminar; "Saltar hoy" deja el ejercicio en la rutina. Las ventanas abiertas ya no se pisan entre sí, hay una segunda copia en IndexedDB con copias diarias, papelera de 30 días y respaldo completo `.json`. Además: descanso automático, tipos de serie (`[c]`, `[d]`, `[f]` en el `.hiks`), 1RM, detalle y récords por ejercicio, CSV, meta semanal y racha, peso corporal, tema automático, y un parche de interfaz (desplazamiento exacto al siguiente ejercicio, botón Atrás del teléfono, hojas que se cierran deslizando). La lista completa está en Perfil → *Novedades* (`NEWS` en `index.html`).
- Funciona sin internet: abre desde la copia guardada y se actualiza sola cuando hay conexión. Al publicar cambios, sube `VERSION` en `sw.js` y el `?v=` de los scripts en `index.html` (evita que el navegador mezcle archivos viejos y nuevos).
- `vendor/jspdf.umd.min.js` es jsPDF 2.5.1 (MIT). `fonts/` son Big Shoulders Display, Archivo y JetBrains Mono (OFL), guardadas localmente.

## ArticFit

`articfit/`: calculadora de macros, creador de dietas y biblioteca de recetas y alimentos. Mobile first, funciona sin internet.
**https://lukoffmon.github.io/CuauhtemocUca/articfit/**

- **Registrar comida** describiéndola en español («2 huevos con 1 tortilla y media taza de frijoles»), con **foto + descripción**, buscando en 170 alimentos, por código de barras (Open Food Facts), con recetas o de forma rápida. Las fotos se guardan solo en el teléfono (≈100 KB).
- **Calculadora**: Mifflin-St Jeor o Katch-McArdle, gasto con **pasos** (podómetro del teléfono, atajo de iPhone que manda los pasos de Salud con `#pasos=N`, o a mano) y **entrenamientos de Astra** (duración × MET), proteína por kg, dietas balanceada, alta en carbohidratos, baja y cetogénica, y gasto adaptativo con tu peso después de 14 días.
- **Plan**: dietas de 1 o 7 días con 57 recetas que cuadran tus macros (ajuste medio ≈ 93/100), filtros vegetariana, vegana, sin gluten, sin lactosa, keto y exclusiones, y lista del súper.
- **100 ideas** (`articfit/ideas.js`) con las que ya están hechas.
- Motor: `articfit/engine.js` (pruebas: `node --test articfit/tests/engine.test.mjs`), e2e: `node articfit/tests/e2e.js`.

## Cuenta compartida (Astra, SBL~Tree y ArticFit)

`cuenta/cuenta.js`: una cuenta para las tres apps en Supabase, **sin correo**: usuario + contraseña, y recuperación con **3 preguntas de seguridad**. Las contraseñas y respuestas se guardan con bcrypt; las tablas `cu_*` no son accesibles desde el navegador (todo pasa por funciones RPC que validan un token de sesión). Límite de intentos (8 por 15 min al entrar, 5 por hora al recuperar). Los datos de cada app se suben **comprimidos con gzip** (≈ 17 % del tamaño) en una fila por app, solo cuando cambian, y si cambian en dos dispositivos se pregunta cuál conservar.

## SBL~Tree

`sbl-tree/`: guía de *science based lifting* (hipertrofia y fuerza) ordenada como un árbol: raíz (principios), tronco (variables: volumen, fallo, carga, rango de movimiento, descanso…), nutrición, fuerza, ramas (guía por músculo), hojas (glosario de nicho, como la Keenan flap), mitos y frutos (generador de rutina). Mobile first.
**https://lukoffmon.github.io/CuauhtemocUca/sbl-tree/**

- Herramientas: evaluador de rutinas (pega cualquier rutina y ve volumen por músculo y huecos), biblioteca de ejercicios con técnica y alternativas, quiz, calculadoras (1RM, proteína, calorías, calentamiento, discos, carga por RIR, tiempo de sesión) y una hoja de ruta con 200 mejoras (`ROADMAP` en `data.js`). Funciona sin internet (`sbl-tree/sw.js`).
- Fisiología (12 mecanismos) y ficha técnica en 21 temas: mecanismo, estudios con diseño, muestra y resultado numérico, limitaciones, protocolo y cómo medirlo.
- Mapa de funciones: cada músculo por sus acciones (pecho, deltoides, tríceps, bíceps, antebrazo, abdomen, serrato, manguito rotador, trapecio, cuello) con el ejercicio de cada una y un veredicto verificado (correcto, con matiz, corregido), más el análisis del enfoque maximalista. El motor suma manguito rotador, serrato y cuello (el generador no los programa; el evaluador sí los cuenta) y llega a 179 ejercicios.
- **Parte visual** (`sbl-tree/figures.js`, sin dependencias): cada uno de los ejercicios tiene una figura animada (posición inicial y final, músculo marcado, flecha del movimiento y su equipo) y la curva de resistencia. *Cadenas* ordena los ejercicios de cada músculo de mejor a peor con sus variantes (puntaje por tipo, curva, estabilidad y estudios que los compararon: `score`/`chain` en el motor). *Gráficas* muestra los números publicados (Schoenfeld 2017, Kubo 2019, Maeo 2021 y 2023, Kinoshita 2023, Lamon 2021…) y *Plan 34 pasos* el plan maestro con progreso guardado (`sbl-tree/visual.js`). Astra abre la misma figura con *Ver ejecución*. Los ejercicios que existen en Free Exercise DB (dominio público) muestran sus fotos reales de inicio y final (`sbl-tree/photos.js`, `sbl-tree/img/ex/`); los demás conservan la figura marcada como «Ilustración probable» (v2: volumen, profundidad, músculo resaltado y tempo SBL animado). Las fotos se revisaron una por una contra el ejercicio SBL real: se quitaron las que mostraban otra variante (Kelso shrug, versiones a una mano o a una pierna con foto a dos, búlgara sin pie elevado). **Videos de TikTok** (`sbl-tree/tiktok.js`): cada ejercicio con un buen video de la comunidad science based lifting muestra *Ver video* en la biblioteca y en *Ver ejecución* de Astra. Solo se guarda el enlace: se reproduce con el reproductor oficial de TikTok y el crédito del creador, no carga nada de TikTok hasta tocarlo, y sin internet queda la foto o la figura. **Biblioteca 2** (`sbl-tree/exinfo.js`, compartido con Astra): nombre en inglés y jerga de cada ejercicio (busca "mariposa", "lat pulldown" o "Kelsos"), recomendación de reps, descanso, RIR y altura de polea por tipo de ejercicio con su nivel de evidencia, y apodos de Astra ligados a su ejercicio SBL. SBL~Tree lee la bitácora de Astra del mismo navegador: muestra tus sesiones, mejor marca y 1RM estimado en cada ficha y filtra por «ya hechos» o «nunca hechos». También: favoritos y Compartir por ejercicio, vista compacta, alternativas para casa, ejercicios en el buscador global y la sección *Comunidad SBL* (15 posturas de creadores de TikTok contrastadas con los estudios). Astra muestra los músculos sin series directas en 7 días. Pruebas: `node --test sbl-tree/tests/engine.test.mjs`, `node sbl-tree/tests/e2e.js` y `node astra-hiks/tests/e2e.js` (estas dos con Playwright). Los dos sitios están conectados: botón Astra en SBL~Tree y SBL~Tree en Astra; `../astra-hiks/?add=Nombre` agrega un ejercicio a la sesión. *450 ideas* (`sbl-tree/ideas.js`) lista 225 mejoras por producto con las que ya están hechas.
- **Ficha de ejercicio** (`sbl-tree/exinfo.js`): nombre en inglés y jerga, reps/descanso/RIR por tipo, y 3 errores comunes según el patrón de movimiento. Las figuras tienen pausa y velocidad (0,5×, 1×, 2×). En Astra, el descanso «Auto» usa 2:30 en compuestos, 2:00 en estirados y 1:30 en aislados. Mientras corre el descanso, la barra de abajo muestra la clave de técnica del ejercicio. La sección *Comparar ejercicios* pone dos ejercicios lado a lado con su veredicto.
- **Dificultad técnica y notas propias**: cada ejercicio tiene dificultad técnica 1–3 (fácil, media, alta) en su ficha, en Comparar y en Ver ejecución de Astra. La calculadora de 1RM compara 6 fórmulas (Epley, Brzycki, Lombardi, Mayhew, O'Conner, Wathan). En Astra escribes tu nota de técnica por ejercicio y sale en cada sesión como «Tu nota».
- **Creadores SBL · homenaje** (`sbl-tree/creators.js`, expedientes en `sbl-tree/creadores/`): los 14 mayores exponentes del SBL en TikTok con su perfil, su escuela y sus principios con nivel de evidencia. El generador de rutinas tiene escuelas inspiradas en ellos (minimalista, FBEOD, anterior/posterior, maximalista, torso/pierna pesado, natural de competencia), no repite ejercicios en la semana, pone primero la prioridad y los compuestos, limita a ~8 series por músculo en una sesión y explica la doble progresión.
- **Enlaces** (`sbl-tree/studies.js`): 29 estudios nuevos y fichas (quiénes, resultado, qué cambia) para 44 estudios clave, filtrables por tema; los videos SBL por ejercicio y los perfiles de todos los creadores enlazados en un solo lugar.
- Pruebas: `node --test sbl-tree/tests/engine.test.mjs` (motor y datos, sin dependencias) y `node astra-hiks/tests/e2e.js` (Astra, requiere Playwright).
- [`ANALISIS-TECNICO.md`](ANALISIS-TECNICO.md): mediciones de rendimiento y 200 mejoras para cada proyecto (también en la sección *Análisis técnico* del sitio).
- `sbl-tree/engine.js` es el motor SBL compartido con Astra Hik's: biblioteca de ejercicios, 10 splits, cálculo individual de volumen y RIR, y el generador de rutinas.
- Secciones de *Claves de todo*, *Tablas maestras* y *Domina el entreno*; cada tema trae su clave, su resumen y su tabla.
- Todo el contenido está en `sbl-tree/data.js`: cada afirmación lleva su nivel de evidencia (A fuerte · B moderada · C emergente · D teoría/comunidad) y sus fuentes en `SOURCES`. Para actualizar, edita el texto, agrega la fuente y sube `UPDATED`.
- El generador de rutina exporta `.hiks` para importarlo en Astra Hik's como rutinas base.
- Sección *Para IA*: descarga toda la base como `sbl-tree.json` y un prompt maestro para que una IA diseñe o revise rutinas con esas reglas.
- Calculadoras: 1RM, proteína y calorías. Búsqueda en todo el árbol.

## Grey~Spell

`grey-spell/`: cursos de **francés, portugués (Brasil), sueco, ruso, alemán e inglés (EE. UU.)** para quien habla español de México, del cero a C2 en 4 años. La mascota es Grisou.
**https://lukoffmon.github.io/CuauhtemocUca/grey-spell/**

- Cada idioma: 48 unidades (una por mes, A1→C2) × 12 pasos × 50 lecciones = 28,800 lecciones. Certificación por nivel (30 preguntas, 85 %).
- Contenido en `data1.js`–`data3.js` (francés), `data-pt.js`, `data-sv.js`, `data-ru.js`, `data-de.js`, `data-en.js`: vocabulario, frases, guías de gramática, fonética, trampas y cultura.
- Alemán con los tres géneros (der/die/das) y su propio ejercicio; inglés que acepta contracciones en las dos formas (*I'm* = *I am*).
- `app.js`: conjugador francés (13 tiempos y tablas completas), modo riguroso, repetición espaciada, teclado cirílico y transliteración, voz y micrófono del navegador.
- Una mascota por curso con voz propia en español: Grisou (francés, gris con bigote), Verdinho (portugués), Blåbär (sueco), Misha (ruso), Brezel (alemán, sombrero alpino) y Sunny (inglés, audífonos). La app toma los colores del curso.
- Modos de juego: **Modo Mono** (todo se contesta tocando; la certificación sigue rigurosa), **Supervivencia** (3 vidas, la dificultad sube cada 6 aciertos), **Reto del día** (XP doble la primera vez), **Manos libres** (escucha y repite sin tocar), **Turbo de dominio** (una lección perfecta cuenta doble) y Contrarreloj.
- Estrategia de producto y negocio: [`grey-spell/ESTRATEGIA.md`](grey-spell/ESTRATEGIA.md).
- Recompensas: nivel de jugador, misiones diarias con cofres, postales por unidad (álbum), premios de racha y poses que se desbloquean por nivel.
- Stats con gráficas y una placa compartible (PNG). Íconos y banderas propios en SVG (`icons.js`).
- Instalable y sin conexión (`sw.js`, `manifest.webmanifest`, `icons/`). Al publicar cambios, sube `VERSION` en `sw.js` y el `?v=` de los scripts en `index.html` (evita que el navegador mezcle archivos viejos y nuevos).
- Todo se guarda en el navegador. Perfil → *Copiar respaldo* para pasarlo a otro dispositivo.
