-- =====================================================================
-- Alti · Trivia Rutera: ranking PERMANENTE (histórico, sin reset semanal)
--   * trivia_ranking(p_week_offset, p_limit): con p_week_offset = null
--     (el nuevo valor por defecto) cuenta TODAS las partidas de siempre:
--     la mejor partida de cada persona, sin reinicio de los lunes.
--     Con 0, 1, 2… sigue devolviendo una semana puntual (consultas a mano).
--   * trivia_finish: el puesto y el "mejor puntaje" que ve el jugador al
--     terminar salen del ranking histórico.
--   * No se borra nada: las partidas ya jugadas entran solas al histórico.
-- Ejecutar DESPUÉS de 0005_trivia_rutera.sql (se puede correr más de una vez).
-- =====================================================================

-- Para ordenar rápido la mejor partida de cada persona de todos los tiempos.
create index if not exists trivia_games_best_idx
  on public.trivia_games (user_id, score desc, finished_at) where finished_at is not null;

-- El valor por defecto de un parámetro no se puede cambiar con "create or replace".
drop function if exists public.trivia_ranking(integer, integer);

-- ---------- Ranking (histórico por defecto) ----------
-- Top N. Si estás fuera del top, tu fila también viene (is_me = true).
create function public.trivia_ranking(p_week_offset integer default null, p_limit integer default 5)
returns table(pos integer, display_name text, kind public.user_kind, best_score integer, games integer, is_me boolean)
language sql stable security definer set search_path = public as $$
  with fin as (
    select g.* from trivia_games g
     where g.finished_at is not null
       and (p_week_offset is null or g.week_start = trivia_week(p_week_offset))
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

grant execute on function public.trivia_ranking(integer, integer) to anon, authenticated;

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

  select r.pos, r.best_score into v_pos, v_best from trivia_ranking(null, 1) r where r.is_me;  -- puesto en el ranking histórico

  return json_build_object(
    'score', v_score, 'correct', v_correct, 'answered', v_answered,
    'points', v_points, 'daily_left', greatest(0, 2 - v_today),
    'pos', v_pos, 'best', v_best
  );
end $$;

-- Ranking histórico:           select * from public.trivia_ranking(null, 10);
-- Una semana puntual (0 = actual, 1 = la anterior): select * from public.trivia_ranking(1, 3);
