-- =====================================================================
-- Alti · Banner promocional al abrir la app  (pantalla de Inicio)
--
--   Aparece arriba unos 4 segundos y se va solo (o con la X).
--   Se edita 100% desde Supabase → Table Editor → promo_banner:
--
--     titulo       texto corto en negrita (obligatorio, hasta 60)
--     descripcion  una línea de detalle (opcional, hasta 140)
--     emoji        ej. 🔌 🎧 🔥 (opcional; se usa si no hay imagen)
--     imagen_url   foto del producto (opcional, URL pública https://…)
--     link_url     a dónde lleva al tocarlo (opcional): "/novedades",
--                  "https://wa.me/…", etc. Vacío = no es clickeable.
--     activo       true = se muestra. Si no hay ninguno activo, no sale nada.
--     desde/hasta  opcionales: programar la oferta (ej. sólo el finde).
--
--   Si hay varios activos se muestra el más nuevo (created_at).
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
  imagen_url   text check (imagen_url is null or imagen_url ~* '^https://'),
  link_url     text check (link_url is null or link_url ~* '^(/|https://)'),
  activo       boolean not null default true,
  desde        timestamptz,
  hasta        timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists promo_banner_activo_idx on public.promo_banner (activo, created_at desc);

alter table public.promo_banner enable row level security;

-- Cualquiera (incluso sin cuenta) ve los banners activos y vigentes.
drop policy if exists "promo visible" on public.promo_banner;
create policy "promo visible" on public.promo_banner
  for select using (
    (activo and (desde is null or desde <= now()) and (hasta is null or hasta > now()))
    or is_staff()
  );

-- El staff puede gestionarlos desde la app en el futuro (el Table Editor de Supabase no necesita esto).
drop policy if exists "promo staff" on public.promo_banner;
create policy "promo staff" on public.promo_banner
  for all using (is_staff()) with check (is_staff());

grant select on public.promo_banner to anon, authenticated;
grant insert, update, delete on public.promo_banner to authenticated; -- sólo staff pasa la policy
grant usage, select on sequence public.promo_banner_id_seq to authenticated;

-- Banner de ejemplo (activado). Editalo o desactivalo desde el Table Editor.
insert into public.promo_banner (titulo, descripcion, emoji, link_url, activo)
select '15% OFF en cargadores para auto',
       'Mostrá la app en caja. Cargador USB-C rápido para seguir viaje con batería.',
       '🔌', '/novedades', true
where not exists (select 1 from public.promo_banner);
