# Estudio anatómico de las figuras de SBL~Tree

Evaluación honesta de las ilustraciones animadas (`sbl-tree/figures.js`, versión 2) que se ven en SBL~Tree y en Astra. Solo cuentan para el usuario las **67 figuras de ejercicios que no tienen foto real**: los otros 112 ejercicios muestran fotos de Free Exercise DB y no usan la figura.

## Veredicto

| Medida | Resultado |
|---|---|
| Nota media de las 67 figuras que se ven (0–10) | **3,5 / 10** |
| Nota media de los 73 patrones de movimiento dibujados | 5,3 / 10 |
| Ejercicios con un patrón **correcto** / **aproximado** / **equivocado** | 23 / 22 / **22** |
| Figuras buenas (≥ 7) | 7 de 67 (10 %) |
| Figuras malas (< 3) | **29 de 67 (43 %)** |
| Patrones con algún ángulo articular imposible o fuera de rango | 21 de 76 |
| Proporciones corporales fuera de ±20 % | 5 de 10 medidas |

**En una frase:** los movimientos simples de pie (elevaciones laterales, remos, curl martillo, peso muerto rumano, sentadilla al fondo) están bien; las figuras de nicho SBL están mayoritariamente mal. La causa principal no es el dibujo sino tres errores de fondo: **a un tercio de los ejercicios les toca un patrón de otro movimiento**, hay **articulaciones dobladas en sentido imposible** y una **vista 2D no puede mostrar rotaciones ni movimientos horizontales**.

## Método

Cada figura es un esqueleto 2D (cinemática directa) con una pose de inicio y una de final. Se evaluó en cinco criterios:

1. **Proporciones**: largo de cada segmento como fracción de la estatura de la figura (149,6 unidades), comparado con las proporciones antropométricas clásicas de Drillis y Contini (1966), las que usa Winter, *Biomechanics and Motor Control of Human Movement*.
2. **Ángulos articulares**: flexión de codo, rodilla, cadera, hombro, tobillo y cuello en las dos poses, calculados con el sentido anatómico de cada articulación y comparados con rangos normales de adulto (codo 0–150°, rodilla 0–150° en cuclillas profundas, cadera −30…130°, hombro −60…180°, tobillo −35…55°; hiperextensión de codo ≤ 8°, de rodilla ≤ 5°).
3. **Patrón correcto**: si el ejercicio usa el dibujo de su propio movimiento (correcto), de uno parecido (aproximado) o de otro distinto (equivocado). Se revisó cada asignación a mano.
4. **Músculo resaltado**: si la zona naranja cae sobre el músculo que trabaja y en el lado correcto del segmento.
5. **Contexto y legibilidad**: asiento, banco, almohadillas, polea; si se distingue el inicio del final.

La nota de cada figura = calidad del patrón (0–10, revisión visual cuadro a cuadro) × asignación (correcto ×1, aproximado ×0,7, equivocado ×0,2). Las hojas de inicio/final revisadas están en `antes-0.png` a `antes-3.png` (versión evaluada) y `despues-0.png` a `despues-3.png` (tras las correcciones) en esta carpeta.

## 1. Proporciones del cuerpo

| Segmento | Figura | Referencia | Error | Estado |
|---|---|---|---|---|
| brazo (hombro–codo) | 19.4 % | 18.6 % | +4 % | bien |
| antebrazo (codo–muñeca) | 18.0 % | 14.6 % | +24 % | mal |
| mano | 5.3 % | 10.8 % | -50 % | mal |
| muslo (cadera–rodilla) | 24.1 % | 24.5 % | -2 % | bien |
| pierna (rodilla–tobillo) | 22.7 % | 24.6 % | -8 % | bien |
| pie (largo) | 8.0 % | 15.2 % | -47 % | mal |
| tronco (hombro–cadera) | 34.8 % | 28.8 % | +21 % | mal |
| cabeza + cuello (sobre hombros) | 16.4 % | 18.2 % | -10 % | bien |
| ancho de hombros (vista de frente) | 20.1 % | 25.9 % | -23 % | mal |
| ancho de cadera (vista de frente) | 22.1 % | 19.1 % | +15 % | regular |

