import { Caveat } from "next/font/google";

/** Letra manuscrita para los saludos de las postales (sólo se descarga en /rincon). */
export const manuscrita = Caveat({
  variable: "--font-manuscrita",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});
