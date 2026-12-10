-- =====================================================================
-- Alti · "El Pulso de la Ruta" (Waze comunitario de La Pampa)
--   * route_alerts: alertas rápidas de un toque (calzada, controles, demoras)
--   * route_alert_votes: "Sigue así / Útil" o "Ya no está" (1 voto por persona)
--   * Caducidad automática: 2 h (viento, animales, caminera, filas) o
--     4 h (pozos, desvíos, obras). Cada "Sigue así" la renueva, con un
--     tope de 12 h desde que se creó. Dos "Ya no está" la cierran.
--   * Puntos: +10 al autor por cada confirmación de otro viajero
--     (máx. 3 por alerta). Rango aparte según reportes validados:
--     Copiloto → Navegante → Rutero → Baquiano de la 152.
-- Ejecutar DESPUÉS de 0001_init.sql y 0002_comercios_aliados.sql
-- =====================================================================

alter type public.point_reason add value if not exists 'pulso';

create type public.route_alert_kind as enum ('pozo', 'desvio', 'viento', 'animales', 'caminera', 'obras', 'fila');
create type public.route_vote as enum ('sigue', 'ya_no');

-- Rango del Pulso: cantidad de reportes propios confirmados por otro viajero.
-- Sólo lo escriben las funciones de abajo (el cliente no tiene grant de update).
alter table public.profiles add column if not exists pulso_validados integer not null default 0;

create table public.route_alerts (
  id            bigserial primary key,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  kind          public.route_alert_kind not null,
  tramo         text not null check (char_length(tramo) between 2 and 60),
  note          text check (char_length(note) <= 80),
  confirmations integer not null default 0,
  denials       integer not null default 0,
  hidden        boolean not null default false,
  created_at    timestamptz not null default now(),
  renewed_at    timestamptz not null default now(),
  expires_at    timestamptz not null
);
create index on public.route_alerts (expires_at desc) where not hidden;
create index on public.route_alerts (user_id, created_at desc);
create index on public.route_alerts (kind, tramo, expires_at desc);

create table public.route_alert_votes (
  alert_id   bigint references public.route_alerts(id) on delete cascade,
  user_id    uuid references public.profiles(id) on delete cascade,
  vote       public.route_vote not null,
  created_at timestamptz not null default now(),
  primary key (alert_id, user_id)
);

-- ---------- Funciones ----------

-- Vida útil de cada tipo de alerta.
create or replace function public.route_alert_ttl(k public.route_alert_kind)
returns interval language sql immutable as $$
  select case k
    when 'pozo'   then interval '4 hours'
    when 'desvio' then interval '4 hours'
    when 'obras'  then interval '4 hours'
    else interval '2 hours'
  end;
$$;

-- Aplica un voto. Interna: sólo la llaman las RPC de abajo.
create or replace function public._route_vote(p_alert bigint, p_user uuid, p_vote public.route_vote)
returns text language plpgsql security definer set search_path = public as $$
declare a route_alerts; n integer;
begin
  select * into a from route_alerts where id = p_alert for update;
  if not found or a.hidden or a.expires_at <= now() then raise exception 'Esta alerta ya venció'; end if;

  -- El autor puede renovar o cerrar su propia alerta (sin puntos).
  if a.user_id = p_user then
    if p_vote = 'sigue' then
      update route_alerts
         set renewed_at = now(),
             expires_at = greatest(expires_at, least(created_at + interval '12 hours', now() + route_alert_ttl(kind)))
       where id = a.id;
      return 'renovada';
    end if;
    update route_alerts set expires_at = now() where id = a.id;
    return 'cerrada';
  end if;

  begin
    insert into route_alert_votes(alert_id, user_id, vote) values (a.id, p_user, p_vote);
  exception when unique_violation then
    raise exception 'Ya votaste esta alerta';
  end;

  if p_vote = 'sigue' then
    update route_alerts
       set confirmations = confirmations + 1,
           renewed_at = now(),
           expires_at = greatest(expires_at, least(created_at + interval '12 hours', now() + route_alert_ttl(kind)))
     where id = a.id
    returning confirmations into n;
    if n <= 3 then perform _add_points(a.user_id, 10, 'pulso', a.id::text); end if;
    if n = 1 then update profiles set pulso_validados = pulso_validados + 1 where id = a.user_id; end if;
    return 'confirmada';
  end if;

  update route_alerts set denials = denials + 1 where id = a.id returning denials into n;
  if n >= 2 then
    update route_alerts set expires_at = now() where id = a.id;
    return 'descartada';
  end if;
  return 'anotado';
