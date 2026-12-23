# Análisis técnico · Astra Hik's y SBL~Tree

Medido el 2026-12-01 con Playwright en un teléfono emulado (Pixel 5) con la CPU 4× más lenta, y un año de datos simulados (156 sesiones de 27 ejercicios, 447 KB).

## Hallazgos medidos

| Medida | Antes | Después |
|---|---|---|
| Astra · Bitácora (abrir) | 17 092 ms | 317–438 ms |
| Astra · Perfil (abrir) | 16 559 ms | ~1 000 ms |
| Astra · Inicio | 1 082 ms | 170 ms |
| Astra · Sesión en vivo | 389 ms | 247 ms |
| Astra · Guardar | 16 ms | 17 ms |
| SBL~Tree · carga | 200 ms | — |
| SBL~Tree · sección más pesada (Tronco) | 195 ms, 1 546 nodos | — |
| SBL~Tree · búsqueda | 17 ms | — |

**Causa del problema de Astra:** cada sesión de la Bitácora calculaba su retro, y cada retro volvía a ordenar y recorrer todo el historial por cada ejercicio (crecimiento cuadrático o peor). Se resolvió con una caché por dibujado: el historial se ordena e indexa una sola vez, y los resultados son idénticos (prueba automática que compara con y sin caché).

**Accesibilidad:** SBL~Tree sin botones ni imágenes sin nombre; Astra tenía 3 campos sin etiqueta y vistas sin título principal (corregido).

**Tamaño:** Astra `index.html` 220 KB (un solo archivo), jsPDF 364 KB bajo demanda; SBL~Tree `data.js` ~190 KB, `index.html` ~80 KB, `engine.js` ~33 KB.

**Pruebas:** `node --test sbl-tree/tests/engine.test.mjs` (motor y datos, sin dependencias) y `node astra-hiks/tests/e2e.mjs` (requiere Playwright).

Prioridad: P0 crítico · P1 alto · P2 medio · P3 bajo.

## Astra Hik's

18 hechas · 182 planeadas

### Revisión 3.20: errores encontrados y corregidos

| Error | Causa | Corrección |
|---|---|---|
| Compartir .hiks o .json fallaba en Android | Chrome solo acepta ciertas extensiones | Se comparten como .hiks.txt / .json.txt |
| Compartir el PDF a veces solo descargaba | El toque «caducaba» mientras se generaba | Se prepara y se comparte con un toque nuevo |
| El .hiks salía en gris al elegirlo | El filtro `accept` no reconoce la extensión | Sin filtro; se valida el contenido |
| Reimportar borraba rutina ligada, energía y músculo | El archivo no los llevaba y se reemplazaba la sesión | Líneas `#@` y fusión con lo existente |
| Series sin peso volvían como «indf»; «8-10» se volvía un ejercicio | El formato no sabía escribirlas | `_` y lectura tolerante |
| La sesión o rutina de otra persona podía pisar la tuya | Coincidencia por hora o por nombre | Solo por id; vista previa y copia |
| El respaldo completo no restauraba medidas, notas ni preferencias | Solo se leían sesiones, rutinas y peso | Restaura todo |
| El respaldo contaba como hecho aunque lo cancelaras | La fecha se guardaba antes | Se guarda al salir el archivo |
| Todos los temas usaban el morado de Astra como segundo color | `--accent-2` nunca se aplicaba | Se aplica y se ajusta el contraste |
| Las guías «5 pasos» no abrían sin internet | Faltaba `guides.js` en el service worker | Agregado |
| «Guardado» tapaba botones; encabezado desbordado a 320 px | Posición y ancho fijos | Línea bajo el encabezado y ajuste |


### Rendimiento

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 1 | P0 | Caché por dibujado: ordenar e indexar el historial una sola vez por render (Bitácora 17 s → 0.4 s con 1 año de datos en teléfono lento) | ✓ hecha |
| 2 | P0 | Índice por ejercicio para prevExercise y priorBest (de O(n²) a O(n)) | ✓ hecha |
| 3 | P0 | retro() y weekSummary() memorizados dentro de cada render | ✓ hecha |
| 4 | P1 | Bitácora paginada de 40 en 40 con "Mostrar más" | ✓ hecha |
| 5 | P1 | Perfil: calcular récords totales con el índice en vez de retro de cada sesión (hoy ~1 s con 1 año) | planeada |
| 6 | P1 | Re-render parcial: actualizar solo la tarjeta del ejercicio tocado en vez de todo #app | planeada |
| 7 | P1 | Virtualizar listas largas (Progreso, Récords) cuando pasen de 100 elementos | planeada |
| 8 | P2 | Precalcular exStats al guardar una sesión y guardarlo en caché persistente | planeada |
| 9 | P2 | Separar jsPDF (364 KB) del precache inicial y descargarlo bajo demanda con aviso | planeada |
| 10 | P2 | Comprimir el JSON de respaldo con CompressionStream al exportar | planeada |
| 11 | P2 | Debounce de safeRender ante ráfagas de eventos storage | planeada |
| 12 | P2 | Evitar JSON.stringify(db) completo en cada saveNow con un contador de cambios | planeada |
| 13 | P2 | Evitar recalcular allExerciseNames en cada render del editor (datalist de ~200 opciones) | planeada |
| 14 | P2 | Calendario: indexar sesiones por fecha una vez por render | planeada |
| 15 | P2 | Livebar: actualizar solo el texto del cronómetro, no reconstruir el HTML | planeada |
| 16 | P3 | Medir con PerformanceObserver los renders lentos y registrarlos en el log | planeada |
| 17 | P3 | Usar content-visibility:auto en tarjetas fuera de pantalla | planeada |
| 18 | P3 | Cargar fuentes solo con los glifos usados (subset) | planeada |
| 19 | P3 | Reducir el tamaño de icon-512.png (170 KB) | planeada |
| 20 | P3 | Usar requestIdleCallback para copias en IndexedDB | planeada |
| 21 | P3 | Medir el tiempo de arranque y mostrarlo en el registro | planeada |
| 22 | P3 | Revisar fugas de memoria en sesiones de 2 h | planeada |

