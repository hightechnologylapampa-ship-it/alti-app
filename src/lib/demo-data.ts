import type { Evento, ProdeFila } from "./eventos";
import type { Aliado, AppReview, News, Poi, Post, PromoBanner, Review, ReviewStats, Reward, RouteAlert } from "./types";
import type { TriviaRankRow } from "./trivia";
import type { RankingRow } from "./ranking";
import type { PlaylistTrack, RouteTip } from "./playlist";
import { CIUDAD, kmViaje, type InsigniaId, type KmMes, type MuroEntry, type RutaMes } from "./pasaporte";
import type { Postal, Pregunta } from "./rincon";

/** Datos de ejemplo para el "modo demo" (sin Supabase configurado). */
export const demoNews: News[] = [
  { id: 5, kind: "beneficio", title: "6 cuotas sin interés con Visa y Mastercard del Banco Nación", body: "Pagá en 6 cuotas sin interés con tus tarjetas de crédito Visa o Mastercard del Banco de la Nación Argentina. Consultá condiciones en caja.", image_url: "/promo/6-cuotas-bna.webp", highlight: "6 cuotas", members_only: false, published_at: "2026-12-15T12:00:00Z", aliado: null },
  { id: 4, kind: "beneficio", title: "Mostrando la app: 10% OFF en tu almuerzo", body: "Beneficio de un comercio aliado de ejemplo. Así se ve una novedad patrocinada.", image_url: null, highlight: "-10%", members_only: false, published_at: "2026-12-09T10:00:00Z", aliado: { id: 1, nombre: "Parador (ejemplo)" } },
  { id: 1, kind: "beneficio", title: "Viajero: 15% OFF en cargadores para auto", body: "Mostrá la app en caja y llevate tu cargador USB-C para auto con descuento.", image_url: null, highlight: "-15%", members_only: true, published_at: "2026-12-08T12:00:00Z", aliado: null },
  { id: 2, kind: "lanzamiento", title: "Llegaron auriculares con cancelación de ruido", body: "Ideales para el viaje largo. Probalos en el local mientras cargás combustible.", image_url: null, highlight: "NUEVO", members_only: false, published_at: "2026-12-06T12:00:00Z", aliado: null },
  { id: 3, kind: "novedad", title: "Vidrio templado colocado en 5 minutos", body: "Lo hacemos mientras cargás nafta. Sin turno.", image_url: null, highlight: null, members_only: false, published_at: "2026-12-02T12:00:00Z", aliado: null },
];

export const demoReviews: Review[] = []; // Las reseñas reales vienen de Google (src/data/googleReviews.ts)

export const demoAppReviews: AppReview[] = [
  { id: 2, rating: 5, comment: "Re práctica para ver cómo está la ruta antes de salir. El mapa con la Axion me salvó.", created_at: "2026-12-10T14:00:00Z", updated_at: "2026-12-10T14:00:00Z", author: { display_name: "Caro", kind: "viajero" } },
  { id: 1, rating: 4, comment: "Liviana y rápida. Me gustaría más premios para canjear.", created_at: "2026-12-07T18:30:00Z", updated_at: "2026-12-07T18:30:00Z", author: { display_name: "Diego", kind: "local" } },
];

export const demoStats: ReviewStats = { total: 0, avg_service: null, avg_product: null };

export const demoPosts: Post[] = [
  { id: 1, kind: "ruta", body: "Viento fuerte de costado saliendo hacia el sur. Ojo con los camiones.", likes: 12, created_at: "2026-12-09T09:00:00Z", author: { display_name: "Caro", kind: "viajero", lifetime_points: 1200 } },
  { id: 2, kind: "tip", body: "En Alti te prestan el enchufe mientras esperás. Buen lugar para cargar el celu antes del tramo largo.", likes: 8, created_at: "2026-12-08T19:00:00Z", author: { display_name: "Diego", kind: "local", lifetime_points: 400 } },
  { id: 3, kind: "pregunta", body: "¿Alguien sabe si hay cobertura 4G en el tramo hacia el oeste?", likes: 3, created_at: "2026-12-08T11:00:00Z", author: { display_name: "Sofi", kind: "viajero", lifetime_points: 60 } },
];

