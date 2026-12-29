# CuauhtemocUca

## Mi Horario Escolar (v5)

App web sin servidor que se usa directo desde GitHub Pages:
**https://lukoffmon.github.io/CuauhtemocUca/Mi%20Horario%20Escolar.html**

- `Mi Horario Escolar.html` — la app (horario, exámenes, tareas, estudio, herramientas). `mi-horario/extras.js` tiene lo nuevo de la 5: semestre, importar, conexiones y plan.
- `mi-horario/motor.js` — funciones puras: entiende frases, listas, horarios y `.ics`, y arma el plan de estudio.
- `mi-horario/estilos.css`, `*.woff2`, `qrcode.min.js` — estilos, letra e íconos propios; ya no depende de otros servidores (salvo el clima). Si usas una clase de Tailwind o un ícono nuevo, corre `bash mi-horario/build.sh`.
- `mi-horario-sw.js`, `mi-horario.webmanifest`, `mi-horario-icon*` — instalarla como app y abrirla sin internet.

**Al publicar cambios** sube juntos `APP_VERSION` y los `?v=` de la página, y `VERSION` en `mi-horario-sw.js`.

**Semestre nuevo.** Al abrir la 5 por primera vez, lo del semestre anterior pasa a Herramientas → Historial (se puede restaurar) y las secciones quedan en blanco. Para los siguientes: Ajustes → *Empezar semestre nuevo*. Las semillas `SEED_*` están vacías; si agregas algo ahí usa ids nuevos, porque los borrados se recuerdan por id.

**Conexiones** (Herramientas → Conexiones):

- *Moodle*: con usuario y contraseña, mediante la API oficial de la app móvil (`login/token.php`, servicio `moodle_mobile_app`). La contraseña va del navegador a Moodle y no se guarda; la llave queda en `mihorario_moodle`, fuera de respaldos y enlaces. Trae entregas pendientes, cambios de fecha y lo ya entregado; se actualiza al abrir, máximo una vez por hora.
- *UConline y ALEKS*: no permiten que otra página lea tus datos (sin CORS ni API para alumnos), así que se pega el texto o se usa el botón «Mandar a Mi Horario» de la compu. No se piden sus contraseñas.

Los datos se guardan en el navegador de cada dispositivo. Para pasarlos a otro: Herramientas → Calendario y datos → *Pasar a otro dispositivo* o un respaldo `.json`.

Pruebas: `node --test mi-horario/tests/motor.test.mjs` y `node mi-horario/tests/e2e.js` (Playwright, con un Moodle simulado).

## Playlist → MP3

`playlist-mp3/`: página para convertir una playlist de YouTube a MP3 en un ZIP. Corre en tu computadora (`python3 server.py`); ver `playlist-mp3/README.md`.

## Astra Hik's

`astra-hiks/index.html`: bitácora de entrenamiento (ejercicios, series, peso en kg, lb, placas o indf). Sin cuentas: todo se guarda en el dispositivo.
**https://lukoffmon.github.io/CuauhtemocUca/astra-hiks/**