### Datos

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 23 | P0 | Revisión de integridad al abrir: descarta sesiones sin fecha, repara ids duplicados | ✓ hecha |
| 24 | P0 | Mensaje específico cuando el almacenamiento está lleno | ✓ hecha |
| 25 | P1 | Mostrar en Perfil cuánto ocupan tus datos | ✓ hecha |
| 26 | P1 | Migraciones de esquema numeradas (v3 → v4…) con prueba por versión | planeada |
| 27 | P1 | Mover las sesiones a IndexedDB como almacén principal (sin límite de ~5 MB) | planeada |
| 28 | P1 | Guardado transaccional: escribir primero en IDB y después en localStorage | planeada |
| 29 | P1 | Compactar la papelera y copias si el espacio pasa de 80 % | planeada |
| 30 | P1 | Copia en IndexedDB verificada al leer (checksum) | planeada |
| 31 | P2 | Respaldo automático semanal ofrecido como descarga | planeada |
| 32 | P2 | Fusión inteligente de dos ventanas por sesión en vez de "gana la última" | planeada |
| 33 | P2 | Historial de cambios por sesión (versiones) para deshacer más allá de 8 s | planeada |
| 34 | P2 | Deshacer múltiple (pila) en lugar de una sola instantánea | planeada |
| 35 | P2 | Validar unidades y números al importar .hiks (reps negativas, pesos absurdos) | planeada |
| 36 | P2 | Normalizar nombres de ejercicio duplicados con mayúsculas o espacios | planeada |
| 37 | P2 | Recuperar una sesión en curso si el teléfono se apagó (ya persiste; mostrar aviso) | planeada |
| 38 | P2 | Unir dos sesiones del mismo día | planeada |
| 39 | P2 | Dividir una sesión en dos | planeada |
| 40 | P2 | Editar varias series a la vez (aplicar peso a todas) | planeada |
| 41 | P2 | Unidades por ejercicio recordadas | planeada |
| 42 | P3 | Identificadores con crypto.randomUUID | planeada |
| 43 | P3 | Marca de tiempo de modificación por registro para sincronización futura | planeada |
| 44 | P3 | Exportar e importar el perfil SBL por separado | planeada |
| 45 | P3 | Cifrado opcional del respaldo con contraseña | planeada |
| 46 | P3 | Conversión masiva de lb a kg en el historial | planeada |
| 47 | P3 | Etiquetas libres por sesión (ej. "lesión", "viaje") | planeada |
| 48 | P3 | Plantillas de nota por ejercicio | planeada |
| 49 | P3 | Importar el respaldo de otro dispositivo con vista previa | planeada |

### Código

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 50 | P1 | Dividir index.html (220 KB) en módulos: datos, estadística, vistas, acciones, SBL | planeada |
| 51 | P1 | Un único despachador de acciones con mapa act → función en vez del switch gigante | planeada |
| 52 | P1 | Capa de estado con mutaciones nombradas (setSet, moveExercise…) que marcan cambios | planeada |
| 53 | P2 | Plantillas de vista como funciones puras testeables sin DOM | planeada |
| 54 | P2 | Eliminar código muerto (fwG, variables viejas) y nombres de una letra | planeada |
| 55 | P2 | Tipos con JSDoc para db, sesión, ejercicio y serie | planeada |
| 56 | P2 | Constantes de UI (tiempos de toast, umbrales) en un solo objeto de configuración | planeada |
| 57 | P2 | Separar CSS en capas (base, componentes, vistas) | planeada |
| 58 | P2 | Mover el sonido de entrada a un módulo opcional | planeada |
| 59 | P2 | Generar el PDF desde una plantilla de datos separada del dibujo | planeada |
| 60 | P2 | Unificar las tres funciones de toast | planeada |
| 61 | P2 | Quitar estilos en línea del HTML generado a clases | planeada |
| 62 | P3 | Linter (ESLint) y formato consistente | planeada |
| 63 | P3 | Build opcional que minifique y sume hash a los archivos | planeada |
| 64 | P3 | Documentar el formato .hiks con una especificación formal | planeada |
| 65 | P3 | Reemplazar innerHTML con plantillas escapadas por defecto (helper html``) | planeada |
| 66 | P3 | Documentar cada acción data-act | planeada |
| 67 | P3 | Nombres de funciones en español o inglés de forma consistente | planeada |