export const demoRewards: Reward[] = [
  { id: 5, title: "Café gratis", description: "Un café chico al pasar.", cost: 150, stock: null, aliado: { id: 1, nombre: "Parador (ejemplo)" } },
  { id: 2, title: "Colocación de vidrio templado", description: "Mano de obra sin cargo (vidrio aparte).", cost: 250, stock: null, aliado: null },
  { id: 3, title: "10% OFF en accesorios", description: "Un uso, sobre el total de accesorios.", cost: 300, stock: null, aliado: null },
  { id: 1, title: "Cable USB-C reforzado", description: "Cable de 1 m, carga rápida.", cost: 400, stock: 20, aliado: null },
  { id: 4, title: "Soporte de celular para auto", description: "Soporte magnético para rejilla.", cost: 900, stock: 10, aliado: null },
];

export const demoPois: Poi[] = [
  { id: 1, name: "Estación Axion (al lado)", category: "combustible", description: "Combustible, baños y café. Alti está al lado.", lat: -37.36646, lng: -64.60044, phone: null },
  { id: 2, name: "Centro de General Acha", category: "turismo", description: "Plaza, comercios y bancos.", lat: -37.3770, lng: -64.6040, phone: null },
  { id: 3, name: "Cajero automático", category: "dinero", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36716, lng: -64.59874, phone: null },
  { id: 4, name: "Hospital", category: "salud", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36866, lng: -64.59674, phone: null },
  { id: 5, name: "Gomería", category: "auto", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36566, lng: -64.60274, phone: null },
  { id: 6, name: "Alojamiento", category: "alojamiento", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36766, lng: -64.60124, phone: null },
];

/** Aliados de EJEMPLO para ver el diseño. En producción se cargan en Supabase. */
export const demoAliados: Aliado[] = [
  { id: 1, nombre: "Parador (ejemplo)", rubro: "gastronomía", logo_url: null, descripcion: "Comida al paso, café y baños para viajeros. Ejemplo de comercio aliado con spot destacado en el mapa.", whatsapp: null, horarios: "Todos los días 7 a 23", link: null, direccion: "Ruta 152, General Acha", lat: -37.3672, lng: -64.5985, destacado_mapa: true },
  { id: 2, nombre: "Gomería (ejemplo)", rubro: "auto", logo_url: null, descripcion: "Reparación de cubiertas y auxilio. Ejemplo de comercio aliado sin spot en el mapa.", whatsapp: null, horarios: "Lun a Sáb 8 a 20", link: null, direccion: "General Acha", lat: null, lng: null, destacado_mapa: false },
];

/** Alertas de EJEMPLO del Pulso de la Ruta (relativas a "ahora" para que nunca venzan en demo). */
export function demoRouteAlerts(): RouteAlert[] {
  const now = Date.now();
  const at = (min: number) => new Date(now + min * 60_000).toISOString();
  return [
    { id: 1, kind: "pozo", tramo: "RN 152 · Padre Buodo – Gral. Acha", note: "Km 12, mano a Acha. Bien profundo", confirmations: 4, denials: 0, created_at: at(-50), expires_at: at(190), author: { display_name: "Caro", kind: "viajero", pulso_validados: 27 } },
    { id: 4, kind: "animales", tramo: "RN 152 · El Carancho – P. N. Lihué Calel", note: "Vacas sobre la banquina, mano a Neuquén", km: 98, confirmations: 1, denials: 0, created_at: at(-15), expires_at: at(105), author: { display_name: "Marcos", kind: "viajero", pulso_validados: 11 } },
    { id: 5, kind: "neblina", tramo: "RN 152 · Padre Buodo – Gral. Acha", note: "Visibilidad muy baja, prendan las luces", km: null, confirmations: 0, denials: 0, created_at: at(-5), expires_at: at(115), author: { display_name: "Ana", kind: "local", pulso_validados: 2 } },
    { id: 2, kind: "viento", tramo: "RN 152 · Gral. Acha – El Carancho", note: null, confirmations: 2, denials: 0, created_at: at(-25), expires_at: at(95), author: { display_name: "Diego", kind: "local", pulso_validados: 4 } },
    { id: 3, kind: "fila", tramo: "Gral. Acha · Estaciones de servicio", note: "Unos 15 min de espera", confirmations: 0, denials: 0, created_at: at(-8), expires_at: at(112), author: { display_name: "Sofi", kind: "viajero", pulso_validados: 0 } },
  ];
}

