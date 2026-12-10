import { redirect } from "next/navigation";

/** Atajo: "Mi cuenta" vive en /puntos (saldo, cupón de descuento, historial y perfil). */
export default function MiCuentaPage() {
  redirect("/puntos#cupon");
}
