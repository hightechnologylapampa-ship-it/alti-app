# Alti Tecnología · PWA "Comunidad y Ruta"

App web instalable para el local de tecnología junto a la Axion de General Acha (La Pampa).
Stack: **Next.js 16 (App Router, Cache Components) + Tailwind CSS 4 + Supabase**.

## Arrancar en 1 minuto (modo demo)

```bash
npm install
npm run dev          # http://localhost:3000
```

Sin variables de entorno la app corre en **modo demo** con datos de ejemplo: sirve para ver el diseño y el flujo.

## Conectar Supabase (plan gratuito)

1. Crear proyecto en https://supabase.com (región São Paulo, la más cercana).
2. **SQL Editor** → pegar y ejecutar `supabase/migrations/0001_init.sql`, luego `supabase/seed.sql` y luego `supabase/migrations/0002_comercios_aliados.sql` y luego `supabase/migrations/0003_pulso_de_la_ruta.sql`, `supabase/migrations/0004_login_google.sql` `supabase/migrations/0005_trivia_rutera.sql`, `supabase/migrations/0006_pasaporte_viajero.sql`, `supabase/migrations/0007_playlist_tips.sql` `supabase/migrations/0008_rincon_mate.sql`, `supabase/migrations/0009_estado_ruta.sql`, `supabase/migrations/0010_ranking.sql`, `supabase/migrations/0012_cupones.sql`, `supabase/migrations/0014_resenas_app.sql`, `supabase/migrations/0015_promo_banner.sql`, `supabase/migrations/0016_promo_banner_extra.sql`, `supabase/migrations/0019_promo_6_cuotas_bna.sql` (beneficio 6 cuotas sin interés Banco Nación) y `supabase/migrations/0020_popup_6_cuotas_bna.sql` (pop-up de 6 s de esa promo).
3. **Authentication → URL Configuration**: Site URL = tu dominio; agregar `https://TU-DOMINIO/auth/callback` (y `http://localhost:3000/auth/callback`) en Redirect URLs.
   - **Login con Google** (opcional, recomendado): seguir [docs/LOGIN-GOOGLE.md](docs/LOGIN-GOOGLE.md). El botón aparece solo cuando el proveedor está activo.
4. Copiar `.env.example` a `.env.local` y completar URL + anon key (Project Settings → API).
5. Ingresar en la app con tu email y, en **SQL Editor**, convertirte en staff:
   ```sql
   update profiles set role = 'admin' where id = (select id from auth.users where email = 'TU-EMAIL');
   ```
   Ahora en **Puntos** aparece el botón **Panel del mostrador** (`/mostrador`).

## Deploy (gratis)

Vercel → "Import project" → cargar las 3 variables de `.env.example` → Deploy.
Imprimí un QR grande que apunte a `https://TU-DOMINIO/` para pegar en el surtidor, la puerta y el mostrador.

## Playlist de la 152 con Spotify

Los viajeros buscan temas desde `/playlist` y se suman directo a la playlist de Spotify, con la cuenta del dueño (nadie más necesita Spotify).

1. Variables en Vercel: `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID`.
2. En el Spotify Developer Dashboard, Redirect URI: `https://TU-DOMINIO/api/spotify/callback`.
3. Con un usuario staff/admin de la app, abrir `https://TU-DOMINIO/api/spotify/auth` y entrar con la cuenta de Spotify **dueña de la playlist**. La pantalla muestra un token.
4. Cargarlo en Vercel como `SPOTIFY_PLAYLIST_OWNER_REFRESH_TOKEN` y redeploy. Desde ahí `/api/spotify/auth` queda apagado (para regenerarlo: `SPOTIFY_AUTH_ENABLED=1`).

Sin `SPOTIFY_CLIENT_ID`/`SECRET` la página vuelve al formulario manual (tema + artista).

## Rincón del Mate: avisos a los vecinos de Acha (opcional)

`/rincon` funciona sin nada más. Para que los locales reciban una **notificación push** cuando un viajero lanza una consulta urgente:

1. Generar las claves: `npx web-push generate-vapid-keys`.
2. Variables en Vercel: `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (Public Key), `VAPID_PRIVATE_KEY` (Private Key), `VAPID_SUBJECT` (`mailto:tu-email`) y `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Project Settings → API → service_role; **nunca** con `NEXT_PUBLIC_`).
3. Redeploy. Los usuarios que eligieron "Soy de la zona" en su perfil ven el botón **Activar avisos** en `/rincon`. En iPhone, primero tienen que instalar la app en la pantalla de inicio.

