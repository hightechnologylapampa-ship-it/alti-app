"use client";

import { useSyncExternalStore } from "react";

/**
 * Hora actual que se actualiza cada `stepMs` (redondeada para que React no
 * re-renderice de más). En el servidor devuelve 0: quien la use no debe
 * dibujar nada que dependa de la hora hasta que monte en el celular.
 */
export function useNow(stepMs = 15_000) {
  return useSyncExternalStore(
    (cb) => {
      const id = setInterval(cb, Math.min(stepMs, 15_000));
      document.addEventListener("visibilitychange", cb);
      return () => {
        clearInterval(id);
        document.removeEventListener("visibilitychange", cb);
      };
    },
    () => Math.floor(Date.now() / stepMs) * stepMs,
    () => 0,
  );
}
