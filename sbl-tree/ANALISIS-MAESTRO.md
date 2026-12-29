# AstraTree · Análisis maestro técnico

> Análisis brutal del sitio tal como está en la rama del PR #30 (2 de diciembre de 2026). Todo lo que tiene número se midió: Playwright en un iPhone 13 emulado con la CPU 4 veces más lenta (un teléfono de gama media), el motor corrido en Node sobre 560–1.680 combinaciones de perfil, y conteos directos del código y de los datos.

## Veredicto

AstraTree tiene **más contenido y más rigor que casi cualquier sitio de su tipo**, pero creció a base de parches: una sola página de 178 KB con 1.369 líneas de JavaScript en línea, 38 secciones en una barra horizontal, vistas redefinidas hasta 3 veces, y todo el contenido (980 KB) descargado antes de mostrar nada. El generador ya hace rutinas completas, pero **solo pone en su rango ideal a 6,5 de 13 músculos** en promedio. Un tercio de las fuentes no enlaza al estudio exacto, los 179 videos no los ha visto nadie, y en tema claro los enlaces no pasan el contraste mínimo de lectura.

| Área | Nota | Lo mejor | Lo peor |
|---|---|---|---|
| Ciencia y contenido | 7/10 | 128 fuentes, niveles A–D en todo, 44 estudios con ficha | 32 fuentes son una búsqueda en PubMed, no el artículo; 29 con «varios autores» |
| Motor de rutinas | 6,5/10 | 1.680 combinaciones completas, 1,1 ms por rutina | 6,5/13 músculos en rango; 12 % de los días se pasan >10 min |
| Ejercicios e imágenes | 6/10 | 179 ejercicios, 103 con fotos reales | 45 guías propias de 179; 52 figuras promedian 5,8/10; 15 sin imagen |
| Videos y creadores | 5/10 | 179 videos enlazados, 14 expedientes | 0 videos verificados por una persona |
| Experiencia de uso | 5,5/10 | Mucho, bien conectado con Astra | 38 secciones en una fila; sin jerarquía; vistas de 8.400 nodos |
| Accesibilidad | 6/10 | Imágenes con alt, controles con etiqueta | Enlaces 3,85:1 en tema claro (mínimo 4,5); 12 saltos de encabezado |
| Rendimiento | 5/10 | Búsqueda en 240 ms; generador en 1 ms | 980 KB y 32 archivos antes de pintar; biblioteca 837 ms; cadenas 8.400 nodos |
| Arquitectura | 4/10 | Sin dependencias; motor separado y probado | Monolito con monkey-patching; 98 globales; 20 escuchas globales |
| Calidad y pruebas | 6/10 | 26 pruebas de motor y datos + e2e | Sin CI: nadie corre las pruebas en cada cambio |
| PWA, SEO e integración | 6/10 | Funciona sin internet; Astra conectado | Ícono solo SVG (falla en iOS); sin og:image; fecha «actualizado» desfasada |

**Nota global: 5,7 / 10.** Contenido de 8, plataforma de 4.

## Mediciones clave

| Medición | Valor | Referencia |
|---|---|---|
| Peso descargado al abrir | 980 KB en 32 archivos | < 300 KB para la primera pantalla |
| Primera carga (CPU ×4) | ~0,97 s hasta `DOMContentLoaded` (archivos locales; en red real será más) | < 2,5 s LCP en 4G |
| Render de la biblioteca | 837 ms | < 200 ms para que no se sienta lento |
| Render de cadenas | 606 ms y 8.400 nodos | < 1.500 nodos por vista |
| Render del generador | 307 ms (genera 9 rutinas: la tuya, 7 escuelas y plantillas) | < 100 ms |
| Búsqueda | 240 ms | < 100 ms |
| Secciones en la barra | 38 | 5–7 grupos |
| `V.programa` redefinida | 3 veces (y `planText` 2) | 1 |
| Variables globales en index.html | 98 | módulos |
| Fuentes | 128: 32 búsqueda PubMed, 1 DOI, 29 «varios autores» | 100 % con DOI o PMID |
| Guías propias | 45 de 179 | 179 |
| Videos verificados | 0 de 179 | ≥ 90 % |
| Músculos en rango (promedio, 560 perfiles) | 6,5 / 13 | ≥ 11 / 13 |
| Días >10 min sobre lo pedido | 12 % | 0 % |
| Contraste en tema claro | texto 15,4:1 ✓ · apagado 5,5:1 ✓ · enlaces 3,85:1 ✗ · naranja 3,91:1 ✗ · amarillo 3,94:1 ✗ | ≥ 4,5:1 |
| Saltos de encabezado (h2→h4) | 12 | 0 |
| Vistas sin `h1` | 2 (Plan maestro, Pendientes) | 0 |
| CI | ninguna | pruebas en cada PR |

