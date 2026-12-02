# Cuenta compartida · Astra Hik's, SBL~Tree y ArticFit

Una cuenta para las tres apps, en Supabase (proyecto «LukOffMon's Project», tablas con prefijo `cu_`). Sin correo.

- **Crear cuenta:** usuario (3–24: letras, números, `.` `_` `-`), contraseña (8–72) y 3 preguntas de seguridad con sus respuestas.
- **Recuperar:** usuario → sus 3 preguntas → las 3 respuestas + contraseña nueva. Cierra las sesiones anteriores.
- **Seguridad:** contraseña y respuestas con bcrypt (`pgcrypto`); las respuestas se comparan sin mayúsculas, acentos ni espacios extra. Las tablas tienen RLS sin políticas: el navegador solo puede llamar a las funciones `cu_signup`, `cu_login`, `cu_questions`, `cu_recover`, `cu_me`, `cu_logout`, `cu_save`, `cu_load`, `cu_change_password`, `cu_change_questions` y `cu_delete_account`. La sesión es un token aleatorio de 256 bits; en la base solo se guarda su SHA-256. Vence a los 90 días sin uso.
- **Límites:** 8 intentos de entrar por usuario cada 15 min, 5 de recuperar por hora, 20 consultas de preguntas por hora, 60 fallos por IP por hora y 10 cuentas nuevas por IP por hora. Los fallos se registran sin revertir la transacción (las funciones devuelven `{error}` en vez de lanzar excepción).
- **Datos:** una fila por usuario y app (`cu_data`), JSON comprimido con gzip en el navegador (≈ 17 % del tamaño), máximo 3 MB comprimidos. Solo se sube cuando cambia (huella cyrb53) y con protección contra sobrescribir (`p_base`): si la nube y el dispositivo cambiaron, se pregunta cuál conservar; si un lado está vacío, gana el que tiene datos.
- **Limpieza:** `pg_cron` borra cada día las sesiones vencidas y los intentos de más de 2 días.
- **Migraciones:** `cu_cuentas_astra_sbl_articfit` y `cu_intentos_sin_rollback` (en el historial de migraciones del proyecto).

Uso en una app:

```js
Cuenta.init({app: 'articfit', label: 'ArticFit', mount: '#cu-slot',
  collect: () => localStorage.getItem('articfit-v1'),   // texto a guardar
  apply: json => { /* reemplaza los datos locales y vuelve a dibujar */ },
  isEmpty: json => false});                              // ¿estos datos están vacíos?
```
