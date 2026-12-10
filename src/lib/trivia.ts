/**
 * Trivia Rutera: preguntas y reglas de puntaje (espejo de 0005_trivia_rutera.sql).
 * Para sumar preguntas, agregalas abajo con un `id` nuevo y único (máx. 10 caracteres).
 * `a` es el índice (0-3) de la respuesta correcta; el orden se mezcla en cada partida.
 */

export type TriviaCategory = "pampa" | "rutas" | "tecno";

export interface TriviaQuestion {
  id: string;
  cat: TriviaCategory;
  q: string;
  options: [string, string, string, string];
  a: 0 | 1 | 2 | 3;
  /** Dato que se muestra al fallar (corto). */
  fact?: string;
}

export const CATEGORY: Record<TriviaCategory, { label: string; emoji: string }> = {
  pampa: { label: "La Pampa", emoji: "🌾" },
  rutas: { label: "Rutas argentinas", emoji: "🛣️" },
  tecno: { label: "Tecno", emoji: "⚡" },
};

export const QUESTIONS: TriviaQuestion[] = [
  // ---------- La Pampa y el camino ----------
  { id: "lp01", cat: "pampa", q: "¿En qué año se fundó General Acha?", options: ["1882", "1904", "1951", "1810"], a: 0, fact: "El 12 de agosto de 1882." },
  { id: "lp02", cat: "pampa", q: "¿Cuál fue la primera capital del territorio de La Pampa?", options: ["General Acha", "Santa Rosa", "General Pico", "Victorica"], a: 0, fact: "Hasta 1900, cuando pasó a Santa Rosa." },
  { id: "lp03", cat: "pampa", q: "¿Cuántos km hay, aprox., de General Acha a Santa Rosa?", options: ["110 km", "45 km", "220 km", "350 km"], a: 0, fact: "Por RN 152 y RN 35, unos 108 km." },
  { id: "lp04", cat: "pampa", q: "Por la RN 152 rumbo al oeste, ¿qué pueblo aparece primero después de General Acha?", options: ["El Carancho", "Puelches", "Casa de Piedra", "25 de Mayo"], a: 0, fact: "El Carancho está a unos 42 km." },
  { id: "lp05", cat: "pampa", q: "¿Qué significa “Lihué Calel” en mapuche?", options: ["Sierra de la vida", "Agua escondida", "Viento del sur", "Piedra roja"], a: 0 },
  { id: "lp06", cat: "pampa", q: "¿Cuántos km hay, aprox., de General Acha al Parque Nacional Lihué Calel?", options: ["120 km", "30 km", "260 km", "400 km"], a: 0, fact: "Unos 120 km por la RN 152." },
  { id: "lp07", cat: "pampa", q: "¿Sobre qué río está el embalse de Casa de Piedra?", options: ["Colorado", "Salado", "Atuel", "Negro"], a: 0, fact: "El río Colorado marca el límite sur de La Pampa." },
  { id: "lp08", cat: "pampa", q: "¿Cuál es el árbol emblema del bosque pampeano?", options: ["Caldén", "Ombú", "Ceibo", "Quebracho"], a: 0, fact: "El caldenal es único en el mundo." },
  { id: "lp09", cat: "pampa", q: "¿En qué año La Pampa dejó de ser territorio y pasó a ser provincia?", options: ["1951", "1882", "1916", "1983"], a: 0 },
  { id: "lp10", cat: "pampa", q: "¿Qué significa “pampa” en quechua?", options: ["Llanura", "Viento", "Tierra roja", "Cielo grande"], a: 0 },
  { id: "lp11", cat: "pampa", q: "¿Cómo se llama el valle que rodea a General Acha?", options: ["Valle Argentino", "Valle de Uco", "Valle Grande", "Valle Fértil"], a: 0 },
  { id: "lp12", cat: "pampa", q: "La RN 152 es el corredor de La Pampa hacia…", options: ["Neuquén y el Alto Valle", "Mar del Plata", "Mendoza capital", "Córdoba"], a: 0 },

  // ---------- Rutas argentinas e historia rutera ----------
  { id: "rt01", cat: "rutas", q: "¿Dónde está el Kilómetro 0 de las rutas argentinas?", options: ["Plaza del Congreso (CABA)", "Plaza de Mayo", "Puerto de Buenos Aires", "Rosario"], a: 0 },
  { id: "rt02", cat: "rutas", q: "¿Cuál es la ruta más larga de Argentina?", options: ["Ruta 40", "Ruta 3", "Ruta 5", "Ruta 7"], a: 0, fact: "Más de 5.000 km, de La Quiaca a Cabo Vírgenes." },
  { id: "rt03", cat: "rutas", q: "¿Qué ruta nacional une Buenos Aires con Santa Rosa?", options: ["Ruta 5", "Ruta 2", "Ruta 9", "Ruta 22"], a: 0 },
  { id: "rt04", cat: "rutas", q: "Por la RN 35 hacia el sur, ¿a qué ciudad llegás?", options: ["Bahía Blanca", "Neuquén", "Viedma", "Tandil"], a: 0 },
  { id: "rt05", cat: "rutas", q: "¿En qué ciudad termina la Ruta 3?", options: ["Ushuaia", "Río Gallegos", "Comodoro Rivadavia", "El Calafate"], a: 0 },
  { id: "rt06", cat: "rutas", q: "¿En qué año se fundó el Automóvil Club Argentino (ACA)?", options: ["1904", "1950", "1880", "1975"], a: 0 },
  { id: "rt07", cat: "rutas", q: "¿Cuántos títulos de Fórmula 1 ganó Juan Manuel Fangio?", options: ["5", "3", "7", "1"], a: 0, fact: "Fangio nació en Balcarce." },
  { id: "rt08", cat: "rutas", q: "¿En qué año se corrió la primera carrera de Turismo Carretera?", options: ["1937", "1960", "1910", "1985"], a: 0 },
  { id: "rt09", cat: "rutas", q: "¿Cuál es la velocidad máxima para autos en una ruta común?", options: ["110 km/h", "90 km/h", "130 km/h", "150 km/h"], a: 0, fact: "130 km/h es sólo para autopistas." },
  { id: "rt10", cat: "rutas", q: "En ruta, de día, las luces bajas tienen que ir…", options: ["Siempre encendidas", "Apagadas", "Sólo con lluvia", "Sólo en curvas"], a: 0 },
  { id: "rt11", cat: "rutas", q: "Desde 2023, ¿cuánto alcohol en sangre permite la ley nacional para manejar?", options: ["0 g/l (Alcohol Cero)", "0,5 g/l", "0,2 g/l", "1 g/l"], a: 0 },
  { id: "rt12", cat: "rutas", q: "¿En qué año se creó YPF, la petrolera estatal?", options: ["1922", "1956", "1899", "1990"], a: 0 },

  // ---------- Curiosidades tecnológicas ----------
  { id: "tc01", cat: "tecno", q: "“Bluetooth” lleva el nombre de…", options: ["Un rey vikingo", "Un dentista", "Una ballena", "Un satélite"], a: 0, fact: "Harald “Diente Azul”, rey de Dinamarca." },
  { id: "tc02", cat: "tecno", q: "¿En qué país se inventó el código QR?", options: ["Japón", "Estados Unidos", "Alemania", "Corea del Sur"], a: 0, fact: "Lo creó Denso Wave en 1994." },
  { id: "tc03", cat: "tecno", q: "¿En qué año salió el primer iPhone?", options: ["2007", "2001", "2010", "1998"], a: 0 },
  { id: "tc04", cat: "tecno", q: "¿Qué mide la sigla “mAh” en un cargador portátil?", options: ["Capacidad de la batería", "Velocidad de carga", "Temperatura", "Peso"], a: 0 },
  { id: "tc05", cat: "tecno", q: "¿Qué tiene de especial el conector USB-C?", options: ["Entra de los dos lados", "Es sólo para Apple", "No transmite datos", "Es inalámbrico"], a: 0 },
  { id: "tc06", cat: "tecno", q: "Un celular IP68 está protegido contra…", options: ["Polvo y agua", "Golpes y caídas", "Virus informáticos", "Rayos UV"], a: 0 },
  { id: "tc07", cat: "tecno", q: "¿Qué decía el primer SMS de la historia (1992)?", options: ["Merry Christmas", "Hello World", "Te quiero", "Testing"], a: 0 },
  { id: "tc08", cat: "tecno", q: "¿Qué país creó el sistema GPS?", options: ["Estados Unidos", "Rusia", "China", "Francia"], a: 0 },
  { id: "tc09", cat: "tecno", q: "Para calcular los watts de un cargador se multiplican…", options: ["Volts × Amperes", "Volts × mAh", "Amperes × Ohms", "Watts × Hertz"], a: 0 },
  { id: "tc10", cat: "tecno", q: "¿En qué país nacieron los emojis?", options: ["Japón", "Estados Unidos", "Finlandia", "Brasil"], a: 0 },
  { id: "tc11", cat: "tecno", q: "¿Qué es lo peor para la batería del celular en un viaje?", options: ["Dejarlo al sol en el tablero", "Cargarlo con cable original", "Usar modo avión", "Bajar el brillo"], a: 0, fact: "El calor es el enemigo nº 1 de las baterías de litio." },
  { id: "tc12", cat: "tecno", q: "¿Qué significan las iniciales de JBL?", options: ["James B. Lansing", "Just Better Loud", "Japan Bass Lab", "Jazz, Blues, Latin"], a: 0, fact: "El ingeniero que fundó la marca en 1946." },
];

