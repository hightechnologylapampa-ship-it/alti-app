-- =====================================================================
-- Alti · "Pasaporte de Viajero y Muro de Destinos"
--   ¿De dónde venís y adónde vas?
--   * pasaporte_ciudades: ciudades de origen/destino con coordenadas
--     (espejo de src/lib/pasaporte.ts: si agregás una, agregala en los dos).
--   * pasaporte_checkins: un "sello" por parada en Alti Acha.
--     Los km se calculan acá: (origen → Gral. Acha) + (Gral. Acha → destino)
--     en línea recta × 1,2 (factor de ruta). Aproximado, pero parejo para todos.
--   * pasaporte_insignias: medallas coleccionables (una de cada tipo por persona):
--       verano    check-in en diciembre, enero o febrero
--       nocturno  check-in entre las 22:00 y las 06:00
--       ida_vuelta dos check-ins en el mismo mes con origen y destino invertidos
--       lluvia    check-in mientras llueve en General Acha (Open-Meteo)
--     Todo en hora argentina.
--   * Reglas: 1 check-in cada 3 horas por persona. +10 Alti Puntos por el
--     primer check-in de cada día.
-- Ejecutar DESPUÉS de 0001 … 0005.
-- =====================================================================

alter type public.point_reason add value if not exists 'pasaporte';

-- ---------- Ciudades ----------
create table if not exists public.pasaporte_ciudades (
  id        text primary key,
  nombre    text not null,
  provincia text not null,
  lat       double precision not null,
  lng       double precision not null
);

insert into public.pasaporte_ciudades (id, nombre, provincia, lat, lng) values
  ('general-acha',    'General Acha',             'La Pampa',        -37.3663, -64.6006),
  ('santa-rosa',      'Santa Rosa',               'La Pampa',        -36.6203, -64.2906),
  ('general-pico',    'General Pico',             'La Pampa',        -35.6566, -63.7568),
  ('macachin',        'Macachín',                 'La Pampa',        -37.1371, -63.6667),
  ('guatrache',       'Guatraché',                'La Pampa',        -37.6680, -63.5300),
  ('victorica',       'Victorica',                'La Pampa',        -36.2153, -65.4359),
  ('catrilo',         'Catriló',                  'La Pampa',        -36.4062, -63.4226),
  ('realico',         'Realicó',                  'La Pampa',        -35.0366, -64.2447),
  ('25-de-mayo',      '25 de Mayo',               'La Pampa',        -37.7716, -67.7163),
  ('caba',            'Buenos Aires (CABA)',      'Buenos Aires',    -34.6037, -58.3816),
  ('la-plata',        'La Plata',                 'Buenos Aires',    -34.9205, -57.9536),
  ('mar-del-plata',   'Mar del Plata',            'Buenos Aires',    -38.0055, -57.5426),
  ('bahia-blanca',    'Bahía Blanca',             'Buenos Aires',    -38.7183, -62.2663),
  ('tandil',          'Tandil',                   'Buenos Aires',    -37.3217, -59.1332),
  ('olavarria',       'Olavarría',                'Buenos Aires',    -36.8927, -60.3225),
  ('tres-arroyos',    'Tres Arroyos',             'Buenos Aires',    -38.3739, -60.2798),
  ('pehuajo',         'Pehuajó',                  'Buenos Aires',    -35.8108, -61.8968),
  ('trenque-lauquen', 'Trenque Lauquen',          'Buenos Aires',    -35.9706, -62.7341),
  ('carhue',          'Carhué',                   'Buenos Aires',    -37.1790, -62.7570),
  ('rio-colorado',    'Río Colorado',             'Río Negro',       -38.9907, -64.0957),
  ('choele-choel',    'Choele Choel',             'Río Negro',       -39.2894, -65.6603),
  ('general-roca',    'General Roca',             'Río Negro',       -39.0333, -67.5833),
  ('cipolletti',      'Cipolletti',               'Río Negro',       -38.9339, -67.9903),
  ('bariloche',       'San Carlos de Bariloche',  'Río Negro',       -41.1335, -71.3103),
  ('viedma',          'Viedma',                   'Río Negro',       -40.8135, -62.9967),
  ('las-grutas',      'Las Grutas',               'Río Negro',       -40.8030, -65.0830),
  ('neuquen',         'Neuquén',                  'Neuquén',         -38.9516, -68.0591),
  ('zapala',          'Zapala',                   'Neuquén',         -38.8992, -70.0544),
  ('san-martin-andes','San Martín de los Andes',  'Neuquén',         -40.1579, -71.3534),
  ('villa-la-angostura','Villa La Angostura',     'Neuquén',         -40.7617, -71.6461),
  ('puerto-madryn',   'Puerto Madryn',            'Chubut',          -42.7692, -65.0385),
  ('trelew',          'Trelew',                   'Chubut',          -43.2489, -65.3051),
  ('esquel',          'Esquel',                   'Chubut',          -42.9115, -71.3195),
  ('comodoro',        'Comodoro Rivadavia',       'Chubut',          -45.8641, -67.4966),
  ('rio-gallegos',    'Río Gallegos',             'Santa Cruz',      -51.6230, -69.2168),
  ('el-calafate',     'El Calafate',              'Santa Cruz',      -50.3379, -72.2648),
  ('ushuaia',         'Ushuaia',                  'Tierra del Fuego',-54.8019, -68.3030),
  ('mendoza',         'Mendoza',                  'Mendoza',         -32.8895, -68.8458),
  ('san-rafael',      'San Rafael',               'Mendoza',         -34.6177, -68.3301),
  ('malargue',        'Malargüe',                 'Mendoza',         -35.4752, -69.5853),
  ('san-luis',        'San Luis',                 'San Luis',        -33.3017, -66.3378),
  ('villa-mercedes',  'Villa Mercedes',           'San Luis',        -33.6757, -65.4578),
  ('rio-cuarto',      'Río Cuarto',               'Córdoba',         -33.1232, -64.3493),
  ('cordoba',         'Córdoba',                  'Córdoba',         -31.4201, -64.1888),
  ('rosario',         'Rosario',                  'Santa Fe',        -32.9442, -60.6505),
  ('santa-fe',        'Santa Fe',                 'Santa Fe',        -31.6333, -60.7000),
  ('tucuman',         'San Miguel de Tucumán',    'Tucumán',         -26.8083, -65.2176),
  ('salta',           'Salta',                    'Salta',           -24.7821, -65.4232),
  ('santiago-chile',  'Santiago de Chile',        'Chile',           -33.4489, -70.6693)
