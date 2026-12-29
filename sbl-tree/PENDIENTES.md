# Pendientes · cambios futuros

> Lo que falta para que SBL~Tree y Astra queden ideales, con datos medidos el 2 de diciembre de 2026, después de las 4 fases del [plan maestro](PLAN-MAESTRO.md).
> Ordenado por prioridad. Al terminar algo, márcalo con ✓ y anota la fecha.

## 1. Alta prioridad

### 1.1 Verificar los videos
- **Qué:** nadie ha visto los videos uno por uno. Los 179 principales y las 555 ejecuciones extra (734 enlaces de 348 creadores, 28 dic 2026) se eligieron por título, descripción y autor.
- **Cómo:** en SBL~Tree, sección **Revisar videos**, abre cada video y márcalo «Sí» o «No corresponde». Copia la lista de los que no corresponden y reemplázalos en `sbl-tree/tiktok.js`.
- **Meta:** al menos 90 % verificados. Empezar por los 40 que más usa el generador, que la página muestra primero.
- **Por qué no se hizo:** el oEmbed público de TikTok responde igual con un video inexistente, así que no sirve para comprobar enlaces. La revisión la tiene que hacer una persona.

### 1.2 Guías específicas para los 139 ejercicios con guía de patrón
- Hoy tienen la guía de su patrón de movimiento más su clave propia. Hay que escribir montaje, esfuerzo, regreso, dónde sentirlo, señal, 3 errores propios, «fíjate en» y versión más fácil y más difícil en `sbl-tree/guides.js` (objeto `GUIDES`).
- Orden sugerido, por uso en el generador (veces en 280 rutinas de prueba):
  - Remo Helms (70)
  - Curl waiter (70)
  - Zancada inversa en déficit (70)
  - Crunch con estiramiento en balón (70)
  - Elevación lateral con mancuerna (69)
  - Elevación lateral en máquina (69)
  - Elevación lateral egipcia (69)
  - Pájaros en máquina (64)
  - Sentadilla búlgara (64)
  - Aducción en máquina (64)
  - Sentadilla cosaca (64)
  - Crunch inverso en banco inclinado (64)
  - Face pull (63)
  - Fondos en paralelas (61)
  - Press militar con barra (54)
  - Curl martillo (54)
  - Extensión de tríceps cruzada en polea (51)
  - Elevación lateral con cuff (51)
  - Aperturas en máquina (pec deck) (50)
  - Curl femoral acostado (50)
  - Nordic curl (50)
  - Press Tate (50)
  - Aperturas con cable bajas a altas (48)
  - Pushdown con cuerda (48)
  - Pullover en polea (46)
  - Sentadilla péndulo (46)
  - Peso muerto piernas rígidas (46)
  - Elevación de tibial (45)
  - Elevación frontal en banco predicador (45)
  - Press Z (44)
  - …y el resto de los 139.
- **Prueba:** la de «fase 2» en `tests/engine.test.mjs` ya revisa que cada guía tenga todos sus campos.

### 1.3 Probar en un teléfono real
- **Rutina viva:** registrar 2–3 semanas en Astra y revisar «Tu siguiente bloque según Astra» con datos reales. Astra y SBL~Tree deben abrirse en el mismo navegador.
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
- **Superseries en Astra:** hoy se marcan en SBL~Tree (A1/A2), pero Astra no las agrupa en la sesión ni tiene un descanso compartido.
- **Rutina viva:**
  - umbrales ajustables (hoy: estancado = 3 sesiones sin mejorar el 1RM estimado; descarga si se estanca la mitad);
  - usar también el RIR registrado, no solo el 1RM.

## 5. Ejercicios: datos finos

- **Región que más crece** (proximal o distal, cabeza larga o corta) por ejercicio. No se agregó porque no hay datos sólidos para todos; hacerlo solo donde haya estudios (tríceps: Maeo 2023; isquios: Maeo 2021; cuádriceps: Kubo 2019, Pedrosa 2022) y marcar el nivel de evidencia.

## 6. Creadores SBL

- **Confirmar que Coach Aaron es @form_function_fit.** Es la identificación probable por su bio, pero no está confirmada.
- **Profundizar expedientes cortos:**
  - Keenan Malloy y Jacob Oestreicher: sus descripciones son casi solo enlaces y patrocinios. Revisar sus videos largos y YouTube.
  - Clark Kent y Tren Baby: contenido mayormente de humor.
- **Actualizar cifras de seguidores** cada cierto tiempo. Las actuales son de diciembre de 2026.

## 7. Astra

- **Apodos sin mapear a su ejercicio SBL:**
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