- El **antebrazo es 24 % más largo** y el **tronco 21 % más largo** de lo normal: en curls y presses el brazo parece de simio y el torso alargado.
- **Pie y mano miden la mitad**: los pies no se apoyan de forma creíble y la mano no puede «tomar» nada.
- **Hombros estrechos y cadera ancha** en la vista de frente: la figura de frente parece más un maniquí que un levantador, y los ejercicios de hombro pierden lectura.

## 2. Ángulos articulares imposibles o fuera de rango

Valores calculados por articulación (negativo = hiperextensión o extensión).

| Patrón | Hallazgo |
|---|---|
| curlIncline | final: codo 160° fuera de rango (-8…150) |
| curlPreacher | inicio: codo -20° fuera de rango (-8…150) |
| curlSpider | inicio: cadera 135° fuera de rango (-30…130); final: cadera 135° fuera de rango (-30…130) |
| triOver | inicio: hombro -170° fuera de rango (-60…185); final: hombro -175° fuera de rango (-60…185) |
| press | inicio: codo -175° fuera de rango (-8…150); inicio: hombro -95° fuera de rango (-60…185) |
| pressIncline | inicio: codo 180° fuera de rango (-8…150); inicio: hombro -80° fuera de rango (-60…185) |
| pressOver | inicio: codo 155° fuera de rango (-8…150) |
| dips | inicio: rodilla -40° fuera de rango (-5…150); inicio: tobillo 60° fuera de rango (-35…55); final: rodilla -35° fuera de rango (-5…150); final: tobillo 60° fuera de rango (-35…55) |
| keenanSag | inicio: codo -90° fuera de rango (-8…150) |
| squatMachine | final: tobillo -40° fuera de rango (-35…55) |
| legPress | final: tobillo 90° fuera de rango (-35…55) |
| legExt | final: tobillo 85° fuera de rango (-35…55) |
| legCurlSeat | inicio: tobillo 88° fuera de rango (-35…55) |
| legCurlLie | inicio: hombro -75° fuera de rango (-60…185); final: rodilla -80° fuera de rango (-5…150); final: hombro -75° fuera de rango (-60…185); final: tobillo 80° fuera de rango (-35…55) |
| nordic | inicio: rodilla -90° fuera de rango (-5…150); final: rodilla -150° fuera de rango (-5…150) |
| hipThrust | inicio: hombro -85° fuera de rango (-60…185); final: hombro -92° fuera de rango (-60…185) |
| crunch | inicio: codo -130° fuera de rango (-8…150); final: codo -110° fuera de rango (-8…150) |
| crunchMachine | inicio: codo -130° fuera de rango (-8…150); final: codo -110° fuera de rango (-8…150); final: cadera 135° fuera de rango (-30…130) |
| legRaise | final: hombro -175° fuera de rango (-60…185) |
| revCrunch | inicio: hombro -75° fuera de rango (-60…185); final: hombro -75° fuera de rango (-60…185); final: tobillo 80° fuera de rango (-35…55) |

Cómo leerlo:
- **Errores reales graves** (la articulación se dobla al revés): *keenanSag* (codo −90°), *curlPreacher* (codo −20°: justo la hiperextensión que hay que evitar en el predicador), *dips* (rodilla −40°), *legCurlLie* (rodilla −80°), *nordic* (rodilla −90° a −150°), *crunch* y *crunchMachine* (codo −110° a −130°).
- **Cuáles se ven hoy:** *nordic*, *legCurlLie*, *dips*, *curlPreacher*, *crunch* y *crunchMachine* ya no se muestran, porque sus ejercicios tienen foto real. Sí se muestran *keenanSag* (las dos Keenan flaps de lado), el tobillo de *legExt* y la proyección de *pressIncline*, *pressOver* y *pressMachine*.
- **Orientación invertida**: en el curl acostado y el nordic la figura está *boca arriba* o mirando al lado contrario; un ojo poco atento lo lee como correcto, pero anatómicamente la rodilla se dobla hacia adelante.
- **Pie que no sigue a la pierna** (tobillo 80–90°): extensión de rodilla, curl sentado, prensa, crunch inverso y curl acostado. El pie queda «en punta» alineado con la tibia.
- **Artefactos de la proyección**, no del cuerpo: en press de banca, press inclinado y press militar el codo se ve plegado 155–180° porque el brazo sale hacia afuera del plano y la vista lateral lo aplasta. En jalón/elevaciones de piernas y extensión sobre la cabeza el «−170°» es en realidad 190° de flexión de hombro (brazo arriba): ese caso es aceptable.

