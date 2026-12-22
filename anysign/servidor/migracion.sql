-- AnySign en el proyecto de la cuenta compartida. Solo agrega: no cambia datos ni el comportamiento de las otras apps.
-- 1) cu_data y cu_save aceptan la app 'anysign'
alter table public.cu_data drop constraint cu_data_app_check, add constraint cu_data_app_check check (app in ('astra', 'sbl', 'articfit', 'anysign'));
create or replace function public.cu_save(p_token text, p_app text, p_data text, p_enc text, p_raw integer, p_base timestamptz)
returns json language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := cu_uid(p_token); cur timestamptz; b bytea;
begin
  if p_app not in ('astra', 'sbl', 'articfit', 'anysign') then raise exception 'app_invalida' using errcode = 'P0001'; end if;
  b := case when p_enc = 'gz' then decode(p_data, 'base64') else convert_to(p_data, 'UTF8') end;
  if octet_length(b) > 3145728 then raise exception 'datos_muy_grandes' using errcode = 'P0001'; end if;
  select updated_at into cur from cu_data where user_id = uid and app = p_app;
  -- protección contra sobrescribir: si el servidor cambió después de lo que el cliente vio, avisa
  if cur is not null and p_base is not null and cur > p_base + interval '1 second' then
    return json_build_object('conflict', true, 'updated_at', cur);
  end if;
  insert into cu_data(user_id, app, enc, data, raw_bytes, updated_at) values (uid, p_app, case when p_enc = 'gz' then 'gz' else 'json' end, b, coalesce(p_raw, 0), now())
    on conflict (user_id, app) do update set enc = excluded.enc, data = excluded.data, raw_bytes = excluded.raw_bytes, updated_at = now()
    returning updated_at into cur;
  return json_build_object('conflict', false, 'updated_at', cur);
end $function$;

-- 2) tablas propias: RLS sin políticas y sin permisos; el navegador solo pasa por funciones
create table public.as_subs (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) <= 1000),
  user_id uuid not null references public.cu_users(id) on delete cascade,
  p256dh text not null check (length(p256dh) <= 200), auth text not null check (length(auth) <= 100), created_at timestamptz not null default now());
create index as_subs_user on public.as_subs(user_id);
create table public.as_due (
  user_id uuid not null references public.cu_users(id) on delete cascade, k text not null check (length(k) <= 120),
  at timestamptz not null, payload jsonb not null check (pg_column_size(payload) <= 2000), sent_at timestamptz, tries smallint not null default 0, primary key (user_id, k));
create index as_due_pending on public.as_due(at) where sent_at is null;
create table public.as_ai_use (user_id uuid not null references public.cu_users(id) on delete cascade, day date not null default current_date, n integer not null default 0, primary key (user_id, day));
create table public.as_config (k text primary key, v text not null);
alter table public.as_subs enable row level security; alter table public.as_due enable row level security; alter table public.as_ai_use enable row level security; alter table public.as_config enable row level security;
revoke all on public.as_subs, public.as_due, public.as_ai_use, public.as_config from anon, authenticated;
insert into public.as_config values ('cron', encode(extensions.gen_random_bytes(32), 'hex'));

-- 3) funciones para el navegador (validan el token de la cuenta)
create function public.as_push_save(p_token text, p_endpoint text, p_p256dh text, p_auth text) returns void language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := cu_uid(p_token);
begin
  -- solo servicios de push conocidos: evita usar el servidor para llamar a cualquier dirección
  if p_endpoint !~ '^https://([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/' then raise exception 'endpoint_invalido' using errcode = 'P0001'; end if;
  insert into as_subs(endpoint, user_id, p256dh, auth) values (p_endpoint, uid, p_p256dh, p_auth)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  delete from as_subs where user_id = uid and endpoint not in (select endpoint from as_subs where user_id = uid order by created_at desc limit 10);
end $$;
create function public.as_sync(p_token text, p_items jsonb) returns void language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := cu_uid(p_token);
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 400 then raise exception 'datos_invalidos' using errcode = 'P0001'; end if;
  delete from as_due where user_id = uid and sent_at is null and at > now(); -- lo que ya venció lo envía el cron
  insert into as_due(user_id, k, at, payload)
    select uid, left(i->>'k', 120), (i->>'at')::timestamptz, jsonb_build_object('k', left(i->>'k', 120), 'id', left(i->>'id', 40), 'd', left(i->>'d', 10), 't', left(i->>'t', 200), 'b', left(i->>'b', 200), 'q', coalesce((i->>'q')::boolean, false))
    from jsonb_array_elements(p_items) i where i->>'k' is not null and (i->>'at')::timestamptz between now() - interval '5 minutes' and now() + interval '60 days'
    on conflict (user_id, k) do nothing;
end $$;
revoke all on function public.as_push_save(text, text, text, text), public.as_sync(text, jsonb) from public;
grant execute on function public.as_push_save(text, text, text, text), public.as_sync(text, jsonb) to anon, authenticated;

-- 4) funciones solo para el servidor
create function public.as_claim() returns table(user_id uuid, k text, payload jsonb, subs jsonb) language sql security definer set search_path to 'public' as $$
  with c as (update as_due d set sent_at = now(), tries = d.tries + 1 where (d.user_id, d.k) in (select x.user_id, x.k from as_due x where x.sent_at is null and x.at <= now() and x.at > now() - interval '1 hour' order by x.at limit 200 for update skip locked) returning d.user_id, d.k, d.payload)
  select c.user_id, c.k, c.payload, (select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'keys', jsonb_build_object('p256dh', s.p256dh, 'auth', s.auth))) from as_subs s where s.user_id = c.user_id) from c $$;
create function public.as_retry(p_user uuid, p_k text) returns void language sql security definer set search_path to 'public' as $$ update as_due set sent_at = null where user_id = p_user and k = p_k and tries < 3 $$;
create function public.as_ai_take(p_token text, p_max integer) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := cu_uid(p_token); c integer;
begin insert into as_ai_use(user_id, n) values (uid, 1) on conflict (user_id, day) do update set n = as_ai_use.n + 1 returning n into c; return c <= p_max; end $$;
create function public.as_vapid(p_new text) returns text language plpgsql security definer set search_path to 'public' as $$
begin insert into as_config values ('vapid', p_new) on conflict (k) do nothing; return (select v from as_config where k = 'vapid'); end $$;
revoke all on function public.as_claim(), public.as_retry(uuid, text), public.as_ai_take(text, integer), public.as_vapid(text) from public, anon, authenticated;
grant execute on function public.as_claim(), public.as_retry(uuid, text), public.as_ai_take(text, integer), public.as_vapid(text) to service_role;
grant select on public.as_config to service_role; grant select, delete on public.as_subs to service_role;

-- 5) cada minuto: llama al servidor solo si hay algún aviso pendiente. Limpieza diaria.
select cron.schedule('anysign_avisos', '* * * * *', $$select net.http_post(url := 'https://lsvyryanshcuysowlysp.supabase.co/functions/v1/anysign', headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select v from public.as_config where k = 'cron')), body := '{"op":"send"}'::jsonb) where exists (select 1 from public.as_due d join public.as_subs s using (user_id) where d.sent_at is null and d.at <= now() and d.at > now() - interval '1 hour')$$);
select cron.schedule('anysign_limpieza', '23 4 * * *', $$delete from public.as_due where at < now() - interval '2 days'; delete from public.as_ai_use where day < current_date - 7$$);
