import { Ticket } from "lucide-react";
import { getMyCupon } from "@/lib/auth";
import { CUPON_COSTO, CUPON_DESCUENTO, CUPON_HORAS, estadoCupon, qrCupon, tokenCupon } from "@/lib/cupones";
import type { Profile } from "@/lib/types";
import { GenerarCuponButton } from "./cupon-button";

const hora = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "2-digit", minute: "2-digit" });

/** Cupón de descuento: 100 Alti Puntos = 10% off en el local, QR válido 24 h. */
export async function CuponSection({ profile }: { profile: Profile }) {
  const cupon = await getMyCupon(profile.id);
  const vigente = cupon && estadoCupon(cupon) === "vigente" ? cupon : null;
  const token = vigente ? tokenCupon(vigente.code) : null;
  const qr = token ? await qrCupon(token) : null;

  return (
    <div id="cupon" className="mt-3 scroll-mt-20 rounded-3xl border border-points/40 bg-surface/90 p-4">
      <p className="flex items-center gap-2 font-bold">
        <Ticket className="size-5 text-points" /> Cupón {CUPON_DESCUENTO}% off en Alti
      </p>
      {vigente && qr ? (
        <div className="mt-3 rounded-2xl bg-white p-3 text-center text-bg">
          <div className="mx-auto w-60" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="mt-2 text-sm font-bold">Mostralo en el mostrador</p>
          <p className="text-xs">Válido hasta {hora(vigente.expires_at)}. Al canjearlo se descuentan {CUPON_COSTO} puntos.</p>
        </div>
      ) : vigente ? (
        <p className="mt-2 text-sm text-danger">Los cupones todavía no están configurados en el servidor. Avisale al local.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">
            Cambiá {CUPON_COSTO} puntos por un {CUPON_DESCUENTO}% de descuento en tu compra. El QR vale {CUPON_HORAS} horas y los puntos se descuentan recién cuando lo usás.
          </p>
          {cupon?.used && <p className="mt-1 text-xs text-ok">Tu último cupón ya fue usado. ¡Gracias por pasar!</p>}
          <GenerarCuponButton falta={Math.max(0, CUPON_COSTO - profile.points)} />
        </>
      )}
    </div>
  );
}