### Pruebas

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 68 | P0 | Registro local de errores con visor en Perfil (sin datos personales) | ✓ hecha |
| 69 | P1 | Pruebas e2e en el repositorio: guardado, dos pestañas, desplazamiento, SBL | ✓ hecha |
| 70 | P1 | Prueba de rendimiento con 1 año de datos en el repositorio | ✓ hecha |
| 71 | P1 | Prueba que compara resultados con y sin caché | ✓ hecha |
| 72 | P1 | Pruebas unitarias de parseSet y fromHiks con casos raros | ✓ hecha |
| 73 | P1 | Pruebas de migración de datos viejos (v1, v2) | planeada |
| 74 | P2 | CI en GitHub Actions que corra pruebas al abrir un PR | planeada |
| 75 | P2 | Prueba visual con capturas en 3 tamaños de pantalla | planeada |
| 76 | P2 | Prueba de accesibilidad automática (axe) por vista | planeada |
| 77 | P2 | Prueba de importación de 1000 sesiones | planeada |
| 78 | P2 | Prueba de que la rutina base nunca se modifica con SBL | planeada |
| 79 | P2 | Prueba de deshacer en cada acción destructiva | planeada |
| 80 | P2 | Prueba del flujo sin internet | planeada |
| 81 | P3 | Prueba de que el service worker actualiza sin mezclar versiones | planeada |
| 82 | P3 | Fechas inyectables en pruebas (hoy falla un test el día 1 del mes) | planeada |
| 83 | P3 | Prueba de zonas horarias y cambio de horario de verano | planeada |
| 84 | P3 | Prueba con 5 MB de datos (límite del navegador) | planeada |

### Accesibilidad

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 85 | P1 | Etiquetas en los campos sin nombre (nombre, medidas) | ✓ hecha |
| 86 | P1 | Título h1 accesible en la sesión, la rutina y el editor | ✓ hecha |
| 87 | P1 | Input de archivo oculto con aria-hidden y tipos aceptados | ✓ hecha |
| 88 | P1 | Anunciar el descanso terminado con aria-live | planeada |
| 89 | P1 | Hojas con foco atrapado (no salir con Tab al fondo) | planeada |
| 90 | P2 | Contraste verificado de todos los temas (AA) | planeada |
| 91 | P2 | Tamaño mínimo de 44 px en todos los toques (icon-btn de 34 px) | planeada |
| 92 | P2 | Modo alto contraste | planeada |
| 93 | P2 | Navegación completa con teclado en el calendario | planeada |
| 94 | P2 | Orden de foco correcto al abrir y cerrar hojas | planeada |
| 95 | P2 | Botones de tipo de serie con texto descriptivo para lectores | planeada |
| 96 | P2 | Etiquetas de los gráficos (sparklines) con el valor | planeada |
| 97 | P3 | Etiquetas de series leídas como "serie 2 de 3, 8 repeticiones, 60 kg" | planeada |
| 98 | P3 | Respetar prefers-contrast | planeada |
| 99 | P3 | Reducir movimiento también en la nebulosa de entrada | planeada |
| 100 | P3 | Modo daltónico para chips mejoró/bajó | planeada |

### Entrenar

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 101 | P1 | Sugerencia de peso para hoy según reps y RIR de la vez pasada | planeada |
| 102 | P1 | RIR por serie (campo opcional) | planeada |
| 103 | P1 | Progresión automática: subir peso al llegar al tope del rango | planeada |
| 104 | P1 | Notificación de fin de descanso con la app en segundo plano | planeada |
| 105 | P1 | Aviso de récord con el valor anterior y el nuevo | planeada |
| 106 | P2 | Superseries agrupadas visualmente | planeada |
| 107 | P2 | Reordenar arrastrando | planeada |
| 108 | P2 | Repetir la serie anterior con un toque | planeada |
| 109 | P2 | Notas por serie | planeada |
| 110 | P2 | Temporizador por ejercicio para isométricos | planeada |
| 111 | P2 | Altura de asiento y ajustes guardados por máquina | planeada |
| 112 | P2 | Alternativas filtradas por el equipo de tu gimnasio | planeada |
| 113 | P2 | Modo una mano con controles abajo | planeada |
| 114 | P2 | Calentamiento también para máquinas (opcional) | planeada |
| 115 | P2 | Discos para mancuernas ajustables | planeada |
| 116 | P2 | Aviso si una serie se registra muy lejos del RIR objetivo | planeada |
| 117 | P2 | Sugerir parciales estirados en la última serie de aislamientos | planeada |
| 118 | P2 | Botón "otra serie igual" junto a cada serie | planeada |
| 119 | P3 | Registro por voz | planeada |
| 120 | P3 | Pausa de sesión | planeada |
| 121 | P3 | Vibración diferente por tipo de aviso | planeada |
| 122 | P3 | Modo gimnasio lleno: alternativa rápida si la máquina está ocupada | planeada |
| 123 | P3 | Contador de reps por sensor de movimiento (experimental) | planeada |
| 124 | P3 | Teclado numérico con +2.5 / −2.5 | planeada |
| 125 | P3 | Historial del ejercicio en una hoja sin salir de la sesión | planeada |
| 126 | P3 | Video de técnica enlazado desde la tarjeta | planeada |
| 127 | P3 | Contador de series totales de la sesión en la barra | planeada |

