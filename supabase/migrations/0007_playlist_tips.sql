-- =====================================================================
-- Alti · "Playlist de la 152" y "Tips de Viajeros"
--
--   PLAYLIST DE LA 152
--   * playlist_tracks: los temas que suman los viajeros desde la app
--     ("tus 2 temas infaltables para manejar"). Máximo 2 por persona por
--     semana. Si el tema ya estaba, no se duplica: se cuenta como voto.
--     +5 Alti Puntos por cada tema nuevo.
--   * playlist_votes: +1 a un tema. 1 voto por persona, por tema, por semana
--     (se puede sacar y volver a poner). No se vota el tema propio.
--   * Podio semanal: los 3 temas con más votos de la semana. La semana
--     arranca el lunes 00:00 hora argentina (mismo criterio que la Trivia).
--
--   TIPS DE VIAJEROS (dentro de Aliados)
--   * route_tips: recomendaciones de viajero a viajero. Categoría, lugar,
--     texto (máx. 200) y 1-5 estrellas. Sin logos, sin pagos.
--     +5 Alti Puntos por tip, sólo los 2 primeros de cada día.
--   * route_tip_utiles: "útil" (+1) de otros viajeros. Uno por persona.
--   * MODERACIÓN: para ocultar un tip, en Supabase → Table Editor →
--     route_tips, poné `visible` en false. (Lo mismo sirve para
--     playlist_tracks.) Desaparece de la app al instante para todos.
--
-- Ejecutar DESPUÉS de 0001 … 0006.
-- =====================================================================

alter type public.point_reason add value if not exists 'playlist';
alter type public.point_reason add value if not exists 'tips';

-- Lunes (hora AR) de la semana actual o de semanas anteriores.
create or replace function public.playlist_week(p_offset integer default 0)
returns date language sql stable as $$
  select (date_trunc('week', now() at time zone 'America/Argentina/Buenos_Aires')
          - make_interval(weeks => greatest(p_offset, 0)))::date;
$$;

-- =====================================================================
-- Playlist de la 152
-- =====================================================================

create table if not exists public.playlist_tracks (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  titulo           text not null check (char_length(titulo) between 1 and 80),
  artista          text not null check (char_length(artista) between 1 and 80),
  spotify_track_id text check (spotify_track_id ~ '^[A-Za-z0-9]{22}$'),
  semana           date not null,          -- lunes (hora AR) en que se sumó
  visible          boolean not null default true,
  created_at       timestamptz not null default now()
);
-- Un mismo tema (título + artista, sin mayúsculas) no se repite.
create unique index if not exists playlist_tracks_unico
  on public.playlist_tracks (lower(trim(artista)), lower(trim(titulo)));
create index if not exists playlist_tracks_recent_idx on public.playlist_tracks (created_at desc);
create index if not exists playlist_tracks_user_idx on public.playlist_tracks (user_id, semana);

