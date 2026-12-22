# Servidor de AnySign (Supabase)

Sin esto AnySign funciona en el dispositivo: voz, tareas, calendario y avisos con la app abierta. El servidor agrega sincronización entre dispositivos, avisos con la app cerrada y ayuda de Claude.

## Activarlo

1. **Migración**: ejecuta `migracion.sql` una sola vez en el proyecto de la cuenta compartida. Crea las tablas `as_*`, dos tareas programadas y permite la app `anysign` en `cu_data` y `cu_save`. No cambia datos de las otras apps.
2. **Función**: publica `index.ts` como `anysign` con `verify_jwt = false`. La función valida por su cuenta la sesión de la cuenta o el secreto del cron.
3. **IA, opcional**: agrega el secreto `ANTHROPIC_API_KEY` en Edge Functions. Cada consulta tiene costo. Sin la clave responde 503 y la app usa su intérprete local.

`ANYSIGN_MODEL` cambia el modelo (por omisión `claude-opus-5-6`, que requiere retención de datos de 30 días; `claude-haiku-5-5` es más barato). Si Claude rechaza una solicitud, la API puede pasarla a otro modelo (`fallbacks`).

## Seguridad

- Las tablas `as_*` tienen RLS sin políticas: el navegador solo usa `as_push_save` y `as_sync`, que validan el token de sesión.
- Las llaves de Web Push y el secreto del cron se generan en el servidor y viven en `as_config`. Ninguna clave va en el repositorio.
- La IA tiene un límite de 60 consultas por persona al día, y la app valida cada acción que devuelve.
- Solo se aceptan direcciones de los servicios de push de Google, Mozilla, Apple y Microsoft.

## Deshacerlo

```sql
select cron.unschedule('anysign_avisos'), cron.unschedule('anysign_limpieza');
drop function public.as_push_save, public.as_sync, public.as_claim, public.as_retry, public.as_ai_take, public.as_vapid;
drop table public.as_subs, public.as_due, public.as_ai_use, public.as_config;
```
