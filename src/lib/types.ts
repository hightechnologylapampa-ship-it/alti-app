export type NewsKind = "novedad" | "lanzamiento" | "beneficio";
export type PostKind = "tip" | "pregunta" | "ruta";

export interface News {
  id: number;
  kind: NewsKind;
  title: string;
  body: string;
  image_url: string | null;
  highlight: string | null;
  members_only: boolean;
  published_at: string;
  aliado: { id: number; nombre: string } | null;
}
export interface Review {
  id: number;
  rating_service: number;
  rating_product: number;
  comment: string | null;
  created_at: string;
  author: { display_name: string; kind: "local" | "viajero" } | null;
}
export interface ReviewStats {
  total: number;
  avg_service: number | null;
  avg_product: number | null;
}
export interface Post {
  id: number;
  kind: PostKind;
  body: string;
  likes: number;
  created_at: string;
  author: { display_name: string; kind: "local" | "viajero"; lifetime_points: number } | null;
}
export interface Reward {
  id: number;
  title: string;
  description: string | null;
  cost: number;
  stock: number | null;
  aliado: { id: number; nombre: string } | null;
}
export interface Aliado {
  id: number;
  nombre: string;
  rubro: string;
  logo_url: string | null;
  descripcion: string | null;
  whatsapp: string | null;
  horarios: string | null;
  link: string | null;
  direccion: string | null;
  lat: number | null;
  lng: number | null;
  destacado_mapa: boolean;
}
export interface Poi {
  id: number;
  name: string;
  category: string;
  description: string | null;
  lat: number;
  lng: number;
  phone: string | null;
}
export interface Profile {
  id: string;
  display_name: string;
  kind: "local" | "viajero";
  city: string | null;
  role: "user" | "staff" | "admin";
  points: number;
  lifetime_points: number;
  pulso_validados: number;
  /** Vecino de General Acha (0008_rincon_mate.sql). */
  is_local?: boolean;
}
export interface LedgerEntry {
  id: number;
  delta: number;
  reason: string;
  created_at: string;
}
export interface RouteAlert {
  id: number;
  kind: import("./pulso").RouteAlertKind;
  tramo: string;
  note: string | null;
  /** Km aproximado (0009_estado_ruta.sql). */
  km?: number | null;
  /** Autor: permite mostrarle "Ya se resolvió". */
  user_id?: string;
  confirmations: number;
  denials: number;
  created_at: string;
  expires_at: string;
  author: { display_name: string; kind: "local" | "viajero"; pulso_validados: number } | null;
}

/** Reseña de la experiencia con Alti App (independiente de Google y de `reviews`). */
export interface AppReview {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
  author: { display_name: string; kind: "local" | "viajero" } | null;
}
export interface AppReviewStats {
  total: number;
  promedio: number | null;
}

/** Banner promocional de Inicio (0015_promo_banner.sql). */
export interface PromoBanner {
  id: number;
  titulo: string;
  descripcion: string | null;
  emoji: string | null;
  imagen_url: string | null;
  /** true = la imagen es el banner completo (a lo ancho). */
  solo_imagen: boolean;
  link_url: string | null;
  /** Segundos en pantalla (0016). Sin valor = 4. */
  duracion_seg?: number | null;
  /** Color de acento (borde y barra de tiempo), ej. #32D9C5 (0016). Sin valor = Mango. */
  color?: string | null;
  /** Mayor prioridad se muestra primero (0016). */
  prioridad?: number | null;
}
