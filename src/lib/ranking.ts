/** Ranking de Alti Puntos (espejo de 0010_ranking.sql). */

export type RankingPeriodo = "semana" | "total";

export interface RankingRow {
  pos: number;
  display_name: string;
  kind: "local" | "viajero";
  /** Puntos ganados en el período (sin descontar canjes). */
  points: number;
  /** Define el nivel (Pasajero, Viajero, Ruta Frecuente, Leyenda). */
  lifetime_points: number;
  /** Insignias del Pasaporte de Viajero. */
  insignias: number;
  is_me: boolean;
}

export const RANKING_RPC: Record<RankingPeriodo, string> = {
  semana: "ranking_semanal",
  total: "ranking_total",
};

export const RANKING_TOP = 10;