create table if not exists public.playlist_votes (
  track_id   bigint not null references public.playlist_tracks(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  semana     date not null,               -- lunes (hora AR) de la semana del voto
  created_at timestamptz not null default now(),
  primary key (track_id, user_id, semana)  -- 1 voto por usuario por tema por semana
);
create index if not exists playlist_votes_semana_idx on public.playlist_votes (semana, track_id);

-- ---------- Sumar un tema ----------
create or replace function public.playlist_add_track(p_titulo text, p_artista text, p_spotify_id text default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_sem date := playlist_week(0);
  v_titulo text := left(trim(coalesce(p_titulo, '')), 80);
  v_artista text := left(trim(coalesce(p_artista, '')), 80);
  v_sid text := nullif(trim(coalesce(p_spotify_id, '')), '');
  v_exist record;
  v_id bigint;
begin
  if v_uid is null then raise exception 'Ingresá para sumar tu tema'; end if;
  if char_length(v_titulo) < 1 or char_length(v_artista) < 1 then
    raise exception 'Completá el tema y el artista';
  end if;
  if v_sid is not null and v_sid !~ '^[A-Za-z0-9]{22}$' then v_sid := null; end if;

  select id, user_id, visible into v_exist
    from playlist_tracks
   where lower(trim(artista)) = lower(v_artista) and lower(trim(titulo)) = lower(v_titulo);

  if found then
    if not v_exist.visible then raise exception 'Ese tema no está disponible'; end if;
    if v_exist.user_id <> v_uid then
      insert into playlist_votes(track_id, user_id, semana) values (v_exist.id, v_uid, v_sem)
      on conflict do nothing;
    end if;
    return json_build_object('id', v_exist.id, 'nuevo', false, 'points', 0);
  end if;

  if (select count(*) from playlist_tracks where user_id = v_uid and semana = v_sem) >= 2 then
    raise exception 'Ya sumaste tus 2 temas de esta semana. El lunes podés sumar 2 más';
  end if;

  insert into playlist_tracks(user_id, titulo, artista, spotify_track_id, semana)
  values (v_uid, v_titulo, v_artista, v_sid, v_sem)
  returning id into v_id;

  perform _add_points(v_uid, 5, 'playlist', v_id::text);
  return json_build_object('id', v_id, 'nuevo', true, 'points', 5);
end $$;

-- ---------- Votar / sacar el voto (semana actual) ----------
create or replace function public.playlist_toggle_vote(p_track bigint)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_sem date := playlist_week(0);
begin
  if v_uid is null then raise exception 'Ingresá para votar'; end if;
  if not exists (select 1 from playlist_tracks where id = p_track and visible) then
    raise exception 'Tema no encontrado';
  end if;
  if exists (select 1 from playlist_tracks where id = p_track and user_id = v_uid) then
    raise exception 'No podés votar tu propio tema. ¡Invitá a otros a votarlo!';
  end if;
  delete from playlist_votes where track_id = p_track and user_id = v_uid and semana = v_sem;
  if found then return false; end if;
  insert into playlist_votes(track_id, user_id, semana) values (p_track, v_uid, v_sem);
  return true;
end $$;

-- ---------- Temas con votos de la semana (público) ----------
-- p_week_offset: 0 = semana actual, 1 = la anterior (para "ganador de la semana pasada").
create or replace function public.playlist_semana(p_week_offset integer default 0, p_limit integer default 30)
returns table(id bigint, titulo text, artista text, spotify_track_id text, created_at timestamptz,
              display_name text, kind public.user_kind, votos integer)
language sql stable security definer set search_path = public as $$
  with wk as (select playlist_week(p_week_offset) as d),
  v as (
    select pv.track_id, count(*)::integer as votos
      from playlist_votes pv, wk where pv.semana = wk.d
     group by pv.track_id
  )
  select t.id, t.titulo, t.artista, t.spotify_track_id, t.created_at, p.display_name, p.kind,
         coalesce(v.votos, 0)
    from playlist_tracks t
    join profiles p on p.id = t.user_id
    left join v on v.track_id = t.id
   where t.visible
   order by coalesce(v.votos, 0) desc, t.created_at desc
   limit least(greatest(p_limit, 1), 60);
$$;

revoke all on function public.playlist_add_track(text, text, text), public.playlist_toggle_vote(bigint) from public, anon;
grant execute on function public.playlist_add_track(text, text, text), public.playlist_toggle_vote(bigint) to authenticated;
grant execute on function public.playlist_semana(integer, integer), public.playlist_week(integer) to anon, authenticated;

alter table public.playlist_tracks enable row level security;
alter table public.playlist_votes  enable row level security;
grant select on public.playlist_tracks, public.playlist_votes to authenticated;
create policy "temas visibles" on public.playlist_tracks for select using (visible or user_id = auth.uid() or is_staff());
create policy "mis votos" on public.playlist_votes for select using (user_id = auth.uid() or is_staff());
create policy "staff modera temas" on public.playlist_tracks for update using (is_staff()) with check (is_staff());
grant update (visible) on public.playlist_tracks to authenticated;
-- Sin grants de insert/delete: sólo las funciones de arriba escriben.

-- =====================================================================
-- Tips de Viajeros
-- =====================================================================

create table if not exists public.route_tips (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  categoria  text not null check (categoria in ('comida', 'banos', 'almacen', 'combustible', 'descanso')),
  lugar      text not null check (char_length(lugar) between 2 and 80),
  texto      text not null check (char_length(texto) between 3 and 200),
  estrellas  smallint not null check (estrellas between 1 and 5),
  visible    boolean not null default true,   -- moderación: false = oculto
  created_at timestamptz not null default now()
);
create index if not exists route_tips_visible_idx on public.route_tips (visible, created_at desc);
create index if not exists route_tips_lugar_idx on public.route_tips (categoria, lower(trim(lugar)));

create table if not exists public.route_tip_utiles (
  tip_id     bigint not null references public.route_tips(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tip_id, user_id)
);

-- ---------- Dejar un tip ----------
create or replace function public.route_tip_create(p_categoria text, p_lugar text, p_texto text, p_estrellas integer)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  v_id bigint;
  v_points integer := 0;
begin
  if v_uid is null then raise exception 'Ingresá para dejar tu tip'; end if;
  if p_categoria not in ('comida', 'banos', 'almacen', 'combustible', 'descanso') then
    raise exception 'Elegí una categoría';
  end if;
  if char_length(trim(coalesce(p_lugar, ''))) < 2 then raise exception 'Contanos qué lugar es'; end if;
  if char_length(trim(coalesce(p_texto, ''))) < 3 then raise exception 'Escribí un poco más'; end if;
  if char_length(trim(p_texto)) > 200 then raise exception 'Máximo 200 caracteres'; end if;
  if p_estrellas is null or p_estrellas not between 1 and 5 then raise exception 'Calificá de 1 a 5 estrellas'; end if;
  if (select count(*) from route_tips where user_id = v_uid and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Dejaste muchos tips seguidos. Probá de nuevo en un rato';
  end if;

  insert into route_tips(user_id, categoria, lugar, texto, estrellas)
  values (v_uid, p_categoria, left(trim(p_lugar), 80), trim(p_texto), p_estrellas)
  returning id into v_id;

  if (select count(*) from route_tips
       where user_id = v_uid
         and (created_at at time zone 'America/Argentina/Buenos_Aires')::date = v_hoy) <= 2 then
    v_points := 5;
    perform _add_points(v_uid, v_points, 'tips', v_id::text);
  end if;
  return json_build_object('id', v_id, 'points', v_points);
end $$;

-- ---------- Marcar / desmarcar "útil" ----------
create or replace function public.route_tip_toggle_util(p_tip bigint)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Ingresá para marcar tips útiles'; end if;
  if not exists (select 1 from route_tips where id = p_tip and visible) then raise exception 'Tip no encontrado'; end if;
  if exists (select 1 from route_tips where id = p_tip and user_id = v_uid) then
    raise exception 'Es tu propio tip 😉';
  end if;
  delete from route_tip_utiles where tip_id = p_tip and user_id = v_uid;
  if found then return false; end if;
  insert into route_tip_utiles(tip_id, user_id) values (p_tip, v_uid);
  return true;
end $$;

-- ---------- Tips visibles (público) ----------
-- Cada tip trae el promedio de estrellas y la cantidad de tips de su lugar
-- (misma categoría + mismo nombre), para ordenar por calificación promedio.
create or replace function public.route_tips_publicos(p_limit integer default 100)
returns table(id bigint, categoria text, lugar text, texto text, estrellas smallint, created_at timestamptz,
              display_name text, kind public.user_kind, utiles integer,
              lugar_promedio numeric, lugar_tips integer)
language sql stable security definer set search_path = public as $$
  with vis as (select * from route_tips where visible),
  lug as (
    select categoria, lower(trim(lugar)) as k, round(avg(estrellas), 1) as prom, count(*)::integer as n
      from vis group by 1, 2
  ),
  u as (select tip_id, count(*)::integer as n from route_tip_utiles group by tip_id)
  select t.id, t.categoria, t.lugar, t.texto, t.estrellas, t.created_at, p.display_name, p.kind,
         coalesce(u.n, 0), l.prom, l.n
    from vis t
    join profiles p on p.id = t.user_id
    join lug l on l.categoria = t.categoria and l.k = lower(trim(t.lugar))
    left join u on u.tip_id = t.id
   order by l.prom desc, l.n desc, coalesce(u.n, 0) desc, t.created_at desc
   limit least(greatest(p_limit, 1), 200);
$$;

revoke all on function public.route_tip_create(text, text, text, integer), public.route_tip_toggle_util(bigint) from public, anon;
grant execute on function public.route_tip_create(text, text, text, integer), public.route_tip_toggle_util(bigint) to authenticated;
grant execute on function public.route_tips_publicos(integer) to anon, authenticated;

alter table public.route_tips       enable row level security;
alter table public.route_tip_utiles enable row level security;
grant select on public.route_tips, public.route_tip_utiles to authenticated;
create policy "tips visibles" on public.route_tips for select using (visible or user_id = auth.uid() or is_staff());
create policy "mis utiles" on public.route_tip_utiles for select using (user_id = auth.uid() or is_staff());
create policy "staff modera tips" on public.route_tips for update using (is_staff()) with check (is_staff());
grant update (visible) on public.route_tips to authenticated;
-- Sin grants de insert/delete: sólo las funciones de arriba escriben.