## 3. Ejercicios con el dibujo de otro movimiento

El dibujo se elige por palabras del nombre. Eso produjo 22 asignaciones equivocadas; las más graves:

| Ejercicio | Recibe el dibujo de | Problema |
|---|---|---|
| Prensa unilateral | elevación lateral | «uni**lateral**» contiene «lateral» |
| Flexión lateral de cuello | elevación lateral | ídem |
| Pushdown con cuff (Quinton press) | lagartija | «push» |
| Elevación de tibial | elevación de talones | movimiento **opuesto** (dorsiflexión) |
| Depresión escapular / fondos escapulares | encogimiento | movimiento **opuesto** (bajar los hombros) |
| Copenhagen plank | aducción de pie | es una plancha lateral |
| Dragon flag | elevación de piernas colgado | es acostado en banco |
| JM press en máquina | press de pecho en máquina | es tríceps |
| Press Larsen | press inclinado | es banco plano con pies arriba |
| Press sagital (pecho alto) | press militar | es empuje horizontal |
| Remo Kroc | remo con pecho apoyado | es remo a una mano con apoyo de mano |
| Powell raise | pájaros de frente | es elevación tumbado de lado |
| Y-raise boca abajo | Kelso shrug | brazos en Y, no encogimiento |
| Rotaciones con el brazo abducido | rotación con el brazo pegado | la posición del hombro es otra |
| Spanish squat | sentadilla con barra | se hace con banda en las rodillas, sin barra |
| Desviación cubital/radial, extensión de dedos | curl/extensión de muñeca | otro eje de la muñeca |
| Pronación y supinación con martillo | curl martillo | rotación, no flexión |

## 4. Lo que una figura 2D no puede mostrar

Diez patrones dependen de movimientos que ocurren **fuera del plano** de la vista: rotación del antebrazo (supinación), rotación del tronco (giro con cable), rotación de hombro, aducción/abducción horizontal (pec deck, pájaros, «codos abiertos»), plano escapular (scaption) y retracción/protracción de escápula (Kelso, serratus punch). En esos casos el inicio y el final se ven casi iguales, o el brazo se «acorta» en vez de girar. Arreglarlo exige una segunda vista (de arriba) o 3D.

## 5. Músculo resaltado

- **Manguito rotador** se pinta sobre el deltoides: el infraespinoso y el redondo menor son profundos y están en la escápula, por detrás.
- **Glúteo de frente** se pinta en la cadera frontal: el glúteo mayor no se ve de frente (el medio, en parte lateral).
- **Bíceps y tríceps de frente** se pintan en el mismo lugar.
- En la vista lateral el lado del músculo es coherente (bíceps al frente, tríceps atrás, isquios atrás) en todos los patrones; el error viene solo cuando la figura está invertida (curl acostado, nordic).

## 6. Contexto y equipo

Faltan asiento o respaldo en press en máquina, press militar, remo en máquina, jalón y abducción/aducción (que se dibujan de pie). Las almohadillas del curl femoral y del predicador apenas se ven. En la sentadilla búlgara no hay pie trasero elevado, y en la patada de glúteo la pierna que patea **no se mueve** (inicio = final).

## 7. Nota por ejercicio (de peor a mejor)

Nota = patrón × asignación. Solo los 67 ejercicios que muestran figura.

