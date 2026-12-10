-- =====================================================================
-- Alti · "Trivia Rutera" (juego express de 60 segundos)
--   * trivia_games: una fila por partida (se crea al empezar, se cierra
--     al terminar). Las preguntas viven en el código (src/lib/trivia.ts).
--   * Puntaje: 100 por respuesta correcta + hasta 50 por velocidad
--     (50 si respondés en 2 s o menos, 0 a partir de 10 s).
--     Lo calcula la base, no el celular.
--   * Ranking semanal: mejor partida de cada persona en la semana.
--     La semana arranca el lunes 00:00 hora argentina: el "reset" es
--     automático y la historia queda guardada (sirve para premiar al #1).
--   * Alti Puntos: puntaje / 100 (máx. 15 por partida), sólo en las
--     primeras 3 partidas de cada día => hasta 45 pts por día.
-- Ejecutar DESPUÉS de 0001 … 0004.
-- =====================================================================

alter type public.point_reason add value if not exists 'trivia';

create table public.trivia_games (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  started_at     timestamptz not null default now(),
  finished_at    timestamptz,
  week_start     date,              -- lunes (hora AR) de la semana en que terminó
  score          integer not null default 0,
  correct        integer not null default 0,
  answered       integer not null default 0,
  points_awarded integer not null default 0
);
create index on public.trivia_games (week_start, score desc) where finished_at is not null;
create index on public.trivia_games (user_id, started_at desc);

-- Lunes de la semana actual (o de semanas anteriores) en hora argentina.
create or replace function public.trivia_week(p_offset integer default 0)
returns date language sql stable as $$
  select (date_trunc('week', now() at time zone 'America/Argentina/Buenos_Aires')
          - make_interval(weeks => greatest(p_offset, 0)))::date;
$$;

-- ---------- Empezar partida ----------
create or replace function public.trivia_start()
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'Ingresá para entrar al ranking'; end if;
  if (select count(*) from trivia_games where user_id = auth.uid() and started_at > now() - interval '1 hour') >= 30 then
    raise exception 'Jugaste muchas partidas seguidas. Tomate un respiro y volvé en un rato';
  end if;
  insert into trivia_games(user_id) values (auth.uid()) returning id into v_id;
  return v_id;
end $$;

-- ---------- Ranking semanal ----------
-- Top N de la semana (0 = actual, 1 = la anterior). Si estás fuera del top,
-- tu fila también viene (is_me = true) para mostrarte tu puesto.
create or replace function public.trivia_ranking(p_week_offset integer default 0, p_limit integer default 5)
returns table(pos integer, display_name text, kind public.user_kind, best_score integer, games integer, is_me boolean)
language sql stable security definer set search_path = public as $$
  with wk as (select trivia_week(p_week_offset) as d),
  fin as (
    select g.* from trivia_games g, wk
     where g.week_start = wk.d and g.finished_at is not null
  ),
  best as (
    select distinct on (user_id) user_id, score, finished_at
      from fin order by user_id, score desc, finished_at asc
  ),
  counts as (select user_id, count(*)::int as n from fin group by user_id),
  ranked as (
    select b.*, row_number() over (order by b.score desc, b.finished_at asc)::int as pos from best b
  )
  select r.pos, p.display_name, p.kind, r.score, c.n, (r.user_id = auth.uid())
    from ranked r
    join profiles p on p.id = r.user_id
    join counts c on c.user_id = r.user_id
   where r.pos <= least(greatest(p_limit, 1), 50) or r.user_id = auth.uid()
   order by r.pos;
$$;

-- ---------- Terminar partida ----------
-- p_answers: [{"q":"lp01","ok":true,"ms":2300}, …] (una entrada por pregunta respondida)
create or replace function public.trivia_finish(p_game uuid, p_answers jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  g trivia_games;
  v_elapsed integer; v_answered integer; v_correct integer; v_distinct integer;
  v_sum_ms bigint; v_score integer; v_points integer := 0; v_today integer;
  v_pos integer; v_best integer;
begin
  if auth.uid() is null then raise exception 'Ingresá para guardar tu puntaje'; end if;
  select * into g from trivia_games where id = p_game and user_id = auth.uid() for update;
  if not found then raise exception 'Partida inexistente'; end if;
  if g.finished_at is not null then raise exception 'Esta partida ya se guardó'; end if;

  v_elapsed := (extract(epoch from now() - g.started_at) * 1000)::integer;
  if v_elapsed > 120000 then raise exception 'La partida venció. Jugá otra'; end if;
  if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers) > 30 then
    raise exception 'Respuestas inválidas';
  end if;

  select count(*), count(*) filter (where ok), count(distinct q), coalesce(sum(ms), 0),
         coalesce(sum(case when ok then 100 + round(50 * least(1, greatest(0, (10000 - ms)::numeric / 8000))) else 0 end), 0)
    into v_answered, v_correct, v_distinct, v_sum_ms, v_score
    from (
      select left(a->>'q', 10) as q,
             coalesce((a->>'ok')::boolean, false) as ok,
             greatest(600, least(60000, coalesce((a->>'ms')::integer, 60000))) as ms
        from jsonb_array_elements(p_answers) a
    ) x;

  -- Controles de verosimilitud: preguntas sin repetir y tiempos que entren en la partida real.
  if v_distinct <> v_answered then raise exception 'Respuestas repetidas'; end if;
  if v_sum_ms > least(v_elapsed, 61000) + 1500 then raise exception 'Los tiempos no coinciden con la partida'; end if;

  -- Alti Puntos: sólo las primeras 3 partidas terminadas del día (hora AR).
  select count(*) into v_today from trivia_games
   where user_id = auth.uid() and finished_at is not null
     and (finished_at at time zone 'America/Argentina/Buenos_Aires')::date = (now() at time zone 'America/Argentina/Buenos_Aires')::date;
  if v_today < 3 then v_points := least(15, v_score / 100); end if;

  update trivia_games
     set finished_at = now(), week_start = trivia_week(0), score = v_score,
         correct = v_correct, answered = v_answered, points_awarded = v_points
   where id = g.id;
  if v_points > 0 then perform _add_points(auth.uid(), v_points, 'trivia', g.id::text); end if;

  select r.pos, r.best_score into v_pos, v_best from trivia_ranking(0, 1) r where r.is_me;

  return json_build_object(
    'score', v_score, 'correct', v_correct, 'answered', v_answered,
    'points', v_points, 'daily_left', greatest(0, 2 - v_today),
    'pos', v_pos, 'best', v_best
  );
end $$;

revoke all on function public.trivia_start(), public.trivia_finish(uuid, jsonb) from public, anon;
grant execute on function public.trivia_start(), public.trivia_finish(uuid, jsonb) to authenticated;
grant execute on function public.trivia_ranking(integer, integer), public.trivia_week(integer) to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.trivia_games enable row level security;
grant select on public.trivia_games to authenticated;
create policy "mis partidas" on public.trivia_games for select using (user_id = auth.uid() or is_staff());
-- Sin grants de insert/update: sólo las funciones de arriba escriben.

-- Ganador de la semana pasada (para el mostrador):
--   select * from public.trivia_ranking(1, 3);