- Rutinas base: empieza vacía para crear la tuya; al empezar una carga tus últimos números de cada ejercicio. Se pueden crear, editar, exportar y pegar rutinas.
- Notas por ejercicio (UNI, altura H12, agarre…), siempre visibles y copiadas a cada sesión.
- Retro al terminar cada sesión (mejoró / igual / bajó) y resumen de la semana contra la anterior.
- PDF detallado por sesión con retro y calendario del mes (asistencia y duración).
- Archivo `.hiks` (texto simple) para exportar, editar fuera y volver a importar; también acepta pegar listas tipo "• Ejercicio / 143Lb x 8".
- Récords personales en la retro y en el PDF; pestaña *Progreso* con la evolución de cada ejercicio.
- En el celular, el PDF y los `.hiks` se abren en *Compartir* (Archivos, WhatsApp, Drive…). Borrar se puede deshacer.
- Animación de entrada (nebulosa) solo al abrir la app.
- **4.0 · coach**: carga de hoy, RIR por serie, mesociclo y descarga automáticos, check-in, minutos disponibles, regreso tras pausa, siguiente bloque, superseries, diagnóstico de estancamiento y «Por qué» con su estudio. La lógica son funciones puras en `sbl-tree/coach.js` (pruebas en `sbl-tree/tests/coach.test.mjs`); la lista completa está en [PROMPT-MAESTRO-4.md](astra-hiks/PROMPT-MAESTRO-4.md).
- **3.20**: series una por una, descanso libre (general o por ejercicio, −15/+15 en vivo), 30 temas en 4 familias, vista previa al importar y un intercambio de archivos rehecho:
  - Se comparte como `.hiks.txt` / `.json.txt` (Android rechaza `.hiks` y `.json`), como **enlace** con los datos dentro (`#h=…`, no pasan por ningún servidor) o como texto. En Android la app instalada aparece en *Compartir* (`share_target` en el manifest, `recibir` en `sw.js`).
  - Formato: `_` es un dato por llenar (`8 x _ kg`) y las líneas `#@ {json}` llevan lo que no se ve (rutina ligada, energía, músculo); `#@todo` lleva peso corporal, medidas, notas, descansos y preferencias. Las versiones anteriores las ignoran.
  - Todo lo importado pasa por `readImport` → `cleanSession`/`cleanRoutine`/`cleanExtra` (solo campos y valores válidos) → `applyImport`.
  - Para agregar un tema: una entrada en `THEMES` y su clave en `THEME_SETS`; la prueba e2e revisa el contraste.
- **3.3**: la Bitácora y el Perfil abren ~40× más rápido con mucho historial (caché por dibujado e índice por ejercicio), Bitácora paginada, revisión de integridad de datos, registro de errores, aviso de espacio lleno y mejoras de accesibilidad.
- **3.2**: plantillas verificadas (full body semi-maximalista y minimalista), análisis de hipertrofia de cada rutina, técnica por ejercicio, cambiar ejercicio, calentamiento automático, discos, aviso de estancamiento y de descarga, mesociclo, volumen de 4 semanas y medidas corporales.
- **3.1 · Rutina**: asistente que usa el motor de AstraTree (`sbl-tree/engine.js`, también guardado para usarse sin internet) para calcular el volumen por músculo y el RIR según experiencia, edad, sueño, estrés y dieta, y crear las rutinas de un split ya hecho (2 a 6 días). Se agregan aparte de la rutina base full Body, que no se toca. La semana muestra el volumen por músculo contra tu objetivo.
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

## AnySign

`anysign/`: recordatorios por voz. La entrada junta el micrófono, el cuadro para escribir, lo que sigue y el día completo; dices la nota y las tareas quedan con fecha, hora, repetición, categoría y aviso. El cielo de la entrada cambia con la hora.
**https://lukoffmon.github.io/CuauhtemocUca/anysign/**

