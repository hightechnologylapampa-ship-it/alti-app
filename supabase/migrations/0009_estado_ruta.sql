-- =====================================================================
-- Alti · "Estado de la Ruta" (página /ruta)
-- Amplía "El Pulso de la Ruta" (0003) en lugar de crear un sistema aparte,
-- así las alertas de /comunidad y /ruta son las mismas:
--   * Nuevos tipos: neblina, corte de ruta y "otro".
--   * Ubicación más precisa: km aproximado opcional (además del tramo).
--   * Detalle opcional de hasta 100 caracteres (antes 80).
--   * El autor puede marcar su alerta como resuelta (resolved_at).
--   * +5 Alti Puntos por cada reporte nuevo, máximo 3 premiados por día
--     (los +10 por confirmación de otro viajero siguen igual).
-- Ejecutar DESPUÉS de 0003_pulso_de_la_ruta.sql. Se puede correr más de una vez.
-- =====================================================================

-- Nuevos tipos de alerta. (Duran 2 h: caen en el "else" de route_alert_ttl.)
alter type public.route_alert_kind add value if not exists 'neblina';
alter type public.route_alert_kind add value if not exists 'corte';
alter type public.route_alert_kind add value if not exists 'otro';

-- Detalle de hasta 100 caracteres.
alter table public.route_alerts drop constraint if exists route_alerts_note_check;
alter table public.route_alerts add constraint route_alerts_note_check check (char_length(note) <= 100);

-- Km aproximado (opcional) y cierre por parte del autor.
alter table public.route_alerts add column if not exists km smallint check (km between 0 and 999);
alter table public.route_alerts add column if not exists resolved_at timestamptz;

-- Reporte: reemplaza la versión de 0003 (misma lógica + km + puntos por reportar).
drop function if exists public.report_route_alert(text, text, text);
create or replace function public.report_route_alert(p_kind text, p_tramo text, p_note text default null, p_km integer default null)
returns json language plpgsql security definer set search_path = public as $$
declare v_kind route_alert_kind; v_tramo text; v_existing bigint; v_id bigint; v_result text; v_pts integer := 0;
begin
  if auth.uid() is null then raise exception 'Ingresá para reportar'; end if;
  begin
    v_kind := p_kind::route_alert_kind;
  exception when invalid_text_representation then
    raise exception 'Tipo de alerta inválido';
  end;
  v_tramo := left(trim(coalesce(p_tramo, '')), 60);
  if char_length(v_tramo) < 2 then raise exception 'Elegí el tramo'; end if;
  if p_km is not null and (p_km < 0 or p_km > 999) then raise exception 'El km tiene que estar entre 0 y 999'; end if;

  -- Si ya hay una igual activa en el mismo tramo, la confirma en vez de duplicarla
  -- ("otro" nunca se fusiona: cada uno puede ser algo distinto).
  if v_kind::text <> 'otro' then
    select id into v_existing from route_alerts
     where kind = v_kind and tramo = v_tramo and not hidden and expires_at > now()
     order by created_at desc limit 1;
    if v_existing is not null then
      v_result := _route_vote(v_existing, auth.uid(), 'sigue');
      return json_build_object('id', v_existing, 'merged', true, 'result', v_result, 'points', 0);
    end if;
  end if;

  -- Anti-spam: hasta 4 alertas nuevas por hora por persona.
  if (select count(*) from route_alerts where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 4 then
    raise exception 'Ya reportaste varias alertas. Probá de nuevo en un rato';
  end if;

  insert into route_alerts(user_id, kind, tramo, note, km, expires_at)
  values (auth.uid(), v_kind, v_tramo, nullif(left(trim(coalesce(p_note, '')), 100), ''), p_km, now() + route_alert_ttl(v_kind))
  returning id into v_id;

  -- +5 pts por reportar, máximo 3 reportes premiados por día (24 h corridas).
  if (select count(*) from points_ledger
       where user_id = auth.uid() and reason = 'pulso' and ref like 'reporte:%'
         and created_at > now() - interval '1 day') < 3 then
    perform _add_points(auth.uid(), 5, 'pulso', 'reporte:' || v_id);
    v_pts := 5;
  end if;

  return json_build_object('id', v_id, 'merged', false, 'result', 'creada', 'points', v_pts);
end $$;

-- Autor: "Ya se resolvió". La alerta deja de verse al instante.
create or replace function public.resolve_route_alert(p_alert bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Ingresá para continuar'; end if;
  update route_alerts
     set resolved_at = now(), expires_at = least(expires_at, now())
   where id = p_alert and user_id = auth.uid() and expires_at > now();
  if not found then raise exception 'Sólo quien la publicó puede marcarla como resuelta (o ya venció)'; end if;
end $$;

revoke all on function public.report_route_alert(text, text, text, integer), public.resolve_route_alert(bigint) from public, anon;
grant execute on function public.report_route_alert(text, text, text, integer), public.resolve_route_alert(bigint) to authenticated;