export const demoTriviaRanking: TriviaRankRow[] = [
  { pos: 1, display_name: "Lucía M.", kind: "viajero", best_score: 2140, games: 6, is_me: false },
  { pos: 2, display_name: "Tomi", kind: "local", best_score: 1985, games: 9, is_me: false },
  { pos: 3, display_name: "Familia Ríos", kind: "viajero", best_score: 1720, games: 3, is_me: false },
  { pos: 4, display_name: "Caro de Neuquén", kind: "viajero", best_score: 1410, games: 2, is_me: false },
  { pos: 5, display_name: "Nacho A.", kind: "local", best_score: 1295, games: 4, is_me: false },
];

/** Ranking de Alti Puntos de EJEMPLO. */
const rk = (pos: number, display_name: string, kind: "local" | "viajero", points: number, lifetime_points: number, insignias = 0): RankingRow =>
  ({ pos, display_name, kind, points, lifetime_points, insignias, is_me: false });

export const demoRankingSemana: RankingRow[] = [
  rk(1, "Lucía M.", "viajero", 185, 1240, 2),
  rk(2, "Tomi", "local", 160, 3420, 3),
  rk(3, "Familia Ríos", "viajero", 120, 410, 1),
  rk(4, "Caro de Neuquén", "viajero", 95, 330),
  rk(5, "Nacho A.", "local", 80, 1105, 1),
  rk(6, "Gaby", "viajero", 65, 150),
  rk(7, "Ruteros del Sur", "viajero", 50, 50),
  rk(8, "Mari", "local", 40, 720, 1),
];

export const demoRankingTotal: RankingRow[] = [
  rk(1, "Tomi", "local", 3420, 3420, 3),
  rk(2, "Lucía M.", "viajero", 1240, 1240, 2),
  rk(3, "Nacho A.", "local", 1105, 1105, 1),
  rk(4, "Mari", "local", 720, 720, 1),
  rk(5, "Familia Ríos", "viajero", 410, 410, 1),
  rk(6, "Caro de Neuquén", "viajero", 330, 330),
  rk(7, "Don Héctor", "local", 290, 290),
  rk(8, "Gaby", "viajero", 150, 150),
  rk(9, "Pato y Vale", "viajero", 120, 120),
  rk(10, "Ruteros del Sur", "viajero", 50, 50),
];

/** Pasaporte de Viajero: sellos de EJEMPLO (relativos a "ahora"). */
export function demoMuro(): MuroEntry[] {
  const now = Date.now();
  const row = (id: number, origen: string, destino: string, min: number, display_name: string, kind: "local" | "viajero", insignias: InsigniaId[] = []): MuroEntry => ({
    id, origen, destino, origen_nombre: CIUDAD[origen].nombre, destino_nombre: CIUDAD[destino].nombre,
    km: kmViaje(origen, destino), created_at: new Date(now - min * 60_000).toISOString(), display_name, kind, insignias,
  });
  return [
    row(6, "neuquen", "caba", 12, "Caro de Neuquén", "viajero", ["verano"]),
    row(5, "bahia-blanca", "mendoza", 48, "Familia Ríos", "viajero"),
    row(4, "caba", "bariloche", 130, "Lucía M.", "viajero", ["verano", "nocturno"]),
    row(3, "santa-rosa", "neuquen", 300, "Tomi", "local"),
    row(2, "cordoba", "bariloche", 1500, "Nacho A.", "viajero", ["lluvia"]),
    row(1, "caba", "neuquen", 2900, "Caro de Neuquén", "viajero", ["ida_vuelta"]),
  ];
}

export const demoRutasMes: RutaMes[] = [
  { origen: "neuquen", destino: "caba", viajes: 14 },
  { origen: "caba", destino: "neuquen", viajes: 11 },
  { origen: "caba", destino: "bariloche", viajes: 9 },
  { origen: "bahia-blanca", destino: "mendoza", viajes: 6 },
  { origen: "cordoba", destino: "bariloche", viajes: 5 },
  { origen: "santa-rosa", destino: "neuquen", viajes: 4 },
  { origen: "rosario", destino: "san-martin-andes", viajes: 3 },
  { origen: "mar-del-plata", destino: "mendoza", viajes: 2 },
];

export const demoKmMes: Omit<KmMes, "mes"> = {
  km: demoRutasMes.reduce((s, r) => s + r.viajes * kmViaje(r.origen, r.destino), 0),
  checkins: demoRutasMes.reduce((s, r) => s + r.viajes, 0),
  viajeros: 41,
};

