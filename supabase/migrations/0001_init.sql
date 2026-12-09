-- =====================================================================
-- Alti Tecnología · Esquema inicial
-- Principios:
--   * Lectura pública de contenido (novedades, reseñas, comunidad, mapa)
--     para que el viajero vea todo sin registrarse.
--   * Los PUNTOS nunca se escriben desde el cliente: sólo funciones
--     SECURITY DEFINER los otorgan (compra verificada, reseña, post).
--   * Una reseña sólo puede existir si está atada a una compra real
--     reclamada por ese mismo usuario => "reseña verificada".
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Tipos ----------
create type public.user_kind   as enum ('local', 'viajero');
create type public.user_role   as enum ('user', 'staff', 'admin');
create type public.point_reason as enum ('registro', 'compra', 'resena', 'comunidad', 'canje', 'ajuste');
create type public.news_kind   as enum ('novedad', 'lanzamiento', 'beneficio');
create type public.post_kind   as enum ('tip', 'pregunta', 'ruta');
create type public.redemption_status as enum ('pendiente', 'entregado', 'cancelado');

-- ---------- Perfiles ----------
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null default 'Viajero',
  kind          public.user_kind not null default 'viajero',
  city          text,
  role          public.user_role not null default 'user',
  points        integer not null default 0,      -- saldo canjeable
  lifetime_points integer not null default 0,    -- define el nivel (nunca baja)
  created_at    timestamptz not null default now()
);

-- ---------- Libro mayor de puntos (auditable) ----------
create table public.points_ledger (
  id         bigserial primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  delta      integer not null,
  reason     public.point_reason not null,
  ref        text,
  created_at timestamptz not null default now()
);
create index on public.points_ledger (user_id, created_at desc);

-- ---------- Compras verificadas (códigos que genera el mostrador) ----------
create table public.purchase_codes (
  code        text primary key,
  amount      numeric(12,2) not null check (amount > 0),
  points      integer not null check (points >= 0),
  created_by  uuid references public.profiles(id),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days',
  claimed_by  uuid references public.profiles(id),
  claimed_at  timestamptz
);
create index on public.purchase_codes (claimed_by);

-- ---------- Reseñas verificadas ----------
create table public.reviews (
  id              bigserial primary key,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  purchase_code   text not null unique references public.purchase_codes(code),
  rating_service  smallint not null check (rating_service between 1 and 5),
  rating_product  smallint not null check (rating_product between 1 and 5),
  comment         text check (char_length(comment) <= 600),
  hidden          boolean not null default false,
  created_at      timestamptz not null default now()
);
create index on public.reviews (created_at desc);

-- ---------- Comunidad: Bitácora de ruta ----------
create table public.posts (
  id         bigserial primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  kind       public.post_kind not null default 'tip',
  body       text not null check (char_length(body) between 3 and 400),
  hidden     boolean not null default false,
  likes      integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.posts (created_at desc);

create table public.post_likes (
  post_id    bigint references public.posts(id) on delete cascade,
  user_id    uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- ---------- Novedades y beneficios ----------
create table public.news (
  id           bigserial primary key,
  kind         public.news_kind not null default 'novedad',
  title        text not null,
  body         text not null,
  image_url    text,
  highlight    text,               -- ej: "-15%" o "NUEVO"
  members_only boolean not null default false,
  published_at timestamptz not null default now(),
  expires_at   timestamptz
);

-- ---------- Catálogo de premios y canjes ----------
create table public.rewards (
  id          bigserial primary key,
  title       text not null,
  description text,
  cost        integer not null check (cost > 0),
  stock       integer,              -- null = ilimitado
  active      boolean not null default true
);

create table public.redemptions (
  id         bigserial primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  reward_id  bigint not null references public.rewards(id),
  code       text not null unique default upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6)),
  status     public.redemption_status not null default 'pendiente',
  created_at timestamptz not null default now(),
  delivered_at timestamptz
);

-- ---------- Puntos de interés del mapa ----------
create table public.pois (
  id          bigserial primary key,
  name        text not null,
  category    text not null,       -- 'combustible','comida','salud','dinero','alojamiento','auto','turismo'
  description text,
  lat         double precision not null,
  lng         double precision not null,
  phone       text,
  sort        integer not null default 0
);