| Nota | Ejercicio | Patrón (calidad) | Asignación | Observación del patrón |
|---|---|---|---|---|
| 0.8 | Depresión escapular (fondos de escápula) | shrug (4/10) | equivocado | La elevación de hombros es de 7 px: casi no se nota. |
| 0.8 | Desviación cubital | wristCurl (4/10) | equivocado | El movimiento de muñeca es tan corto que casi no se ve. |
| 0.8 | Desviación radial | wristCurl (4/10) | equivocado | El movimiento de muñeca es tan corto que casi no se ve. |
| 0.8 | Extensión de dedos con banda | wristExt (4/10) | equivocado | Igual que el curl de muñeca. |
| 0.8 | Fondos escapulares sentado (rotación descendente) | shrug (4/10) | equivocado | La elevación de hombros es de 7 px: casi no se nota. |
| 0.8 | Powell raise | reverseFly (4/10) | equivocado | Vista de frente con brazos que se «acortan»: no se distingue de unas aperturas. |
| 0.8 | Y-raise boca abajo (trapecio inferior) | kelso (4/10) | equivocado | Pecho apoyado; la retracción (5 px) casi no se nota. |
| 1.0 | Copenhagen plank | adduction (5/10) | equivocado | De pie, no sentado en máquina. |
| 1.0 | JM press en máquina | pressMachine (5/10) | equivocado | No hay asiento ni respaldo: la figura flota. Empuje de pecho, no de tríceps. |
| 1.0 | Press sagital en máquina (pecho alto) | pressOver (5/10) | equivocado | Sin asiento; el codo inicial llega a 155° (proyección). |
| 1.0 | Pushdown con cuff (Quinton press) | pushup (5/10) | equivocado | La diferencia entre inicio y final es mínima; el déficit no se ve. |
| 1.0 | Rotación interna con el brazo abducido (pecho) | intRot (5/10) | equivocado | Brazo pegado al cuerpo; no la versión abducida. |
| 1.0 | Spanish squat | squat (5/10) | equivocado | Fondo correcto; al inicio la mano no toma la barra (brazo hacia adelante). |
| 1.2 | Press Larsen / banca con pausa | pressIncline (6/10) | equivocado | Banco inclinado correcto; el codo se ve plegado 180° por la proyección lateral. |
| 1.2 | Remo Kroc | rowChest (6/10) | equivocado | Pecho apoyado correcto. |
| 1.2 | Rotación externa con el brazo abducido | extRot (6/10) | equivocado | La proyección sirve; el resaltado va en el deltoides y el manguito es profundo y posterior. |
| 1.4 | Deslizamiento en pared protraído | yRaise (7/10) | equivocado | Bueno: brazos en Y. |
| 1.4 | Dragon flag | legRaise (7/10) | equivocado | Colgado y elevación de piernas correctos. |
| 1.4 | Elevación de tibial | calf (7/10) | equivocado | Correcto (de pie, flexión plantar). |
| 1.4 | Pronación y supinación con martillo | hammer (7/10) | equivocado | Correcto. |
| 1.6 | Flexión lateral de cuello | lateral (8/10) | equivocado | Bueno: abducción de hombro con codo casi recto. |
| 1.6 | Prensa unilateral | lateral (8/10) | equivocado | Bueno: abducción de hombro con codo casi recto. |
| 2.0 | Giro en máquina (oblicuos) | twist (2/10) | correcto | La rotación del tronco no se ve (3 px de la cabeza). |
| 2.0 | Keenan flap (cuff, a un brazo) | keenanSag (2/10) | correcto | Imposible: al inicio el codo está hiperextendido 90°. |
| 2.0 | Keenan flap sagital (cuff) | keenanSag (2/10) | correcto | Imposible: al inicio el codo está hiperextendido 90°. |
| 2.0 | Rotación con cable | twist (2/10) | correcto | La rotación del tronco no se ve (3 px de la cabeza). |
| 2.0 | Supinación en polea | supination (2/10) | correcto | La pronación/supinación ocurre en el eje del antebrazo: en 2D inicio y final se ven iguales. |
| 2.1 | Rotación isométrica de cuello | neckSide (3/10) | aproximado | La cabeza se desliza en lugar de inclinarse. |
| 2.8 | Curl de dedos en polea | wristCurl (4/10) | aproximado | El movimiento de muñeca es tan corto que casi no se ve. |
| 3.5 | Abducción en polea de pie | abduction (5/10) | aproximado | De pie, no sentado en máquina. |
| 3.5 | Bayesian curl (polea detrás) | curlIncline (5/10) | aproximado | Sentado reclinado; el codo pasa de 150° de flexión al final. El banco casi no se ve. |
| 3.5 | Curl inclinado en polea | curlIncline (5/10) | aproximado | Sentado reclinado; el codo pasa de 150° de flexión al final. El banco casi no se ve. |
| 3.5 | Lagartija plus | pushup (5/10) | aproximado | La diferencia entre inicio y final es mínima; el déficit no se ve. |
| 3.5 | Lu raise | scaption (5/10) | aproximado | Plano escapular (30° al frente) no se ve de frente; no llega arriba como el Lu raise. |
| 3.5 | Press Z | pressOver (5/10) | aproximado | Sin asiento; el codo inicial llega a 155° (proyección). |
| 3.5 | Sentadilla con talones elevados (ciclista) | squat (5/10) | aproximado | Fondo correcto; al inicio la mano no toma la barra (brazo hacia adelante). |
| 4.2 | Belt squat | squatMachine (6/10) | aproximado | Hack aceptable; no dibuja péndulo, cinturón ni sissy. |
| 4.2 | Hip thrust a una pierna | hipThrust (6/10) | aproximado | Hombros en banco y cadera arriba correctos; brazos colgando en extensión de 85°. |
| 4.2 | Lat prayer (pullover de rodillas en polea) | pulloverCable (6/10) | aproximado | Correcto de pie; el lat prayer es de rodillas. |
| 4.2 | Sentadilla sissy en máquina | squatMachine (6/10) | aproximado | Hack aceptable; no dibuja péndulo, cinturón ni sissy. |
| 4.9 | Curl martillo en mitad superior | hammer (7/10) | aproximado | Correcto. |
| 4.9 | Curl waiter | hammer (7/10) | aproximado | Correcto. |
| 4.9 | Elevación frontal en banco predicador | frontRaise (7/10) | aproximado | Elevación frontal de pie: no hay banco predicador. |
| 4.9 | Elevación lateral egipcia | lateralCable (7/10) | aproximado | Bueno: el cable cruza por delante del cuerpo. |
| 4.9 | Extensión de tríceps cruzada en polea | triPush (7/10) | aproximado | Pushdown correcto; no representa la versión cruzada. |
| 4.9 | Katana extension | triOver (7/10) | aproximado | Correcto: brazo arriba, extensión de codo, polea detrás. |
| 4.9 | Pullover de tríceps (mitad superior) | pullover (7/10) | aproximado | Correcto: de detrás de la cabeza a la vertical. |
| 4.9 | Pullover sagital en máquina | pullover (7/10) | aproximado | Correcto: de detrás de la cabeza a la vertical. |
| 4.9 | Remo Yates | rowBent (7/10) | aproximado | Bisagra y remo correctos. |
| 5.0 | Curl reclinado con mancuerna | curlIncline (5/10) | correcto | Sentado reclinado; el codo pasa de 150° de flexión al final. El banco casi no se ve. |
| 5.0 | Keenan flap frontal (cuff) | keenanFront (5/10) | correcto | Aproximado: codo flexionado, aducción con cable alto. |
| 5.0 | Lagartijas con déficit | pushup (5/10) | correcto | La diferencia entre inicio y final es mínima; el déficit no se ve. |
| 5.0 | Serratus punch en polea | punch (5/10) | correcto | La protracción escapular (7 px) casi no se nota. |
| 6.0 | Hip thrust en máquina | hipThrust (6/10) | correcto | Hombros en banco y cadera arriba correctos; brazos colgando en extensión de 85°. |
| 6.0 | Press inclinado bajo (15°) con mancuernas | pressIncline (6/10) | correcto | Banco inclinado correcto; el codo se ve plegado 180° por la proyección lateral. |
| 6.0 | Remo en máquina codos abiertos | row (6/10) | correcto | Bien de lado; «codos abiertos» es un movimiento horizontal que no se ve. Sin asiento. |
| 6.0 | Remo Helms (pecho apoyado con mancuernas) | rowChest (6/10) | correcto | Pecho apoyado correcto. |
| 6.0 | Reverse nordic | revNordic (6/10) | correcto | Correcto: de rodillas, inclinación hacia atrás. |
| 6.0 | Sentadilla cosaca | cossack (6/10) | correcto | Correcto: peso a un lado, pierna contraria recta. |
| 6.0 | Sentadilla péndulo | squatMachine (6/10) | correcto | Hack aceptable; no dibuja péndulo, cinturón ni sissy. |
| 7.0 | Elevación lateral con cuff (polea detrás) | lateralCable (7/10) | correcto | Bueno: el cable cruza por delante del cuerpo. |
| 7.0 | Extensión de rodilla reclinado | legExt (7/10) | correcto | Correcto; el pie no acompaña a la pierna (tobillo 85°). |
| 7.0 | Extensión de tríceps en polea con cuff | triPush (7/10) | correcto | Pushdown correcto; no representa la versión cruzada. |
| 7.0 | Kickback en polea | triKick (7/10) | correcto | Correcto: torso inclinado, extensión de codo hacia atrás. |
| 7.0 | Remo Pendlay | rowBent (7/10) | correcto | Bisagra y remo correctos. |
| 7.0 | Y-raise en polea | yRaise (7/10) | correcto | Bueno: brazos en Y. |
| 8.0 | Elevación lateral en máquina | lateral (8/10) | correcto | Bueno: abducción de hombro con codo casi recto. |

