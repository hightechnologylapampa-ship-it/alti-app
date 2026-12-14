/**
 * Datos del local. Todo lo "físico" vive acá para editarlo en un solo lugar.
 * Coordenadas tomadas de la ficha de Google Maps "Alti - Tecnología para seguir".
 */
export const STORE = {
  name: "Alti Tecnología",
  tagline: "Tecnología para seguir",
  city: "General Acha, La Pampa",
  address: "Ruta N°152 KM 28.5 · Local 1 - Estación Axion, General Acha, La Pampa",
  lat: -37.3662602,
  lng: -64.6006391,
  whatsapp: "5492954524991", // 2954-524991 en formato internacional (54 9 + característica + número)
  whatsappDisplay: "2954 524991",
  instagram: "alti.tecno",
  mapsUrl: "https://maps.app.goo.gl/itout2mjyr8nEB9W8", // ficha oficial en Google Maps
  hours: [
    { days: "Lun a Sáb", time: "9:00 – 00:00" },
    { days: "Domingo", time: "Cerrado" },
  ],
  /**
   * Horario real que usan el indicador "Abierto/Cerrado" y el botón de emergencia
   * (0 = domingo … 6 = sábado; [desde, hasta] en horas, 24 = medianoche). Día sin tramos = cerrado.
   * Si cambiás esto, actualizá también `hours` (el texto que se muestra).
   */
  openHours: {
    0: [], // domingo: cerrado
    1: [[9, 24]], 2: [[9, 24]], 3: [[9, 24]], 4: [[9, 24]], 5: [[9, 24]], 6: [[9, 24]],
  } as Record<number, readonly (readonly [number, number])[]>,
  /**
   * WhatsApp para emergencias en ruta (cuando el local está cerrado).
   * Formato internacional sin "+": 54 9 + característica + número.
   */
  emergencyWhatsapp: "5492954675642", // WhatsApp personal de Joel: 2954-675642
} as const;

export const links = {
  googleMaps: STORE.mapsUrl,
  waze: `https://waze.com/ul?ll=${STORE.lat},${STORE.lng}&navigate=yes`,
  whatsapp: `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hola Alti! Estoy en ruta y quería consultar…")}`,
  emergencia: `https://wa.me/${STORE.emergencyWhatsapp}?text=${encodeURIComponent(
    "🆘 Hola! Estoy en ruta cerca de General Acha y tengo una emergencia. Necesito: ",
  )}`,
  instagram: `https://instagram.com/${STORE.instagram}`,
  directionsTo: (lat: number, lng: number) =>
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  wazeTo: (lat: number, lng: number) => `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alti-app-drab.vercel.app";

/**
 * Marcas que comercializa Alti (sección del inicio).
 * Para mostrar el logo oficial: guardá el archivo en public/marcas/ (SVG o PNG)
 * y completá `logo` (+ `logoBg`: color de fondo del logo; `cover`: llenar el recuadro).
 * Sin logo se muestra el nombre en texto.
 */
export const BRANDS: { name: string; line?: string; logo?: string; logoBg?: string; cover?: boolean; url?: string }[] = [
  { name: "JBL", line: "Audio premium", logo: "/marcas/jbl.png", logoBg: "#ff6600", cover: true },
  { name: "Samsung", line: "Accesorios originales", logo: "/marcas/samsung.png", logoBg: "#ffffff" },
  { name: "Apple", line: "Accesorios originales", logo: "/marcas/apple-logo.jpg", logoBg: "#ffffff" },
  { name: "Motorola", line: "Accesorios originales", logo: "/marcas/motorola.png", logoBg: "#ffffff" },
  { name: "Maxell", line: "Accesorios originales", logo: "/marcas/maxell.png", logoBg: "#ffffff" },
  { name: "Soul", line: "Accesorios", logo: "/marcas/soul.webp", logoBg: "linear-gradient(90deg,#0a0a0a,#952383 50%,#e5018a)" },
  { name: "Waterdog", line: "Termos y vasos térmicos", logo: "/marcas/waterdog.png", logoBg: "#ffffff" },
  { name: "IEY", line: "Marca #1 en Accesorios MagSafe en Argentina", logo: "/marcas/iey.png", logoBg: "#ffffff" },
];
