-- Datos iniciales de ejemplo. Editalos desde el panel de Supabase (Table Editor).
-- IMPORTANTE: confirmá las coordenadas reales de los puntos del mapa.

insert into public.news (kind, title, body, highlight, members_only) values
('beneficio',   'Viajero: 15% OFF en cargadores para auto', 'Mostrá la app en caja y llevate tu cargador USB-C para auto con descuento. Válido para miembros.', '-15%', true),
('lanzamiento', 'Llegaron auriculares con cancelación de ruido', 'Ideales para el viaje largo. Probalos en el local mientras cargás combustible.', 'NUEVO', false),
('novedad',     'Colocación de vidrio templado en 5 minutos', 'Lo hacemos mientras cargás nafta. Sin turno.', null, false);

insert into public.rewards (title, description, cost, stock) values
('Cable USB-C reforzado',         'Cable de 1 m, carga rápida.',               400,  20),
('Colocación de vidrio templado', 'Mano de obra sin cargo (vidrio aparte).',   250,  null),
('10% OFF en accesorios',         'Un uso, sobre el total de accesorios.',     300,  null),
('Soporte de celular para auto',  'Soporte magnético para rejilla.',           900,  10);

insert into public.pois (name, category, description, lat, lng, sort) values
('Estación Axion (al lado)', 'combustible', 'Combustible, baños y café. Alti está al lado.', -37.36646, -64.60044, 1),
('Centro de General Acha',   'turismo',     'Plaza, comercios y bancos.',                     -37.3770, -64.6040, 2),
('Cajero automático',        'dinero',      'Editá este punto con la ubicación real.',        -37.36716, -64.59874, 3),
('Hospital',                 'salud',       'Editá este punto con la ubicación real.',        -37.36866, -64.59674, 4),
('Gomería',                  'auto',        'Editá este punto con la ubicación real.',        -37.36566, -64.60274, 5),
('Alojamiento',              'alojamiento', 'Editá este punto con la ubicación real.',        -37.36766, -64.60124, 6);