on conflict (id) do update
  set nombre = excluded.nombre, provincia = excluded.provincia, lat = excluded.lat, lng = excluded.lng;

-- ---------- Check-ins (sellos) ----------
create table if not exists public.pasaporte_checkins (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  origen     text not null references public.pasaporte_ciudades(id),
  destino    text not null references public.pasaporte_ciudades(id),
  km         integer not null default 0,
  llovia     boolean not null default false,
  mes        date not null,             -- 1º del mes (hora AR) para el contador
  created_at timestamptz not null default now(),
  constraint pasaporte_origen_destino check (origen <> destino)
);
create index if not exists pasaporte_checkins_mes_idx on public.pasaporte_checkins (mes);
create index if not exists pasaporte_checkins_recent_idx on public.pasaporte_checkins (created_at desc);
create index if not exists pasaporte_checkins_user_idx on public.pasaporte_checkins (user_id, created_at desc);

-- ---------- Insignias ----------
create table if not exists public.pasaporte_insignias (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  insignia    text not null check (insignia in ('verano', 'nocturno', 'ida_vuelta', 'lluvia')),
  checkin_id  bigint references public.pasaporte_checkins(id) on delete set null,
  obtenida_at timestamptz not null default now(),
  primary key (user_id, insignia)
);

-- ---------- Helpers ----------
create or replace function public.pasaporte_mes(p_offset integer default 0)
returns date language sql stable as $$
  select (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires')
          - make_interval(months => greatest(p_offset, 0)))::date;
$$;

-- Distancia en línea recta (km) entre dos coordenadas.
create or replace function public._haversine_km(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable as $$
  select 2 * 6371 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ));
$$;

-- Km del viaje pasando por General Acha (× 1,2 de factor de ruta).
create or replace function public.pasaporte_km(p_origen text, p_destino text)
returns integer language sql stable set search_path = public as $$
  select round(1.2 * (
           _haversine_km(o.lat, o.lng, a.lat, a.lng) + _haversine_km(a.lat, a.lng, d.lat, d.lng)
         ))::integer
    from pasaporte_ciudades o, pasaporte_ciudades d, pasaporte_ciudades a
   where o.id = p_origen and d.id = p_destino and a.id = 'general-acha';
$$;

-- ---------- Hacer check-in ----------
-- p_llueve lo informa la app (consulta Open-Meteo desde el servidor).
create or replace function public.pasaporte_checkin(p_origen text, p_destino text, p_llueve boolean default false)
returns json language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_local timestamp := now() at time zone 'America/Argentina/Buenos_Aires';
  v_hora integer := extract(hour from v_local);
  v_mesnum integer := extract(month from v_local);
  v_mes date := date_trunc('month', v_local)::date;
  v_km integer; v_id bigint; v_points integer := 0;
  v_cand text[] := '{}';
  v_nuevas text[] := '{}';
  v_ins text;
