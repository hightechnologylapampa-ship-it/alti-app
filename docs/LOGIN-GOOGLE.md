# Activar "Continuar con Google" (unos 15 minutos)

El botón ya está programado. **Aparece solo cuando Google está activado en Supabase**, así que
hasta que hagas estos pasos la pantalla de ingreso sigue igual que hoy (solo código por email).

Vas a necesitar dos pestañas abiertas: **Google Cloud Console** y **Supabase**.

## Paso 0 · Copiar la dirección de retorno de Supabase

1. Supabase → tu proyecto → **Authentication → Sign In / Providers → Google**.
2. Copiá el **Callback URL (for OAuth)**. Tiene esta forma:
   `https://XXXXXXXX.supabase.co/auth/v1/callback`
   (no cierres esta pestaña, volvés en el paso 3).

## Paso 1 · Pantalla de permiso en Google Cloud

1. Entrá a https://console.cloud.google.com con la cuenta de Google del negocio.
2. Arriba a la izquierda, selector de proyectos → **Proyecto nuevo** → nombre `Alti App` → **Crear**.
3. Menú ☰ → **Google Auth Platform** (o "APIs y servicios → Pantalla de consentimiento de OAuth") → **Comenzar**.
4. Completá:
   - **Nombre de la app:** `Alti Tecnología`
   - **Correo de asistencia:** el email del local
   - **Público:** **Externo**
   - **Información de contacto:** el email del local
   - Aceptá la política y **Crear**.
5. En **Branding** (Desarrollo de la marca):
   - Logo: opcional (si lo subís, Google pide verificar la app; recomendamos no subirlo por ahora).
   - **Página principal:** `https://alti-app-drab.vercel.app`
   - **Política de privacidad:** `https://alti-app-drab.vercel.app/privacidad`
   - **Dominios autorizados:** agregá `alti-app-drab.vercel.app` y `XXXXXXXX.supabase.co` (el de tu Paso 0).
   - **Guardar**.
6. En **Público** (Audience) → **Publicar app** → Confirmar.
   Importante: si queda en "Prueba", solo pueden entrar las cuentas que agregues a mano.
   Como solo pedimos nombre, email y foto, Google no exige revisión.

## Paso 2 · Crear las credenciales

1. **Google Auth Platform → Clientes** → **Crear cliente**.
2. **Tipo de aplicación:** Aplicación web. **Nombre:** `Alti Supabase`.
3. **Orígenes autorizados de JavaScript** → Agregar URI: `https://alti-app-drab.vercel.app`
4. **URI de redireccionamiento autorizados** → Agregar URI: pegá el Callback URL del Paso 0
   (`https://XXXXXXXX.supabase.co/auth/v1/callback`).
5. **Crear**. Copiá el **ID de cliente** y el **Secreto del cliente** (guardalos, el secreto no se vuelve a mostrar completo).

## Paso 3 · Activar Google en Supabase

1. Volvé a **Authentication → Sign In / Providers → Google**.
2. Activá **Enable Sign in with Google**.
3. Pegá **Client ID** y **Client Secret** → **Save**.
4. **Authentication → URL Configuration → Redirect URLs** → **Add URL**:
   `https://alti-app-drab.vercel.app/**`
   (con los dos asteriscos; si falta, Google te deja en la home sin iniciar sesión).

## Paso 4 · Nombre de Google en el perfil

En **SQL Editor** pegá y ejecutá `supabase/migrations/0004_login_google.sql`
(en la carpeta del proyecto: `supabase/5-login-google.sql`). Así los que entran con Google
aparecen con su nombre real en vez de la primera parte del email. Siguen sumando los 50 puntos de bienvenida.

## Listo

En hasta 5 minutos aparece **Continuar con Google** en `/ingresar`. Probalo desde el celu.

- Si alguien ya tenía cuenta con el mismo email, Supabase la une: conserva sus puntos.
- La pantalla de Google va a decir "Ir a XXXXXXXX.supabase.co". Es normal; para que diga
  "Alti" hace falta un dominio propio en Supabase (plan pago), no es necesario para arrancar.
- Google no deja entrar desde el navegador interno de Instagram/Facebook/TikTok. La app lo detecta
  y sugiere abrir en Chrome o usar el código por email.