- **Una nota, varias tareas**: «mañana a las 5 dentista y el viernes entregar el ensayo». Si no dices hora, propone un hueco libre; si algo se cruza, avisa y ofrece otra hora. Se guarda sin confirmar y se puede deshacer; solo borrar varias pide confirmación. También puedes mover, completar, borrar y preguntar por voz, o escribir.
- **Diez cosas de una vez**: «alarma a las 7 am, mañana a las 5 dentista, comprar leche y agrega pan a la lista del súper» se separa aunque el dictado no ponga comas; también sirven renglones, «1. 2. 3.» y «primero, segundo». Mientras hablas o escribes muestra lo que va entendiendo. Con tres tareas o más sale una lista compacta para editar, quitar o cambiar el destino de cada una.
- **Secciones**: Hoy, Calendario (día, semana y mes; se arrastra una tarea para cambiarle la hora y se toca un hueco para crear), Diarias con racha y los últimos 7 días, Todas con buscador, Listas, Notas de voz y Ajustes. Se guarda el texto de cada nota, nunca el audio.
- **Intérprete** (`anysign/engine.js`): reglas en español de México, sin internet. Limpia muletillas y errores del dictado, y acepta correcciones: «a las 5, no, a las 6» o, después de guardar, «mejor el jueves», «bórrala», «y también el viernes». Lo que no entiende queda en *Por revisar*.
- **Gestos y teclado**: en una tarea, deslizar a la derecha la marca hecha y a la izquierda la pasa a mañana. En computadora: Espacio graba, N nueva, B busca, H, C y L cambian de sección, Ctrl+Z deshace.
- **Cada tarea**: nota, pasos, duplicar, saltar la próxima vez e iniciar un temporizador desde *Editar*.
- **Temporizadores**: «temporizador de 10 minutos para el té». Siguen al recargar y suenan con la app abierta.
- **Voz** (`anysign/voz.js`): *Confirmar* (*Guardar ya* fuera de iPhone) y *Cancelar* mientras grabas, y un anillo que muestra cuándo se guarda sola. Espera más si la frase quedó a medias y se recupera si el dictado se cuelga. Grabar al abrir viene apagado; se activa en Ajustes. En Firefox y Chrome para iPhone el botón abre el dictado del teclado, porque esos navegadores no recuerdan el permiso del micrófono; se cambia en Ajustes > Voz.
- **Todo en el navegador**: tareas y notas se guardan en IndexedDB, sin cuenta ni servidor. No se sincronizan; para pasarlas a otro dispositivo están el enlace de Ajustes (lleva los datos dentro, después de `#`, y no se manda a ningún servidor) y *Descargar respaldo* / *Restaurar respaldo* (`.json`), que puede juntar o reemplazar. El dictado lo hace el navegador, que puede usar los servidores de su fabricante para convertir la voz en texto.
- **Nada se pierde**: cada palabra se guarda mientras dictas o escribes (*Dictado largo*, en Ajustes, espera pausas más largas en el celular); si la app se cierra, al volver ofrece terminar la nota. Si el dictado del teléfono no responde, abre el teclado.
- **Lo que se te pasó**: la entrada lo dice en una línea y lo pasa a hoy con un toque o diciendo «pásalas a hoy». En la mañana y en la noche muestra un resumen corto; también responde a «dame el resumen».
- **Tu dispositivo**: lo primero que pregunta es iPhone, Android o Windows, y con eso muestra solo los pasos y botones que sirven ahí. Se cambia en Ajustes.
  - *iPhone*: un toque en *Confirmar* guarda la tarea y corre sus atajos. Son tres, se agregan una vez desde su enlace de iCloud (en `SC`, `anysign/app.js`) o se marcan con *Ya tengo los atajos*. AnySign copia el título y les pasa la fecha. Sin atajo, el calendario recibe un archivo .ics.
    - *Cada tarea a su lugar* (`destinos`): las citas van a Calendario y lo demás a Recordatorios; si la hora es clara y faltan menos de 24 horas, también a Reloj. Los atajos se encadenan con `x-success` (`enlaceSC`) y al final regresan al navegador. En un toque caben todas las alarmas y un título, porque viaja en el portapapeles; el resto queda en una fila que sobrevive si se cierra la página.
    - *Botón de acción*: Ajustes explica cómo armar un atajo que dicta y abre `#t=texto`, con la tarea lista para confirmar.
    - Una alarma para más de 24 horas espera: AnySign la ofrece al abrirla cuando ya se puede crear.
  - *Android*: Google Calendar; instalada, puede dar un resumen diario con la app cerrada si el navegador lo permite.
  - *Windows*: archivo de calendario, Outlook o Google Calendar; la barra espaciadora graba.
