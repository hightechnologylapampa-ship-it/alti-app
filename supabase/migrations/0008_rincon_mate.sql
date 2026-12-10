-- =====================================================================
-- Alti · "El Rincón del Mate y Soporte Solidario"  (página /rincon)
--
--   LIBRO DE VISITAS (postales tipo polaroid)
--   * visitas: foto (Supabase Storage, bucket público `rincon`), saludo
--     (máx. 150), de dónde vienen (opcional). Se ven sin login; para
--     publicar hay que estar logueado.
--     +10 Alti Puntos por postal, sólo la primera de cada día (hora AR).
--   * MODERACIÓN: Supabase → Table Editor → visitas → `visible` = false.
--
--   RED DE AUXILIO ENTRE RUTEROS
--   * auxilio_preguntas: consulta rápida (máx. 200). Se puede marcar como
--     urgente: ahí se avisa por notificación push a los locales que la
--     activaron. Quien pregunta la marca como resuelta y pasa al archivo.
--   * auxilio_respuestas: respuestas cortas (máx. 200) anidadas.
--   * profiles.is_local: los vecinos de General Acha. Se marca solo cuando
--     el usuario elige "Local" en su perfil (y el staff lo puede cambiar).
--     +5 Alti Puntos al local por cada pregunta que responde (una vez por
--     pregunta, hasta 6 por día).
--   * push_subscriptions: celulares que aceptaron recibir avisos.
--   * MODERACIÓN: `visible` = false en auxilio_preguntas / auxilio_respuestas.
--
-- Ejecutar DESPUÉS de 0001 … 0007.
-- =====================================================================

alter type public.point_reason add value if not exists 'rincon';
alter type public.point_reason add value if not exists 'auxilio';

-- =====================================================================
-- Vecinos de General Acha (is_local)
-- =====================================================================

alter table public.profiles add column if not exists is_local boolean not null default false;
update public.profiles set is_local = true where kind = 'local' and not is_local;

-- Al elegir "Local" / "Viajero" en el perfil, is_local acompaña el cambio.
create or replace function public.sync_is_local()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' or new.kind is distinct from old.kind then
    new.is_local := (new.kind = 'local');
  end if;
  return new;
end $$;

drop trigger if exists profiles_sync_is_local on public.profiles;
create trigger profiles_sync_is_local before insert or update of kind on public.profiles
  for each row execute function public.sync_is_local();
-- Nadie se lo cambia a mano desde la app: no hay grant de update (is_local).

-- Mes actual (hora AR), con desplazamiento hacia atrás.
create or replace function public.rincon_mes(p_offset integer default 0)
returns date language sql stable as $$
  select (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires')
          - make_interval(months => greatest(p_offset, 0)))::date;
$$;

-- =====================================================================
-- Libro de visitas
-- =====================================================================