/** Playlist de la 152: temas de EJEMPLO. */
export function demoPlaylist(): PlaylistTrack[] {
  const now = Date.now();
  const t = (id: number, titulo: string, artista: string, votos: number, h: number, display_name: string, kind: "local" | "viajero"): PlaylistTrack => ({
    id, titulo, artista, spotify_track_id: null, created_at: new Date(now - h * 3_600_000).toISOString(), display_name, kind, votos,
  });
  return [
    t(1, "Mil horas", "Los Abuelos de la Nada", 9, 30, "Caro de Neuquén", "viajero"),
    t(2, "Ji ji ji", "Patricio Rey y sus Redonditos de Ricota", 7, 52, "Tomi", "local"),
    t(3, "Costumbres argentinas", "Los Abuelos de la Nada", 5, 20, "Lucía M.", "viajero"),
    t(4, "Rutas argentinas", "Los Gardelitos", 3, 6, "Nacho A.", "local"),
    t(5, "Zamba de mi esperanza", "Soledad", 2, 3, "Familia Ríos", "viajero"),
    t(6, "Seguir viviendo sin tu amor", "Luis Alberto Spinetta", 0, 1, "Sofi", "viajero"),
  ];
}

/** Tips de Viajeros: recomendaciones de EJEMPLO. */
export function demoTips(): RouteTip[] {
  const now = Date.now();
  const raw: Omit<RouteTip, "lugar_promedio" | "lugar_tips">[] = [
    { id: 1, categoria: "comida", lugar: "Parrilla de la terminal", texto: "El vacío a la parrilla, una locura. Porciones enormes, pedí media.", estrellas: 5, created_at: "", display_name: "Diego", kind: "local", utiles: 6 },
    { id: 2, categoria: "comida", lugar: "Parrilla de la terminal", texto: "Rápido y rico. Ideal si venís con chicos.", estrellas: 4, created_at: "", display_name: "Caro de Neuquén", kind: "viajero", utiles: 2 },
    { id: 3, categoria: "banos", lugar: "Parador El Carancho", texto: "Baños limpios a cualquier hora, hay cambiador para bebés.", estrellas: 5, created_at: "", display_name: "Familia Ríos", kind: "viajero", utiles: 8 },
    { id: 4, categoria: "almacen", lugar: "Panadería de la avenida", texto: "Las facturas de dulce de leche para el mate son lo más. Abre temprano.", estrellas: 5, created_at: "", display_name: "Lucía M.", kind: "viajero", utiles: 4 },
    { id: 5, categoria: "descanso", lugar: "Plaza principal de Gral. Acha", texto: "Sombra, bancos y juegos para que los chicos estiren las piernas.", estrellas: 4, created_at: "", display_name: "Tomi", kind: "local", utiles: 1 },
  ];
  const tips = raw.map((t, i) => ({ ...t, created_at: new Date(now - (i + 1) * 5 * 3_600_000).toISOString() }));
  const stats = (r: (typeof tips)[number]) => {
    const same = tips.filter((x) => x.categoria === r.categoria && x.lugar === r.lugar);
    return { lugar_promedio: Math.round((same.reduce((s, x) => s + x.estrellas, 0) / same.length) * 10) / 10, lugar_tips: same.length };
  };
  return tips.map((t) => ({ ...t, ...stats(t) })).sort((a, b) => b.lugar_promedio - a.lugar_promedio || b.lugar_tips - a.lugar_tips || b.utiles - a.utiles);
}

// ---------------- Rincón del Mate ----------------

export function demoPostales(): Postal[] {
  const now = Date.now();
  const p = (id: number, foto: string, saludo: string, origen: string | null, min: number, display_name: string, kind: "local" | "viajero" = "viajero"): Postal => ({
    id, foto_url: `/conocenos/${foto}-600.webp`, saludo, origen, created_at: new Date(now - min * 60_000).toISOString(), display_name, kind,
  });
  return [
    p(6, "fachada", "Parada obligada camino a Bariloche. ¡Mate, cargador nuevo y a seguir! 🧉", "Rosario", 25, "Familia Ríos"),
    p(5, "jbl-boombox", "Nos llevamos el parlante para el camping. Gracias por la buena onda, chicos.", "La Plata", 140, "Lucía M."),
    p(4, "interior-isotipo", "Tercera vez que paro acá en el año. Ya es tradición.", "Neuquén", 600, "Caro de Neuquén"),
    p(3, "probattery", "Me salvaron con un cable a las 11 de la noche 🙌", "Mar del Plata", 1500, "Nacho A."),
    p(2, "jbl-go", "Saludos desde la 152. Volvemos en marzo.", null, 3000, "Tomi y Juli"),
    p(1, "soul-accesorios", "Bienvenidos a General Acha, ruteros. ¡Buen viaje!", "General Acha", 5000, "Diego", "local"),
  ];
}