-- =====================================================================
-- Funciones internas
-- =====================================================================

-- Aplica un movimiento de puntos de forma atómica.
create or replace function public._add_points(p_user uuid, p_delta integer, p_reason public.point_reason, p_ref text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into points_ledger(user_id, delta, reason, ref) values (p_user, p_delta, p_reason, p_ref);
  update profiles
     set points = points + p_delta,
         lifetime_points = lifetime_points + greatest(p_delta, 0)
   where id = p_user;
end $$;
revoke all on function public._add_points from public, anon, authenticated;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('staff','admin'));
$$;

-- Alta automática de perfil + bono de bienvenida (50 pts)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  perform _add_points(new.id, 50, 'registro', null);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- RPC públicas (lo único que el cliente puede usar para sumar/gastar)
-- =====================================================================

-- Mostrador: genera un código de compra. 10 pts cada $1.000.
create or replace function public.create_purchase_code(p_amount numeric)
returns public.purchase_codes language plpgsql security definer set search_path = public as $$
declare r purchase_codes;
begin
  if not is_staff() then raise exception 'Solo personal del local'; end if;
  insert into purchase_codes(code, amount, points, created_by)
  values (upper(substr(encode(gen_random_bytes(5), 'hex'), 1, 8)), p_amount, floor(p_amount / 1000) * 10, auth.uid())
  returning * into r;
  return r;
end $$;

-- Cliente: reclama una compra => suma puntos y habilita reseña verificada.
create or replace function public.claim_purchase_code(p_code text)
returns integer language plpgsql security definer set search_path = public as $$
declare r purchase_codes;
begin
  if auth.uid() is null then raise exception 'Ingresá para sumar puntos'; end if;
  select * into r from purchase_codes where code = upper(trim(p_code)) for update;
  if not found then raise exception 'Código inválido'; end if;
  if r.claimed_by is not null then raise exception 'Este código ya fue usado'; end if;
  if r.expires_at < now() then raise exception 'El código venció'; end if;
  update purchase_codes set claimed_by = auth.uid(), claimed_at = now() where code = r.code;
  perform _add_points(auth.uid(), r.points, 'compra', r.code);
  return r.points;
end $$;