-- Bucket público para las fotos (máx. 3 MB; la app ya las achica a ~300 KB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rincon', 'rincon', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Cada usuario sube sólo dentro de su carpeta: rincon/<su id>/archivo.jpg
drop policy if exists "rincon: subir mi foto" on storage.objects;
create policy "rincon: subir mi foto" on storage.objects for insert to authenticated
  with check (bucket_id = 'rincon' and (storage.foldername(name))[1] = auth.uid()::text);

create table if not exists public.visitas (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  foto_url   text not null check (char_length(foto_url) <= 500),
  saludo     text not null check (char_length(saludo) between 2 and 150),
  origen     text check (origen is null or char_length(origen) between 2 and 60),
  visible    boolean not null default true,   -- moderación: false = oculta
  created_at timestamptz not null default now()
);
create index if not exists visitas_visible_idx on public.visitas (visible, created_at desc);
create index if not exists visitas_user_idx on public.visitas (user_id, created_at desc);

-- ---------- Publicar una postal ----------
create or replace function public.rincon_publicar_visita(p_foto_url text, p_saludo text, p_origen text default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_saludo text := trim(coalesce(p_saludo, ''));
  v_origen text := nullif(left(trim(coalesce(p_origen, '')), 60), '');
  v_id bigint;
  v_points integer := 0;
begin
  if v_uid is null then raise exception 'Ingresá para dejar tu postal'; end if;
  if coalesce(p_foto_url, '') !~ ('^https://[^/]+/storage/v1/object/public/rincon/' || v_uid::text || '/[A-Za-z0-9._-]+$') then
    raise exception 'Subí una foto para tu postal';
  end if;
  if char_length(v_saludo) < 2 then raise exception 'Escribí un saludo'; end if;
  if char_length(v_saludo) > 150 then raise exception 'El saludo tiene un máximo de 150 caracteres'; end if;
  if v_origen is not null and char_length(v_origen) < 2 then v_origen := null; end if;
  if (select count(*) from visitas where user_id = v_uid and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Ya dejaste varias postales. Probá de nuevo en un rato';
  end if;

  insert into visitas(user_id, foto_url, saludo, origen)
  values (v_uid, p_foto_url, v_saludo, v_origen)
  returning id into v_id;

  if (select count(*) from visitas
       where user_id = v_uid
         and (created_at at time zone 'America/Argentina/Buenos_Aires')::date = v_hoy) = 1 then
    v_points := 10;
    perform _add_points(v_uid, v_points, 'rincon', v_id::text);
  end if;
  return json_build_object('id', v_id, 'points', v_points);
end $$;

-- ---------- Postales visibles (público), de la más nueva a la más vieja ----------
create or replace function public.rincon_postales(p_limit integer default 30)
returns table(id bigint, foto_url text, saludo text, origen text, created_at timestamptz,
              display_name text, kind public.user_kind)
language sql stable security definer set search_path = public as $$
  select v.id, v.foto_url, v.saludo, v.origen, v.created_at, p.display_name, p.kind
    from visitas v
    join profiles p on p.id = v.user_id
   where v.visible
   order by v.created_at desc
   limit least(greatest(p_limit, 1), 60);
$$;

-- ---------- Contador del mes (Inicio) ----------
create or replace function public.rincon_visitas_mes()
returns table(visitas integer, viajeros integer, fotos text[])
language sql stable security definer set search_path = public as $$
  with mes as (
    select v.* from visitas v
     where v.visible
       and (v.created_at at time zone 'America/Argentina/Buenos_Aires')::date >= rincon_mes(0)
  )
  select (select count(*)::integer from mes),
         (select count(distinct user_id)::integer from mes),
         coalesce((select array_agg(foto_url) from (select foto_url from mes order by created_at desc limit 3) f), '{}');
$$;

-- =====================================================================
-- Red de auxilio entre ruteros
-- =====================================================================

create table if not exists public.auxilio_preguntas (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  texto       text not null check (char_length(texto) between 5 and 200),
  urgente     boolean not null default false,
  notificada  boolean not null default false,   -- se mandó el aviso push a los locales
  resuelta    boolean not null default false,
  resuelta_at timestamptz,
  visible     boolean not null default true,    -- moderación: false = oculta
  created_at  timestamptz not null default now()
);
create index if not exists auxilio_preguntas_idx on public.auxilio_preguntas (visible, resuelta, created_at desc);
create index if not exists auxilio_preguntas_user_idx on public.auxilio_preguntas (user_id, created_at desc);

create table if not exists public.auxilio_respuestas (
  id          bigint generated always as identity primary key,
  pregunta_id bigint not null references public.auxilio_preguntas(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  texto       text not null check (char_length(texto) between 2 and 200),
  visible     boolean not null default true,    -- moderación: false = oculta
  created_at  timestamptz not null default now()
);
create index if not exists auxilio_respuestas_idx on public.auxilio_respuestas (pregunta_id, created_at);
create index if not exists auxilio_respuestas_user_idx on public.auxilio_respuestas (user_id, created_at desc);

-- ---------- Lanzar una pregunta ----------
-- Devuelve `notificar` = true cuando la app tiene que avisar a los locales
-- (pregunta urgente, como mucho 1 aviso cada 3 h por persona y 6 por hora en total).
create or replace function public.auxilio_preguntar(p_texto text, p_urgente boolean default false)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_texto text := trim(coalesce(p_texto, ''));
  v_notificar boolean := false;
  v_id bigint;
begin
  if v_uid is null then raise exception 'Ingresá para pedir una mano'; end if;
  if char_length(v_texto) < 5 then raise exception 'Contanos un poco más qué necesitás'; end if;
  if char_length(v_texto) > 200 then raise exception 'Máximo 200 caracteres'; end if;
  if (select count(*) from auxilio_preguntas where user_id = v_uid and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Ya hiciste varias consultas. Esperá las respuestas y probá en un rato';
  end if;

  if coalesce(p_urgente, false) then
    v_notificar :=
      not exists (select 1 from auxilio_preguntas
                   where user_id = v_uid and notificada and created_at > now() - interval '3 hours')
      and (select count(*) from auxilio_preguntas
            where notificada and created_at > now() - interval '1 hour') < 6;
  end if;

  insert into auxilio_preguntas(user_id, texto, urgente, notificada)
  values (v_uid, v_texto, coalesce(p_urgente, false), v_notificar)
  returning id into v_id;

  return json_build_object('id', v_id, 'notificar', v_notificar);
end $$;

-- ---------- Responder ----------
create or replace function public.auxilio_responder(p_pregunta bigint, p_texto text)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_texto text := trim(coalesce(p_texto, ''));
  v_q auxilio_preguntas;
  v_local boolean;
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_id bigint;
  v_points integer := 0;
begin
  if v_uid is null then raise exception 'Ingresá para responder'; end if;
  select * into v_q from auxilio_preguntas where id = p_pregunta and visible;
  if not found then raise exception 'Pregunta no encontrada'; end if;
  if v_q.resuelta then raise exception 'Esta consulta ya se resolvió. ¡Gracias igual!'; end if;
  if char_length(v_texto) < 2 then raise exception 'Escribí tu respuesta'; end if;
  if char_length(v_texto) > 200 then raise exception 'Máximo 200 caracteres'; end if;
  if (select count(*) from auxilio_respuestas where user_id = v_uid and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'Respondiste mucho seguido. Probá de nuevo en un rato';
  end if;

  insert into auxilio_respuestas(pregunta_id, user_id, texto)
  values (p_pregunta, v_uid, v_texto)
  returning id into v_id;

  select is_local into v_local from profiles where id = v_uid;
  if coalesce(v_local, false)
     and v_q.user_id <> v_uid
     and not exists (select 1 from points_ledger
                      where user_id = v_uid and reason = 'auxilio' and ref = p_pregunta::text)
     and (select count(*) from points_ledger
           where user_id = v_uid and reason = 'auxilio'
             and (created_at at time zone 'America/Argentina/Buenos_Aires')::date = v_hoy) < 6 then
    v_points := 5;
    perform _add_points(v_uid, v_points, 'auxilio', p_pregunta::text);
  end if;
  return json_build_object('id', v_id, 'points', v_points);
end $$;

-- ---------- Marcar como resuelta (quien preguntó, o el staff) ----------
create or replace function public.auxilio_resolver(p_pregunta bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ingresá primero'; end if;
  update auxilio_preguntas
     set resuelta = true, resuelta_at = now()
   where id = p_pregunta and not resuelta and (user_id = auth.uid() or is_staff());
  if not found then raise exception 'Sólo quien preguntó puede marcarla como resuelta'; end if;
end $$;

-- ---------- Preguntas con sus respuestas (público) ----------
-- p_archivo = false: activas (sin resolver y de los últimos 7 días). Primero las
--   que nadie respondió todavía en las últimas 24 h, después las urgentes, después el resto.
-- p_archivo = true: resueltas o con más de 7 días.
create or replace function public.auxilio_listado(p_archivo boolean default false, p_limit integer default 30)
returns table(id bigint, texto text, urgente boolean, resuelta boolean, created_at timestamptz,
              author_id uuid, display_name text, kind public.user_kind, is_local boolean,
              respuestas json)
language sql stable security definer set search_path = public as $$
  with q as (
    select a.*,
           (select count(*) from auxilio_respuestas r where r.pregunta_id = a.id and r.visible) as n
      from auxilio_preguntas a
     where a.visible
       and case when p_archivo then a.resuelta or a.created_at <= now() - interval '7 days'
                else not a.resuelta and a.created_at > now() - interval '7 days' end
  )
  select q.id, q.texto, q.urgente, q.resuelta, q.created_at,
         q.user_id, p.display_name, p.kind, p.is_local,
         coalesce((
           select json_agg(json_build_object(
                    'id', r.id, 'texto', r.texto, 'created_at', r.created_at,
                    'author_id', r.user_id, 'display_name', rp.display_name, 'is_local', rp.is_local)
                  order by r.created_at)
             from auxilio_respuestas r
             join profiles rp on rp.id = r.user_id
            where r.pregunta_id = q.id and r.visible
         ), '[]'::json)
    from q
    join profiles p on p.id = q.user_id
   order by
     case when not p_archivo and q.n = 0 and q.created_at > now() - interval '24 hours' then 0 else 1 end,
     case when not p_archivo and q.urgente then 0 else 1 end,
     coalesce(q.resuelta_at, q.created_at) desc
   limit least(greatest(p_limit, 1), 60);
$$;

-- =====================================================================
-- Notificaciones push (locales que quieren dar una mano)
-- =====================================================================

create table if not exists public.push_subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  endpoint   text not null unique check (char_length(endpoint) <= 1000),
  p256dh     text not null check (char_length(p256dh) <= 200),
  auth       text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

create or replace function public.push_suscribir(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ingresá primero'; end if;
  if coalesce(p_endpoint, '') !~ '^https://' then raise exception 'Suscripción inválida'; end if;
  insert into push_subscriptions(user_id, endpoint, p256dh, auth)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
  -- Como mucho 5 dispositivos por persona: se borran los más viejos.
  delete from push_subscriptions
   where user_id = auth.uid()
     and id not in (select id from push_subscriptions where user_id = auth.uid() order by created_at desc limit 5);
end $$;

create or replace function public.push_desuscribir(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;

-- =====================================================================
-- Permisos y Row Level Security
-- =====================================================================

revoke all on function public.rincon_publicar_visita(text, text, text), public.auxilio_preguntar(text, boolean),
                       public.auxilio_responder(bigint, text), public.auxilio_resolver(bigint),
                       public.push_suscribir(text, text, text), public.push_desuscribir(text) from public, anon;
grant execute on function public.rincon_publicar_visita(text, text, text), public.auxilio_preguntar(text, boolean),
                          public.auxilio_responder(bigint, text), public.auxilio_resolver(bigint),
                          public.push_suscribir(text, text, text), public.push_desuscribir(text) to authenticated;
grant execute on function public.rincon_postales(integer), public.rincon_visitas_mes(), public.rincon_mes(integer),
                          public.auxilio_listado(boolean, integer) to anon, authenticated;

alter table public.visitas            enable row level security;
alter table public.auxilio_preguntas  enable row level security;
alter table public.auxilio_respuestas enable row level security;
alter table public.push_subscriptions enable row level security;

-- Lectura directa (el público usa las funciones de arriba).
revoke all on public.push_subscriptions from anon, authenticated;
grant select on public.visitas, public.auxilio_preguntas, public.auxilio_respuestas to anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;

drop policy if exists "postales visibles" on public.visitas;
drop policy if exists "staff modera postales" on public.visitas;
drop policy if exists "preguntas visibles" on public.auxilio_preguntas;
drop policy if exists "staff modera preguntas" on public.auxilio_preguntas;
drop policy if exists "respuestas visibles" on public.auxilio_respuestas;
drop policy if exists "staff modera respuestas" on public.auxilio_respuestas;
drop policy if exists "mis dispositivos" on public.push_subscriptions;
drop policy if exists "borrar mis dispositivos" on public.push_subscriptions;

create policy "postales visibles"      on public.visitas for select using (visible or user_id = auth.uid() or is_staff());
create policy "staff modera postales"  on public.visitas for update using (is_staff()) with check (is_staff());
create policy "preguntas visibles"     on public.auxilio_preguntas for select using (visible or user_id = auth.uid() or is_staff());
create policy "staff modera preguntas" on public.auxilio_preguntas for update using (is_staff()) with check (is_staff());
create policy "respuestas visibles"    on public.auxilio_respuestas for select using (visible or user_id = auth.uid() or is_staff());
create policy "staff modera respuestas" on public.auxilio_respuestas for update using (is_staff()) with check (is_staff());
create policy "mis dispositivos"        on public.push_subscriptions for select using (user_id = auth.uid());
create policy "borrar mis dispositivos" on public.push_subscriptions for delete using (user_id = auth.uid());

grant update (visible) on public.visitas, public.auxilio_preguntas, public.auxilio_respuestas to authenticated;
-- Sin grants de insert: sólo las funciones de arriba escriben.
-- El envío de avisos lee push_subscriptions con la clave service_role (sólo en el servidor de la app).
