# Pendientes · cambios futuros

> Lo que falta para que AstraTree y Astra queden ideales, con datos medidos el 2 de diciembre de 2026, después de las 4 fases del [plan maestro](PLAN-MAESTRO.md).
> Ordenado por prioridad. Al terminar algo, márcalo con ✓ y anota la fecha.

## 1. Alta prioridad

### 1.1 Verificar los videos
- **Qué:** nadie ha visto los videos uno por uno. Son 2,125 enlaces de 1,000 creadores (29 dic 2026), elegidos por título, descripción y autor: más de 1,000 de ejercicios (`tiktok.js`) y 1,168 de temas y colecciones (`temas-tiktok.js`), con algunos en ambas listas. Las 120 guías de YouTube (`youtube.js`) tampoco se vieron completas. De unos 75 de esos se revisó la portada y 5 se abrieron.
- **Cómo:** en AstraTree, sección **Revisar videos**, abre cada video y márcalo «Sí» o «No corresponde». Copia la lista de los que no corresponden y reemplázalos en `sbl-tree/tiktok.js`.
- **Meta:** al menos 90 % verificados. Empezar por los 40 que más usa el generador, que la página muestra primero.
- **Por qué no se hizo:** el oEmbed público de TikTok responde igual con un video inexistente, así que no sirve para comprobar enlaces. La revisión la tiene que hacer una persona.

### 1.1b Revisar los resúmenes de estudios
- **Qué:** los 86 temas de `biblio.js` los escribió una IA, casi siempre a partir del abstract y no del texto completo. Falta que alguien con formación los revise, primero los de salud, embarazo y lesiones.

### 1.2 ✓ Guías propias para los 216 ejercicios (29 dic 2026)
- Ya no queda ninguno con la guía genérica de su patrón. Las escribió una IA a partir de la base: falta que un entrenador las revise.
- **Prueba:** la de «fase 2» en `tests/engine.test.mjs` revisa que cada guía tenga todos sus campos.

### 1.2b Videos en español que faltan
- Los 37 ejercicios más nuevos casi solo tienen videos en inglés u otros idiomas. De los demás, 57 no tienen video en español y dos tienen un solo video: jalón unilateral con cuff y curl inclinado en polea.

### 1.3 Probar en un teléfono real
- **Rutina viva:** registrar 2–3 semanas en Astra y revisar «Tu siguiente bloque según Astra» con datos reales. Astra y AstraTree deben abrirse en el mismo navegador.
- **Notificación de fin de descanso** en Astra (Perfil): comprobarla en iPhone y Android.
- **PWA sin conexión:** abrir los expedientes, el plan y las guías en modo avión.

## 2. Imágenes

### 2.1 ✓ Sin dibujos (29 dic 2026)
- La ejecución se enseña solo con videos de TikTok. Se quitaron las figuras de AstraTree y Astra.

## 3. Videos para aprender

- ✓ **Más ejecuciones (28 dic 2026):** varios videos de distintos creadores por ejercicio, en `MAP3` de `sbl-tree/tiktok.js`. Se eligieron por su descripción: falta que alguien los vea.
- Siguen con un solo video: hiperextensión 45°, jalón unilateral con cuff, curl inclinado en polea, flexión lateral y rotación isométrica de cuello.
- **Tercer tipo de video («variante»)** para los más usados (plan C3).

## 4. Rutinas

- **Volumen:** en 280 rutinas de prueba queda 1 caso sobre el máximo semanal, la espalda media en la escuela Torso/Pierna pesado, por el trabajo indirecto de los compuestos.
- ✓ **Superseries en Astra:** se agrupan, comparten descanso y se conservan al importar una rutina diseñada.
- **Rutina viva:**
  - umbrales ajustables (hoy: estancado = 3 sesiones sin mejorar el 1RM estimado; descarga si se estanca la mitad);
  - ✓ el RIR registrado ya cuenta en la fuerza estimada.

## 5. Ejercicios: datos finos

- **Región que más crece** (proximal o distal, cabeza larga o corta) por ejercicio. No se agregó porque no hay datos sólidos para todos; hacerlo solo donde haya estudios (tríceps: Maeo 2023; isquios: Maeo 2021; cuádriceps: Kubo 2019, Pedrosa 2022) y marcar el nivel de evidencia.

