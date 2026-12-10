"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, Search } from "lucide-react";
import { FormMessage, inputCls } from "@/components/form-bits";
import type { ActionState } from "@/lib/actions";
import type { SpotifyTrackResult } from "@/lib/spotify";
import { TrackForm } from "./track-form";

/** Buscador en vivo de Spotify: tocás un tema y se suma a la playlist de la 152 + a la votación. */
export function TrackSearch({ restantes: inicial }: { restantes: number }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SpotifyTrackResult[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState("");
  const [agregando, setAgregando] = useState<string | null>(null);
  const [sumados, setSumados] = useState<Set<string>>(new Set());
  const [restantes, setRestantes] = useState(inicial);
  const [msg, setMsg] = useState<ActionState>(null);
  const [manual, setManual] = useState(false);
  const [aviso, setAviso] = useState("");
  const ctrl = useRef<AbortController | null>(null);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    ctrl.current?.abort();
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function buscar(value: string) {
    setQ(value);
    const term = value.trim();
    ctrl.current?.abort();
    if (timer.current) clearTimeout(timer.current);
    if (term.length < 2) {
      setItems([]);
      setBuscando(false);
      setError("");
      return;
    }
    const c = new AbortController();
    ctrl.current = c;
    setBuscando(true);
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(term)}`, { signal: c.signal });
        const json = await res.json();
        if (c.signal.aborted) return;
        if (json.fallback) {
          setAviso(json.error ?? "");
          setManual(true);
          return;
        }
        setItems(json.items ?? []);
        setError(res.ok ? "" : json.error ?? "No pudimos buscar");
      } catch {
        if (!c.signal.aborted) setError("Sin conexión. Probá de nuevo");
      } finally {
        if (!c.signal.aborted) setBuscando(false);
      }
    }, 300);
  }

  async function sumar(t: SpotifyTrackResult) {
    if (agregando || sumados.has(t.id)) return;
    setAgregando(t.id);
    setMsg(null);
    try {
      const res = await fetch("/api/spotify/add-track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId: t.id, titulo: t.titulo, artista: t.artista }),
      });
      const json = await res.json().catch(() => ({ ok: false, message: "Algo salió mal" }));
      setMsg({ ok: !!json.ok, message: json.message ?? "" });
      if (json.ok) {
        setSumados((s) => new Set(s).add(t.id));
        if (json.nuevo) setRestantes((r) => Math.max(0, r - 1));
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, message: "Sin conexión. Probá de nuevo" });
    } finally {
      setAgregando(null);
    }
  }

  if (restantes <= 0) {
    return (
      <>
        <FormMessage state={msg} />
        <p className="mt-2 text-center text-sm text-muted">
          Ya sumaste tus 2 temas de esta semana 🙌 El lunes podés sumar 2 más. Mientras tanto, ¡votá los de la comunidad!
        </p>
      </>
    );
  }

  if (manual) {
    return (
      <div>
        {aviso && <p className="mb-3 text-sm text-muted">{aviso}</p>}
        <TrackForm loggedIn restantes={restantes} />
      </div>
    );
  }

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">Buscar un tema en Spotify</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => buscar(e.target.value)}
          placeholder="Buscá un tema o artista"
          className={`${inputCls} pl-12`}
          autoComplete="off"
          enterKeyHint="search"
          maxLength={100}
        />
        {buscando && <Loader2 className="absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin text-muted" />}
      </label>

      <FormMessage state={msg} />
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}

      {items.length > 0 && (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line">
          {items.map((t) => {
            const listo = sumados.has(t.id);
            const cargando = agregando === t.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => sumar(t)}
                  disabled={!!agregando || listo}
                  className="flex w-full items-center gap-3 bg-surface-2 p-2.5 text-left transition active:bg-surface disabled:opacity-70"
                >
                  {t.imagen ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.imagen} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="size-12 shrink-0 rounded-md bg-surface" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold leading-tight">{t.titulo}</span>
                    <span className="block truncate text-xs text-muted">{t.artista}</span>
                  </span>
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-full ${listo ? "bg-[#1ed760] text-black" : "bg-mango text-black"}`}
                    aria-label={listo ? "Sumado" : "Sumar a la playlist"}
                  >
                    {cargando ? <Loader2 className="size-5 animate-spin" /> : listo ? <Check className="size-5" /> : <Plus className="size-5" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {!buscando && !error && q.trim().length >= 2 && items.length === 0 && (
        <p className="mt-3 text-center text-sm text-muted">No encontramos ese tema. Probá con otro nombre.</p>
      )}

      <button type="button" onClick={() => setManual(true)} className="mt-3 block w-full text-center text-xs text-muted underline">
        ¿No lo encontrás? Cargalo a mano
      </button>

      <p className="mt-2 text-center text-[11px] text-muted">
        Tocá un tema para sumarlo · Te quedan {restantes} {restantes === 1 ? "tema" : "temas"} esta semana
      </p>
    </div>
  );
}
