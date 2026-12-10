"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { detectIosInstall, openIosGuide } from "@/lib/ios-install";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Botón "Instalar app": Android/Chrome usa el prompt nativo; iOS muestra cómo hacerlo. */
export function InstallPrompt() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState<null | "safari" | "other">(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if (standalone || localStorage.getItem("alti-install-dismissed")) return;
    const iosState = detectIosInstall();
    if (iosState.kind === "standalone") return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const t = iosState.kind === "ios-safari" || iosState.kind === "ios-other"
      ? setTimeout(() => {
          setIos(iosState.kind === "ios-safari" ? "safari" : "other");
          setHidden(false);
        }, 0)
      : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      if (t) clearTimeout(t);
    };
  }, []);

  if (hidden) return null;

  const dismiss = () => {
    localStorage.setItem("alti-install-dismissed", "1");
    setHidden(true);
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand/30 bg-brand/10 p-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/20 text-brand">
        <Download className="size-5" />
      </div>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-bold">Llevá Alti en tu celu</p>
        {ios ? (
          <p className="text-muted">
            {ios === "safari" ? "Instalala en 3 toques desde Safari." : "Abrila en Safari para instalarla."}
          </p>
        ) : (
          <p className="text-muted">Sin tienda, sin ocupar espacio.</p>
        )}
      </div>
      {!ios && evt && (
        <button
          onClick={async () => {
            await evt.prompt();
            dismiss();
          }}
          className="rounded-xl bg-brand px-3 py-2 text-sm font-bold text-bg"
        >
          Instalar
        </button>
      )}
      {ios && (
        <button onClick={openIosGuide} className="rounded-xl bg-brand px-3 py-2 text-sm font-bold text-bg">
          Ver cómo
        </button>
      )}
      <button onClick={dismiss} aria-label="Cerrar" className="p-1 text-muted">
        <X className="size-4" />
      </button>
    </div>
  );
}
