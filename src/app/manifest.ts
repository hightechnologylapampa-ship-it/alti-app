import type { MetadataRoute } from "next";

/**
 * Manifest de la PWA. Cumple lo que pide PWABuilder para generar el .aab de Play Store (TWA):
 * id estable, start_url, display standalone, íconos 192/512 (any + maskable), capturas y categorías.
 * Los campos `handle_links` y `launch_handler` hacen que, en Android, los enlaces a la app
 * se abran en la app instalada en vez de en Chrome (no están todavía en los tipos de Next).
 */
export default function manifest(): MetadataRoute.Manifest {
  const extra = {
    handle_links: "preferred",
    launch_handler: { client_mode: ["navigate-existing", "auto"] },
  };
  return {
    id: "/",
    name: "Alti Tecnología · General Acha",
    short_name: "Alti",
    description: "Tecnología para seguir. Puntos, beneficios y comunidad de viajeros en Ruta 152, General Acha.",
    lang: "es-AR",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#000000",
    theme_color: "#000000",
    categories: ["shopping", "travel", "lifestyle"],
    prefer_related_applications: false,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      { src: "/screenshots/inicio.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Inicio: beneficios, novedades y cómo llegar" },
      { src: "/screenshots/ingresar.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Entrá con un código, sin contraseña, y sumá puntos" },
      { src: "/screenshots/conocenos.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Conocé el local en la Estación Axion" },
    ],
    shortcuts: [
      { name: "Cómo llegar", url: "/mapa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Mis puntos", url: "/puntos", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    ...(extra as object),
  } as MetadataRoute.Manifest;
}
