import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Alti Tecnología · General Acha",
    short_name: "Alti",
    description: "Tecnología para seguir. Puntos, beneficios y comunidad de viajeros en Ruta 152, General Acha.",
    lang: "es-AR",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#000000",
    theme_color: "#000000",
    categories: ["shopping", "travel", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Cómo llegar", url: "/mapa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Mis puntos", url: "/puntos", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
