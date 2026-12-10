/** Reglas de puntos: espejo de lo que hace la base de datos (fuente de verdad). */
export const POINT_RULES = [
  { action: "Crear tu cuenta", points: "+50" },
  { action: "Compra verificada", points: "+10 c/ $1.000" },
  { action: "Reseña verificada", points: "+30" },
  { action: "Publicar en la Bitácora", points: "+5 (3 por día)" },
  { action: "Reportar el estado de la ruta", points: "+5 (3 por día)" },
  { action: "Alerta del Pulso confirmada por otro viajero", points: "+10 (hasta 3 por alerta)" },
  { action: "Sellar el Pasaporte de Viajero", points: "+10 (1 por día)" },
  { action: "Postal en el Libro de visitas", points: "+10 (1 por día)" },
  { action: "Local que responde en la Red de auxilio", points: "+5 por pregunta (6 por día)" },
  { action: "Partida de Trivia Rutera", points: "+1 c/ 100 pts (hasta 15, 3 por día)" },
] as const;

export const LEVELS = [
  { name: "Pasajero", min: 0, perk: "Acceso a beneficios de la app" },
  { name: "Viajero", min: 300, perk: "Beneficios exclusivos para miembros" },
  { name: "Ruta Frecuente", min: 1000, perk: "Descuento fijo en accesorios" },
  { name: "Leyenda de la Ruta", min: 3000, perk: "Regalos sorpresa y preventas" },
] as const;

export function levelFor(lifetime: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (lifetime >= l.min) idx = i;
  });
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const progress = next ? (lifetime - current.min) / (next.min - current.min) : 1;
  return { current, next, progress: Math.min(1, Math.max(0, progress)), index: idx };
}