export function demoAuxilio(): Pregunta[] {
  const now = Date.now();
  const t = (min: number) => new Date(now - min * 60_000).toISOString();
  return [
    {
      id: 3, texto: "¿Hay gomero abierto el domingo a la tarde en Acha? Pinché una cubierta entrando.", urgente: true, resuelta: false,
      created_at: t(8), author_id: "demo-3", display_name: "Martín", kind: "viajero", is_local: false, respuestas: [],
    },
    {
      id: 2, texto: "¿Alguien tiene cable USB-C a Lightning? Se me rompió el mío y el iPhone está en 5%.", urgente: false, resuelta: false,
      created_at: t(55), author_id: "demo-2", display_name: "Sofi", kind: "viajero", is_local: false,
      respuestas: [
        { id: 21, texto: "En Alti tienen, al lado de la Axion. Y mientras tanto te prestan el cargador.", created_at: t(48), author_id: "demo-l1", display_name: "Diego", is_local: true },
      ],
    },
    {
      id: 1, texto: "¿Farmacia de turno esta noche en General Acha?", urgente: false, resuelta: true,
      created_at: t(1500), author_id: "demo-1", display_name: "Familia Ríos", kind: "viajero", is_local: false,
      respuestas: [
        { id: 11, texto: "Hoy está la de la avenida, a 5 cuadras de la estación.", created_at: t(1490), author_id: "demo-l2", display_name: "Tomi", is_local: true },
        { id: 12, texto: "¡Gracias! Ya la encontramos.", created_at: t(1470), author_id: "demo-1", display_name: "Familia Ríos", is_local: false },
      ],
    },
  ];
}

export const demoPromoBanners: PromoBanner[] = [
  {
    id: 3,
    titulo: "6 cuotas sin interés · Visa y Mastercard Banco Nación",
    descripcion: "6 cuotas sin interés con tarjetas de crédito Visa y Mastercard del Banco de la Nación Argentina.",
    emoji: null,
    imagen_url: "/promo/6-cuotas-bna-popup.webp",
    solo_imagen: true,
    link_url: "/novedades",
    duracion_seg: 6,
    color: null,
    prioridad: 5,
  },
  {
    id: 2,
    titulo: "12.12 · High Technology · 12% OFF en todos los productos hoy",
    descripcion: "Sábado 12/12: 12% de descuento en todos los productos de High Technology.",
    emoji: null,
    imagen_url: "/promo/high-tech-12-12.webp",
    solo_imagen: true,
    link_url: "https://www.instagram.com/hightech.accesorios/",
    duracion_seg: 5,
    color: "#32D9C5",
    prioridad: 10,
  },
  {
    id: 1,
    titulo: "Viernes y sábado: 10% OFF pagando en efectivo",
    descripcion: "Todos los viernes y sábados, 10% de descuento abonando en efectivo en el local.",
    emoji: null,
    imagen_url: "/promo/finde-efectivo-10.webp",
    solo_imagen: true,
    link_url: null,
  },
];

// ---------------- Eventos en vivo + Prode (demo) ----------------
export const demoEventos: Evento[] = [
  {
    id: 1,
    titulo: "River vs Rosario Central",
    subtitulo: "Final · Torneo Clausura 2026",
    emoji: "⚽",
    local: "River",
    visitante: "Rosario Central",
    empieza: "2026-12-12T22:00:00Z",
    visible_desde: "2026-12-11T15:00:00Z",
    visible_hasta: "2026-12-13T00:45:00Z",
    link_url: "https://www.promiedos.com.ar/",
    link_texto: "Seguir minuto a minuto",
    color: "#E30613",
    prode: true,
    goles_local: null,
    goles_visitante: null,
    estado_texto: null,
    finalizado: false,
  },
];

export const demoProdeTabla: ProdeFila[] = [
  { pos: 1, display_name: "Martín (Bahía Blanca)", kind: "viajero", goles_local: 2, goles_visitante: 1, puntos: null, is_me: false },
  { pos: 2, display_name: "Caro", kind: "local", goles_local: 1, goles_visitante: 0, puntos: null, is_me: false },
  { pos: 3, display_name: "Lucho", kind: "local", goles_local: 0, goles_visitante: 1, puntos: null, is_me: false },
];
