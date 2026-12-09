/**
 * Datos del local. Todo lo "físico" vive acá para editarlo en un solo lugar.
 * Coordenadas tomadas de la ficha de Google Maps "Alti - Tecnología para seguir".
 */
export const STORE = {
  name: "Alti Tecnología",
  tagline: "Tecnología para seguir",
  city: "General Acha, La Pampa",
  address: "Ruta N°152 KM 24 · Local 1 - Estación Axion, General Acha, La Pampa",
  lat: -37.3662602,
  lng: -64.6006391,
  whatsapp: "5492954524991", // 2954-524991 en formato internacional (54 9 + característica + número)
  whatsappDisplay: "2954 524991",
  instagram: "alti.tecnologia",
  mapsUrl: "https://maps.app.goo.gl/itout2mjyr8nEB9W8", // ficha oficial en Google Maps
  hours: [
    { days: "Lun a Sáb", time: "9:00 – 00:00" },
    { days: "Domingo", time: "9:00 – 13:00 · 17:00 – 21:00" },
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

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alti-app-drab.vercel.app";

/**
 * Marcas que comercializa Alti (sección del inicio).
 * Para mostrar el logo oficial: guardá el archivo en public/marcas/ (SVG o PNG)
 * y completá `logo`, ej: logo: "/marcas/iey.svg". Sin logo se muestra el nombre.
 */
export const BRANDS: { name: string; line?: string; logo?: string; url?: string }[] = [
  { name: "JBL", line: "Audio premium" },
  { name: "Samsung", line: "Accesorios originales" },
  { name: "Motorola", line: "Accesorios originales" },
  { name: "Maxell", line: "Accesorios originales" },
  { name: "Soul", line: "Accesorios" },
  { name: "Waterdog", line: "Termos y vasos térmicos" },
  { name: "IEY" },
];
