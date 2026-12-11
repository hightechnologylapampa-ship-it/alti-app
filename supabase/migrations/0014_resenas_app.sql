-- =====================================================================
-- Alti · Reseñas de la APP  (página /opiniones)
--
--   Calificaciones de la experiencia con Alti App, 100% independientes de
--   Google Maps y de la tabla `reviews` (que son reseñas del LOCAL atadas a
--   un ticket de compra, con nota de atención y de producto).
--
--   * 1 reseña por usuario (unique user_id). Si ya existe, se edita.
--   * Estrellas 1–5 + comentario obligatorio (3–600 caracteres).
--   * El nombre sale del perfil (profiles.display_name): no se guarda copia.
--   * created_at = cuándo la dejó; updated_at = última edición.
--   * Moderación: staff puede poner hidden = true.
--
--   Escritura sólo vía RPC guardar_resena_app(): el cliente no puede
--   tocar hidden, user_id ni fechas.
--
-- Ejecutar DESPUÉS de 0001 (usa profiles e is_staff()).
-- =====================================================================

create table if not exists public.app_reviews (
  id          bigserial primary key,
  user_id     uuid not null unique references public.profiles(id) on delete cascade,
  rating      smallint not null check (rating between 1 and 5),
  comment     text not null check (char_length(trim(comment)) between 3 and 600),
  hidden      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists app_reviews_created_idx on public.app_reviews (created_at desc);

alter table public.app_reviews enable row level security;

drop policy if exists "reseñas app visibles" on public.app_reviews;
create policy "reseñas app visibles" on public.app_reviews
  for select using (not hidden or user_id = auth.uid() or is_staff());

drop policy if exists "moderar reseñas app" on public.app_reviews;
create policy "moderar reseñas app" on public.app_reviews
  for update using (is_staff());

grant select on public.app_reviews to anon, authenticated;
revoke insert, update, delete on public.app_reviews from anon, authenticated;
grant update (hidden) on public.app_reviews to authenticated; -- sólo staff pasa la policy

-- Crea o edita la reseña del usuario actual. Devuelve true si era nueva.
create or replace function public.guardar_resena_app(p_rating int, p_comment text)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_comment text := trim(coalesce(p_comment, '')); v_nueva boolean;
begin
  if auth.uid() is null then raise exception 'Ingresá para calificar la app'; end if;
  if p_rating is null or p_rating not between 1 and 5 then raise exception 'Elegí de 1 a 5 estrellas'; end if;
  if char_length(v_comment) < 3 then raise exception 'Escribí un comentario'; end if;
  if char_length(v_comment) > 600 then raise exception 'El comentario es muy largo (máx. 600)'; end if;

  insert into app_reviews (user_id, rating, comment)
  values (auth.uid(), p_rating, v_comment)
  on conflict (user_id) do update
    set rating = excluded.rating, comment = excluded.comment, updated_at = now()
  returning (xmax = 0) into v_nueva;
  return v_nueva;
end $$;
revoke all on function public.guardar_resena_app(int, text) from public, anon;
grant execute on function public.guardar_resena_app(int, text) to authenticated;

-- Resumen público para el encabezado (promedio + total).
create or replace view public.app_review_stats with (security_invoker = true) as
  select count(*)::int as total,
         round(avg(rating)::numeric, 1) as promedio
    from public.app_reviews where not hidden;
grant select on public.app_review_stats to anon, authenticated;
