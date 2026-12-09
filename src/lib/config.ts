/**
 * Datos del local. Todo lo "físico" vive acá para editarlo en un solo lugar.
 * Coordenadas tomadas de la ficha de Google Maps "Alti - Tecnología para seguir".
 */
export const STORE = {
  name: "Alti Tecnología",
  tagline: "Tecnología para seguir",
  city: "General Acha, La Pampa",
  address: "Junto a la estación Axion · General Acha, La Pampa",
  lat: -37.3662602,
  lng: -64.6006391,
  whatsapp: "5492954524991", // 2954-524991 en formato internacional (54 9 + característica + número)
  instagram: "alti.tecno",
  mapsUrl: "https://maps.app.goo.gl/itout2mjyr8nEB9W8", // ficha oficial en Google Maps
  hours: [
    { days: "Lun a Sáb", time: "8:00 – 21:00" },
    { days: "Dom y feriados", time: "9:00 – 13:00 · 17:00 – 21:00" },
  ],
} as const;

export const links = {
  googleMaps: STORE.mapsUrl,
  waze: `https://waze.com/ul?ll=${STORE.lat},${STORE.lng}&navigate=yes`,
  whatsapp: `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hola Alti! Estoy en ruta y quería consultar…")}`,
  instagram: `https://instagram.com/${STORE.instagram}`,
  directionsTo: (lat: number, lng: number) =>
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  wazeTo: (lat: number, lng: number) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