// ---------- Reglas ----------
export const GAME_SECONDS = 60;
export const COUNTDOWN_SECONDS = 3;
export const FEEDBACK_MS = 650;
export const BASE_POINTS = 100;
export const MAX_SPEED_BONUS = 50;

/** Puntos de una respuesta correcta según cuánto tardaste (igual que en la base). */
export function pointsFor(ms: number) {
  const t = Math.max(600, Math.min(60000, ms));
  const bonus = Math.round(MAX_SPEED_BONUS * Math.min(1, Math.max(0, (10000 - t) / 8000)));
  return BASE_POINTS + bonus;
}

/** Alti Puntos que da una partida (las 3 primeras del día). */
export function altiPointsFor(score: number) {
  return Math.min(15, Math.floor(score / 100));
}

export interface RoundQuestion {
  id: string;
  cat: TriviaCategory;
  q: string;
  options: string[];
  correct: number;
  fact?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Arma una partida: todas las preguntas mezcladas y con las opciones en orden aleatorio. */
export function buildRound(): RoundQuestion[] {
  return shuffle(QUESTIONS).map((x) => {
    const order = shuffle([0, 1, 2, 3]);
    return { id: x.id, cat: x.cat, q: x.q, options: order.map((i) => x.options[i]), correct: order.indexOf(x.a), fact: x.fact };
  });
}

export interface TriviaAnswer {
  q: string;
  ok: boolean;
  ms: number;
}

export interface TriviaRankRow {
  pos: number;
  display_name: string;
  kind: "local" | "viajero";
  best_score: number;
  games: number;
  is_me: boolean;
}