## 6. Creadores

- **Confirmar que Coach Aaron es @form_function_fit.** Es la identificación probable por su bio, pero no está confirmada.
- **Profundizar expedientes cortos:**
  - Keenan Malloy y Jacob Oestreicher: sus descripciones son casi solo enlaces y patrocinios. Revisar sus videos largos y YouTube.
  - Clark Kent y Tren Baby: contenido mayormente de humor.
- **Actualizar cifras de seguidores** cada cierto tiempo. Las actuales son de diciembre de 2026.

## 7. Astra

- **Apodos sin mapear a su ejercicio reconocido:**
  - Matt Lats
  - Sagi Row
  - ZapEChest
  - Panto
  - Sagi Pullover
  - TNF extension
  - OVH JM
  - SP
  - OBL rotation/flex
  - Tronco
  - HipExt
  - LowerInstanceC
  - RDLP

  Hay que preguntar qué ejercicio es cada uno y agregarlo a los alias de `sbl-tree/exinfo.js`.

## 8. Ideas y repositorio

- **Lista de ideas:** van 115 de 450 hechas (`sbl-tree/ideas.js`, sección «450 ideas»).
- **Carpetas `playlist-mp3/.claude/` y `playlist-mp3/CuauhtemocUca/`** sin subir. Parecen otra app («Mi Horario Escolar»). Decidir si van al repositorio.
- **PR:** #29 incluye las fases 2, 3 y 4 (#27 y #28). Al fusionarlo se pueden cerrar #27 y #28.

## 9. Novedades de la versión 3 (29 dic 2026)

1. Editor de rutinas propias, sección «Diseña tu rutina».
2. Nota de 0 a 100 que se recalcula con cada cambio.
3. Sugerencias con su razón y los puntos que suman, para aplicar con un toque.
4. Aplicar de una vez todos los cambios que mejoran la nota.
5. Deshacer y rehacer hasta 60 cambios, también con Ctrl+Z.
6. Volumen de cada músculo frente a tu rango personal.
7. Anillos de crecimiento: un anillo por músculo que se cierra al llegar a tu volumen.
8. Selector de ejercicios que pone primero los músculos con volumen bajo.
9. Aviso cuando un ejercicio hace lo mismo que otro del día.
10. Estado «Falta» para músculos sin trabajo directo ni indirecto suficiente.
11. Equilibrio entre empuje y jalón, y entre ejercicios de rodilla y de cadera.
12. Porcentaje de series que cargan el músculo estirado.
13. Versión corta de cualquier día, de 20 a 60 minutos.
14. Superseries a mano.
15. Unión automática de músculos opuestos en superseries.
16. Orden automático con los ejercicios pesados primero.
17. Arrastrar ejercicios entre días, con las mismas acciones en un menú.
18. Duplicar, mover, renombrar y quitar días.
19. Copia de descarga con la mitad de series.
20. Pegar una rutina en texto y convertirla.
21. Partir de cualquiera de los repartos del motor.
22. Varias rutinas guardadas.
23. Compartir una rutina con un enlace, con vista previa antes de guardar.
24. Llevar la rutina a Astra con un toque.
25. Descargar .hiks, copiar como texto e imprimir la rutina propia.
26. Comparación con la nota de tu rutina automática.
27. Semana sugerida y tabla semana por semana para tu rutina.
28. Barra lateral con todas las secciones en pantallas anchas.
29. Rutina automática con su análisis al lado.
30. Galería visual de ejercicios.
31. Filtro por músculo de un toque y buscador siempre visible.
32. Página propia por ejercicio, con anterior, siguiente y similares.
33. Ficha con músculos, lugar, dificultad, cansancio y preparación a la vista.
34. Video de cada ejercicio desde la rutina, sin salir de ella.
35. Al volver atrás quedas donde estabas.
36. Los cambios conservan el foco y los paneles abiertos.
37. Las tarjetas fuera de pantalla no se dibujan hasta que hacen falta.
38. Ctrl+K para buscar.
39. Íconos, etiquetas y números con un solo estilo; títulos que ya no se enciman en el teléfono.
40. Las rutinas propias se incluyen en tu cuenta.

