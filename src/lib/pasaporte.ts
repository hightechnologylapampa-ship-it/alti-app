/**
 * Pasaporte de Viajero: ciudades, insignias y reglas (espejo de 0006_pasaporte_viajero.sql).
 * Si agregás una ciudad, agregala también en la tabla `pasaporte_ciudades` (mismo `id`).
 */

export interface Ciudad {
  id: string;
  nombre: string;
  provincia: string;
  lat: number;
  lng: number;
}

export const CIUDADES: Ciudad[] = [
  { id: "general-acha", nombre: "General Acha", provincia: "La Pampa", lat: -37.3663, lng: -64.6006 },
  { id: "santa-rosa", nombre: "Santa Rosa", provincia: "La Pampa", lat: -36.6203, lng: -64.2906 },
  { id: "general-pico", nombre: "General Pico", provincia: "La Pampa", lat: -35.6566, lng: -63.7568 },
  { id: "macachin", nombre: "Macachín", provincia: "La Pampa", lat: -37.1371, lng: -63.6667 },
  { id: "guatrache", nombre: "Guatraché", provincia: "La Pampa", lat: -37.6680, lng: -63.5300 },
  { id: "victorica", nombre: "Victorica", provincia: "La Pampa", lat: -36.2153, lng: -65.4359 },
  { id: "catrilo", nombre: "Catriló", provincia: "La Pampa", lat: -36.4062, lng: -63.4226 },
  { id: "realico", nombre: "Realicó", provincia: "La Pampa", lat: -35.0366, lng: -64.2447 },
  { id: "25-de-mayo", nombre: "25 de Mayo", provincia: "La Pampa", lat: -37.7716, lng: -67.7163 },
  { id: "caba", nombre: "Buenos Aires (CABA)", provincia: "Buenos Aires", lat: -34.6037, lng: -58.3816 },
  { id: "la-plata", nombre: "La Plata", provincia: "Buenos Aires", lat: -34.9205, lng: -57.9536 },
  { id: "mar-del-plata", nombre: "Mar del Plata", provincia: "Buenos Aires", lat: -38.0055, lng: -57.5426 },
  { id: "bahia-blanca", nombre: "Bahía Blanca", provincia: "Buenos Aires", lat: -38.7183, lng: -62.2663 },
  { id: "tandil", nombre: "Tandil", provincia: "Buenos Aires", lat: -37.3217, lng: -59.1332 },
  { id: "olavarria", nombre: "Olavarría", provincia: "Buenos Aires", lat: -36.8927, lng: -60.3225 },
  { id: "tres-arroyos", nombre: "Tres Arroyos", provincia: "Buenos Aires", lat: -38.3739, lng: -60.2798 },
  { id: "pehuajo", nombre: "Pehuajó", provincia: "Buenos Aires", lat: -35.8108, lng: -61.8968 },
  { id: "trenque-lauquen", nombre: "Trenque Lauquen", provincia: "Buenos Aires", lat: -35.9706, lng: -62.7341 },
  { id: "carhue", nombre: "Carhué", provincia: "Buenos Aires", lat: -37.1790, lng: -62.7570 },
  { id: "rio-colorado", nombre: "Río Colorado", provincia: "Río Negro", lat: -38.9907, lng: -64.0957 },
  { id: "choele-choel", nombre: "Choele Choel", provincia: "Río Negro", lat: -39.2894, lng: -65.6603 },
  { id: "general-roca", nombre: "General Roca", provincia: "Río Negro", lat: -39.0333, lng: -67.5833 },
  { id: "cipolletti", nombre: "Cipolletti", provincia: "Río Negro", lat: -38.9339, lng: -67.9903 },
  { id: "bariloche", nombre: "San Carlos de Bariloche", provincia: "Río Negro", lat: -41.1335, lng: -71.3103 },
  { id: "viedma", nombre: "Viedma", provincia: "Río Negro", lat: -40.8135, lng: -62.9967 },
  { id: "las-grutas", nombre: "Las Grutas", provincia: "Río Negro", lat: -40.8030, lng: -65.0830 },
  { id: "neuquen", nombre: "Neuquén", provincia: "Neuquén", lat: -38.9516, lng: -68.0591 },
  { id: "zapala", nombre: "Zapala", provincia: "Neuquén", lat: -38.8992, lng: -70.0544 },
  { id: "san-martin-andes", nombre: "San Martín de los Andes", provincia: "Neuquén", lat: -40.1579, lng: -71.3534 },
  { id: "villa-la-angostura", nombre: "Villa La Angostura", provincia: "Neuquén", lat: -40.7617, lng: -71.6461 },
  { id: "puerto-madryn", nombre: "Puerto Madryn", provincia: "Chubut", lat: -42.7692, lng: -65.0385 },
  { id: "trelew", nombre: "Trelew", provincia: "Chubut", lat: -43.2489, lng: -65.3051 },
  { id: "esquel", nombre: "Esquel", provincia: "Chubut", lat: -42.9115, lng: -71.3195 },
  { id: "comodoro", nombre: "Comodoro Rivadavia", provincia: "Chubut", lat: -45.8641, lng: -67.4966 },
  { id: "rio-gallegos", nombre: "Río Gallegos", provincia: "Santa Cruz", lat: -51.6230, lng: -69.2168 },
  { id: "el-calafate", nombre: "El Calafate", provincia: "Santa Cruz", lat: -50.3379, lng: -72.2648 },
  { id: "ushuaia", nombre: "Ushuaia", provincia: "Tierra del Fuego", lat: -54.8019, lng: -68.3030 },
  { id: "mendoza", nombre: "Mendoza", provincia: "Mendoza", lat: -32.8895, lng: -68.8458 },
  { id: "san-rafael", nombre: "San Rafael", provincia: "Mendoza", lat: -34.6177, lng: -68.3301 },
  { id: "malargue", nombre: "Malargüe", provincia: "Mendoza", lat: -35.4752, lng: -69.5853 },
  { id: "san-luis", nombre: "San Luis", provincia: "San Luis", lat: -33.3017, lng: -66.3378 },
  { id: "villa-mercedes", nombre: "Villa Mercedes", provincia: "San Luis", lat: -33.6757, lng: -65.4578 },
  { id: "rio-cuarto", nombre: "Río Cuarto", provincia: "Córdoba", lat: -33.1232, lng: -64.3493 },
  { id: "cordoba", nombre: "Córdoba", provincia: "Córdoba", lat: -31.4201, lng: -64.1888 },
  { id: "rosario", nombre: "Rosario", provincia: "Santa Fe", lat: -32.9442, lng: -60.6505 },
  { id: "santa-fe", nombre: "Santa Fe", provincia: "Santa Fe", lat: -31.6333, lng: -60.7000 },
  { id: "tucuman", nombre: "San Miguel de Tucumán", provincia: "Tucumán", lat: -26.8083, lng: -65.2176 },
  { id: "salta", nombre: "Salta", provincia: "Salta", lat: -24.7821, lng: -65.4232 },
  { id: "santiago-chile", nombre: "Santiago de Chile", provincia: "Chile", lat: -33.4489, lng: -70.6693 },
];

