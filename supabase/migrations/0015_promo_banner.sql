-- =====================================================================
-- Alti · Banner promocional al abrir la app  (pantalla de Inicio)
--
--   Aparece arriba unos 4 segundos y se va solo (o con la X).
--   Se edita 100% desde Supabase → Table Editor → promo_banner:
--
--     titulo       texto corto en negrita (obligatorio, hasta 60).
--                  Con solo_imagen = true no se ve: se usa como texto alternativo.
--     descripcion  una línea de detalle (opcional, hasta 140)
--     emoji        ej. 🔌 🎧 🔥 (opcional; se usa si no hay imagen)
--     imagen_url   imagen (opcional): URL pública https://… o una imagen de
--                  la app, ej. /promo/finde-efectivo-10.webp
--     solo_imagen  true = la imagen ES el banner (diseño completo a lo ancho,
--                  proporción 12:5, ej. 1080×450). false = foto chica + textos.
--     link_url     a dónde lleva al tocarlo (opcional): "/novedades",
--                  "https://wa.me/…", etc. Vacío = no es clickeable.
--     activo       true = se muestra. Si no hay ninguno activo, no sale nada.
--     dias         opcional: días de la semana en que se muestra
--                  (0 = domingo … 5 = viernes, 6 = sábado). Ej. {5,6}.
--                  Vacío = todos los días. Hora de Argentina.
--     desde/hasta  opcionales: fechas de inicio y fin de la promo.
--
--   Si hay varios vigentes se muestra el más nuevo (created_at).
--   Se muestra UNA vez por sesión: volver a Inicio no lo repite.
--   Los cambios tardan ~1 minuto en verse (la app lo cachea).
--
-- Ejecutar DESPUÉS de 0001 (usa is_staff()).
-- =====================================================================

create table if not exists public.promo_banner (
  id           bigserial primary key,
  titulo       text not null check (char_length(trim(titulo)) between 1 and 60),
  descripcion  text check (descripcion is null or char_length(descripcion) <= 140),
  emoji        text check (emoji is null or char_length(emoji) <= 8),
  imagen_url   text check (imagen_url is null or imagen_url ~* '^(/|https://)'),
  solo_imagen  boolean not null default false,
  link_url     text check (link_url is null or link_url ~* '^(/|https://)'),
  activo       boolean not null default true,
  dias         smallint[] check (dias is null or dias <@ array[0,1,2,3,4,5,6]::smallint[]),
  desde        timestamptz,
  hasta        timestamptz,
  created_at   timestamptz not null default now(),
  check (not solo_imagen or imagen_url is not null)
);
create index if not exists promo_banner_activo_idx on public.promo_banner (activo, created_at desc);

alter table public.promo_banner enable row level security;

-- Cualquiera (incluso sin cuenta) ve los banners activos y vigentes hoy.
drop policy if exists "promo visible" on public.promo_banner;
create policy "promo visible" on public.promo_banner
  for select using (
    (
      activo
      and (desde is null or desde <= now())
      and (hasta is null or hasta > now())
      and (
        dias is null or cardinality(dias) = 0
        or extract(dow from now() at time zone 'America/Argentina/Buenos_Aires')::smallint = any (dias)
      )
    )
    or is_staff()
  );

-- El staff puede gestionarlos desde la app en el futuro (el Table Editor de Supabase no necesita esto).
drop policy if exists "promo staff" on public.promo_banner;
create policy "promo staff" on public.promo_banner
  for all using (is_staff()) with check (is_staff());

grant select on public.promo_banner to anon, authenticated;
grant insert, update, delete on public.promo_banner to authenticated; -- sólo staff pasa la policy
grant usage, select on sequence public.promo_banner_id_seq to authenticated;

-- Banner de ejemplo (activado): viernes y sábado, 10% OFF pagando en efectivo.
-- Sale sólo esos días. Editalo o desactivalo desde el Table Editor.
insert into public.promo_banner (titulo, descripcion, imagen_url, solo_imagen, link_url, activo, dias)
select 'Viernes y sábado: 10% OFF pagando en efectivo',
       'Todos los viernes y sábados, 10% de descuento abonando en efectivo en el local.',
       '/promo/finde-efectivo-10.webp',
       true,
       null,
       true,
       array[5,6]::smallint[]
where not exists (select 1 from public.promo_banner);