Además: 23 ejercicios nuevos con guía propia (216 en total) y 520 videos más de TikTok.

**Límites:** la nota resume reglas del sitio y no predice crecimiento. El enlace compartido lleva la rutina completa dentro, así que cualquiera que lo tenga puede leerla.

## Miradas: universal, técnica y nicho (30 dic 2026)

Hecho: tres miradas en el generador, mapa de 55 acciones por músculo con nivel de evidencia, rúbrica biomecánica de 6 criterios en cada ficha, 18 ejercicios nuevos (234 en total), 73 videos más, sección «Universal, técnica o nicho», 10 atletas simulados y expedientes de lemrant y Fran Pérez.

Falta:
- Que una persona confirme los 18 montajes nuevos contra su video; se describieron viendo fotogramas. El menos claro es «Flexión de dedos del pie con correa».
- Evaluar Astra con atletas reales: los 10 perfiles son simulados.
- Un ejercicio directo de rotación externa de cadera con video verificado.

## El nicho primero (30 dic 2026)

Cuarenta cosas que no había:

1. Quince etapas de progreso, de «Día uno» a «Experimentador».
2. Cinco preguntas que te colocan en tu etapa.
3. La primera respuesta se llena con tu historial de Astra, si lo hay.
4. Cada etapa dice qué hacer, qué evitar y cuándo pasas a la siguiente.
5. La etapa fija el nivel y la mirada con que arranca tu rutina.
6. El inicio cambia de orden según tu etapa: lo básico primero al empezar, el nicho primero si eres avanzado.
7. La biblioteca se ordena según tu etapa.
8. Orden manual: primero nicho o primero básicos.
9. Rutina de uno a cuatro músculos en un toque.
10. Escribir la rutina: «cuello 3 días 20 min».
11. Días y minutos ajustables, con resultado al instante.
12. Lista de funciones que cubre la rutina y las que deja fuera.
13. Avisos de seguridad y de progresión para cuello.
14. El cuello nunca se programa al fallo.
15. Los isométricos se muestran en segundos.
16. Sumar los días enfocados a tu rutina, en una copia.
17. Guardar la rutina enfocada y editarla.
18. Mandar la rutina enfocada a Astra.
19. Acceso a la rutina enfocada desde el buscador.
20. Acceso desde cada músculo del inicio.
21. Acceso junto a «Automática» y «Hecha por ti».
22. 50 ejercicios de nicho nuevos (284 en total).
23. Cuello en todas sus direcciones, con máquina, arnés y banda.
24. Guía propia para cada uno de los 50.
25. Nombre en inglés para los 50.
26. Un video de TikTok para cada uno de los 50.
27. 18 guías de nicho con estudio, uso y límite.
28. 85 guías no verificadas de @justingomode, separadas del contenido oficial.
29. Etiqueta rápida en cada guía no verificada: coincide, a medias, opinión o precaución.
30. Filtro por tema en las guías no verificadas.
31. Catálogo de 12,788 fichas de máquinas con marca y enlace.
32. Búsqueda de máquinas por marca, movimiento o jerga en español.
33. 67 tipos de máquina, cada uno con una descripción para reconocerlo.
34. Identificar una máquina con una foto, sin enviarla a ningún servidor.
35. Cinco opciones con su margen de error, en vez de un veredicto.
36. «No la reconozco» cuando la foto no se parece a nada conocido.
37. «No está en la lista» cuando falta la máquina, sin adivinar.
38. Agregar tu máquina como no identificada.
39. Marcar las máquinas que tienes y las que no; la rutina deja de usar lo que solo se hace en las que faltan.
40. Etapas, guías de nicho y máquinas dentro del buscador general.

**Límites:** las etapas son criterio de entrenador. El catálogo reúne fichas de producto, no modelos únicos. El reconocimiento por foto acertó a la primera 58 de cada 100 veces con marcas que no conocía, 76 entre tres y 82 entre cinco; se midió con fotos de catálogo, no con fotos de teléfono en un gimnasio.

Falta:
- Que una persona confirme los 50 montajes nuevos contra su video: se eligieron por título y descripción.
- Medir la foto con imágenes tomadas en gimnasios reales.
- Resumir 30 de las 85 guías no verificadas: solo se leyó su título y así lo dice cada una.
