-- =====================================================================
-- Alti · Ranking de Alti Puntos  (página /ranking + widget en el Inicio)
--
--   * ranking_semanal(p_limit): puntos GANADOS desde el lunes 00:00 (hora AR).
--   * ranking_total(p_limit):   puntos ganados desde siempre.
--
--   Se suma `delta` de points_ledger, sólo los movimientos POSITIVOS: canjear
--   un premio descuenta saldo pero no te baja en el ranking (igual que el
--   nivel, que usa lifetime_points).
--   El personal del local (role staff/admin) no compite.
--
--   Devuelve el top N y, si hay sesión, también la fila de quien consulta
--   (is_me = true) aunque esté fuera del top. Se puede ver sin login: sólo
--   expone display_name, tipo (local/viajero) y puntos, que ya son públicos.
--
-- Ejecutar DESPUÉS de 0001 … 0009 (usa pasaporte_insignias de 0006).
-- =====================================================================

-- Para filtrar rápido los movimientos de la semana.
create index if not exists points_ledger_created_idx on public.points_ledger (created_at desc);

-- Lunes 00:00 de la semana actual (hora de Argentina), como timestamptz.
create or replace function public.ranking_week_start()
returns timestamptz language sql stable as $$
  select date_trunc('week', now() at time zone 'America/Argentina/Buenos_Aires')
         at time zone 'America/Argentina/Buenos_Aires';
$$;

-- Núcleo común: p_desde = null => ranking total.
create or replace function public._ranking(p_desde timestamptz, p_limit integer)
returns table(
  pos integer, display_name text, kind public.user_kind, points integer,
  lifetime_points integer, insignias integer, is_me boolean
)
language sql stable security definer set search_path = public as $$
  with sums as (
    select l.user_id, sum(l.delta)::integer as pts, max(l.created_at) as last_at
      from points_ledger l
     where l.delta > 0
       and (p_desde is null or l.created_at >= p_desde)
     group by l.user_id
  ),
  ranked as (
    select s.*, p.display_name, p.kind, p.lifetime_points,
           row_number() over (order by s.pts desc, s.last_at asc)::integer as pos
      from sums s
      join profiles p on p.id = s.user_id
     where p.role = 'user'
  )
  select r.pos, r.display_name, r.kind, r.pts, r.lifetime_points,
         (select count(*)::integer from pasaporte_insignias i where i.user_id = r.user_id),
         coalesce(r.user_id = auth.uid(), false)
    from ranked r
   where r.pos <= least(greatest(coalesce(p_limit, 10), 1), 50)
      or r.user_id = auth.uid()
   order by r.pos;
$$;
revoke all on function public._ranking(timestamptz, integer) from public, anon, authenticated;

create or replace function public.ranking_semanal(p_limit integer default 10)
returns table(
  pos integer, display_name text, kind public.user_kind, points integer,
  lifetime_points integer, insignias integer, is_me boolean
)
language sql stable security definer set search_path = public as $$
  select * from _ranking(ranking_week_start(), p_limit);
$$;

create or replace function public.ranking_total(p_limit integer default 10)
returns table(
  pos integer, display_name text, kind public.user_kind, points integer,
  lifetime_points integer, insignias integer, is_me boolean
)
language sql stable security definer set search_path = public as $$
  select * from _ranking(null, p_limit);
$$;

grant execute on function public.ranking_semanal(integer), public.ranking_total(integer),
  public.ranking_week_start() to anon, authenticated;