## 8. Qué tan malas son, en resumen

- **Buenas y útiles** (7 figuras, nota ≥ 7): explican la dirección del movimiento y el músculo.
- **Regulares** (11): sirven de idea general, con detalles mal.
- **Malas** (20): confunden más de lo que ayudan.
- **Muy malas** (29): muestran otro ejercicio o una articulación doblada al revés. **No deberían mostrarse.**

La marca «Ilustración probable» es honesta para las regulares, pero se queda corta para las 29 muy malas.

## 9. Plan de corrección (por impacto)

1. **Ocultar ya las 29 figuras con nota < 3** (mostrar solo nombre, técnica y curva) hasta corregirlas.
2. **Asignación explícita por ejercicio** en lugar de por palabras del nombre; prueba automática que falle si un ejercicio usa el patrón de otro movimiento.
3. **Corregir los ángulos imposibles** (Keenan sagital, predicador, fondos, curl acostado, nordic, crunch) y agregar al conjunto de pruebas el chequeo de rangos articulares de este estudio.
4. **Ángulos de brazo relativos al torso** en todos los patrones (hoy son absolutos; por eso la mano «se suelta» de la barra en sentadilla y buenos días).
5. **Pie que siga a la tibia** y proporciones corregidas: antebrazo −20 %, tronco −15 %, pie y mano ×2, hombros +25 %, cadera −15 %.
6. **Asientos, respaldos y almohadillas** en todas las máquinas; patada de glúteo y búlgara rehechas.
7. **Patrones nuevos** para los 22 ejercicios mal asignados (tibial, depresión escapular, Copenhagen, dragon flag, JM press en máquina, Larsen, Kroc, Powell, Y boca abajo, rotaciones abducidas, Spanish squat, desviaciones de muñeca…).
8. **Segunda vista (desde arriba)** para los 12 movimientos fuera del plano.
9. Repetir este estudio después de cada cambio; meta: nota media ≥ 7 y ninguna figura < 5.

