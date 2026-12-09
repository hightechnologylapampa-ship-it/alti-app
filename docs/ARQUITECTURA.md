# Alti Tecnología · Arquitectura, UX y producto

## 1. Estrategia de producto

**Usuario principal:** viajero que frena ~10 minutos a cargar combustible y escanea un QR.
**Usuario secundario:** cliente local que vuelve seguido.

Principio rector: **valor en los primeros 10 segundos, sin registrarse.** Todo lo útil (abierto/cerrado,
beneficios del día, cómo llegar, mapa, reseñas) es público. La cuenta se pide sólo cuando el usuario
ya tiene un motivo para crearla (sumar los puntos de la compra que acaba de hacer).

### Embudo
1. Escanea QR en el surtidor / puerta → **Inicio** (carga instantánea desde caché).
2. Ve un beneficio exclusivo → entra al local → compra.
3. En caja, el vendedor genera un **QR de compra** → el cliente lo escanea → ingresa con email (sin contraseña) → +50 bienvenida + puntos de la compra.
4. Se le ofrece dejar **reseña verificada** (+30).
5. Instala la app → vuelve en el próximo viaje (niveles, premios, Bitácora de ruta).

## 2. Pantallas

| Ruta | Pantalla | Propósito |
|---|---|---|
| `/` | Inicio | Abierto ahora, 4 acciones rápidas, beneficios, puntaje, cómo seguir viaje, instalar app |
| `/mapa` | Mapa del viajero | Leaflet + OSM (gratis), Google Maps/Waze en 1 toque, puntos de interés por distancia |
| `/comunidad` | Bitácora de ruta | Estado de ruta, tips y preguntas entre locales y viajeros; "Útil" como reacción |
| `/resenas` | Reseñas verificadas | Promedio atención/producto, listado, formulario sólo con compra propia |
| `/puntos` | Alti Puntos | Saldo, nivel y progreso, catálogo de canjes, historial, perfil |
| `/novedades` | Novedades | Beneficios, lanzamientos, exclusivos para miembros |
| `/aliados` | Comercios aliados | Perfiles de comercios de la zona con badge "Aliado verificado" (publicidad local) |
| `/canjear?code=` | Sumar compra | Destino del QR del ticket |
| `/ingresar` | Login | Enlace mágico por email |
| `/mostrador` | Panel staff | Generar QR de venta, entregar canjes, publicar novedades |

Navegación inferior fija (pulgar): Inicio · Mapa · Bitácora · Reseñas · Puntos.

## 3. Arquitectura técnica

```
Navegador (PWA + Service Worker)
   │  HTML estático del caché / CDN (shell instantáneo)
   ▼
Next.js 16 en Vercel
   ├─ Server Components + "use cache" (datos públicos con cacheTag)
   ├─ <Suspense> para lo personal (sesión vía cookies)
   ├─ Server Actions (mutaciones) → updateTag() invalida sólo lo que cambió
   └─ proxy.ts refresca la sesión de Supabase
   ▼
Supabase (Postgres + Auth + RLS)
   ├─ Tablas con Row Level Security
   └─ Funciones SECURITY DEFINER: únicas vías para mover puntos
```

### Rendimiento (mobile-first, señal débil en ruta)
- **Cache Components + Partial Prerendering**: Inicio, Mapa y Novedades salen como HTML estático; lo personal se transmite después.
- JS mínimo: casi todo es Server Component. Leaflet se descarga **sólo** en `/mapa`.
- Sin imágenes pesadas: estética lograda con CSS (gradientes, rejilla).
- `experimental.useOffline`: si se corta la señal, navegación y acciones esperan y se reintentan solas.
- Service Worker propio (`public/sw.js`): red primero en navegación con fallback a caché y `offline.html`; estáticos con caché primero.

### Seguridad y anti-trampa de la gamificación
- **El cliente nunca escribe puntos.** `points_ledger` y `profiles.points` sólo cambian vía funciones `SECURITY DEFINER`.
- Columnas protegidas con *grants* por columna: el usuario sólo puede editar nombre, tipo y ciudad.
- **Compra verificada** = código de un solo uso generado por staff, con vencimiento a 7 días.
- **Reseña verificada** = requiere un código de compra reclamado por el mismo usuario; una reseña por compra.
- Bitácora: puntos con tope diario (3 posts premiados por día).
- Libro mayor auditable: cada movimiento queda registrado con su motivo y referencia.

### Modelo de datos
`profiles` · `points_ledger` · `purchase_codes` · `reviews` · `posts` · `post_likes` · `news` · `rewards` · `redemptions` · `pois` · vista `review_stats`.

## 4. Sistema visual
- Tema oscuro técnico (legible al sol, ahorra batería en OLED).
- Acento cian → azul (tecnología/confianza), ámbar para puntos y beneficios, verde para "verificado/abierto".
- Tipografía Geist; objetivos táctiles ≥ 44 px; textos cortos y directos en español rioplatense.

## 5. Costos para arrancar
Vercel Hobby + Supabase Free + OpenStreetMap = **$0**. Escala a Supabase Pro (USD 25/mes) recién con miles de usuarios activos.
Nota: Vercel Hobby es para uso no comercial; para el local conviene Vercel Pro o alternativas como Netlify/Cloudflare Pages.

## 6. Publicidad para comercios locales (modelo de ingresos)
| Producto | Dónde se ve | Cómo se activa |
|---|---|---|
| Perfil de aliado | `/aliados` | Fila en `comercios_aliados` con `activo = true` |
| Spot destacado en el mapa | Pin con logo y aro Mango en `/mapa` + lista "Comercios aliados" | `destacado_mapa = true` (requiere lat/lng) |
| Novedad patrocinada | Badge "Patrocinado · Comercio" en Novedades e Inicio | `news.aliado_id` |
| Premio de un aliado | "Canjeable en Comercio" en Puntos | `rewards.aliado_id` |

## 7. Roadmap sugerido
1. **MVP (este código):** todo lo anterior.
2. Notificaciones push (Web Push) para beneficios relámpago.
3. Fotos en reseñas (Supabase Storage) y respuesta del local.
4. Desafíos: "3 paradas en 30 días", referidos, cumpleaños.
5. Catálogo con stock y reserva para retirar al pasar.
6. Panel de métricas para el dueño (escaneos de QR, conversiones, nivel promedio).

## 8. Pendientes para confirmar
- Coordenadas exactas del local (hoy son aproximadas al centro de General Acha).
- WhatsApp, Instagram y horarios reales.
- Puntos de interés reales (cajero, hospital, gomería, alojamiento, comida).
- Regla de puntos por compra (hoy: 10 pts cada $1.000).