end $$;
revoke all on function public._route_vote(bigint, uuid, public.route_vote) from public, anon, authenticated;

-- Viajero: crea una alerta con un toque. Si ya hay una igual activa en el
-- mismo tramo, en vez de duplicarla la confirma (o la renueva si es suya).
create or replace function public.report_route_alert(p_kind text, p_tramo text, p_note text default null)
returns json language plpgsql security definer set search_path = public as $$
declare v_kind route_alert_kind; v_tramo text; v_existing bigint; v_id bigint; v_result text;
begin
  if auth.uid() is null then raise exception 'Ingresá para reportar'; end if;
  begin
    v_kind := p_kind::route_alert_kind;
  exception when invalid_text_representation then
    raise exception 'Tipo de alerta inválido';
  end;
  v_tramo := left(trim(coalesce(p_tramo, '')), 60);
  if char_length(v_tramo) < 2 then raise exception 'Elegí el tramo'; end if;

  select id into v_existing from route_alerts
   where kind = v_kind and tramo = v_tramo and not hidden and expires_at > now()
   order by created_at desc limit 1;
  if v_existing is not null then
    v_result := _route_vote(v_existing, auth.uid(), 'sigue');
    return json_build_object('id', v_existing, 'merged', true, 'result', v_result);
  end if;

  -- Anti-spam: hasta 4 alertas nuevas por hora por persona.
  if (select count(*) from route_alerts where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 4 then
    raise exception 'Ya reportaste varias alertas. Probá de nuevo en un rato';
  end if;

  insert into route_alerts(user_id, kind, tramo, note, expires_at)
  values (auth.uid(), v_kind, v_tramo, nullif(left(trim(coalesce(p_note, '')), 80), ''), now() + route_alert_ttl(v_kind))
  returning id into v_id;
  return json_build_object('id', v_id, 'merged', false, 'result', 'creada');
end $$;

-- Viajero: "Sigue así / Útil" o "Ya no está".
create or replace function public.vote_route_alert(p_alert bigint, p_vote text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ingresá para validar alertas'; end if;
  if p_vote not in ('sigue', 'ya_no') then raise exception 'Voto inválido'; end if;
  return _route_vote(p_alert, auth.uid(), p_vote::route_vote);
end $$;

revoke all on function public.report_route_alert(text, text, text), public.vote_route_alert(bigint, text) from public, anon;
grant execute on function public.report_route_alert(text, text, text), public.vote_route_alert(bigint, text) to authenticated;

-- ---------- Row Level Security ----------
alter table public.route_alerts      enable row level security;
alter table public.route_alert_votes enable row level security;

grant select on public.route_alerts to anon, authenticated;
grant select on public.route_alert_votes to authenticated;
grant update (hidden) on public.route_alerts to authenticated;

create policy "alertas visibles"   on public.route_alerts      for select using (not hidden or is_staff());
create policy "moderar alertas"    on public.route_alerts      for update using (is_staff()) with check (is_staff());
create policy "mis votos de ruta"  on public.route_alert_votes for select using (user_id = auth.uid());

-- Las alertas vencidas no se borran: quedan como historial (sirven para ver
-- qué tramos se repiten). Para limpiar a mano lo de más de 30 días:
-- delete from public.route_alerts where expires_at < now() - interval '30 days';
