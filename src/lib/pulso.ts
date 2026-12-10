/** "El Pulso de la Ruta": tipos de alerta, tramos y rangos (espejo de 0003_pulso_de_la_ruta.sql). */

export type RouteAlertKind = "pozo" | "desvio" | "viento" | "animales" | "caminera" | "obras" | "fila";

export const ALERT_GROUPS = [
  {
    title: "Estado de la calzada",
    kinds: [
      { kind: "pozo", label: "Pozos", emoji: "🕳️" },
      { kind: "desvio", label: "Desvío", emoji: "↪️" },
      { kind: "viento", label: "Viento cruzado", emoji: "💨" },
      { kind: "animales", label: "Animales sueltos", emoji: "🐄" },
    ],
  },
  {
    title: "Control y demoras",
    kinds: [
      { kind: "caminera", label: "Caminera", emoji: "🚓" },
      { kind: "obras", label: "Obras", emoji: "🚧" },
      { kind: "fila", label: "Fila en estación", emoji: "⛽" },
    ],
  },
] as const satisfies readonly { title: string; kinds: readonly { kind: RouteAlertKind; label: string; emoji: string }[] }[];

export const ALERT_KIND = Object.fromEntries(
  ALERT_GROUPS.flatMap((g) => g.kinds.map((k) => [k.kind, k])),
) as Record<RouteAlertKind, { kind: RouteAlertKind; label: string; emoji: string }>;

/** Tramos sugeridos (texto libre en la base: se pueden cambiar acá sin tocar Supabase). */
export const TRAMOS = [
  "Padre Buodo ↔ Gral. Acha",
  "Accesos a Gral. Acha",
  "Estaciones de Gral. Acha",
  "Gral. Acha ↔ Chacharramendi",
  "Ruta 152 (otro tramo)",
] as const;

/** Rangos del Pulso según reportes propios confirmados por otro viajero. */
export const PULSO_RANKS = [
  { name: "Copiloto", min: 0 },
  { name: "Navegante", min: 3 },
  { name: "Rutero", min: 10 },
  { name: "Baquiano de la 152", min: 25 },
] as const;

export function pulsoRankFor(validados: number) {
  let idx = 0;
  PULSO_RANKS.forEach((r, i) => {
    if (validados >= r.min) idx = i;
  });
  const current = PULSO_RANKS[idx];
  const next = PULSO_RANKS[idx + 1];
  const progress = next ? (validados - current.min) / (next.min - current.min) : 1;
  return { current, next, progress: Math.min(1, Math.max(0, progress)), index: idx };
}