### Navegación

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 128 | P1 | Búsqueda en la Bitácora incluye sesiones no mostradas (al escribir se cargan todas) | ✓ hecha |
| 129 | P2 | Filtro de Bitácora por rango de fechas | planeada |
| 130 | P2 | Calendario: semanas con número y meta cumplida marcada | planeada |
| 131 | P2 | Atajo para abrir la sesión de hoy desde el calendario | planeada |
| 132 | P2 | Gestos de deslizar entre pestañas | planeada |
| 133 | P2 | Volver a la sesión en curso desde cualquier pestaña con un toque | planeada |
| 134 | P3 | Pantalla de inicio configurable (qué tarjetas ver) | planeada |
| 135 | P3 | Modo compacto de la Bitácora | planeada |
| 136 | P3 | Recordar la última pestaña al reabrir | planeada |
| 137 | P3 | Búsqueda global (sesiones, rutinas, ejercicios) | planeada |

### SBL

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 138 | P1 | Ajuste automático del volumen cada 2 semanas según progreso real | planeada |
| 139 | P1 | Mesociclo que sube series solo en músculos que progresan | planeada |
| 140 | P1 | Descarga automática generada en la semana 7 | planeada |
| 141 | P1 | Usar el RIR registrado para recalcular la dosis | planeada |
| 142 | P2 | Especialización de un músculo con el resto a mantenimiento | planeada |
| 143 | P2 | Plan semanal: qué rutina toca cada día | planeada |
| 144 | P2 | Puntuación SBL 0–100 por rutina | planeada |
| 145 | P2 | Comparar dos rutinas con el análisis | planeada |
| 146 | P2 | Reconocer más nombres de ejercicios en otros idiomas | planeada |
| 147 | P2 | Avisar si un músculo lleva 2 semanas bajo su mínimo | planeada |
| 148 | P2 | Ver la evidencia de cada recomendación del análisis en SBL~Tree | planeada |
| 149 | P2 | Recalcular la dosis al cambiar de fase de dieta | planeada |
| 150 | P2 | Recordatorio de actualizar el perfil SBL cada 3 meses | planeada |
| 151 | P3 | Explicación en la tarjeta de por qué el motor eligió cada ejercicio | planeada |
| 152 | P3 | Sincronizar el perfil SBL con el sitio por enlace | planeada |
| 153 | P3 | Plantillas por objetivo (fuerza, glúteo, brazos) | planeada |
| 154 | P3 | Rutinas de viaje con poco equipo | planeada |
| 155 | P3 | Plan de regreso tras pausa | planeada |

### Progreso

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 156 | P1 | Gráfica de medidas corporales | planeada |
| 157 | P1 | 1RM estimado por semana en gráfica | planeada |
| 158 | P2 | Volumen por músculo en barras apiladas | planeada |
| 159 | P2 | Récords por rango de reps (5, 8, 12) | planeada |
| 160 | P2 | Tendencia de peso con promedio móvil de 7 días | planeada |
| 161 | P2 | Adherencia por rutina (% de semanas cumplidas) | planeada |
| 162 | P2 | Resumen mensual compartible | planeada |
| 163 | P2 | Récords con fecha y sesión enlazada | planeada |
| 164 | P2 | Gráfica de volumen semanal por músculo contra objetivo | planeada |
| 165 | P3 | Mapa de calor anual | planeada |
| 166 | P3 | Fotos de progreso privadas | planeada |
| 167 | P3 | Comparación de fotos lado a lado | planeada |
| 168 | P3 | Logros por constancia | planeada |
| 169 | P3 | Tiempo real por ejercicio | planeada |
| 170 | P3 | Proyección de 1RM a 12 semanas | planeada |
| 171 | P3 | Comparar dos meses | planeada |
| 172 | P3 | Exportar gráficas como imagen | planeada |

