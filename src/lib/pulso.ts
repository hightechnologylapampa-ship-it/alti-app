/** "El Pulso de la Ruta": tipos de alerta, tramos y rangos (espejo de 0003_pulso_de_la_ruta.sql). */

export type RouteAlertKind =
  | "pozo" | "desvio" | "viento" | "animales" | "caminera" | "obras" | "fila"
  // 0009_estado_ruta.sql
  | "neblina" | "corte" | "otro";

export const ALERT_GROUPS = [
  {
    title: "Peligros en la ruta",
    kinds: [
      { kind: "animales", label: "Animales sueltos", emoji: "🐄" },
      { kind: "pozo", label: "Baches", emoji: "🕳️" },
      { kind: "neblina", label: "Neblina", emoji: "🌫️" },
      { kind: "viento", label: "Viento cruzado", emoji: "💨" },
    ],
  },
  {
    title: "Cortes y demoras",
    kinds: [
      { kind: "corte", label: "Corte de ruta", emoji: "⛔" },
      { kind: "obras", label: "Obras", emoji: "🚧" },
      { kind: "desvio", label: "Desvío", emoji: "↪️" },
      { kind: "caminera", label: "Caminera", emoji: "🚓" },
    ],
  },
  {
    title: "Otros",
    kinds: [
      { kind: "fila", label: "Fila en estación", emoji: "⛽" },
      { kind: "otro", label: "Otro", emoji: "⚠️" },
    ],
  },
] as const satisfies readonly { title: string; kinds: readonly { kind: RouteAlertKind; label: string; emoji: string }[] }[];

/** Máximo del detalle opcional (espejo del check de la base). */
export const NOTE_MAX = 100;

export const ALERT_KIND = Object.fromEntries(
  ALERT_GROUPS.flatMap((g) => g.kinds.map((k) => [k.kind, k])),
) as Record<RouteAlertKind, { kind: RouteAlertKind; label: string; emoji: string }>;

/**
 * Tramos por ruta. `label` es lo que se guarda en la base (máx. 60 caracteres)
 * y se muestra en cada alerta; `detalle` se ve al elegirlo. Se pueden editar
 * acá sin tocar Supabase.
 */
export interface Tramo {
  label: string;
  detalle: string;
  km: number | null;
}

export const TRAMO_GROUPS: readonly { ruta: string; descripcion: string; tramos: readonly Tramo[] }[] = [
  {
    ruta: "RN 152",
    descripcion: "Corredor hacia Neuquén, Alto Valle y Bariloche",
    tramos: [
      { label: "RN 152 · Padre Buodo – Gral. Acha", detalle: "Empalme RN 35 (Padre Buodo) – General Acha", km: 29 },
      { label: "RN 152 · Gral. Acha – El Carancho", detalle: "General Acha – El Carancho", km: 42 },
      { label: "RN 152 · El Carancho – P. N. Lihué Calel", detalle: "El Carancho – Parque Nacional Lihué Calel", km: 77 },
      { label: "RN 152 · Lihué Calel – Puelches", detalle: "Parque Nacional Lihué Calel – Puelches", km: 34 },
      { label: "RN 152 · Puelches – Empalme RN 232", detalle: "Puelches – Empalme RN 232", km: 16 },
      { label: "RN 152 · Empalme RN 232 – Casa de Piedra", detalle: "Empalme RN 232 – Casa de Piedra (límite con Río Negro)", km: 93 },
    ],
  },
  {
    ruta: "RN 35",
    descripcion: "Norte a Santa Rosa / Córdoba y sur a Bahía Blanca",
    tramos: [
      { label: "RN 35 · Santa Rosa – Ataliva Roca", detalle: "Santa Rosa (cruce RN 5) – Ataliva Roca", km: 48 },
      { label: "RN 35 · Ataliva Roca – Padre Buodo", detalle: "Ataliva Roca – Padre Buodo (acceso a RN 152)", km: 31 },
      { label: "RN 35 · Padre Buodo – Perú", detalle: "Padre Buodo – Perú", km: 44 },
      { label: "RN 35 · Perú – Bernasconi", detalle: "Perú – Bernasconi", km: 43 },
      { label: "RN 35 · Bernasconi – Límite con Bs. As.", detalle: "Bernasconi – General San Martín / Jacinto Arauz / límite con Buenos Aires", km: 38 },
    ],
  },
  {
    ruta: "Gral. Acha",
    descripcion: "En la ciudad",
    tramos: [
      { label: "Gral. Acha · Estaciones de servicio", detalle: "Estaciones de servicio de General Acha", km: null },
      { label: "Gral. Acha · Accesos", detalle: "Accesos y travesía urbana de General Acha", km: null },
    ],
  },
  {
    ruta: "Otras",
    descripcion: "Conexiones del oeste y el centro",
    tramos: [
      { label: "RN 143 · Cruce RN 152 – Chacharramendi", detalle: "Cruce RN 152 – Chacharramendi (y enlace hacia Santa Isabel / Algarrobo del Águila)", km: null },
      { label: "RP 20 · Camino del Desierto", detalle: "Tramos hacia Chacharramendi, La Reforma y 25 de Mayo", km: null },
    ],
  },
];

export const TRAMOS: readonly Tramo[] = TRAMO_GROUPS.flatMap((g) => g.tramos);
export const DEFAULT_TRAMO = TRAMOS[0].label;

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
