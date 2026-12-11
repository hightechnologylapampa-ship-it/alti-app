/**
 * RESEÑAS REALES DE GOOGLE (carga manual)
 * ---------------------------------------
 * Se usan mientras no esté configurada la Google Places API
 * (variables NEXT_PUBLIC_GOOGLE_PLACE_ID y GOOGLE_PLACES_API_KEY).
 *
 * Cómo cargar:
 * 1. Copiá desde tu perfil de Google Business el promedio y la cantidad total.
 * 2. Por cada reseña, copiá un bloque como el de ejemplo (está comentado)
 *    dentro de la lista `reviews`, sin olvidar la coma entre bloques.
 *
 * Campos:
 *   author    Nombre tal como aparece en Google (obligatorio)
 *   rating    Estrellas, de 1 a 5 (obligatorio)
 *   text      Texto de la reseña; puede quedar "" si sólo dejó estrellas
 *   date      Fecha en formato "AAAA-MM-DD" (ej: "2026-11-20")
 *   photoUrl  Opcional: enlace a la foto del autor; si no, se muestra su inicial
 */

export interface ManualGoogleReview {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  date: string;
  photoUrl?: string;
}

export const googleSummary = {
  /** Promedio que muestra Google, ej: 4.9 (respaldo si la API falla; dato de Maps al 10/12/2026) */
  rating: 5.0,
  /** Cantidad total de opiniones en Google, ej: 37 */
  total: 10,
};

export const reviews: ManualGoogleReview[] = [
  // {
  //   author: "Nombre Apellido",
  //   rating: 5,
  //   text: "Pegá acá el texto de la reseña.",
  //   date: "2026-11-20",
  // },
];