export const CIUDAD = Object.fromEntries(CIUDADES.map((c) => [c.id, c])) as Record<string, Ciudad>;
export const ACHA = CIUDAD["general-acha"];

/** Ciudades agrupadas por provincia, en el orden de la lista (La Pampa primero). */
export const CIUDADES_POR_PROVINCIA = CIUDADES.reduce<{ provincia: string; ciudades: Ciudad[] }[]>((acc, c) => {
  const g = acc.find((x) => x.provincia === c.provincia);
  if (g) g.ciudades.push(c);
  else acc.push({ provincia: c.provincia, ciudades: [c] });
  return acc;
}, []);

/** Rutas frecuentes por RN 35 y RN 152: un toque y listo. */
export const RUTAS_FRECUENTES: { origen: string; destino: string }[] = [
  { origen: "neuquen", destino: "caba" },
  { origen: "caba", destino: "neuquen" },
  { origen: "bahia-blanca", destino: "mendoza" },
  { origen: "caba", destino: "bariloche" },
  { origen: "cordoba", destino: "bariloche" },
  { origen: "santa-rosa", destino: "neuquen" },
];

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;
function haversine(a: Ciudad, b: Ciudad) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Km aproximados del viaje pasando por General Acha (igual que en la base: línea recta × 1,2). */
export function kmViaje(origen: string, destino: string) {
  const o = CIUDAD[origen], d = CIUDAD[destino];
  if (!o || !d) return 0;
  return Math.round(1.2 * (haversine(o, ACHA) + haversine(ACHA, d)));
}

export type InsigniaId = "verano" | "nocturno" | "ida_vuelta" | "lluvia";

export const INSIGNIAS: { id: InsigniaId; emoji: string; nombre: string; como: string }[] = [
  { id: "verano", emoji: "☀️", nombre: "Viajero de Verano", como: "Sellá tu pasaporte en diciembre, enero o febrero." },
  { id: "nocturno", emoji: "🌙", nombre: "Viajero Nocturno", como: "Pasá por Alti entre las 22:00 y las 06:00." },
  { id: "ida_vuelta", emoji: "🔁", nombre: "Ida y Vuelta", como: "Dos sellos en el mismo mes con origen y destino invertidos." },
  { id: "lluvia", emoji: "🌧️", nombre: "Día de Lluvia", como: "Pará en Alti mientras llueve en General Acha." },
];

export const INSIGNIA = Object.fromEntries(INSIGNIAS.map((i) => [i.id, i])) as Record<InsigniaId, (typeof INSIGNIAS)[number]>;

/** Metas del contador comunitario: la barra apunta a la siguiente. */
const METAS = [5_000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];
export function metaKm(km: number) {
  return METAS.find((m) => m > km) ?? Math.ceil((km + 1) / 1_000_000) * 1_000_000;
}

/** Ruta 40 completa (La Quiaca – Cabo Vírgenes), para dimensionar los km. */
export const RUTA_40_KM = 5_194;

export const PUNTOS_CHECKIN = 10;

export interface MuroEntry {
  id: number;
  origen: string;
  destino: string;
  origen_nombre: string;
  destino_nombre: string;
  km: number;
  created_at: string;
  display_name: string;
  kind: "local" | "viajero";
  insignias: InsigniaId[];
}

export interface KmMes {
  /** Nombre del mes en curso (hora AR), ej. "diciembre". */
  mes: string;
  km: number;
  checkins: number;
  viajeros: number;
}

export interface RutaMes {
  origen: string;
  destino: string;
  viajes: number;
}

export interface MiSello {
  id: number;
  origen: string;
  destino: string;
  km: number;
  created_at: string;
}

export interface MiInsignia {
  insignia: InsigniaId;
  obtenida_at: string;
}

/** "hace 5 min", "hace 3 h", "hace 2 días". */
export function haceCuanto(iso: string, now = Date.now()) {
  const min = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}

/** Códigos WMO de Open-Meteo que cuentan como lluvia (llovizna, lluvia, chaparrones, tormenta). */
export function esLluvia(code: number, precipitation = 0) {
  return precipitation > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
}

/** Coordenadas de General Acha para consultar el clima (Open-Meteo). */
export const CLIMA_ACHA = { lat: -37.35, lng: -64.6 };

export function mesActual() {
  return new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
}
