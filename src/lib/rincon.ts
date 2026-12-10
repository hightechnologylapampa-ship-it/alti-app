/**
 * El Rincón del Mate y Soporte Solidario (espejo de 0008_rincon_mate.sql).
 */

export const SALUDO_MAX = 150;
export const ORIGEN_MAX = 60;
export const PREGUNTA_MAX = 200;
export const RESPUESTA_MAX = 200;
export const PUNTOS_POSTAL = 10;
export const PUNTOS_AUXILIO = 5;

/** Foto ya achicada en el celular: lado mayor y peso máximo que acepta el servidor. */
export const FOTO_LADO = 1280;
export const FOTO_MAX_BYTES = 2_500_000;

export const PREGUNTAS_EJEMPLO = [
  "¿Hay gomero abierto el domingo en Acha?",
  "¿Alguien tiene cable USB-C a Lightning?",
  "¿Farmacia de turno esta noche?",
];

export interface Postal {
  id: number;
  foto_url: string;
  saludo: string;
  origen: string | null;
  created_at: string;
  display_name: string;
  kind: "local" | "viajero";
}

export interface VisitasMes {
  /** Nombre del mes en curso (hora AR), ej. "diciembre". */
  mes: string;
  visitas: number;
  viajeros: number;
  fotos: string[];
}

export interface Respuesta {
  id: number;
  texto: string;
  created_at: string;
  author_id: string;
  display_name: string;
  is_local: boolean;
}

export interface Pregunta {
  id: number;
  texto: string;
  urgente: boolean;
  resuelta: boolean;
  created_at: string;
  author_id: string;
  display_name: string;
  kind: "local" | "viajero";
  is_local: boolean;
  respuestas: Respuesta[];
}
