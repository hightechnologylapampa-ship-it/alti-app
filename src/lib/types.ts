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
}
export interface LedgerEntry {
  id: number;
  delta: number;
  reason: string;
  created_at: string;
}
