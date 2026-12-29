# Pendientes · cambios futuros

> Lo que falta para que AstraTree y Astra queden ideales, con datos medidos el 2 de diciembre de 2026, después de las 4 fases del [plan maestro](PLAN-MAESTRO.md).
> Ordenado por prioridad. Al terminar algo, márcalo con ✓ y anota la fecha.

## 1. Alta prioridad

### 1.1 Verificar los videos
- **Qué:** nadie ha visto los videos uno por uno. Son 1,605 enlaces de 813 creadores (29 dic 2026), elegidos por título, descripción y autor: 982 de ejercicios (`tiktok.js`) y 629 de temas y colecciones (`temas-tiktok.js`), con algunos en ambas listas. Las 120 guías de YouTube (`youtube.js`) tampoco se vieron completas. De unos 75 de esos se revisó la portada y 5 se abrieron.
- **Cómo:** en AstraTree, sección **Revisar videos**, abre cada video y márcalo «Sí» o «No corresponde». Copia la lista de los que no corresponden y reemplázalos en `sbl-tree/tiktok.js`.
- **Meta:** al menos 90 % verificados. Empezar por los 40 que más usa el generador, que la página muestra primero.
- **Por qué no se hizo:** el oEmbed público de TikTok responde igual con un video inexistente, así que no sirve para comprobar enlaces. La revisión la tiene que hacer una persona.

### 1.1b Revisar los resúmenes de estudios
- **Qué:** los 86 temas de `biblio.js` los escribió una IA, casi siempre a partir del abstract y no del texto completo. Falta que alguien con formación los revise, primero los de salud, embarazo y lesiones.

### 1.2 ✓ Guías propias para los 193 ejercicios (29 dic 2026)
- Ya no queda ninguno con la guía genérica de su patrón. Las escribió una IA a partir de la base: falta que un entrenador las revise.
- **Prueba:** la de «fase 2» en `tests/engine.test.mjs` revisa que cada guía tenga todos sus campos.

### 1.2b Videos en español que faltan
- Los 14 ejercicios nuevos solo tienen videos en inglés u otros idiomas. De los demás, 57 no tienen video en español y dos tienen un solo video: jalón unilateral con cuff y curl inclinado en polea.

### 1.3 Probar en un teléfono real
- **Rutina viva:** registrar 2–3 semanas en Astra y revisar «Tu siguiente bloque según Astra» con datos reales. Astra y AstraTree deben abrirse en el mismo navegador.
- **Notificación de fin de descanso** en Astra (Perfil): comprobarla en iPhone y Android.
- **PWA sin conexión:** abrir los expedientes, el plan y las guías en modo avión.

## 2. Imágenes

### 2.1 Redibujar las 15 figuras sin imagen fiable (`sbl-tree/figures.js`)
- Copenhagen plank
- Rotación con cable
- JM press en máquina
- Y-raise boca abajo
- Powell raise (sale en 10 rutinas en casa)
- Dragon flag
- Pronación y supinación con martillo
- Deslizamiento en pared protraído (sale en 4 rutinas en casa)
- Supinación en polea
- Extensión de dedos con banda
- Desviación cubital
- Desviación radial
- Giro en máquina (oblicuos)
- Flexión lateral de cuello
- Rotación isométrica de cuello

Mientras tanto, el generador las evita cuando hay otra opción. En gimnasio no sale ninguna; en casa salen Powell raise y el deslizamiento en pared, porque no hay alternativa con imagen.

## 3. Videos para aprender

- ✓ **Más ejecuciones (28 dic 2026):** varios videos de distintos creadores por ejercicio, en `MAP3` de `sbl-tree/tiktok.js`. Se eligieron por su descripción: falta que alguien los vea.
- Siguen con un solo video: hiperextensión 45°, jalón unilateral con cuff, curl inclinado en polea, flexión lateral y rotación isométrica de cuello.
- **Tercer tipo de video («variante»)** para los más usados (plan C3).

## 4. Rutinas

- **Volumen:** en 280 rutinas de prueba queda 1 caso sobre el máximo semanal, la espalda media en la escuela Torso/Pierna pesado, por el trabajo indirecto de los compuestos.
- **Superseries en Astra:** hoy se marcan en AstraTree (A1/A2), pero Astra no las agrupa en la sesión ni tiene un descanso compartido.
- **Rutina viva:**
  - umbrales ajustables (hoy: estancado = 3 sesiones sin mejorar el 1RM estimado; descarga si se estanca la mitad);
  - usar también el RIR registrado, no solo el 1RM.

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
