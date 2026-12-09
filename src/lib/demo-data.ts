import type { News, Poi, Post, Review, ReviewStats, Reward } from "./types";

/** Datos de ejemplo para el "modo demo" (sin Supabase configurado). */
export const demoNews: News[] = [
  { id: 1, kind: "beneficio", title: "Viajero: 15% OFF en cargadores para auto", body: "Mostrá la app en caja y llevate tu cargador USB-C para auto con descuento.", image_url: null, highlight: "-15%", members_only: true, published_at: "2026-12-08T12:00:00Z" },
  { id: 2, kind: "lanzamiento", title: "Llegaron auriculares con cancelación de ruido", body: "Ideales para el viaje largo. Probalos en el local mientras cargás combustible.", image_url: null, highlight: "NUEVO", members_only: false, published_at: "2026-12-06T12:00:00Z" },
  { id: 3, kind: "novedad", title: "Vidrio templado colocado en 5 minutos", body: "Lo hacemos mientras cargás nafta. Sin turno.", image_url: null, highlight: null, members_only: false, published_at: "2026-12-02T12:00:00Z" },
];

export const demoReviews: Review[] = [
  { id: 1, rating_service: 5, rating_product: 5, comment: "Paré a cargar nafta y me solucionaron el cargador del auto en 5 minutos. Impecable.", created_at: "2026-12-07T15:00:00Z", author: { display_name: "Martín", kind: "viajero" } },
  { id: 2, rating_service: 5, rating_product: 4, comment: "Siempre atentos. Buen stock de fundas y cables.", created_at: "2026-12-03T18:30:00Z", author: { display_name: "Lucía", kind: "local" } },
  { id: 3, rating_service: 4, rating_product: 5, comment: "Me colocaron el vidrio templado rapidísimo antes de seguir viaje.", created_at: "2026-11-28T10:10:00Z", author: { display_name: "Pablo", kind: "viajero" } },
];

export const demoStats: ReviewStats = { total: 3, avg_service: 4.7, avg_product: 4.7 };

export const demoPosts: Post[] = [
  { id: 1, kind: "ruta", body: "Viento fuerte de costado saliendo hacia el sur. Ojo con los camiones.", likes: 12, created_at: "2026-12-09T09:00:00Z", author: { display_name: "Caro", kind: "viajero", lifetime_points: 1200 } },
  { id: 2, kind: "tip", body: "En Alti te prestan el enchufe mientras esperás. Buen lugar para cargar el celu antes del tramo largo.", likes: 8, created_at: "2026-12-08T19:00:00Z", author: { display_name: "Diego", kind: "local", lifetime_points: 400 } },
  { id: 3, kind: "pregunta", body: "¿Alguien sabe si hay cobertura 4G en el tramo hacia el oeste?", likes: 3, created_at: "2026-12-08T11:00:00Z", author: { display_name: "Sofi", kind: "viajero", lifetime_points: 60 } },
];

export const demoRewards: Reward[] = [
  { id: 2, title: "Colocación de vidrio templado", description: "Mano de obra sin cargo (vidrio aparte).", cost: 250, stock: null },
  { id: 3, title: "10% OFF en accesorios", description: "Un uso, sobre el total de accesorios.", cost: 300, stock: null },
  { id: 1, title: "Cable USB-C reforzado", description: "Cable de 1 m, carga rápida.", cost: 400, stock: 20 },
  { id: 4, title: "Soporte de celular para auto", description: "Soporte magnético para rejilla.", cost: 900, stock: 10 },
];

export const demoPois: Poi[] = [
  { id: 1, name: "Estación Axion (al lado)", category: "combustible", description: "Combustible, baños y café. Alti está al lado.", lat: -37.36646, lng: -64.60044, phone: null },
  { id: 2, name: "Centro de General Acha", category: "turismo", description: "Plaza, comercios y bancos.", lat: -37.3770, lng: -64.6040, phone: null },
  { id: 3, name: "Cajero automático", category: "dinero", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36716, lng: -64.59874, phone: null },
  { id: 4, name: "Hospital", category: "salud", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36866, lng: -64.59674, phone: null },
  { id: 5, name: "Gomería", category: "auto", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36566, lng: -64.60274, phone: null },
  { id: 6, name: "Alojamiento", category: "alojamiento", description: "Ubicación de ejemplo: editala en Supabase.", lat: -37.36766, lng: -64.60124, phone: null },
];
