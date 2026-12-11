-- =====================================================================
-- Alti · Banner promocional: duración, color y prioridad por banner
--          + banner 12.12 de High Technology (sábado 12/12/2026)
--
--   Campos nuevos en promo_banner (Table Editor):
--     duracion_seg  segundos en pantalla (2 a 10). Vacío = 4.
--     color         color de acento del aviso (borde, brillo y barra de
--                   tiempo), en hex: ej. #32D9C5. Vacío = naranja Alti.
--     prioridad     si hay varios vigentes el mismo día, sale primero el de
--                   número más alto. Se muestran hasta 2, uno detrás del otro.
--
-- Ejecutar DESPUÉS de 0015_promo_banner.sql.
-- =====================================================================

alter table public.promo_banner
  add column if not exists duracion_seg smallint check (duracion_seg is null or duracion_seg between 2 and 10),
  add column if not exists color        text     check (color is null or color ~* '^#[0-9a-f]{6}$'),
  add column if not exists prioridad    integer  not null default 0;

drop index if exists promo_banner_activo_idx;
create index if not exists promo_banner_activo_idx on public.promo_banner (activo, prioridad desc, created_at desc);

-- 12.12 de High Technology: sólo el sábado 12 de diciembre (hora de Argentina),
-- 5 segundos, con los colores de su logo, y al tocarlo abre su Instagram.
-- Ese día sale primero (prioridad 10) y después el de Alti de viernes/sábado.
insert into public.promo_banner
  (titulo, descripcion, imagen_url, solo_imagen, link_url, activo, desde, hasta, duracion_seg, color, prioridad)
select '12.12 · High Technology · 12% OFF en todos los productos hoy',
       'Sábado 12/12: 12% de descuento en todos los productos de High Technology.',
       '/promo/high-tech-12-12.webp',
       true,
       'https://www.instagram.com/hightech.accesorios/',
       true,
       '2026-12-12 00:00:00-03',
       '2026-12-13 00:00:00-03',
       5,
       '#32D9C5',
       10
where not exists (select 1 from public.promo_banner where imagen_url = '/promo/high-tech-12-12.webp');