### PWA

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 173 | P1 | Pedir almacenamiento persistente al instalar y explicar por qué | planeada |
| 174 | P2 | Precachear solo lo esencial y el resto bajo demanda | planeada |
| 175 | P2 | Pantalla de actualización con lista de cambios antes de aplicar | planeada |
| 176 | P2 | Accesos directos del icono (Empezar rutina, Bitácora) | planeada |
| 177 | P2 | Mostrar versión instalada y la disponible | planeada |
| 178 | P3 | Compartir hacia la app (recibir un .hiks desde WhatsApp) | ✓ hecha |
| 179 | P3 | Widget de racha (donde el sistema lo permita) | planeada |
| 180 | P3 | Modo sin conexión explícito con lo que funciona y lo que no | planeada |

### Privacidad

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 181 | P1 | Límite de tamaño al importar archivos (8 MB) | ✓ hecha |
| 182 | P2 | Política de seguridad de contenido (CSP) sin scripts externos | planeada |
| 183 | P2 | Validar el parámetro ?sbl= con lista de claves y rangos (ya filtra claves) | planeada |
| 184 | P2 | No incluir el nombre en archivos exportados si se elige | planeada |
| 185 | P3 | Aviso claro de que nada sale del teléfono | planeada |
| 186 | P3 | Borrar datos con confirmación por texto | planeada |
| 187 | P3 | Bloqueo con PIN opcional | planeada |

### Exportar

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 188 | P2 | PDF semanal y mensual | planeada |
| 189 | P2 | CSV por músculo y semana | planeada |
| 190 | P2 | Copiar la rutina como texto legible (no solo .hiks) | planeada |
| 191 | P3 | Exportar una rutina como imagen | planeada |
| 192 | P3 | Importar desde Strong, Hevy y otras apps (CSV) | planeada |
| 193 | P3 | Exportar a Google Sheets por CSV con formato | planeada |

### Ayuda

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 194 | P2 | Tutorial de primera vez de 4 pasos | planeada |
| 195 | P2 | Ayuda contextual que enlaza al tema de SBL~Tree | planeada |
| 196 | P2 | Explicación de cada aviso del análisis SBL | planeada |
| 197 | P3 | Preguntas frecuentes dentro de la app | planeada |
| 198 | P3 | Glosario en la app (enlaza al de SBL~Tree) | planeada |
| 199 | P3 | Novedades con capturas | planeada |
| 200 | P3 | Botón "reportar un problema" que copia el registro de errores | planeada |

## SBL~Tree

13 hechas en este parche · 187 planeadas