- **Listas**: «lista del súper: leche, pan y huevo», «agrega jabón a la lista», «¿qué falta en la lista?», «ya compré la leche de la lista».
- **Organiza mi día**: propone hora para lo atrasado y lo que no la tiene, sin mover lo que ya la tiene. Nada cambia hasta tocar *Aplicar*.
- **¿Ya me la tomé?**: guarda la hora en que marcas cada cosa diaria y la responde; no la marca dos veces.
- **Más avisos**: «avísame un día antes y una hora antes». Lo de prioridad alta insiste a los 5 y 10 minutos, con la app abierta.
- **Buscar y moverse por voz**: «busca pasaporte», «¿qué dije de la boda?», «abre el calendario».
- **Temas** (`anysign/temas.js`): 33 temas con dibujo, tipografía y formas propias, además de *Cielo*, que cambia con la hora. Licencias de las letras en `anysign/fonts/LICENCIAS-TEMAS.txt`.
- **Letra y entrada rápida**: Ajustes > Tamaño de letra (Normal, Grande, Muy grande); en iPhone parte del tamaño de texto del sistema. En Android, mantener presionado el ícono ofrece «Hablar», y se puede compartir texto a AnySign.
- **Avisos con la app cerrada**: «Agregar al calendario» manda la tarea con su alarma al calendario del teléfono (archivo .ics) o abre Google Calendar. Hay que aceptarla ahí y los cambios posteriores no se sincronizan.
- **Avisos**: solo con la app abierta. Con la app cerrada, una página web no puede avisar sin un servidor.
- Pruebas: `node --test anysign/tests/*.test.mjs` (incluye 130 frases como habla la gente) y `node anysign/tests/e2e.js` (Playwright, con voz simulada). `PARTE=principal,dos` corre solo esos grupos y `SHOTS=carpeta` guarda capturas. Al publicar cambios, sube el número en `sw.js` (`VERSION`, `Q` e `importScripts`) y los `?v=` de `index.html`.

## Tlacua

`tlacua/`: bloc de notas para tomar apuntes de clase. Sin cuenta ni servidor: todo se guarda en el navegador (IndexedDB) y funciona sin internet.
**https://lukoffmon.github.io/CuauhtemocUca/tlacua/**

- **Tres partes**: el sitio (`index.html`), la versión de celular (`movil/`) y la de computadora (`pc/`). Las dos comparten `nucleo/` y, en el mismo navegador, las mismas notas. Cada una se instala por separado y dice cómo hacerlo en cada dispositivo.
- **Editor** (`nucleo/editor.js`): títulos, listas, pendientes, marcador, tablas, imágenes, dibujo, enlaces entre notas (`[[`), menú `/`, Markdown al escribir, historial propio y versiones anteriores.
- **Clase**: graba audio y cada renglón recuerda su minuto. Lo resaltado se puede tapar, y sale en tarjetas de repaso junto con los renglones `concepto :: definición`.
- **Archivos** (`nucleo/archivos.js`): formato propio `.tlacua` (JSON, con contraseña opcional). Abre `.docx`, `.odt`, `.rtf`, `.md`, `.html`, `.txt`, `.csv`, `.enex`, `.zip` e imágenes; guarda `.docx`, PDF, `.md`, `.html` y `.txt`. Todavía no abre PDF. El enlace para compartir lleva la nota después del `#`, así que ningún servidor la recibe.
- **Seguridad**: todo HTML ajeno pasa por `nucleo/limpiar.js`, que solo deja lo permitido, y las páginas tienen una política de contenido que bloquea código externo.
- Maqueta, identidad, alcance y formato: [`tlacua/ALCANCE.md`](tlacua/ALCANCE.md).
- Pruebas: `node --test tlacua/tests/nucleo.test.mjs` y `node tlacua/tests/e2e.js` (Playwright). Los iconos salen de `iconos/tlacua.svg` con `node tlacua/tests/iconos.js`. Al publicar cambios, sube `VERSION` en `tlacua/sw.js`.

## Cuenta compartida (Astra, AstraTree y ArticFit)

