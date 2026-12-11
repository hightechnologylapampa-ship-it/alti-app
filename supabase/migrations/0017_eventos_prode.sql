-- =====================================================================
-- Alti · Eventos en vivo + Prode (sin apuestas)
--
--   Sirve para cualquier partido o evento especial: no está atado a
--   River - Rosario. Se carga una fila en "eventos" desde
--   Supabase → Table Editor → eventos:
--
--     titulo          ej. "River vs Rosario Central"
--     subtitulo       ej. "Final · Torneo Clausura 2026" (opcional)
--     emoji           ej. ⚽ 🏀 🏎️ (opcional, por defecto ⚽)
--     local / visitante   nombres cortos de los dos equipos
--     empieza         fecha y hora de inicio. A esa hora el prode se
--                     CIERRA solo y el banner pasa a "EN VIVO".
--     visible_desde   desde cuándo aparece en Inicio (ej. el día antes
--                     para que la gente haga su prode).
--     visible_hasta   hasta cuándo aparece (ej. 2 h y media después).
--     link_url        dónde seguir las incidencias minuto a minuto
--                     (Promiedos, ESPN, TyC…). Debe empezar con https://
--     link_texto      texto del botón (opcional).
--     color           color de acento en hex (opcional, ej. #E30613).
--     prode           true = tiene prode. false = sólo banner.
--     activo          false = no se muestra en ningún lado.
--
--   Marcador: el personal lo actualiza desde /mostrador (botones "+1"),
--   y la pantalla del evento se refresca sola cada 30 segundos.
--   Al tocar "Terminar y repartir puntos" se cierra el evento y se
--   reparten los Alti Puntos del prode:
--       resultado exacto   = 30 pts
--       acertar ganador    = 10 pts (o acertar que es empate)
--   El resultado que vale es el del partido (90' + alargue); los
--   penales no cuentan.
--
-- Ejecutar DESPUÉS de 0001 (usa is_staff() y _add_points()).
-- =====================================================================

alter type public.point_reason add value if not exists 'prode';

create table if not exists public.eventos (
  id               bigserial primary key,
  titulo           text not null check (char_length(trim(titulo)) between 3 and 60),
  subtitulo        text check (subtitulo is null or char_length(subtitulo) <= 80),
  emoji            text check (emoji is null or char_length(emoji) <= 8),
  local            text not null check (char_length(trim(local)) between 1 and 30),
  visitante        text not null check (char_length(trim(visitante)) between 1 and 30),
  empieza          timestamptz not null,
  visible_desde    timestamptz not null,
  visible_hasta    timestamptz not null,
  link_url         text check (link_url is null or link_url ~* '^https://'),
  link_texto       text check (link_texto is null or char_length(link_texto) <= 40),
  color            text check (color is null or color ~* '^#[0-9a-f]{6}$'),
  prode            boolean not null default true,
  activo           boolean not null default true,
  -- Marcador (lo carga el personal desde /mostrador).
  goles_local      smallint check (goles_local is null or goles_local between 0 and 30),
  goles_visitante  smallint check (goles_visitante is null or goles_visitante between 0 and 30),
  estado_texto     text check (estado_texto is null or char_length(estado_texto) <= 30), -- ej. "Entretiempo", "ST 25'"
  finalizado       boolean not null default false,
  puntos_repartidos boolean not null default false,
  updated_at       timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  check (visible_desde < visible_hasta)
);
create index if not exists eventos_visibles_idx on public.eventos (activo, visible_desde, visible_hasta);

create table if not exists public.prode_predicciones (
  evento_id        bigint not null references public.eventos(id) on delete cascade,
  user_id          uuid   not null references public.profiles(id) on delete cascade,
  goles_local      smallint not null check (goles_local between 0 and 20),
  goles_visitante  smallint not null check (goles_visitante between 0 and 20),
  puntos           integer,          -- se completa al terminar el evento
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  primary key (evento_id, user_id)
);
create index if not exists prode_predicciones_evento_idx on public.prode_predicciones (evento_id, puntos desc nulls last, created_at);

-- ---------- Row Level Security ----------
alter table public.eventos enable row level security;
alter table public.prode_predicciones enable row level security;

-- Cualquiera ve los eventos activos (los de ahora y los que ya pasaron, para la tabla final).
drop policy if exists "eventos visibles" on public.eventos;
create policy "eventos visibles" on public.eventos
  for select using ((activo and visible_desde <= now()) or is_staff());

grant select on public.eventos to anon, authenticated;
-- Sin grants de escritura: el personal usa las funciones de abajo; el dueño, el Table Editor.

-- Cada uno ve su predicción directo; la tabla de la comunidad sale por prode_tabla().
drop policy if exists "mi prediccion" on public.prode_predicciones;
create policy "mi prediccion" on public.prode_predicciones
  for select using (user_id = auth.uid() or is_staff());
grant select on public.prode_predicciones to authenticated;

-- ---------- Cargar / cambiar mi predicción (hasta que empieza) ----------
create or replace function public.prode_predecir(p_evento bigint, p_local integer, p_visitante integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare e eventos; v_nueva boolean;
begin
  if auth.uid() is null then raise exception 'Ingresá para jugar el prode'; end if;
  select * into e from eventos where id = p_evento and activo and prode;
  if not found then raise exception 'Este evento no tiene prode'; end if;
  if now() >= e.empieza or e.finalizado then raise exception 'El prode ya cerró: el partido empezó'; end if;
  if p_local is null or p_visitante is null or p_local not between 0 and 20 or p_visitante not between 0 and 20 then
    raise exception 'Elegí un resultado de 0 a 20 goles';
  end if;
  v_nueva := not exists (select 1 from prode_predicciones where evento_id = e.id and user_id = auth.uid());
  insert into prode_predicciones (evento_id, user_id, goles_local, goles_visitante)
  values (e.id, auth.uid(), p_local, p_visitante)
  on conflict (evento_id, user_id) do update
    set goles_local = excluded.goles_local, goles_visitante = excluded.goles_visitante, updated_at = now();
  return v_nueva;
end $$;

-- ---------- Tabla de la comunidad ----------
-- Antes de terminar: las últimas predicciones. Después: ordenada por puntos.
create or replace function public.prode_tabla(p_evento bigint, p_limit integer default 50)
returns table(pos integer, display_name text, kind public.user_kind, goles_local smallint, goles_visitante smallint, puntos integer, is_me boolean)
language sql stable security definer set search_path = public as $$
  select (row_number() over (order by p.puntos desc nulls last, p.created_at asc))::int,
         pr.display_name, pr.kind, p.goles_local, p.goles_visitante, p.puntos, (p.user_id = auth.uid())
    from prode_predicciones p
    join profiles pr on pr.id = p.user_id
    join eventos e on e.id = p.evento_id and e.activo and e.visible_desde <= now()
   where p.evento_id = p_evento
   order by p.puntos desc nulls last, p.created_at asc
   limit least(greatest(p_limit, 1), 200);
$$;

-- Resumen: cuántos jugaron y cómo se reparten (gana local / empate / gana visitante).
create or replace function public.prode_resumen(p_evento bigint)
returns table(total integer, gana_local integer, empate integer, gana_visitante integer)
language sql stable security definer set search_path = public as $$
  select count(*)::int,
         count(*) filter (where p.goles_local > p.goles_visitante)::int,
         count(*) filter (where p.goles_local = p.goles_visitante)::int,
         count(*) filter (where p.goles_local < p.goles_visitante)::int
    from prode_predicciones p
    join eventos e on e.id = p.evento_id and e.activo and e.visible_desde <= now()
   where p.evento_id = p_evento;
$$;

-- ---------- Marcador en vivo (personal) ----------
create or replace function public.evento_marcador(p_evento bigint, p_local integer, p_visitante integer, p_estado text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'Sólo personal'; end if;
  update eventos
     set goles_local = greatest(0, least(30, p_local)),
         goles_visitante = greatest(0, least(30, p_visitante)),
         estado_texto = nullif(left(trim(coalesce(p_estado, '')), 30), ''),
         updated_at = now()
   where id = p_evento and not finalizado;
  if not found then raise exception 'El evento no existe o ya terminó'; end if;
end $$;

-- ---------- Terminar el evento y repartir puntos ----------
-- Se puede llamar desde /mostrador o desde el SQL Editor:
--   select public.evento_terminar(1, 2, 1);   -- evento 1, terminó 2 a 1
create or replace function public.evento_terminar(p_evento bigint, p_local integer, p_visitante integer)
returns integer language plpgsql security definer set search_path = public as $$
declare e eventos; r record; v_n integer := 0;
begin
  -- auth.uid() es null en el SQL Editor (dueño): se permite.
  if auth.uid() is not null and not is_staff() then raise exception 'Sólo personal'; end if;
  select * into e from eventos where id = p_evento for update;
  if not found then raise exception 'El evento no existe'; end if;
  if e.puntos_repartidos then raise exception 'Este evento ya se cerró y repartió puntos'; end if;
  if p_local is null or p_visitante is null or p_local < 0 or p_visitante < 0 then raise exception 'Resultado inválido'; end if;

  update eventos
     set goles_local = p_local, goles_visitante = p_visitante, estado_texto = 'Final',
         finalizado = true, puntos_repartidos = true, updated_at = now()
   where id = e.id;

  update prode_predicciones p
     set puntos = case
           when p.goles_local = p_local and p.goles_visitante = p_visitante then 30
           when sign(p.goles_local - p.goles_visitante) = sign(p_local - p_visitante) then 10
           else 0 end
   where p.evento_id = e.id;

  for r in select user_id, puntos from prode_predicciones where evento_id = e.id and puntos > 0 loop
    perform _add_points(r.user_id, r.puntos, 'prode', e.id::text);
    v_n := v_n + 1;
  end loop;
  return v_n; -- cuántas personas sumaron puntos
end $$;

revoke all on function public.prode_predecir(bigint, integer, integer), public.evento_marcador(bigint, integer, integer, text),
  public.evento_terminar(bigint, integer, integer) from public, anon;
grant execute on function public.prode_predecir(bigint, integer, integer), public.evento_marcador(bigint, integer, integer, text),
  public.evento_terminar(bigint, integer, integer) to authenticated;
grant execute on function public.prode_tabla(bigint, integer), public.prode_resumen(bigint) to anon, authenticated;

-- ---------- Primer evento: la final River - Rosario Central ----------
-- Sábado 12/12/2026, 19:00 (hora argentina). Aparece en Inicio desde ya
-- para que la gente haga su prode, y se va a las 21:45.
-- Cambiá link_url por el partido exacto en Promiedos/ESPN cuando quieras.
insert into public.eventos
  (titulo, subtitulo, emoji, local, visitante, empieza, visible_desde, visible_hasta, link_url, link_texto, color, prode)
select 'River vs Rosario Central',
       'Final · Torneo Clausura 2026',
       '⚽',
       'River',
       'Rosario Central',
       '2026-12-12 19:00:00-03',
       '2026-12-11 12:00:00-03',
       '2026-12-12 21:45:00-03',
       'https://www.promiedos.com.ar/',
       'Seguir minuto a minuto',
       '#E30613',
       true
where not exists (select 1 from public.eventos where titulo = 'River vs Rosario Central' and empieza = '2026-12-12 19:00:00-03');