### Contenido

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 1 | P0 | Ficha técnica en 21 temas: mecanismo, tabla de estudios con diseño, muestra y resultado numérico, limitaciones, protocolo y cómo medirlo | ✓ hecha |
| 2 | P0 | Sección Fisiología: 12 mecanismos (mecanotransducción, principio del tamaño, longitud-tensión, balance proteico, mionúcleos, neural, fatiga, hormonas, genética, inflamación, hiperplasia, medición) | ✓ hecha |
| 3 | P0 | Cifras exactas de estudios clave (ES, SMD, intervalos, n y duración) en vez de solo conclusiones | ✓ hecha |
| 4 | P1 | Separar claramente preprint de publicado en cada cita | planeada |
| 5 | P1 | Fecha de última revisión por tema | planeada |
| 6 | P1 | Revisar cada número contra el texto completo, no solo el resumen | planeada |
| 7 | P1 | Agregar DOI a todas las fuentes que lo tengan | planeada |
| 8 | P1 | Distinguir entrenados y no entrenados en cada estudio de la ficha | planeada |
| 9 | P1 | Tamaño del efecto traducido a "cuánto más músculo" en términos prácticos | planeada |
| 10 | P1 | Indicar el método de medición (ultrasonido, resonancia, DXA) por estudio | planeada |
| 11 | P1 | Dosis-respuesta en gráfica para volumen y cercanía al fallo | planeada |
| 12 | P1 | Ficha técnica de frecuencia con datos de fuerza separados | planeada |
| 13 | P1 | Ficha técnica de parciales estirados por músculo | planeada |
| 14 | P1 | Ficha técnica de proteína en déficit (2.0–2.4 g/kg de masa magra) | planeada |
| 15 | P1 | Ficha técnica de sueño con medidas prácticas de higiene | planeada |
| 16 | P1 | Advertencias de seguridad explícitas en BFR, ayuno y adolescentes | planeada |
| 17 | P2 | Ficha técnica para los 14 músculos con estudios por región | planeada |
| 18 | P2 | Ficha técnica para cada técnica avanzada por separado | planeada |
| 19 | P2 | Ficha técnica para descanso por tipo de ejercicio | planeada |
| 20 | P2 | Sección de anatomía funcional con orígenes, inserciones y líneas de acción | planeada |
| 21 | P2 | Biomecánica: brazo de momento y por qué cambia la curva de resistencia | planeada |
| 22 | P2 | Curvas de resistencia dibujadas para los 20 ejercicios más usados | planeada |
| 23 | P2 | Explicar la diferencia entre volumen de carga y series duras con ejemplos | planeada |
| 24 | P2 | Sección de powerlifting: técnica, intentos y peaking | planeada |
| 25 | P2 | Preparación natural de competencia: ritmos de pérdida y peak week | planeada |
| 26 | P2 | Guía de recomposición paso a paso con números | planeada |
| 27 | P2 | Guía para mujeres con datos específicos | planeada |
| 28 | P2 | Guía para mayores de 50 con progresiones | planeada |
| 29 | P2 | Guía para adolescentes y padres | planeada |
| 30 | P2 | Lesiones frecuentes: hombro, codo, rodilla, espalda baja con evidencia | planeada |
| 31 | P2 | Movilidad útil para levantar (sin mitos) | planeada |
| 32 | P2 | Cardio por objetivos con dosis | planeada |
| 33 | P2 | Hidratación y sodio en el rendimiento | planeada |
| 34 | P2 | Tabla de proteína por alimento con opciones mexicanas | planeada |
| 35 | P2 | Menús ejemplo por fase y presupuesto | planeada |
| 36 | P2 | Estimación de grasa corporal y sus errores | planeada |
| 37 | P2 | Medición de progreso con protocolo de fotos | planeada |
| 38 | P2 | Tabla de cuánto estímulo da cada ejercicio por músculo (fraccional fino) | planeada |
| 39 | P2 | Tabla de curva de resistencia por máquina común | planeada |
| 40 | P2 | Guía de ajustes de máquina (asiento, respaldo, rango) | planeada |
| 41 | P2 | Guía de agarre y su efecto en cada músculo | planeada |
| 42 | P2 | Guía de cuándo usar unilateral | planeada |
| 43 | P2 | Explicación del efecto techo en principiantes | planeada |
| 44 | P2 | Explicación de la variabilidad de medición (ultrasonido ±) | planeada |
| 45 | P2 | Explicación de por qué los estudios son cortos y qué implica | planeada |
| 46 | P2 | Matices de "más volumen" en avanzados con datos | planeada |
| 47 | P2 | Cómo interpretar un preprint | planeada |
| 48 | P2 | Riesgos de lesión por ejercicio con evidencia | planeada |
| 49 | P2 | Técnica de los 3 levantamientos de powerlifting | planeada |
| 50 | P2 | Calentamiento específico por levantamiento | planeada |
| 51 | P2 | Plan de 12 semanas de definición | planeada |
| 52 | P2 | Plan de 16 semanas de volumen | planeada |
| 53 | P2 | Plan de 12 semanas de fuerza | planeada |
| 54 | P2 | Plan de especialización de brazos | planeada |
| 55 | P2 | Plan de especialización de glúteos | planeada |
| 56 | P2 | Sección de entrenamiento en casa con progresiones sin máquinas | planeada |
| 57 | P2 | Tabla de equivalencias entre máquinas de distintas marcas | planeada |
| 58 | P2 | Explicación técnica de SMD y ES con ejemplos de este sitio | planeada |
| 59 | P3 | Historia del conocimiento: cómo cambió el consenso | planeada |
| 60 | P3 | Debates abiertos (frecuencia alta, fallo, parciales) con ambos lados | planeada |
| 61 | P3 | Casos prácticos (persona → plan → resultado) | planeada |
| 62 | P3 | Glosario con etimología y pronunciación | planeada |
| 63 | P3 | Versión en inglés | planeada |
| 64 | P3 | Resumen de 5 líneas de cada metaanálisis | planeada |
| 65 | P3 | Fichas de los 20 estudios más influyentes | planeada |
| 66 | P3 | Alertas de estudios nuevos por tema | planeada |
| 67 | P3 | Plan de especialización de hombros | planeada |
| 68 | P3 | Plan de especialización de espalda | planeada |
| 69 | P3 | Plan de especialización de pantorrillas | planeada |
| 70 | P3 | Mitos de nutrición ampliados (ventana anabólica, comidas pequeñas) | planeada |
| 71 | P3 | Suplementos con dosis exactas y marcas de calidad (certificación) | planeada |
| 72 | P3 | Hormonas naturales: qué sí afecta (sueño, grasa, energía) | planeada |
| 73 | P3 | Uso de cinturón, rodilleras y straps con evidencia | planeada |
| 74 | P3 | Respiración y bracing | planeada |
| 75 | P3 | Glosario de anglicismos de gimnasio (drop, pump, PR) | planeada |

### Editorial

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 76 | P1 | Pruebas automáticas: toda fuente citada existe y tiene URL https | ✓ hecha |
| 77 | P1 | Prueba: todo tema tiene clave y nivel de evidencia válido | ✓ hecha |
| 78 | P1 | Prueba: el quiz apunta a temas existentes | ✓ hecha |
| 79 | P1 | Plantilla para agregar un estudio (campos obligatorios) | planeada |
| 80 | P2 | Registro de cambios de contenido por fecha | planeada |
| 81 | P2 | Criterios escritos para asignar niveles A–D | planeada |
| 82 | P2 | Revisión por pares interna antes de publicar un cambio | planeada |
| 83 | P2 | Detección de enlaces rotos en las fuentes | planeada |
| 84 | P2 | Nivel de evidencia revisado por dos criterios (cantidad y calidad) | planeada |
| 85 | P2 | Marcar estudios financiados por la industria | planeada |
| 86 | P3 | Lista de estudios pendientes de revisar | planeada |
| 87 | P3 | Estilo único de redacción (verbos, unidades, rangos) | planeada |
| 88 | P3 | Página de metodología del sitio | planeada |
| 89 | P3 | Agradecimientos y licencias de las fuentes | planeada |
| 90 | P3 | Revisión anual completa de todos los niveles | planeada |