-- Cliente: reseña atada a SU compra. +30 pts.
create or replace function public.submit_review(p_code text, p_service int, p_product int, p_comment text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  if not exists (select 1 from purchase_codes where code = upper(trim(p_code)) and claimed_by = auth.uid()) then
    raise exception 'Solo podés reseñar compras propias verificadas';
  end if;
  insert into reviews(user_id, purchase_code, rating_service, rating_product, comment)
  values (auth.uid(), upper(trim(p_code)), p_service, p_product, nullif(trim(p_comment), ''))
  returning id into v_id;
  perform _add_points(auth.uid(), 30, 'resena', v_id::text);
  return v_id;
end $$;

-- Cliente: canjea un premio.
create or replace function public.redeem_reward(p_reward bigint)
returns text language plpgsql security definer set search_path = public as $$
declare rw rewards; v_code text; v_points int;
begin
  if auth.uid() is null then raise exception 'Ingresá para canjear'; end if;
  select * into rw from rewards where id = p_reward and active for update;
  if not found then raise exception 'Premio no disponible'; end if;
  if rw.stock is not null and rw.stock <= 0 then raise exception 'Sin stock'; end if;
  select points into v_points from profiles where id = auth.uid() for update;
  if v_points < rw.cost then raise exception 'Te faltan % puntos', rw.cost - v_points; end if;
  insert into redemptions(user_id, reward_id) values (auth.uid(), rw.id) returning code into v_code;
  if rw.stock is not null then update rewards set stock = stock - 1 where id = rw.id; end if;
  perform _add_points(auth.uid(), -rw.cost, 'canje', v_code);
  return v_code;
end $$;

-- Mostrador: marca un canje como entregado.
create or replace function public.deliver_redemption(p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare v_title text;
begin
  if not is_staff() then raise exception 'Solo personal del local'; end if;
  update redemptions r set status = 'entregado', delivered_at = now()
    from rewards w
   where r.code = upper(trim(p_code)) and r.status = 'pendiente' and w.id = r.reward_id
  returning w.title into v_title;
  if v_title is null then raise exception 'Canje inexistente o ya entregado'; end if;
  return v_title;
end $$;

-- Posts: +5 pts, máximo 3 posts premiados por día (anti-spam).
create or replace function public.on_post_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from points_ledger
       where user_id = new.user_id and reason = 'comunidad' and created_at > now() - interval '1 day') < 3 then
    perform _add_points(new.user_id, 5, 'comunidad', new.id::text);
  end if;
  return new;
end $$;
create trigger post_points after insert on public.posts
  for each row execute function public.on_post_created();

-- Likes: contador desnormalizado para lecturas rápidas.
create or replace function public.on_like_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then update posts set likes = likes + 1 where id = new.post_id;
  else update posts set likes = likes - 1 where id = old.post_id; end if;
  return null;
end $$;
create trigger like_count after insert or delete on public.post_likes
  for each row execute function public.on_like_change();

-- Vista pública de resumen de calificaciones
create view public.review_stats with (security_invoker = true) as
  select count(*)::int as total,
         round(avg(rating_service)::numeric, 1) as avg_service,
         round(avg(rating_product)::numeric, 1) as avg_product
    from public.reviews where not hidden;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.points_ledger  enable row level security;
alter table public.purchase_codes enable row level security;
alter table public.reviews        enable row level security;
alter table public.posts          enable row level security;
alter table public.post_likes     enable row level security;
alter table public.news           enable row level security;
alter table public.rewards        enable row level security;
alter table public.redemptions    enable row level security;
alter table public.pois           enable row level security;

-- Permisos base explícitos (las políticas RLS de abajo deciden qué filas)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant insert, delete on public.post_likes to authenticated;
grant delete, update on public.posts to authenticated;
grant update on public.reviews to authenticated;
grant insert, update, delete on public.news, public.rewards, public.pois to authenticated;
grant execute on function public.is_staff(), public.create_purchase_code(numeric), public.claim_purchase_code(text),
  public.submit_review(text, int, int, text), public.redeem_reward(bigint), public.deliver_redemption(text) to authenticated;

-- Lectura pública
create policy "perfiles visibles"   on public.profiles for select using (true);
create policy "reseñas visibles"    on public.reviews  for select using (not hidden or is_staff());
create policy "posts visibles"      on public.posts    for select using (not hidden or is_staff());
create policy "likes visibles"      on public.post_likes for select using (true);
create policy "novedades visibles"  on public.news     for select using (true);
create policy "premios visibles"    on public.rewards  for select using (active or is_staff());
create policy "mapa visible"        on public.pois     for select using (true);

-- Datos propios
create policy "mi historial"  on public.points_ledger  for select using (user_id = auth.uid());
create policy "mis compras"   on public.purchase_codes for select using (claimed_by = auth.uid() or is_staff());
create policy "mis canjes"    on public.redemptions    for select using (user_id = auth.uid() or is_staff());

-- Perfil: el usuario edita nombre/tipo/ciudad, NUNCA puntos ni rol (ver grants abajo)
create policy "editar mi perfil" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (display_name, kind, city) on public.profiles to authenticated;

-- Comunidad
create policy "publicar"        on public.posts for insert with check (user_id = auth.uid());
create policy "borrar mi post"  on public.posts for delete using (user_id = auth.uid() or is_staff());
create policy "moderar posts"   on public.posts for update using (is_staff());
create policy "dar like"        on public.post_likes for insert with check (user_id = auth.uid());
create policy "quitar like"     on public.post_likes for delete using (user_id = auth.uid());

-- Staff gestiona contenido
create policy "staff novedades" on public.news    for all using (is_staff()) with check (is_staff());
create policy "staff premios"   on public.rewards for all using (is_staff()) with check (is_staff());
create policy "staff mapa"      on public.pois    for all using (is_staff()) with check (is_staff());
create policy "moderar reseñas" on public.reviews for update using (is_staff());

-- Evita que un cliente se autoasigne likes u oculte/desoculte al publicar
revoke insert on public.posts from authenticated;
grant insert (user_id, kind, body) on public.posts to authenticated;
