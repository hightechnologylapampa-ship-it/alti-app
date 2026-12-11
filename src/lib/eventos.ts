/**
 * Eventos en vivo + Prode (espejo de 0017_eventos_prode.sql).
 * Un evento es cualquier partido o fecha especial que se carga en la tabla
 * `eventos` de Supabase: nada está atado a un partido en particular.
 */

export interface Evento {
  id: number;
  titulo: string;
  subtitulo: string | null;
  emoji: string | null;
  local: string;
  visitante: string;
  /** Inicio: a esta hora el prode se cierra y el banner pasa a "EN VIVO". */
  empieza: string;
  visible_desde: string;
  visible_hasta: string;
  link_url: string | null;
  link_texto: string | null;
  color: string | null;
  prode: boolean;
  goles_local: number | null;
  goles_visitante: number | null;
  estado_texto: string | null;
  finalizado: boolean;
}

export interface ProdeFila {
  pos: number;
  display_name: string;
  kind: "local" | "viajero";
  goles_local: number;
  goles_visitante: number;
  puntos: number | null;
  is_me: boolean;
}

export interface ProdeResumen {
  total: number;
  gana_local: number;
  empate: number;
  gana_visitante: number;
}

export interface MiPrediccion {
  goles_local: number;
  goles_visitante: number;
  puntos: number | null;
}

export const PUNTOS_EXACTO = 30;
export const PUNTOS_GANADOR = 10;
export const EVENTO_COLOR = "#E30613";

export type FaseEvento = "previa" | "en_vivo" | "final";

/** En qué momento está el evento (según la hora del dispositivo o del servidor). */
export function faseEvento(e: Pick<Evento, "empieza" | "finalizado">, now = Date.now()): FaseEvento {
  if (e.finalizado) return "final";
  return now < new Date(e.empieza).getTime() ? "previa" : "en_vivo";
}

/** ¿Se muestra ahora en Inicio? */
export function eventoVisible(e: Pick<Evento, "visible_desde" | "visible_hasta">, now = Date.now()) {
  return new Date(e.visible_desde).getTime() <= now && now < new Date(e.visible_hasta).getTime();
}

/** "sáb 12/12 · 19:00" en hora argentina. */
export function horaEvento(iso: string) {
  const tz = "America/Argentina/Buenos_Aires";
  const d = new Date(iso);
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("es-AR", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${String(p.weekday).replace(".", "")} ${p.day}/${p.month} · ${p.hour}:${p.minute}`;
}

/** Puntos de una predicción contra un resultado (igual que la base). */
export function puntosProde(pl: number, pv: number, rl: number, rv: number) {
  if (pl === rl && pv === rv) return PUNTOS_EXACTO;
  return Math.sign(pl - pv) === Math.sign(rl - rv) ? PUNTOS_GANADOR : 0;
}
