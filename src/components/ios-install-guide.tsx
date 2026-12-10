"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, Compass, Copy, Ellipsis, ExternalLink, Share, SquarePlus, X } from "lucide-react";
import {
  detectIosInstall,
  dismissIosGuide,
  iosGuideDismissedRecently,
  OPEN_IOS_GUIDE_EVENT,
  safariUrl,
  type IosInstallState,
} from "@/lib/ios-install";

type Guide = Extract<IosInstallState, { kind: "ios-safari" } | { kind: "ios-other" }>;

/**
 * Instructivo de instalación para iPhone/iPad.
 * - iOS fuera de Safari (Chrome, Instagram, WhatsApp…): pide abrir la app en Safari.
 * - iOS en Safari sin instalar: muestra Compartir → Agregar a pantalla de inicio.
 * - Ya instalada (standalone) o no iOS: no muestra nada.
 * Se abre solo una vez cada 7 días, o a pedido con openIosGuide().
 */
export function IosInstallGuide() {
  const [guide, setGuide] = useState<Guide | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const state = detectIosInstall();
    if (state.kind !== "ios-safari" && state.kind !== "ios-other") return;

    const onOpen = () => {
      setGuide(state);
      setOpen(true);
    };
    window.addEventListener(OPEN_IOS_GUIDE_EVENT, onOpen);

    // Dejamos que el viajero vea la app un momento antes de mostrar el instructivo.
    const t = iosGuideDismissedRecently() ? undefined : setTimeout(onOpen, 2500);
    return () => {
      window.removeEventListener(OPEN_IOS_GUIDE_EVENT, onOpen);
      if (t) clearTimeout(t);
    };
  }, []);

  if (!guide || !open) return null;

  const close = () => {
    dismissIosGuide();
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[1100] flex items-end justify-center" role="dialog" aria-modal="true" aria-labelledby="ios-guide-title">
      <button aria-label="Cerrar" onClick={close} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-md animate-[ios-sheet_.25s_ease-out] rounded-t-3xl border border-b-0 border-line bg-surface px-5 pt-3 pb-[max(env(safe-area-inset-bottom),1.25rem)] shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
        <button onClick={close} aria-label="Cerrar" className="absolute top-3 right-3 rounded-full p-2 text-muted">
          <X className="size-5" />
        </button>
        {guide.kind === "ios-other" ? <OpenInSafari guide={guide} /> : <AddToHome ipad={guide.ipad} />}
        <button onClick={close} className="mt-4 w-full py-2 text-sm text-muted">
          Ahora no
        </button>
      </div>
    </div>
  );
}

/** Paso previo: está en iPhone pero fuera de Safari. */
function OpenInSafari({ guide }: { guide: Extract<Guide, { kind: "ios-other" }> }) {
  const [copied, setCopied] = useState(false);
  const href = typeof window !== "undefined" ? window.location.href : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(href);
    } catch {
      // Fallback para WebViews sin permiso de portapapeles.
      const ta = document.createElement("textarea");
      ta.value = href;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      <Header
        icon={<Compass className="size-6" />}
        title="Abrí Alti en Safari para instalarla"
        subtitle={`Estás navegando desde ${guide.browser}. En iPhone, solo Safari permite agregar la app a tu pantalla de inicio.`}
      />
      <ol className="mt-4 space-y-2.5">
        {guide.inApp ? (
          <>
            <Step n={1}>
              Tocá <Kbd><Ellipsis className="size-4" /></Kbd> o <Kbd><ExternalLink className="size-3.5" /></Kbd> arriba o abajo de la pantalla.
            </Step>
            <Step n={2}>
              Elegí <b>“Abrir en Safari”</b> o <b>“Abrir en el navegador”</b>.
            </Step>
          </>
        ) : (
          <Step n={1}>
            Tocá <b>“Abrir en Safari”</b> acá abajo. Si no funciona, copiá el enlace y pegalo en Safari.
          </Step>
        )}
        <Step n={guide.inApp ? 3 : 2}>Ya en Safari, vas a ver los pasos para instalarla.</Step>
      </ol>

      <div className="mt-4 grid gap-2">
        {guide.canOpenSafari && (
          <a href={safariUrl(href)} className="flex items-center justify-center gap-2 rounded-xl bg-brand py-3 font-bold text-bg">
            <Compass className="size-5" /> Abrir en Safari
          </a>
        )}
        <button
          onClick={copy}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 font-bold ${
            guide.canOpenSafari ? "border border-line bg-surface-2 text-ink" : "bg-brand text-bg"
          }`}
        >
          {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
          {copied ? "¡Enlace copiado! Pegalo en Safari" : "Copiar enlace"}
        </button>
      </div>
    </>
  );
}

/** Está en Safari: Compartir → Agregar a pantalla de inicio → Agregar. */
function AddToHome({ ipad }: { ipad: boolean }) {
  return (
    <>
      <Header
        icon={<SquarePlus className="size-6" />}
        title="Instalá Alti en tu iPhone"
        subtitle="Queda como una app más: sin App Store y sin ocupar espacio. Son 3 toques."
      />
      <ol className="mt-4 space-y-2.5">
        <Step n={1}>
          Tocá <Kbd><Share className="size-4" /></Kbd> <b>Compartir</b> {ipad ? "arriba a la derecha" : "en la barra de Safari"}.
          <span className="mt-1 block text-xs text-muted">
            ¿No lo ves? Tocá primero <Kbd><Ellipsis className="size-4" /></Kbd> y después Compartir.
          </span>
        </Step>
        <Step n={2}>
          Deslizá hacia abajo y elegí <Kbd><SquarePlus className="size-4" /></Kbd> <b>“Agregar a pantalla de inicio”</b>.
        </Step>
        <Step n={3}>
          Dejá activado <b>“Abrir como app web”</b> (si aparece) y tocá <b>“Agregar”</b>.
        </Step>
      </ol>
      {!ipad && (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
          El botón Compartir está acá abajo <span className="animate-bounce">↓</span>
        </p>
      )}
    </>
  );
}

function Header({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-3 pr-8">
      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand">{icon}</div>
      <div>
        <h2 id="ios-guide-title" className="text-lg leading-tight font-bold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex gap-3 rounded-2xl border border-line bg-surface-2 p-3 text-sm">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-bg">{n}</span>
      <span className="leading-relaxed">{children}</span>
    </li>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <span className="mx-0.5 inline-grid size-6 place-items-center rounded-md border border-line bg-bg align-middle text-brand">
      {children}
    </span>
  );
}
