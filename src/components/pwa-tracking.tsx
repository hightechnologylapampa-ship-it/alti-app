"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics/react";

const SESSION_KEY = "alti-pwa-standalone-tracked";

/**
 * Mide la adopción de la PWA en Vercel Analytics (eventos custom):
 * - `pwa_installed`: el navegador confirma la instalación (evento nativo `appinstalled`;
 *   lo disparan Chrome/Edge en Android y escritorio, no Safari en iOS).
 * - `pwa_session_standalone`: la sesión se abrió desde el ícono instalado (incluye iOS).
 *   Se reporta una sola vez por sesión para no inflar el conteo al recargar.
 */
export function PwaTracking() {
  useEffect(() => {
    const onInstalled = () => track("pwa_installed");
    window.addEventListener("appinstalled", onInstalled);

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      try {
        if (!sessionStorage.getItem(SESSION_KEY)) {
          sessionStorage.setItem(SESSION_KEY, "1");
          track("pwa_session_standalone");
        }
      } catch {
        track("pwa_session_standalone");
      }
    }

    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  return null;
}