Sin esas variables el botón no aparece y la Red de auxilio funciona igual (sin avisos).

## Cupones de descuento con Alti Puntos

Con 100+ puntos el cliente genera en **Mis puntos** (`/puntos`, atajo `/mi-cuenta`) un cupón del **10%** con QR, válido 24 horas.

1. Ejecutar `supabase/migrations/0012_cupones.sql` en el SQL Editor.
2. Variable en Vercel: `CUPONES_SECRET` = una cadena larga al azar (ej. `openssl rand -base64 32`). Firma los QR para que no se puedan inventar. Si falta, se usa `SUPABASE_SERVICE_ROLE_KEY`; sin ninguna de las dos los cupones no se muestran.
3. En el local, alguien con rol `staff`/`admin` escanea el QR con la cámara del celular → abre `/api/cupones/validar?code=…` → ve cliente, vencimiento y puntos → **Confirmar canje**. Ahí se descuentan los 100 puntos y el cupón queda usado. Abrir el link no canjea nada por sí solo.

## Qué editar primero

| Qué | Dónde |
|---|---|
| Coordenadas exactas, WhatsApp, Instagram, horarios | `src/lib/config.ts` |
| Horarios del indicador "Abierto ahora" | `src/components/open-status.tsx` |
| Puntos del mapa, premios, novedades | Supabase → Table Editor (`pois`, `rewards`, `news`) |
| Reglas de puntos | `supabase/migrations/0001_init.sql` (fuente de verdad) + `src/lib/gamification.ts` (textos) |
| Comercios aliados, spots del mapa, novedades patrocinadas y premios de aliados | Supabase → `comercios_aliados`, `news.aliado_id`, `rewards.aliado_id` (ver ejemplos en `0002_comercios_aliados.sql`) |
| Pulso / Estado de la Ruta (`/ruta`): tipos de alerta, tramos, rangos | `src/lib/pulso.ts` (textos) + `supabase/migrations/0003_pulso_de_la_ruta.sql` (vencimientos y votos) + `supabase/migrations/0009_estado_ruta.sql` (neblina/corte/otro, km, resolver, +5 pts por reporte) |
| Trivia Rutera: preguntas y reglas de puntaje | `src/lib/trivia.ts` (preguntas, se editan acá) + `supabase/migrations/0005_trivia_rutera.sql` (puntaje y Alti Puntos) + `0018_trivia_ranking_historico.sql` (ranking histórico, sin reset) |
| Pasaporte de Viajero: ciudades, insignias y km | `src/lib/pasaporte.ts` (ciudades e insignias) + `supabase/migrations/0006_pasaporte_viajero.sql` (check-in, insignias, contador del mes, muro) |
| Rincón del Mate: libro de visitas, red de auxilio, moderación | `src/lib/rincon.ts` (textos y límites) + `supabase/migrations/0008_rincon_mate.sql` (puntos, reglas; para ocultar algo: `visible = false` en `visitas`, `auxilio_preguntas` o `auxilio_respuestas`) |
| Reseñas de la app (`/opiniones`): 1 por usuario, editable, moderación | `src/app/opiniones/` + `supabase/migrations/0014_resenas_app.sql` (para ocultar una: `hidden = true` en `app_reviews`) |
| Banner promocional al abrir Inicio (4 s, se cierra solo o con la X, 1 vez por sesión) | `src/components/promo-banner.tsx` + `promo-toast.tsx` + `supabase/migrations/0015_promo_banner.sql` (se edita en Table Editor → `promo_banner`; `activo = false` lo apaga; `dias` = {5,6} para viernes y sábado; `solo_imagen` = la imagen es el banner completo; con 0016: `duracion_seg`, `color` y `prioridad`, hasta 2 banners seguidos) |
| Reseñas de Google (carga manual) | `src/data/googleReviews.ts` |
| Reseñas de Google (automático) | Variables `NEXT_PUBLIC_GOOGLE_PLACE_ID` y `GOOGLE_PLACES_API_KEY` en Vercel |
| Colores y tipografía del Brandbook | `src/app/globals.css` y `src/app/layout.tsx` |
| Isotipo | `src/components/logo.tsx` y `public/brand/isotipo.svg` |
| Íconos | `scripts/make-icons.mjs` → `node scripts/make-icons.mjs` |

Ver `docs/ARQUITECTURA.md` para el diseño completo.
