"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, MapPin, Stamp } from "lucide-react";
import { pasaporteCheckin, type ActionState } from "@/lib/actions";
import { CIUDAD, CIUDADES_POR_PROVINCIA, INSIGNIA, RUTAS_FRECUENTES, kmViaje, type InsigniaId } from "@/lib/pasaporte";
import { FormMessage, SubmitButton } from "@/components/form-bits";

const LAST = "alti:pasaporte:ruta";
const selectCls =
  "h-12 w-full appearance-none rounded-xl border border-line bg-surface-2 px-3 text-base text-ink outline-none focus:border-brand";

export function CheckinForm({ loggedIn }: { loggedIn: boolean }) {
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [state, action] = useActionState<ActionState, FormData>(pasaporteCheckin, null);

  // Recordamos la última ruta: el que vuelve suele hacer el camino inverso.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LAST) ?? "null") as { o: string; d: string } | null;
      if (saved && CIUDAD[saved.o] && CIUDAD[saved.d]) {
        const t = setTimeout(() => { setOrigen(saved.o); setDestino(saved.d); }, 0);
        return () => clearTimeout(t);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (state?.ok && origen && destino) {
      try { localStorage.setItem(LAST, JSON.stringify({ o: origen, d: destino })); } catch {}
    }
  }, [state, origen, destino]);

  const km = origen && destino && origen !== destino ? kmViaje(origen, destino) : 0;
  const nuevas = String(state?.data?.nuevas ?? "").split(",").filter(Boolean) as InsigniaId[];

  if (!loggedIn) {
    return (
      <div className="text-center">
        <Stamp className="mx-auto size-10 text-mango" />
        <p className="mt-2 font-bold">Ingresá para sellar tu pasaporte</p>
        <p className="mt-1 text-sm text-muted">Sumás tus km al contador, ganás insignias y +10 pts por día.</p>
        <Link href="/ingresar?next=/pasaporte" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar
        </Link>
      </div>
    );
  }

  if (state?.ok) {
    return (
      <div className="text-center">
        <div className="mx-auto grid size-24 rotate-[-8deg] place-items-center rounded-full border-4 border-double border-mango text-mango">
          <div>
            <p className="text-[10px] font-bold tracking-widest uppercase">Alti · Acha</p>
            <p className="text-lg leading-none font-bold">{Number(state.data?.km ?? 0).toLocaleString("es-AR")}</p>
            <p className="text-[10px] font-bold">km</p>
          </div>
        </div>
        <p className="mt-3 font-bold">{CIUDAD[origen]?.nombre} → {CIUDAD[destino]?.nombre}</p>
        <p role="status" className="mt-1 text-sm text-ok">{state.message}</p>
        {nuevas.length > 0 && (
          <div className="mt-3 rounded-2xl border border-mango/50 bg-mango/10 p-3">
            <p className="text-xs font-bold tracking-widest text-mango uppercase">¡Insignia nueva!</p>
            <ul className="mt-1 space-y-0.5 text-sm font-bold">
              {nuevas.map((n) => <li key={n}>{INSIGNIA[n]?.emoji} {INSIGNIA[n]?.nombre}</li>)}
            </ul>
          </div>
        )}
        <p className="mt-3 text-xs text-muted">¡Buen viaje! Mirá tu sello en el Muro de Destinos.</p>
      </div>
    );
  }

  const swap = () => { setOrigen(destino); setDestino(origen); };

  return (
    <form action={action}>
      <p className="mb-2 text-[11px] font-bold tracking-wide text-muted uppercase">Rutas frecuentes</p>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {RUTAS_FRECUENTES.map((r) => {
          const active = r.origen === origen && r.destino === destino;
          return (
            <button
              key={`${r.origen}-${r.destino}`}
              type="button"
              onClick={() => { setOrigen(r.origen); setDestino(r.destino); }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                active ? "border-mango bg-mango text-black" : "border-line bg-surface-2"
              }`}
            >
              {CIUDAD[r.origen].nombre.replace(" (CABA)", "")} → {CIUDAD[r.destino].nombre.replace(" (CABA)", "").replace("San Carlos de ", "")}
            </button>
          );
        })}
      </div>

      <div className="relative space-y-2">
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-muted">
            <span className="size-2 rounded-full border-2 border-mango" /> Saliendo de
          </span>
          <CitySelect name="origen" value={origen} onChange={setOrigen} placeholder="¿De dónde venís?" />
        </label>
        <button
          type="button"
          onClick={swap}
          aria-label="Invertir origen y destino"
          className="absolute top-[42px] right-3 z-10 grid size-9 place-items-center rounded-full border border-line bg-zeus text-mango active:scale-95"
        >
          <ArrowLeftRight className="size-4 rotate-90" />
        </button>
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-muted">
            <MapPin className="size-3 text-mango" /> Rumbo a
          </span>
          <CitySelect name="destino" value={destino} onChange={setDestino} placeholder="¿Adónde vas?" />
        </label>
      </div>

      <p className="mt-3 min-h-5 text-center text-sm text-muted">
        {origen && destino && origen === destino
          ? "Elegí un destino distinto al origen"
          : km > 0
            ? <>Parada en <span className="font-bold text-ink">Alti Acha</span> · ≈ <span className="font-bold text-mango">{km.toLocaleString("es-AR")} km</span> de viaje</>
            : "Parada en Alti Acha"}
      </p>

      <SubmitButton className="mt-3">
        <Stamp className="size-5" /> Sellar mi pasaporte
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

function CitySelect({ name, value, onChange, placeholder }: { name: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <select name={name} value={value} onChange={(e) => onChange(e.target.value)} required className={`${selectCls} ${value ? "" : "text-muted"}`}>
      <option value="" disabled>{placeholder}</option>
      {CIUDADES_POR_PROVINCIA.map((g) => (
        <optgroup key={g.provincia} label={g.provincia}>
          {g.ciudades.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </optgroup>
      ))}
    </select>
  );
}