*Método reproducible: el cálculo de proporciones y ángulos se hizo sobre el mismo código que dibuja las figuras; la calidad de cada patrón se calificó a mano viendo las poses de inicio y final por separado.*


---

# Después de las correcciones (misma medición)

| Medida | Antes | Después |
|---|---|---|
| Nota media de las figuras que se ven | 3,5 | **5,8** |
| Figuras que se ven | 67 | 52 (15 ocultas por no tener un dibujo fiable) |
| Figuras muy malas (< 3) visibles | 29 | **0** |
| Figuras buenas (≥ 7) | 7 | 12 |
| Asignaciones equivocadas visibles | 22 | **0** (27 correctas, 25 aproximadas) |
| Patrones visibles con ángulos fuera de rango | 21 de 76 (todos los patrones) | **0** de los visibles |
| Proporciones fuera de ±20 % | 5 de 10 | **0** de 10 (la mano queda en −20 %) |

Qué se hizo:
1. **Asignación explícita** revisada a mano para los 67 ejercicios sin foto (`MAP` en `figures.js`); las palabras del nombre ya no deciden. Una prueba falla si un ejercicio sin foto no tiene asignación revisada.
2. **15 ejercicios ocultos** con «Sin ilustración fiable todavía» (supinación, Powell raise, flexión lateral de cuello, deslizamiento en pared, Y boca abajo, Copenhagen, dragon flag, JM press en máquina, giros con cable y en máquina, rotación isométrica de cuello, desviaciones de muñeca, extensión de dedos, pronación/supinación con martillo).
3. **Ángulos imposibles corregidos**: Keenan sagital (codo hacia atrás al inicio), predicador (ya no se hiperextiende), curl inclinado, fondos (rodilla hacia atrás), curl acostado (ahora boca abajo de verdad), nordic (de rodillas mirando al frente), crunch en polea y en máquina (codos en flexión).
4. **Brazos relativos al torso** donde importa: en sentadilla, hack y buenos días la mano ya toma la barra o las agarraderas.
5. **El pie sigue a la tibia**; de rodillas el pie apoya en el piso; flexión plantar real en las elevaciones de talones.
6. **Proporciones** según Drillis y Contini: tronco −17 %, antebrazo −22 %, pie y mano más largos, hombros más anchos, cadera más estrecha.
7. **Pierna lejana independiente**: la patada de glúteo ahora mueve la pierna y la búlgara tiene el pie trasero en el banco.
8. **Patrones nuevos**: elevación de tibial (contra la pared, dorsiflexión), depresión escapular en paralelas, rotación externa e interna con el brazo abducido.
9. **Manguito rotador** marcado como estructura profunda (contorno punteado detrás del hombro), no sobre el deltoides.
10. **Prueba anatómica permanente**: el conjunto de pruebas revisa los rangos articulares de cada patrón visible.