## Las 10 que más importan (hacer primero)

1. **Rango por músculo** (#11): que el generador deje ≥ 11/13 músculos en su rango.
2. **Verificar los 179 videos** (#31): hoy pueden mostrar otro ejercicio.
3. **Fuentes exactas** (#1): 32 búsquedas → DOI/PMID; quitar «varios autores».
4. **Navegación en 6 grupos** (#41): 38 secciones en una fila no se pueden usar.
5. **Contraste AA en tema claro** (#51).
6. **Carga por partes** (#61): el inicio no debe bajar 980 KB.
7. **Cadenas y biblioteca virtualizadas** (#62, #63).
8. **CI con las pruebas** (#81).
9. **Partir index.html en módulos** (#71).
10. **Guías propias para los 134 restantes** (#21).

## Las 100 mejoras

Impacto: **A** alto · **M** medio · **B** bajo. Esfuerzo: **S** horas · **M** días · **L** semanas.

### 1. Ciencia y contenido

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 1 | 32 de 128 fuentes enlazan a una búsqueda de PubMed, no al artículo | Reemplazar por DOI o PMID exacto y validar que cada enlace abre el artículo | A | M |
| 2 | 29 fuentes dicen «varios autores» | Autores reales (primer autor et al.) y revista con volumen y páginas | A | M |
| 3 | Solo 1 fuente con DOI | Campo `doi` obligatorio en `SOURCES` y prueba que lo exija | M | S |
| 4 | Preprints (p. ej. Pelland 2025) citados con su estado de 2024 | Revisar si ya se publicaron y actualizar revista y estado | A | S |
| 5 | `UPDATED` dice 2026-11-30 y el prompt para IA repite esa fecha | Fecha calculada del último cambio de contenido y visible en el pie | B | S |
| 6 | Los niveles A–D son juicio editorial sin criterio escrito por tema | Tabla de criterios (nº de metaanálisis, población, consistencia) y el porqué del nivel en cada tema | A | M |
| 7 | Tamaños de efecto casi ausentes fuera de Gráficas | Añadir el efecto (SMD, % de cambio, IC) a cada recomendación A/B | A | L |
| 8 | No se distinguen estudios en entrenados y no entrenados | Etiqueta de población (entrenados, novatos, mujeres, mayores) por estudio | M | M |
| 9 | Sin revisión de estudios que contradigan las recomendaciones | Sección «evidencia en contra» por tema | M | M |
| 10 | Sin registro de cambios de contenido | Bitácora con fecha, qué cambió y qué estudio lo motivó | M | S |

### 2. Motor de rutinas

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 11 | Solo 6,5 de 13 músculos quedan en su rango, en promedio | Optimizar el reparto de series con el rango de cada músculo como restricción (programación entera simple o búsqueda local) | A | M |
| 12 | 12 % de los días se pasan más de 10 min de lo pedido | El tope por sesión debe usar los minutos estimados, no series ÷ 3,2 | A | S |
| 13 | El puntaje de ejercicio usa pesos a mano (30/24/16…) | Documentar y calibrar los pesos con los estudios comparativos; prueba de sensibilidad | M | M |
| 14 | Solo 35 entradas de evidencia directa (`EVID`) para 179 ejercicios | Ampliar con los estudios comparativos de la biblioteca (regionales, longitudes) | M | M |
| 15 | La frecuencia por músculo no es un objetivo explícito | Exigir ≥ 2 días por músculo cuando el split lo permite | M | S |
| 16 | La orden del día no considera fatiga acumulada entre músculos que se ayudan | Separar empujes y jalones pesados del mismo grupo en días seguidos | M | M |
| 17 | La progresión es la misma para todos (doble progresión) | Progresión por tipo: carga para compuestos, reps para aislados, series para rezagados | M | M |
| 18 | La descarga es fija (semana final, 50 %) | Descarga reactiva con el historial de Astra (caída de rendimiento o RIR) | M | M |
| 19 | No genera semanas distintas (ondulación) | Opción de periodización ondulante (pesado/ligero) por día | B | M |
| 20 | Explicaciones del «por qué» genéricas | Por cada ejercicio, la razón concreta de su elección (puntaje, estudio, equipo, molestia evitada) | M | S |

### 3. Ejercicios, biblioteca e imágenes

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 21 | Solo 45 de 179 ejercicios tienen guía propia | Escribir las 134 restantes, empezando por las que más usa el generador | A | L |
| 22 | 52 figuras visibles con nota media 5,8/10 | Rehacer las 25 aproximadas y la vista desde arriba para movimientos fuera del plano | M | L |
| 23 | 15 ejercicios sin ninguna imagen | Dibujo propio o foto con permiso | M | M |
| 24 | 76 ejercicios sin foto real | Fotos propias o de dominio público adicionales | M | M |
| 25 | La ficha de ejercicio apila figura, video, guía, errores, curva, puntaje, alternativas y botones en una sola columna | Ficha en pestañas: Cómo · Por qué · Videos · Alternativas | A | M |
| 26 | Los filtros no se guardan entre visitas | Guardar filtros en el enlace (#biblioteca?m=...) para compartir y volver | M | S |
| 27 | Sin comparación lado a lado de dos ejercicios en la biblioteca | Comparador con puntaje, curva, figura y estudios | B | M |
| 28 | Sin ROM o región que crece por ejercicio en datos | Campo de región (proximal/distal, cabeza) para filtros y cadenas | M | M |
| 29 | Nombres solo en español con algunos alias | Alias en inglés y jerga completos para búsqueda | B | S |
| 30 | Sin ejercicios unilaterales marcados como tales | Campo `uni` para el generador (asimetrías, tiempo doble) | B | S |

### 4. Videos y creadores

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 31 | 0 de 179 videos verificados | Revisarlos (la sección Revisar videos ya existe) y bloquear los no verificados en el generador | A | M |
| 32 | Un solo video por ejercicio en la mayoría | Segundo video de otra escuela para comparar | B | M |
| 33 | «Explorar en TikTok» busca el nombre en inglés + «form» sin filtrar | Búsqueda por los creadores con expediente (`@usuario + ejercicio`) | M | S |
| 34 | Los expedientes no tienen fecha de revisión | Fecha y versión por expediente; avisar si tiene más de 6 meses | M | S |
| 35 | Sin contraste explícito «lo que dice el creador vs la evidencia» en la ficha del ejercicio | Mostrar 1 línea del expediente en el ejercicio cuando su video está enlazado | M | S |
| 36 | Los videos dependen de que TikTok no borre el contenido | Comprobación periódica (manual o con un script) de enlaces caídos | M | S |
| 37 | Sin créditos en las imágenes de las escuelas | Créditos y enlace en cada escuela del generador | B | S |
| 38 | Creadores sin ejercicios enlazados no aparecen en la biblioteca | Filtro «videos de @creador» | B | S |
| 39 | Sin aviso de que el video puede no corresponder | Marca «sin verificar» visible junto al video | A | S |
| 40 | Expedientes en Markdown parseados con un parser propio | Pruebas del parser con tablas, listas y enlaces | B | S |

### 5. Experiencia de uso

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 41 | 38 secciones en una barra horizontal | 6 grupos: Aprender · Entrenar · Ejercicios · Ciencia · Comunidad · Herramientas, con submenú | A | M |
| 42 | Inicio con decenas de tarjetas | Inicio por intención: «Quiero mi rutina», «Quiero aprender un ejercicio», «Quiero la evidencia» | A | M |
| 43 | El generador ocupa 3 pantallas antes del primer ejercicio | Asistente de 3 pasos y luego la rutina; filtros técnicos en un panel | A | M |
| 44 | Sin estado vacío ni guía para primerizos | Recorrido de 30 s la primera vez | M | S |
| 45 | La búsqueda no tolera errores de escritura | Búsqueda difusa (distancia de edición) | M | S |
| 46 | Resultados de búsqueda sin agrupar | Agrupar por tipo (ejercicio, tema, estudio) | M | S |
| 47 | Sin migas de pan dentro de las secciones largas | Índice flotante y «volver a» | B | S |
| 48 | Sin modo gimnasio (pantalla de la rutina de hoy) | Vista «Hoy» con un ejercicio por pantalla, temporizador y enlace a Astra | A | M |
| 49 | Impresión de la rutina sin probar | Hoja imprimible de una página por día | B | S |
| 50 | Sin preferencias guardadas visibles (unidades, idioma, tema) | Panel de ajustes | B | S |

### 6. Accesibilidad

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 51 | Enlaces 3,85:1, naranja 3,91:1, amarillo 3,94:1 en tema claro | Oscurecer `--leaf`, `--fruit` y `--C` en claro hasta ≥ 4,5:1 | A | S |
| 52 | 12 saltos de encabezado | Jerarquía h1→h2→h3 sin saltos | M | S |
| 53 | 2 vistas sin `h1` | El título del Markdown como `h1` | M | S |
| 54 | Muchos objetivos táctiles < 32 px (chips, enlaces en línea) | Mínimo 44 × 44 en botones y chips | M | S |
| 55 | Animaciones de figuras sin control | Botón de pausa por figura (WCAG 2.2.2) | M | S |
| 56 | Cambios de vista sin anuncio | Región `aria-live` con el título de la vista | M | S |
| 57 | Tablas largas sin `caption` ni `scope` | `caption` y `scope` en encabezados | B | S |
| 58 | Detalles plegables con resúmenes ambiguos | Resúmenes descriptivos | B | S |
| 59 | Sin prueba automática de accesibilidad | axe-core en la e2e | M | S |
| 60 | Gráficas SVG sin tabla alternativa | Tabla de datos accesible bajo cada gráfica | M | S |

### 7. Rendimiento

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 61 | 980 KB y 32 archivos antes de mostrar el inicio | Cargar data.js, guides, studies, ideas, tiktok bajo demanda por vista | A | M |
| 62 | Cadenas: 8.400 nodos y 606 ms | Render perezoso por músculo (abrir uno a la vez) | A | S |
| 63 | Biblioteca: 837 ms | Virtualizar la lista o paginar con `content-visibility` | A | S |
| 64 | El generador genera 9 rutinas por render (307 ms) | Calcular escuelas y plantillas al abrir su panel | M | S |
| 65 | Cada cambio de filtro re-renderiza la vista completa | Actualizar solo la lista | M | M |
| 66 | Sin minificación | Minificar en un paso de build (esbuild) | M | S |
| 67 | El índice de búsqueda se construye en el primer uso (240 ms) | Precalcularlo en un worker o en el build | B | S |
| 68 | Figuras animan en `requestAnimationFrame` todo el tiempo visibles | Animar a 30 fps y parar fuera de foco de la pestaña | B | S |
| 69 | Service worker red-primero para todo | Estrategia stale-while-revalidate para datos e imágenes | M | S |
| 70 | Imágenes no precargadas para offline | Precargar las fotos de la rutina generada | B | S |

### 8. Arquitectura y código

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 71 | index.html de 178 KB con 1.369 líneas de JS en línea | Separar en módulos ES (vistas, utilidades, estado) | A | M |
| 72 | `V.programa` redefinida 3 veces y `planText` 2 (monkey-patching) | Una definición por vista; extensiones con hooks | A | S |
| 73 | 98 globales en index.html | Encapsular en módulos | M | M |
| 74 | 20 escuchas globales (`click`, `change`, `input`) con lógica mezclada | Un router de eventos por `data-act` | M | S |
| 75 | HTML por concatenación de strings con `esc` manual en 43 `innerHTML` | Función de plantilla con escape automático | A | M |
| 76 | Estado del perfil (`P`) mutado desde muchos lugares | Store único con acciones y guardado | M | M |
| 77 | engine.js mezcla datos (LIB, CUES, SBLX) y lógica (89 KB) | Separar datos del motor | M | S |
| 78 | Versiones `?v=` y del service worker a mano | Hash de contenido automático en el build | M | S |
| 79 | Sin tipos | JSDoc + `// @ts-check` en motor y datos | M | M |
| 80 | Lógica de Astra duplicada (lectura de localStorage en 2 sitios) | Un adaptador compartido Astra ↔ SBL | B | S |

### 9. Calidad, pruebas y CI

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 81 | Sin CI: las 26 pruebas solo corren si alguien las ejecuta | GitHub Actions con motor, datos, e2e de AstraTree y Astra en cada PR | A | S |
| 82 | Sin pruebas visuales | Capturas de referencia por vista (Playwright) | M | M |
| 83 | Sin prueba de enlaces externos | Script mensual que revisa DOI, PubMed y TikTok | M | S |
| 84 | Sin presupuesto de rendimiento | Prueba que falle si una vista pasa de 200 ms o 1.500 nodos | M | S |
| 85 | Sin linter | ESLint con reglas básicas | B | S |
| 86 | Sin pruebas de las 38 vistas (solo algunas) | Cada vista renderiza sin error ni desborde horizontal | A | S |
| 87 | La calidad de las figuras se mide a mano | Prueba de proporciones y ángulos para todas (ya existe parcial) | B | S |
| 88 | Sin prueba de contraste | Comprobar ≥ 4,5:1 de todos los colores de texto en ambos temas | M | S |
| 89 | Sin pruebas del parser de Markdown | Casos de prueba | B | S |
| 90 | Sin monitoreo de errores en producción | Registro local de errores con botón «reportar» | B | S |

### 10. PWA, SEO, datos e integración con Astra

| # | Problema (medido) | Mejora | Imp. | Esf. |
|---|---|---|---|---|
| 91 | El ícono del manifiesto es solo un SVG en data-URI | Íconos PNG 192 y 512, maskable y apple-touch-icon | A | S |
| 92 | Sin `og:image` | Imagen para compartir | M | S |
| 93 | Una sola URL para todo (hash): los buscadores ven una página | Páginas estáticas por tema y ejercicio generadas en el build | M | L |
| 94 | Sin datos estructurados | JSON-LD (`HowTo` por ejercicio, `ScholarlyArticle` por fuente) | B | S |
| 95 | Sin `llms.txt` ni sitemap | Generarlos | B | S |
| 96 | El asistente de Astra no muestra los filtros técnicos nuevos | Llevar volumen, reps, RIR, técnica y mesociclo al asistente de Astra | A | S |
| 97 | AstraTree lee Astra solo si comparten navegador | Exportar/importar el perfil y el historial con un código o archivo | M | M |
| 98 | Sin respaldo de favoritos, plan de 34 pasos y filtros | Exportar e importar el estado de AstraTree | B | S |
| 99 | Solo español | Inglés con el mismo contenido (los nombres ya existen) | M | L |
| 100 | Sin métricas de uso para decidir qué mejorar | Contadores locales opcionales (vistas más usadas) y encuesta de 1 pregunta | B | S |

## Plan sugerido

- **Semana 1 (rápidas, alto impacto):** #12, #31 (empezar), #39, #51–54, #62–64, #72, #81, #86, #91, #96.
- **Semanas 2–3:** #1–4, #11, #41–43, #61, #71, #74–75.
- **Mes 2:** #21, #25, #48, #65, #76–79, #82–84.
- **Después:** #7, #22–24, #93, #99.

*Mediciones reproducibles: los scripts de auditoría usan Playwright con archivos locales (sin red), así que los tiempos reales en un teléfono con 4G serán mayores; las proporciones entre vistas sí son representativas.*

## Progreso

### Semana 1 · hecho (2 de diciembre de 2026)

| # | Qué se hizo | Antes → después (medido) |
|---|---|---|
| 12 | El tope de cada sesión usa los minutos estimados; nunca quita un ejercicio ni rompe la cobertura | Días >10 min sobre lo pedido: 12 % → 4,4 %; rutinas completas: 560/560 |
| 39 | Marca «sin verificar» / «no corresponde» junto a cada video (respeta lo revisado en «Revisar videos») | 179 videos sin aviso → todos marcados hasta que alguien los revise |
| 51 | Colores del tema claro oscurecidos | Enlaces 3,85 → 5,24:1 · naranja 3,91 → 5,05:1 · amarillo 3,94 → 5,69:1 |
| 52 | Encabezado de sección para lectores de pantalla cuando una vista salta de h1 a h3 | 12 saltos → 0 |
| 53 | Plan maestro y Pendientes con su título como h1 | 2 vistas sin h1 → 0 |
| 54 | Chips y enlaces de ejercicio con alto mínimo de 36 px | — |
| 62 | Cadenas: cada músculo se dibuja al abrirlo | Ya no está entre las vistas lentas (antes 606 ms y 8.400 nodos) |
| 63 | Biblioteca con `content-visibility` | 837 → 190 ms |
| 64 | Comparar escuelas y plantillas se calculan al abrir su panel | Generador 307 → 163 ms |
| 72 | Una sola definición de `V.programa` y `planText` | 3 → 1; index.html 178 → 171 KB |
| 81 | GitHub Actions corre motor, datos y las dos e2e en cada PR y push a main | Sin CI → CI |
| 86 | Prueba e2e que abre todas las vistas: sin error, un h1 y sin desborde | — |
| 91 | Íconos PNG 192/512, maskable, apple-touch-icon y og:image | Solo SVG → instalable en iOS y Android |
| 96 | El asistente de Astra muestra volumen, reps, RIR, técnica, mesociclo y segunda prioridad, y la rutina muestra tempo y técnica | — |

Pendiente de la semana 1: **#31** (verificar videos) necesita a una persona viéndolos; queda la marca «sin verificar» mientras tanto.