begin
  if v_uid is null then raise exception 'Ingresá para sellar tu pasaporte'; end if;
  if p_origen is null or p_destino is null then raise exception 'Elegí de dónde venís y adónde vas'; end if;
  if p_origen = p_destino then raise exception 'El origen y el destino tienen que ser distintos'; end if;
  if not exists (select 1 from pasaporte_ciudades where id = p_origen)
     or not exists (select 1 from pasaporte_ciudades where id = p_destino) then
    raise exception 'Ciudad desconocida';
  end if;
  if exists (select 1 from pasaporte_checkins where user_id = v_uid and created_at > now() - interval '3 hours') then
    raise exception 'Ya sellaste tu pasaporte en esta parada. Podés volver a hacerlo en tu próxima pasada';
  end if;

  v_km := coalesce(pasaporte_km(p_origen, p_destino), 0);

  insert into pasaporte_checkins(user_id, origen, destino, km, llovia, mes)
  values (v_uid, p_origen, p_destino, v_km, coalesce(p_llueve, false), v_mes)
  returning id into v_id;

  -- Insignias que corresponden a este check-in
  if v_mesnum in (12, 1, 2) then v_cand := array_append(v_cand, 'verano'); end if;
  if v_hora >= 22 or v_hora < 6 then v_cand := array_append(v_cand, 'nocturno'); end if;
  if coalesce(p_llueve, false) then v_cand := array_append(v_cand, 'lluvia'); end if;
  if exists (
    select 1 from pasaporte_checkins c
     where c.user_id = v_uid and c.id <> v_id and c.mes = v_mes
       and c.origen = p_destino and c.destino = p_origen
  ) then v_cand := array_append(v_cand, 'ida_vuelta'); end if;

  foreach v_ins in array v_cand loop
    insert into pasaporte_insignias(user_id, insignia, checkin_id)
    values (v_uid, v_ins, v_id)
    on conflict (user_id, insignia) do nothing;
    if found then v_nuevas := array_append(v_nuevas, v_ins); end if;
  end loop;

  -- +10 Alti Puntos por el primer sello del día (hora AR)
  if (select count(*) from pasaporte_checkins
       where user_id = v_uid
         and (created_at at time zone 'America/Argentina/Buenos_Aires')::date = v_local::date) = 1 then
    v_points := 10;
    perform _add_points(v_uid, v_points, 'pasaporte', v_id::text);
  end if;

  return json_build_object('id', v_id, 'km', v_km, 'points', v_points, 'nuevas', v_nuevas, 'insignias', v_cand);
end $$;

-- ---------- Muro de Destinos (público) ----------
create or replace function public.pasaporte_muro(p_limit integer default 20)
returns table(id bigint, origen text, destino text, origen_nombre text, destino_nombre text, km integer,
              created_at timestamptz, display_name text, kind public.user_kind, insignias text[])
language sql stable security definer set search_path = public as $$
  select c.id, c.origen, c.destino, o.nombre, d.nombre, c.km, c.created_at, p.display_name, p.kind,
         coalesce((select array_agg(i.insignia order by i.insignia) from pasaporte_insignias i where i.checkin_id = c.id), '{}')
    from pasaporte_checkins c
    join pasaporte_ciudades o on o.id = c.origen
    join pasaporte_ciudades d on d.id = c.destino
    join profiles p on p.id = c.user_id
   order by c.created_at desc
   limit least(greatest(p_limit, 1), 50);
$$;

-- ---------- Contador comunitario de km del mes (público) ----------
create or replace function public.pasaporte_km_mes(p_offset integer default 0)
returns table(km bigint, checkins integer, viajeros integer)
language sql stable security definer set search_path = public as $$
  select coalesce(sum(c.km), 0)::bigint, count(*)::integer, count(distinct c.user_id)::integer
    from pasaporte_checkins c
   where c.mes = pasaporte_mes(p_offset);
$$;

-- ---------- Rutas del mes para el mapa (público, agregado) ----------
create or replace function public.pasaporte_rutas_mes(p_offset integer default 0)
returns table(origen text, destino text, viajes integer)
language sql stable security definer set search_path = public as $$
  select c.origen, c.destino, count(*)::integer
    from pasaporte_checkins c
   where c.mes = pasaporte_mes(p_offset)
   group by c.origen, c.destino
   order by count(*) desc
   limit 60;
$$;

revoke all on function public.pasaporte_checkin(text, text, boolean) from public, anon;
grant execute on function public.pasaporte_checkin(text, text, boolean) to authenticated;
grant execute on function public.pasaporte_muro(integer), public.pasaporte_km_mes(integer),
                          public.pasaporte_rutas_mes(integer), public.pasaporte_mes(integer),
                          public.pasaporte_km(text, text) to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.pasaporte_ciudades  enable row level security;
alter table public.pasaporte_checkins  enable row level security;
alter table public.pasaporte_insignias enable row level security;

grant select on public.pasaporte_ciudades to anon, authenticated;
create policy "ciudades publicas" on public.pasaporte_ciudades for select using (true);

grant select on public.pasaporte_checkins, public.pasaporte_insignias to authenticated;
create policy "mis sellos" on public.pasaporte_checkins for select using (user_id = auth.uid() or is_staff());
create policy "mis insignias" on public.pasaporte_insignias for select using (user_id = auth.uid() or is_staff());
-- Sin grants de insert/update/delete: sólo pasaporte_checkin() escribe.
