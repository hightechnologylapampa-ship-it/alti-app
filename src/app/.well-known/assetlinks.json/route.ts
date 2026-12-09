/**
 * Digital Asset Links para la app de Android (TWA de Play Store).
 * Sin esto, la app abre con la barra de URL de Chrome arriba.
 *
 * Se configura con variables de entorno en Vercel (y un redeploy):
 *  - ANDROID_PACKAGE_NAME: el "Package ID" elegido en PWABuilder (por defecto com.altitecnologia.app)
 *  - ANDROID_SHA256_FINGERPRINTS: una o más huellas SHA-256 separadas por coma
 *    (la de la clave de firma de PWABuilder y la de "App signing" de Play Console).
 */
export function GET() {
  const packageName = process.env.ANDROID_PACKAGE_NAME?.trim() || "com.altitecnologia.app";
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? "")
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter(Boolean);
  const body = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: packageName, sha256_cert_fingerprints: fingerprints },
    },
  ];
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
