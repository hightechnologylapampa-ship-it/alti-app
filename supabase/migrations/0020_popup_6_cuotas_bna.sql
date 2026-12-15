-- =====================================================================
-- Alti · Pop-up al abrir Inicio: 6 cuotas sin interés con Visa y
--        Mastercard del Banco Nación (6 segundos)
--
--   Usa el banner promocional de 0015/0016 (tabla promo_banner).
--   Sale todos los días, 6 segundos, una vez por sesión; se cierra solo
--   o con la X. Al tocarlo lleva a Novedades y beneficios.
--   Prioridad 5: si el mismo día hay otro banner vigente (ej. el 10% OFF
--   en efectivo de viernes y sábado), éste sale primero.
--
--   Para apagarlo: Table Editor → promo_banner → activo = false.
--   Para ponerle fecha de fin: completá "hasta".
--
-- Ejecutar DESPUÉS de 0015_promo_banner.sql y 0016_promo_banner_extra.sql.
-- Se puede ejecutar más de una vez: no duplica el banner.
-- =====================================================================

insert into public.promo_banner
  (titulo, descripcion, imagen_url, solo_imagen, link_url, activo, duracion_seg, prioridad)
select '6 cuotas sin interés · Visa y Mastercard Banco Nación',
       '6 cuotas sin interés con tarjetas de crédito Visa y Mastercard del Banco de la Nación Argentina.',
       '/promo/6-cuotas-bna-popup.webp',
       true,
       '/novedades',
       true,
       6,
       5
where not exists (select 1 from public.promo_banner where imagen_url = '/promo/6-cuotas-bna-popup.webp');