### Código

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 91 | P1 | Aviso de error por sección: si una vista falla, el resto del sitio sigue | ✓ hecha |
| 92 | P1 | Dividir data.js (~190 KB) por sección y cargar bajo demanda | planeada |
| 93 | P1 | Separar el JS del index.html en módulos | planeada |
| 94 | P2 | Generar el sitio estático por sección (mejor para buscadores) | planeada |
| 95 | P2 | Unificar renderizado de tarjetas (raíz, fisiología, tronco) en un componente | planeada |
| 96 | P2 | Eliminar los "monkey patch" de vistas (V.programa envuelto) a favor de composición | planeada |
| 97 | P2 | Esquema JSON del contenido para validar al editar | planeada |
| 98 | P2 | Motor como módulo ES con exportaciones nombradas | planeada |
| 99 | P2 | Router con historial real (atrás funciona entre secciones) | planeada |
| 100 | P2 | Estado de filtros en la URL (compartir búsquedas) | planeada |
| 101 | P3 | Linter y formato | planeada |
| 102 | P3 | Build con minificación y hash de archivos | planeada |
| 103 | P3 | Tipos con JSDoc en el motor | planeada |
| 104 | P3 | Separar estilos en un archivo con caché propia | planeada |
| 105 | P3 | Modo de desarrollo con recarga automática | planeada |
| 106 | P3 | Pruebas visuales de cada sección | planeada |

### Motor

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 107 | P0 | Pruebas unitarias del motor: splits, dosis individual, evaluador, cambios, discos, nombres (8 pruebas) | ✓ hecha |
| 108 | P1 | Biblioteca con equipo exacto (máquina, cable, mancuerna, barra) | planeada |
| 109 | P1 | Reparto de series que respete el objetivo cuando el tiempo no alcanza (avisar qué músculo queda corto) | planeada |
| 110 | P1 | Más splits (brazos, especialización, ant/post ×3) | planeada |
| 111 | P1 | Progresión semana a semana por músculo en el mesociclo | planeada |
| 112 | P1 | Pruebas del generador con perfiles extremos (65+, 2 días, 45 min) | planeada |
| 113 | P2 | Puntuación de cada ejercicio (estiramiento, estabilidad, SFR) | planeada |
| 114 | P2 | Explicar cada elección del generador | planeada |
| 115 | P2 | Evaluador de varios días (semana completa) | planeada |
| 116 | P2 | Evaluador que lea .hiks | planeada |
| 117 | P2 | Reconocimiento de nombres en inglés y abreviaturas | planeada |
| 118 | P2 | Ajuste por lesión (evitar patrones dolorosos) | planeada |
| 119 | P2 | Validación del perfil recibido desde Astra | planeada |
| 120 | P2 | Volumen por cabeza de músculo (deltoide lateral/posterior) | planeada |
| 121 | P2 | Elegir ejercicios por la curva de resistencia | planeada |
| 122 | P3 | Generador de calentamiento general | planeada |
| 123 | P3 | Cálculo de tiempo real por tipo de descanso | planeada |
| 124 | P3 | Exportar el motor como paquete npm | planeada |
| 125 | P3 | Simulador de progresión a 12 semanas | planeada |
| 126 | P3 | Biblioteca con nombres alternativos por ejercicio | planeada |

### Rendimiento

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 127 | P1 | Índice de búsqueda precalculado al cargar (hoy se crea en la primera búsqueda) | planeada |
| 128 | P2 | Renderizar secciones largas por partes (tronco: 1546 nodos) | planeada |
| 129 | P2 | Diferir tablas plegadas hasta abrirlas | planeada |
| 130 | P2 | Servicio sin internet: red primero con tiempo límite y luego caché | planeada |
| 131 | P2 | Comprimir data.js con gzip/brotli en el hosting (verificar) | planeada |
| 132 | P2 | Cargar el motor solo en Frutos, Evaluador y Biblioteca | planeada |
| 133 | P3 | Precargar la sección siguiente al pasar el dedo | planeada |
| 134 | P3 | Reducir sombras y filtros caros en móviles viejos | planeada |
| 135 | P3 | Imágenes y gráficos en SVG inline optimizado | planeada |
| 136 | P3 | Medir Core Web Vitals en producción | planeada |

