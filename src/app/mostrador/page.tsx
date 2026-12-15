import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { DeliverForm, NewsForm, PurchaseCodeForm } from "./staff-forms";
import { getEventos, getTriviaRanking } from "@/lib/data";
import { EventoStaff } from "./evento-staff";

export const metadata: Metadata = { title: "Mostrador", robots: { index: false } };

/** Panel para el personal: generar QR de compra, entregar canjes, publicar novedades. */
export default function MostradorPage() {
  return (
    <>
      <PageHeader eyebrow="Sólo personal" title="Panel del mostrador" />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Gate />
      </Suspense>
    </>
  );
}

async function Gate() {
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "staff" && profile.role !== "admin")) {
    return (
      <Card className="text-sm text-muted">
        Esta sección es para el personal de Alti.{" "}
        <Link href="/ingresar?next=/mostrador" className="font-bold text-brand">Ingresar</Link>
      </Card>
    );
  }
  return (
    <div className="space-y-4">
      <EventosEnCurso />
      <PurchaseCodeForm />
      <DeliverForm />
      <TriviaWinners />
      <NewsForm />
    </div>
  );
}

/** Podio histórico de la Trivia Rutera (el ranking ya no se reinicia). */
async function TriviaWinners() {
  const top = await getTriviaRanking(3);
  return (
    <Card className="text-sm">
      <p className="font-bold">🏆 Trivia Rutera · podio histórico</p>
      {top.length === 0 ? (
        <p className="mt-1 text-muted">Todavía nadie jugó.</p>
      ) : (
        <ol className="mt-2 space-y-1">
          {top.map((r) => (
            <li key={r.pos} className="flex justify-between">
              <span>#{r.pos} {r.display_name}</span>
              <span className="font-bold text-mango">{r.best_score} pts</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

/** Eventos sin terminar (partidos): marcador en vivo y cierre del prode. */
async function EventosEnCurso() {
  const eventos = (await getEventos()).filter((e) => !e.finalizado);
  if (!eventos.length) return null;
  return (
    <>
      {eventos.map((e) => <EventoStaff key={e.id} e={e} />)}
    </>
  );
}
