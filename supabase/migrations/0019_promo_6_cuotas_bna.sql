-- =====================================================================
-- Alti · Beneficio: 6 cuotas sin interés con tarjetas de crédito
--        Visa y Mastercard del Banco Nación
--
--   Se agrega como novedad tipo "beneficio" en Novedades y beneficios
--   (y en la tira de novedades del inicio), con la imagen de los logos
--   en /promo/6-cuotas-bna.webp.
--
--   Para cambiarla o darla de baja: Table Editor → news.
--     expires_at  fecha de fin de la promo (opcional).
--     Para sacarla, borrá la fila.
--
-- Se puede ejecutar más de una vez: no duplica la novedad.
-- =====================================================================

insert into public.news (kind, title, body, image_url, highlight, members_only)
select 'beneficio',
       '6 cuotas sin interés con Visa y Mastercard del Banco Nación',
       'Pagá en 6 cuotas sin interés con tus tarjetas de crédito Visa o Mastercard del Banco de la Nación Argentina. Consultá condiciones en caja.',
       '/promo/6-cuotas-bna.webp',
       '6 cuotas',
       false
where not exists (select 1 from public.news where image_url = '/promo/6-cuotas-bna.webp');