Lo que sigue pendiente: una segunda vista (desde arriba) para los movimientos fuera del plano, asientos y respaldos en las máquinas, y dibujos propios para los 15 ocultos y los 25 aproximados.

## Nota por ejercicio después (de peor a mejor)

| Nota | Ejercicio | Patrón (calidad) | Asignación |
|---|---|---|---|
| 3.1 | Curl de dedos en polea | wristCurl (4.5/10) | aproximado |
| 3.8 | Abducción en polea de pie | abduction (5.5/10) | aproximado |
| 3.8 | Fondos escapulares sentado (rotación descendente) | scapDep (5.5/10) | aproximado |
| 3.8 | Lagartija plus | pushup (5.5/10) | aproximado |
| 3.8 | Lu raise | scaption (5.5/10) | aproximado |
| 3.8 | Press sagital en máquina (pecho alto) | pressMachine (5.5/10) | aproximado |
| 4.2 | Press Z | pressOver (6/10) | aproximado |
| 4.5 | Belt squat | squatMachine (6.5/10) | aproximado |
| 4.5 | Curl inclinado en polea | curlIncline (6.5/10) | aproximado |
| 4.5 | Lat prayer (pullover de rodillas en polea) | pulloverCable (6.5/10) | aproximado |
| 4.5 | Sentadilla sissy en máquina | squatMachine (6.5/10) | aproximado |
| 4.5 | Spanish squat | squatMachine (6.5/10) | aproximado |
| 4.9 | Hip thrust a una pierna | hipThrust (7/10) | aproximado |
| 4.9 | Press Larsen / banca con pausa | press (7/10) | aproximado |
| 5.3 | Curl martillo en mitad superior | hammer (7.5/10) | aproximado |
| 5.3 | Curl waiter | hammer (7.5/10) | aproximado |
| 5.3 | Elevación frontal en banco predicador | frontRaise (7.5/10) | aproximado |
| 5.3 | Elevación lateral egipcia | lateralCable (7.5/10) | aproximado |
| 5.3 | Extensión de tríceps cruzada en polea | triPush (7.5/10) | aproximado |
| 5.3 | Katana extension | triOver (7.5/10) | aproximado |
| 5.3 | Pullover de tríceps (mitad superior) | pullover (7.5/10) | aproximado |
| 5.3 | Pullover sagital en máquina | pullover (7.5/10) | aproximado |
| 5.3 | Remo Kroc | rowBent (7.5/10) | aproximado |
| 5.3 | Remo Yates | rowBent (7.5/10) | aproximado |
| 5.3 | Sentadilla con talones elevados (ciclista) | squat (7.5/10) | aproximado |
| 5.5 | Depresión escapular (fondos de escápula) | scapDep (5.5/10) | correcto |
| 5.5 | Keenan flap frontal (cuff) | keenanFront (5.5/10) | correcto |
| 5.5 | Lagartijas con déficit | pushup (5.5/10) | correcto |
| 5.5 | Serratus punch en polea | punch (5.5/10) | correcto |
| 6.5 | Bayesian curl (polea detrás) | curlCable (6.5/10) | correcto |
| 6.5 | Curl reclinado con mancuerna | curlIncline (6.5/10) | correcto |
| 6.5 | Elevación de tibial | tibial (6.5/10) | correcto |
| 6.5 | Keenan flap (cuff, a un brazo) | keenanSag (6.5/10) | correcto |
| 6.5 | Keenan flap sagital (cuff) | keenanSag (6.5/10) | correcto |
| 6.5 | Remo Helms (pecho apoyado con mancuernas) | rowChest (6.5/10) | correcto |
| 6.5 | Remo en máquina codos abiertos | row (6.5/10) | correcto |
| 6.5 | Rotación externa con el brazo abducido | extRotAbd (6.5/10) | correcto |
| 6.5 | Rotación interna con el brazo abducido (pecho) | intRotAbd (6.5/10) | correcto |
| 6.5 | Sentadilla cosaca | cossack (6.5/10) | correcto |
| 6.5 | Sentadilla péndulo | squatMachine (6.5/10) | correcto |
| 7.0 | Hip thrust en máquina | hipThrust (7/10) | correcto |
| 7.0 | Prensa unilateral | legPress (7/10) | correcto |
| 7.0 | Press inclinado bajo (15°) con mancuernas | pressIncline (7/10) | correcto |
| 7.0 | Reverse nordic | revNordic (7/10) | correcto |
| 7.5 | Elevación lateral con cuff (polea detrás) | lateralCable (7.5/10) | correcto |
| 7.5 | Extensión de tríceps en polea con cuff | triPush (7.5/10) | correcto |
| 7.5 | Kickback en polea | triKick (7.5/10) | correcto |
| 7.5 | Pushdown con cuff (Quinton press) | triPush (7.5/10) | correcto |
| 7.5 | Remo Pendlay | rowBent (7.5/10) | correcto |
| 7.5 | Y-raise en polea | yRaise (7.5/10) | correcto |
| 8.0 | Extensión de rodilla reclinado | legExt (8/10) | correcto |
| 8.5 | Elevación lateral en máquina | lateral (8.5/10) | correcto |