### Accesibilidad

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 137 | P1 | Enlace "saltar al contenido" | ✓ hecha |
| 138 | P1 | Foco al título al cambiar de sección | ✓ hecha |
| 139 | P1 | Zona viva para anunciar resultados de búsqueda | ✓ hecha |
| 140 | P1 | Encabezados de tabla con scope y descripción | planeada |
| 141 | P2 | Navegación de tablas anchas sin perder la primera columna (sticky) | planeada |
| 142 | P2 | Contraste de los niveles C y D en tema claro | planeada |
| 143 | P2 | Árbol de inicio navegable con flechas | planeada |
| 144 | P2 | Etiquetas de los badges de nivel leídas completas | planeada |
| 145 | P2 | Quiz accesible con radio buttons | planeada |
| 146 | P3 | Modo lectura con tipografía más grande | planeada |
| 147 | P3 | Respetar prefers-contrast | planeada |
| 148 | P3 | Modo de lectura en voz alta del tema | planeada |
| 149 | P3 | Revisión con lector de pantalla real (TalkBack/VoiceOver) | planeada |

### SEO

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 150 | P1 | Metadatos Open Graph y Twitter para compartir el enlace | ✓ hecha |
| 151 | P2 | Título y descripción por sección | planeada |
| 152 | P2 | Datos estructurados (schema.org) para artículos y preguntas | planeada |
| 153 | P2 | Imagen para compartir generada por sección | planeada |
| 154 | P2 | URL amigables por tema (/sbl-tree/volumen) | planeada |
| 155 | P3 | Sitemap con una URL por tema | planeada |
| 156 | P3 | Páginas estáticas por tema para buscadores | planeada |
| 157 | P3 | Vista previa enriquecida en WhatsApp con imagen | planeada |
| 158 | P3 | Página de inicio con resumen de las 20 claves indexable | planeada |

### Herramientas

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 159 | P1 | Búsqueda incluye las fichas técnicas | ✓ hecha |
| 160 | P1 | Calculadora de macros por fase | planeada |
| 161 | P1 | Comparador de splits con tus días y tiempo | planeada |
| 162 | P2 | Calculadora de ritmo de ganancia o pérdida | planeada |
| 163 | P2 | 1RM por velocidad | planeada |
| 164 | P2 | Estimador de RIR por pérdida de velocidad | planeada |
| 165 | P2 | Exportar el plan a calendario (.ics) | planeada |
| 166 | P2 | Exportar el plan a PDF con diseño | planeada |
| 167 | P2 | Compartir un plan por enlace | planeada |
| 168 | P2 | Modo gimnasio: una pantalla por ejercicio | planeada |
| 169 | P2 | Evaluador con sugerencias automáticas de reemplazo | planeada |
| 170 | P2 | Generador de especialización | planeada |
| 171 | P2 | Simulador de "qué pasa si duermo 6 h" en la dosis | planeada |
| 172 | P3 | Temporizador de descanso en el sitio | planeada |
| 173 | P3 | Evaluador de la dieta del día | planeada |
| 174 | P3 | Votar qué investigar después | planeada |
| 175 | P3 | Comparar dos estudios | planeada |
| 176 | P3 | Calculadora de agua y electrolitos | planeada |
| 177 | P3 | Calculadora de grasa corporal por medidas (con margen de error) | planeada |
| 178 | P3 | Exportar el evaluador como PDF | planeada |
| 179 | P3 | Calculadora de volumen semanal desde tu bitácora de Astra | planeada |

### Interfaz

| # | Prioridad | Mejora | Estado |
|---|---|---|---|
| 180 | P1 | Índice flotante dentro de secciones largas | planeada |
| 181 | P1 | Buscador con sinónimos (pectoral = pecho) | planeada |
| 182 | P2 | Resultados de búsqueda agrupados por sección | planeada |
| 183 | P2 | Marcar temas como aprendidos | planeada |
| 184 | P2 | Notas personales por tema | planeada |
| 185 | P2 | Historial de temas leídos | planeada |
| 186 | P2 | Indicador de contenido nuevo desde tu última visita | planeada |
| 187 | P2 | Tablas anchas con primera columna fija | planeada |
| 188 | P2 | Modo oscuro y claro guardado por sección | planeada |
| 189 | P2 | Navegación entre temas con "anterior / siguiente" | planeada |
| 190 | P2 | Vista de comparación de tablas lado a lado en pantallas grandes | planeada |
| 191 | P3 | Animación del árbol de inicio | planeada |
| 192 | P3 | Tamaño de texto ajustable | planeada |
| 193 | P3 | Imprimir solo claves | planeada |
| 194 | P3 | Tarjeta de una clave como imagen para compartir | planeada |
| 195 | P3 | Atajos de teclado por sección | planeada |
| 196 | P3 | Etiquetas de nivel con iconos además de color | planeada |
| 197 | P3 | Mostrar cuántas fuentes respaldan cada tema | planeada |
| 198 | P3 | Resaltar en la ficha la cifra más importante | planeada |
| 199 | P3 | Modo presentación para explicar a otros | planeada |
| 200 | P3 | Tour guiado para la primera visita | planeada |
