"use client";

import { useEffect, useState, useTransition } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { borrarSuscripcionPush, guardarSuscripcionPush, type ActionState } from "@/lib/actions";

type Estado = "cargando" | "no-soportado" | "instalar" | "bloqueado" | "apagado" | "activo";

function claveBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/** Para vecinos de Acha: recibir un aviso cuando un viajero lanza una consulta urgente. */
export function PushToggle({ enabled, publicKey }: { enabled: boolean; publicKey: string }) {
  const [estado, setEstado] = useState<Estado>("cargando");
  const [msg, setMsg] = useState<ActionState>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    let vivo = true;
    (async () => {
      let e: Estado;
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const standalone = window.matchMedia("(display-mode: standalone)").matches;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        e = ios && !standalone ? "instalar" : "no-soportado";
      } else if (Notification.permission === "denied") {
        e = "bloqueado";
      } else {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager.getSubscription();
        e = sub ? "activo" : "apagado";
      }
      if (vivo) setEstado(e);
    })().catch(() => vivo && setEstado("no-soportado"));
    return () => { vivo = false; };
  }, []);

  if (!enabled) return null; // Faltan las claves de notificaciones en el servidor.

  function activar() {
    start(async () => {
      try {
        const permiso = await Notification.requestPermission();
        if (permiso !== "granted") { setEstado(permiso === "denied" ? "bloqueado" : "apagado"); return; }
        const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/" }));
        await navigator.serviceWorker.ready;
        const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: claveBytes(publicKey) }));
        const res = await guardarSuscripcionPush(JSON.parse(JSON.stringify(sub)));
        setMsg(res);
        if (res?.ok) setEstado("activo");
      } catch {
        setMsg({ ok: false, message: "No pudimos activar los avisos en este celular." });
      }
    });
  }

  function desactivar() {
    start(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await borrarSuscripcionPush(sub.endpoint);
        await sub.unsubscribe().catch(() => {});
      }
      setEstado("apagado");
      setMsg({ ok: true, message: "Avisos desactivados en este celular." });
    });
  }

  const caja = "rounded-xl border border-[#a3c26b]/40 bg-[#a3c26b]/10 p-3 text-sm";
  if (estado === "cargando") return <div className={`${caja} h-[74px] animate-pulse`} />;
  if (estado === "no-soportado") return <p className={`${caja} text-xs text-muted`}>🏠 Gracias por ser parte de la red. Este navegador no permite avisos: pasá cada tanto por acá a ver si alguien necesita una mano.</p>;
  if (estado === "instalar") return <p className={`${caja} text-xs text-muted`}>🏠 Para recibir avisos en iPhone, primero instalá la app: botón Compartir → <span className="font-bold text-ink">“Agregar a inicio”</span>, y abrila desde ahí.</p>;
  if (estado === "bloqueado") return <p className={`${caja} text-xs text-muted`}>🔕 Bloqueaste las notificaciones de Alti. Activalas desde los ajustes del navegador para recibir los pedidos de ayuda.</p>;

  return (
    <div className={caja}>
      <div className="flex items-center gap-3">
        {estado === "activo" ? <Bell className="size-5 shrink-0 text-[#c5e08f]" /> : <BellOff className="size-5 shrink-0 text-muted" />}
        <p className="min-w-0 flex-1 text-xs">
          <span className="block font-bold text-ink">{estado === "activo" ? "Te avisamos cuando alguien necesita una mano" : "Sos vecino de Acha: ¿te avisamos?"}</span>
          <span className="text-muted">Sólo consultas urgentes de viajeros.</span>
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={estado === "activo" ? desactivar : activar}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-xs font-bold ${estado === "activo" ? "border border-line" : "bg-[#a3c26b] text-black"}`}
        >
          {pending && <Loader2 className="size-3.5 animate-spin" />}
          {estado === "activo" ? "Apagar" : "Activar avisos"}
        </button>
      </div>
      {msg?.message && <p className={`mt-2 text-xs ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.message}</p>}
    </div>
  );
}
