# Prompt maestro · Astra 4.0

**Objetivo:** que Astra Hik's diga qué hacer hoy en cada serie, con tus datos y con evidencia visible, sin cuentas ni servidores.

**Reglas**
- La lógica vive en `sbl-tree/coach.js` y `sbl-tree/engine.js` como funciones puras con pruebas. `astra-hiks/index.html` solo conecta y dibuja.
- Todo ajuste automático se explica en pantalla. Los que cambian datos guardados se pueden deshacer.
- Cada consejo cita su fuente y su nivel (fuerte, moderada, inicial). Los umbrales propios se marcan en el código como «criterio».
- Los datos y archivos `.hiks` anteriores siguen abriendo.
- **Terminado** = una comprobación por función en `tests/e2e.js` (secciones 17 a 19), sin desbordes a 320 y 390 px y sin errores de JavaScript.

## 10 súper mejoras
1. Carga de hoy exacta (doble progresión con RIR).
2. RIR por serie con un toque.
3. Mesociclo y descarga que se aplican solos.
4. Check-in: sueño, agujetas, energía y molestias.
5. «Tengo X minutos».
6. Regreso tras una pausa.
7. Siguiente bloque según lo que de verdad hiciste.
8. Superseries con descanso compartido.
9. Diagnóstico de estancamiento.
10. «Por qué» con su estudio, y dato del día.

## 40 mejoras
1. RIR en `.hiks`, respaldo y CSV, con músculo y 1RM.
2. Volumen indirecto también con apodos.
3. El siguiente bloque entiende placas, peso corporal y RIR.
4. Cuenta los ejercicios con nombre propio.
5. Las series planeadas se respetan.
6. Descanso extra si perdiste varias reps.
7. Ajuste de carga dentro de la sesión.
8. Botones − / + de peso.
9. Hora estimada de término.
10. Calentamiento según unidad y reps.
11. Barra configurable y discos exactos.
12. «Me molestó» por ejercicio, con memoria.
13. Aviso de peso raro (kg o lb).
14. Cargar lo que toca en todos los ejercicios.
15. Empezar una descarga ahora.
16. Elegir la semana del mesociclo.
17. Técnica, tempo y calentamiento en la rutina SBL.
18. Escuela y equipo en el asistente SBL.
19. Articulación a cuidar.
20. Superseries y calentamiento opcionales.
21. Sesión de 20 minutos.
22. Sesión de hotel o casa.
23. Recuperación por músculo.
24. Días por semana de cada músculo.
25. Volumen con mínimo y máximo.
26. Equilibrio empuje/jalón y cuádriceps/isquios.
27. Filtro de progreso por músculo.
28. Récords por rango de reps.
29. Tabla de cargas por reps.
30. Comparación con hace 3 meses.
31. Meta de 1RM con fecha estimada.
32. Fuerza relativa.
33. Tendencia de peso, también con los datos de ArticFit.
34. Resumen del mes.
35. Calidad de la sesión.
36. Qué toca la próxima vez.
37. Energía contra rendimiento.
38. Músculo asignable a tus ejercicios.
39. Juntar ejercicios duplicados.
40. Limpiar sesiones vacías.
