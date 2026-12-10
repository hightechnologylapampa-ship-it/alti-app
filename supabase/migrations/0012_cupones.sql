-- =====================================================================
-- Alti · Cupones de descuento con Alti Puntos  (páginas /puntos y /mi-cuenta)
--
--   * Un usuario con 100+ puntos genera un cupón del 10% de descuento en el
--     local. Vale 24 horas y se puede tener uno solo activo a la vez.
--   * El cupón se muestra como QR. El QR lleva el código + una firma HMAC
--     que calcula el servidor de la app (variable CUPONES_SECRET), así que
--     no se puede inventar ni modificar un código.
--   * El staff lo escanea con la cámara de su celular: abre
--     /api/cupones/validar?code=... , ve los datos y confirma el canje.
--   * Recién al CANJEAR se descuentan los 100 puntos (si el usuario ya no
--     los tiene, el canje se rechaza) y el cupón queda marcado como usado.
--
-- Ejecutar DESPUÉS de 0001 … 0008.
-- =====================================================================

alter type public.point_reason add value if not exists 'cupon';

create table if not exists public.cupones (
  id           bigserial primary key,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  code         text not null unique,
  discount_pct integer not null default 10 check (discount_pct between 1 and 100),
  points_cost  integer not null default 100 check (points_cost > 0),
  used         boolean not null default false,
  used_at      timestamptz,
  used_by      uuid references public.profiles(id),   -- staff que lo validó
  expires_at   timestamptz not null default now() + interval '24 hours',
  created_at   timestamptz not null default now()
);
create index if not exists cupones_user_idx on public.cupones (user_id, created_at desc);

alter table public.cupones enable row level security;

-- Cada uno ve sus cupones; el staff ve todos. Nadie escribe directo: sólo las RPC.
drop policy if exists "mis cupones" on public.cupones;
create policy "mis cupones" on public.cupones for select using (user_id = auth.uid() or public.is_staff());

-- ---------------------------------------------------------------------
-- Cliente: genera un cupón (requiere 100+ puntos, uno activo a la vez).
-- Si ya tiene uno vigente y sin usar, devuelve ese mismo.
-- ---------------------------------------------------------------------
create or replace function public.crear_cupon()
returns public.cupones language plpgsql security definer set search_path = public as $$
declare c cupones; v_points int;
begin
  if auth.uid() is null then raise exception 'Ingresá para generar tu cupón'; end if;

  select points into v_points from profiles where id = auth.uid() for update;
  if coalesce(v_points, 0) < 100 then
    raise exception 'Te faltan % puntos para el cupón', 100 - coalesce(v_points, 0);
  end if;

  select * into c from cupones
   where user_id = auth.uid() and not used and expires_at > now()
   order by created_at desc limit 1;
  if found then return c; end if;

  insert into cupones(user_id, code)
  values (auth.uid(), upper(encode(gen_random_bytes(8), 'hex')))
  returning * into c;
  return c;
end $$;
revoke all on function public.crear_cupon() from public, anon;
grant execute on function public.crear_cupon() to authenticated;

-- ---------------------------------------------------------------------
-- Staff: consulta un cupón antes de canjearlo (quién es, si sigue vigente).
-- ---------------------------------------------------------------------
create or replace function public.ver_cupon(p_code text)
returns table (
  code text, discount_pct int, points_cost int, used boolean, used_at timestamptz,
  expires_at timestamptz, created_at timestamptz, display_name text, user_points int
) language plpgsql stable security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'Solo personal del local'; end if;
  return query
    select c.code, c.discount_pct, c.points_cost, c.used, c.used_at, c.expires_at, c.created_at,
           p.display_name, p.points
      from cupones c join profiles p on p.id = c.user_id
     where c.code = upper(trim(p_code));
end $$;
revoke all on function public.ver_cupon(text) from public, anon;
grant execute on function public.ver_cupon(text) to authenticated;

-- ---------------------------------------------------------------------
-- Staff: canjea el cupón. Atómico: bloquea cupón y perfil, verifica
-- vigencia y saldo, descuenta los puntos y lo marca como usado.
-- Devuelve el % de descuento aplicado.
-- ---------------------------------------------------------------------
create or replace function public.canjear_cupon(p_code text)
returns integer language plpgsql security definer set search_path = public as $$
declare c cupones; v_points int;
begin
  if not is_staff() then raise exception 'Solo personal del local'; end if;

  select * into c from cupones where code = upper(trim(p_code)) for update;
  if not found then raise exception 'Cupón inexistente'; end if;
  if c.used then raise exception 'Este cupón ya fue usado'; end if;
  if c.expires_at < now() then raise exception 'El cupón venció'; end if;

  select points into v_points from profiles where id = c.user_id for update;
  if v_points < c.points_cost then
    raise exception 'El cliente ya no tiene % puntos (tiene %)', c.points_cost, v_points;
  end if;

  update cupones set used = true, used_at = now(), used_by = auth.uid() where id = c.id;
  perform _add_points(c.user_id, -c.points_cost, 'cupon', c.code);
  return c.discount_pct;
end $$;
revoke all on function public.canjear_cupon(text) from public, anon;
grant execute on function public.canjear_cupon(text) to authenticated;
