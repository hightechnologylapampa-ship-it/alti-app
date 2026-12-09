-- =====================================================================
-- Alti · Publicidad para comercios locales
--   * comercios_aliados: perfil público + spot destacado en el mapa
--   * news.aliado_id: novedad patrocinada por un aliado
--   * rewards.aliado_id: premio canjeable en un comercio aliado
-- Ejecutar DESPUÉS de 0001_init.sql
-- =====================================================================

create table public.comercios_aliados (
  id              bigserial primary key,
  nombre          text not null,
  rubro           text not null default 'comercio',   -- ej: 'gastronomía', 'gomería', 'alojamiento'
  logo_url        text,
  descripcion     text,
  whatsapp        text,            -- formato internacional sin "+", ej: 5492952123456
  horarios        text,            -- texto libre, ej: "Lun a Sáb 8 a 20"
  link            text,            -- web, Instagram o menú
  direccion       text,
  lat             double precision,
  lng             double precision,
  destacado_mapa  boolean not null default false,  -- plan pago: pin destacado con logo
  activo          boolean not null default true,
  orden           integer not null default 0,
  created_at      timestamptz not null default now(),
  constraint ubicacion_si_destacado check (not destacado_mapa or (lat is not null and lng is not null))
);
create index on public.comercios_aliados (activo, orden);

alter table public.news    add column aliado_id bigint references public.comercios_aliados(id) on delete set null;
alter table public.rewards add column aliado_id bigint references public.comercios_aliados(id) on delete set null;

alter table public.comercios_aliados enable row level security;
grant select on public.comercios_aliados to anon, authenticated;
grant insert, update, delete on public.comercios_aliados to authenticated;
grant usage, select on sequence public.comercios_aliados_id_seq to authenticated;

create policy "aliados visibles" on public.comercios_aliados for select using (activo or is_staff());
create policy "staff aliados"    on public.comercios_aliados for all using (is_staff()) with check (is_staff());

-- Ejemplo para cargar un aliado (Table Editor o SQL):
-- insert into public.comercios_aliados (nombre, rubro, descripcion, whatsapp, horarios, link, direccion, lat, lng, destacado_mapa)
-- values ('Nombre del comercio', 'gastronomía', 'Qué ofrece', '5492952000000', 'Lun a Dom 7 a 22',
--         'https://instagram.com/usuario', 'Calle 123, General Acha', -37.37, -64.60, true);
--
-- Novedad patrocinada:  update news set aliado_id = 1 where id = 5;
-- Premio de un aliado:  insert into rewards (title, description, cost, aliado_id) values ('Café gratis', 'Un café chico', 150, 1);
