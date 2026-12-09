/**
 * Datos del local. Todo lo "físico" vive acá para editarlo en un solo lugar.
 * ⚠️ Confirmá las coordenadas exactas parándote en la puerta del local
 *    (Google Maps > mantener apretado > copiar coordenadas).
 */
export const STORE = {
  name: "Alti Tecnología",
  tagline: "Tecnología y accesorios en ruta",
  city: "General Acha, La Pampa",
  address: "Junto a la estación Axion · General Acha, La Pampa",
  lat: -37.3766,
  lng: -64.6049,
  whatsapp: "5492952000000", // TODO: número real, formato internacional sin "+"
  instagram: "altitecnologia", // TODO: usuario real
  hours: [
    { days: "Lun a Sáb", time: "8:00 – 21:00" },
    { days: "Dom y feriados", time: "9:00 – 13:00 · 17:00 – 21:00" },
  ],
} as const;

export const links = {
  googleMaps: `https://www.google.com/maps/dir/?api=1&destination=${STORE.lat},${STORE.lng}`,
  waze: `https://waze.com/ul?ll=${STORE.lat},${STORE.lng}&navigate=yes`,
  whatsapp: `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hola Alti! Estoy en ruta y quería consultar…")}`,
  instagram: `https://instagram.com/${STORE.instagram}`,
  directionsTo: (lat: number, lng: number) =>
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  wazeTo: (lat: number, lng: number) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