`cuenta/cuenta.js`: una cuenta para las tres apps en Supabase, **sin correo**: usuario + contraseña, y recuperación con **3 preguntas de seguridad**. Las contraseñas y respuestas se guardan con bcrypt; las tablas `cu_*` no son accesibles desde el navegador (todo pasa por funciones RPC que validan un token de sesión). Límite de intentos (8 por 15 min al entrar, 5 por hora al recuperar). Los datos de cada app se suben **comprimidos con gzip** (≈ 17 % del tamaño) en una fila por app, solo cuando cambian, y si cambian en dos dispositivos se pregunta cuál conservar.

## AstraTree

`sbl-tree/`: guía de *hipertrofia aplicada* (hipertrofia y fuerza) ordenada como un árbol: raíz (principios), tronco (variables: volumen, fallo, carga, rango de movimiento, descanso…), nutrición, fuerza, ramas (guía por músculo), hojas (glosario de nicho, como la Keenan flap), mitos y frutos (generador de rutina). Mobile first.
**https://lukoffmon.github.io/CuauhtemocUca/sbl-tree/**

- Herramientas: evaluador de rutinas (pega cualquier rutina y ve volumen por músculo y huecos), biblioteca de ejercicios con técnica y alternativas, quiz, calculadoras (1RM, proteína, calorías, calentamiento, discos, carga por RIR, tiempo de sesión) y una hoja de ruta con 200 mejoras (`ROADMAP` en `data.js`). Funciona sin internet (`sbl-tree/sw.js`).
- Fisiología (12 mecanismos) y ficha técnica en 21 temas: mecanismo, estudios con diseño, muestra y resultado numérico, limitaciones, protocolo y cómo medirlo.
- Mapa de funciones: cada músculo por sus acciones (pecho, deltoides, tríceps, bíceps, antebrazo, abdomen, serrato, manguito rotador, trapecio, cuello) con el ejercicio de cada una y un veredicto verificado (correcto, con matiz, corregido), más el análisis del enfoque maximalista. El motor suma manguito rotador, serrato y cuello (el generador no los programa; el evaluador sí los cuenta) y llega a 216 ejercicios.
- **Parte visual** (`sbl-tree/figures.js`, sin dependencias): cada uno de los ejercicios tiene una figura animada (posición inicial y final, músculo marcado, flecha del movimiento y su equipo) y la curva de resistencia. *Cadenas* ordena los ejercicios de cada músculo de mejor a peor con sus variantes (puntaje por tipo, curva, estabilidad y estudios que los compararon: `score`/`chain` en el motor). *Gráficas* muestra los números publicados (Schoenfeld 2017, Kubo 2019, Maeo 2021 y 2023, Kinoshita 2023, Lamon 2021…) y *Plan 34 pasos* el plan maestro con progreso guardado (`sbl-tree/visual.js`). Astra abre la misma figura con *Ver ejecución*. Los ejercicios que existen en Free Exercise DB (dominio público) muestran sus fotos reales de inicio y final (`sbl-tree/photos.js`, `sbl-tree/img/ex/`); los demás conservan la figura marcada como «Ilustración probable» (v2: volumen, profundidad, músculo resaltado y tempo controlado animado). Las fotos se revisaron una por una contra el ejercicio reconocido real: se quitaron las que mostraban otra variante (Kelso shrug, versiones a una mano o a una pierna con foto a dos, búlgara sin pie elevado). **Videos de TikTok** (`sbl-tree/tiktok.js`): cada ejercicio con un buen video de la comunidad hipertrofia aplicada muestra *Ver video* en la biblioteca y en *Ver ejecución* de Astra. Solo se guarda el enlace: se reproduce con el reproductor oficial de TikTok y el crédito del creador, no carga nada de TikTok hasta tocarlo, y sin internet queda la foto o la figura. **Biblioteca 2** (`sbl-tree/exinfo.js`, compartido con Astra): nombre en inglés y jerga de cada ejercicio (busca "mariposa", "lat pulldown" o "Kelsos"), recomendación de reps, descanso, RIR y altura de polea por tipo de ejercicio con su nivel de evidencia, y apodos de Astra ligados a su ejercicio reconocido. AstraTree lee la bitácora de Astra del mismo navegador: muestra tus sesiones, mejor marca y 1RM estimado en cada ficha y filtra por «ya hechos» o «nunca hechos». También: favoritos y Compartir por ejercicio, vista compacta, alternativas para casa, ejercicios en el buscador global y la sección *Comunidad y evidencia* (15 posturas de creadores de TikTok contrastadas con los estudios). Astra muestra los músculos sin series directas en 7 días. Pruebas: `node --test sbl-tree/tests/engine.test.mjs`, `node sbl-tree/tests/e2e.js` y `node astra-hiks/tests/e2e.js` (estas dos con Playwright). Los dos sitios están conectados: botón Astra en AstraTree y AstraTree en Astra; `../astra-hiks/?add=Nombre` agrega un ejercicio a la sesión. *450 ideas* (`sbl-tree/ideas.js`) lista 225 mejoras por producto con las que ya están hechas.
- **Ficha de ejercicio** (`sbl-tree/exinfo.js`): nombre en inglés y jerga, reps/descanso/RIR por tipo, y 3 errores comunes según el patrón de movimiento. Las figuras tienen pausa y velocidad (0,5×, 1×, 2×). En Astra, el descanso «Auto» usa 2:30 en compuestos, 2:00 en estirados y 1:30 en aislados. Mientras corre el descanso, la barra de abajo muestra la clave de técnica del ejercicio. La sección *Comparar ejercicios* pone dos ejercicios lado a lado con su veredicto.
- **Dificultad técnica y notas propias**: cada ejercicio tiene dificultad técnica 1–3 (fácil, media, alta) en su ficha, en Comparar y en Ver ejecución de Astra. La calculadora de 1RM compara 6 fórmulas (Epley, Brzycki, Lombardi, Mayhew, O'Conner, Wathan). En Astra escribes tu nota de técnica por ejercicio y sale en cada sesión como «Tu nota».
- **Creadores · homenaje** (`sbl-tree/creators.js`, expedientes en `sbl-tree/creadores/`): los 14 mayores referentes de la hipertrofia en TikTok con su perfil, su escuela y sus principios con nivel de evidencia. El generador de rutinas tiene escuelas inspiradas en ellos (minimalista, FBEOD, anterior/posterior, maximalista, torso/pierna pesado, natural de competencia), no repite ejercicios en la semana, pone primero la prioridad y los compuestos, limita a ~8 series por músculo en una sesión y explica la doble progresión.
- **Enlaces** (`sbl-tree/studies.js`): 29 estudios nuevos y fichas (quiénes, resultado, qué cambia) para 44 estudios clave, filtrables por tema; los videos de técnica por ejercicio y los perfiles de todos los creadores enlazados en un solo lugar.
- Pruebas: `node --test sbl-tree/tests/engine.test.mjs` (motor y datos, sin dependencias) y `node astra-hiks/tests/e2e.js` (Astra, requiere Playwright).
- [`ANALISIS-TECNICO.md`](ANALISIS-TECNICO.md): mediciones de rendimiento y 200 mejoras para cada proyecto (también en la sección *Análisis técnico* del sitio).
- `sbl-tree/engine.js` es el motor de rutinas compartido con Astra Hik's: biblioteca de ejercicios, 10 splits, cálculo individual de volumen y RIR, y el generador de rutinas.
- Secciones de *Lo esencial*, *Tablas de consulta* y *Tu camino por niveles*; cada tema trae su clave, su resumen y su tabla.
- Todo el contenido está en `sbl-tree/data.js`: cada afirmación lleva su nivel de evidencia (A fuerte · B moderada · C emergente · D teoría/comunidad) y sus fuentes en `SOURCES`. Para actualizar, edita el texto, agrega la fuente y sube `UPDATED`.
- El generador de rutina exporta `.hiks` para importarlo en Astra Hik's como rutinas base.
- Sección *Para IA*: descarga la base curada como `sbl-tree.json` (con protocolos, fórmulas y ejercicios con guía) y las instrucciones para que una IA responda como coach.
- **Pregunta al coach** (`sbl-tree/ask.js`): busca en la base sin internet, cita sus fuentes, pone la seguridad primero y dice cuándo no sabe. No es un modelo de lenguaje; «Copiar para mi IA» arma la pregunta con los extractos necesarios.
- **Ejecuciones en TikTok** (`sbl-tree/tiktok.js`): más de 1,000 enlaces para los 216 ejercicios; los que están en español salen primero. Solo se guarda el enlace; el video se ve en TikTok.
- **Videos** (`sbl-tree/temas-tiktok.js`): con los de ejercicio suman 2,125 videos de TikTok de 1,000 creadores, en estantes por músculo, tema, creador, rutinas minimalistas, ejercicios únicos e inspiración. Se filtran, se guardan y se ven en la página. El modo *Guías detalladas* (`sbl-tree/youtube.js`) reúne 120 videos largos de YouTube con fecha y resumen. Todos se eligieron por su descripción; no se vieron completos.
- **Estudios** (`sbl-tree/biblio.js`): 883 estudios de PubMed en 86 temas de entrenamiento, dieta, suplementos, sueño, salud, etapas y lesiones. Con las fuentes que ya había suman 1,060. Cada tema dice qué se sabe, qué hacer y su nivel de evidencia; los resúmenes salen casi siempre del abstract.
- **Motor 2.0**: evita dos ejercicios con la misma función el mismo día, acomoda las sesiones en la semana, da las series de cada semana hasta la descarga y califica la rutina de 0 a 100 con la razón de cada punto.
- **Diseña tu rutina** (`sbl-tree/disena.js`, motor 3.0): editor de rutinas propias. El motor cuenta el volumen por músculo, califica cada cambio y propone mejoras con la razón de cada una. Lista completa en `sbl-tree/PENDIENTES.md`.
- **Empieza aquí** (`sbl-tree/start.js`): seis preguntas dan una rutina, la primera sesión explicada y un plan de 4 semanas, desde cero hasta avanzado.
- **Nivel técnico** (`sbl-tree/expert.js`): fichas, protocolos «si pasa esto, haz esto» y fórmulas. Nivel F = anatomía, física o aritmética.
- Calculadoras: 1RM, proteína y calorías. Búsqueda en todo el árbol.

## Grey~Spell

`grey-spell/`: cursos de **francés, portugués (Brasil), sueco, ruso, alemán e inglés (EE. UU.)** para quien habla español de México, pensados para el celular y para 30 minutos al día. La mascota es Grisou.
**https://lukoffmon.github.io/CuauhtemocUca/grey-spell/**

- **Trayecto de hoy**: 10, 15, 20, 30 o 45 minutos medidos en tiempo activo, en cinco paradas: repaso, lo nuevo, historia, habla y escritura. Se puede pausar y retomar.
- **Historias**: una serie por idioma (francés 48 episodios, los demás 16) en `historias-fr.js` e `historias.js`. Se escuchan sin texto, se leen, se trabajan y se actúan. Ahí mismo viven los pares de sonidos.
- `motor.js`: memoria FSRS-5, comparación palabra por palabra y pistas de por qué estuvo mal. Sin interfaz y con pruebas.
- Prueba de ubicación adaptativa, diario, instrucciones listas para conversar o corregir con una IA (la app no envía nada), y respaldo en archivo.
- Cada idioma: 48 unidades (A1 a C2) × 12 pasos, con cinco niveles de dominio de tres lecciones. Con el primero se avanza. Certificación por nivel (30 preguntas, 85 %).
- Diseño en `estilo.css` (letrero y línea de metro) con Sofia Sans en `fonts/` (licencia OFL).
- Pruebas: `node --test grey-spell/tests/*.test.mjs` y `node grey-spell/tests/e2e.js [carpeta para capturas]`.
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
