"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, LocateFixed, MapPin, Moon, Sun,
  TriangleAlert, Wind, X,
} from "lucide-react";
import { STORE } from "@/lib/config";

/**
 * Fecha de hoy + temperatura actual (Open-Meteo: gratis y sin API key).
 * - Arranca con el clima de General Acha (la mayoría escanea el QR en el local).
 * - Si el usuario ya dio permiso de ubicación, usa su posición sin preguntar.
 * - Si no, ofrece "Mi ubicación" con un toque: nunca abre el pedido de permiso solo.
 * - Se pide después de la carga y se guarda 20 min: no frena la app. Si falla, se ve solo la fecha.
 * - Muestra siempre el viento y, si sopla el pampero (viento > 50 km/h o ráfagas > 70 km/h),
 *   un aviso naranja no bloqueante debajo, que se puede cerrar.
 */

const TZ = "America/Argentina/Buenos_Aires";
const CACHE_KEY = "alti-weather-v2"; // v2: incluye viento
const DISMISS_KEY = "alti-wind-alert-dismissed";
const CACHE_MS = 20 * 60_000;

type Source = "acha" | "geo";
type Weather = {
  temp: number; code: number; isDay: boolean;
  wind: number; gusts: number; windDir: number; // km/h y grados (de dónde viene)
  source: Source; at: number;
};

/** Umbrales del aviso de viento fuerte (km/h). */
export const WIND_ALERT = { wind: 50, gusts: 70 } as const;

export function isStrongWind(w: Pick<Weather, "wind" | "gusts">) {
  return w.wind > WIND_ALERT.wind || w.gusts > WIND_ALERT.gusts;
}

/** Grados → punto cardinal corto (de dónde sopla). */
function cardinal(deg: number) {
  return ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function todayLabel() {
  const parts = new Intl.DateTimeFormat("es-AR", { timeZone: TZ, weekday: "long", day: "2-digit", month: "2-digit" }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const wd = get("weekday");
  return `${wd.charAt(0).toUpperCase()}${wd.slice(1)} ${get("day")}/${get("month")}`;
}

async function fetchWeather(lat: number, lng: number, source: Source): Promise<Weather | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,weather_code,is_day,wind_speed_10m,wind_gusts_10m,wind_direction_10m&wind_speed_unit=kmh&timezone=auto`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const c = (await res.json())?.current;
    if (typeof c?.temperature_2m !== "number") return null;
    return {
      temp: Math.round(c.temperature_2m),
      code: Number(c.weather_code) || 0,
      isDay: c.is_day !== 0,
      wind: Math.round(Number(c.wind_speed_10m) || 0),
      gusts: Math.round(Number(c.wind_gusts_10m) || 0),
      windDir: Number(c.wind_direction_10m) || 0,
      source,
      at: Date.now(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getPosition(): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(null);
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
      enableHighAccuracy: false, timeout: 8000, maximumAge: 15 * 60_000,
    });
  });
}

function readCache(): Weather | null {
  try {
    const w = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as Weather | null;
    return w && typeof w.wind === "number" && Date.now() - w.at < CACHE_MS ? w : null;
  } catch {
    return null;
  }
}

/** Códigos WMO de Open-Meteo → ícono + descripción corta. */
function describe(code: number, isDay: boolean) {
  if (code === 0) return { Icon: isDay ? Sun : Moon, label: "Despejado" };
  if (code <= 2) return { Icon: isDay ? CloudSun : CloudMoon, label: "Algo nublado" };
  if (code === 3) return { Icon: Cloud, label: "Nublado" };
  if (code <= 48) return { Icon: CloudFog, label: "Niebla" };
  if (code <= 57) return { Icon: CloudDrizzle, label: "Llovizna" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { Icon: CloudRain, label: "Lluvia" };
  if (code <= 77 || code === 85 || code === 86) return { Icon: CloudSnow, label: "Nieve" };
  return { Icon: CloudLightning, label: "Tormenta" };
}

export function TodayWeather() {
  const [date, setDate] = useState<string | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [locating, setLocating] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const save = (w: Weather | null) => {
    if (!w) return;
    setWeather(w);
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(w)); } catch {}
  };

  const fromGeo = useCallback(async () => {
    const pos = await getPosition();
    if (!pos) return false;
    save(await fetchWeather(pos.coords.latitude, pos.coords.longitude, "geo"));
    return true;
  }, []);

  useEffect(() => {
    const first = setTimeout(() => {
      setDate(todayLabel());
      try { setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1"); } catch {}
    }, 0);
    const tick = setInterval(() => setDate(todayLabel()), 60_000);

    // Se ejecuta cuando el navegador está libre, para no competir con la carga.
    const run = async () => {
      const cached = readCache();
      if (cached) return setWeather(cached);
      let granted = false;
      try {
        granted = (await navigator.permissions?.query({ name: "geolocation" }))?.state === "granted";
      } catch {}
      if (granted && (await fromGeo())) return;
      save(await fetchWeather(STORE.lat, STORE.lng, "acha"));
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void run(), { timeout: 1500 })
      : window.setTimeout(() => void run(), 300);

    return () => {
      clearTimeout(first);
      clearInterval(tick);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, [fromGeo]);

  const useMyLocation = async () => {
    setLocating(true);
    await fromGeo();
    setLocating(false);
  };

  const dismissAlert = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch {}
  };

  if (!date) return <div className="h-9" aria-hidden />;

  const w = weather && describe(weather.code, weather.isDay);
  const alert = weather && !dismissed && isStrongWind(weather);

  return (
    <>
      <div className="flex h-9 items-center justify-between gap-3 text-sm">
        <p className="font-bold whitespace-nowrap">{date}</p>
        {weather && w ? (
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-1" title={w.label}>
              <w.Icon className="size-4 text-mango" aria-hidden />
              <span className="font-bold tabular-nums">{weather.temp}°</span>
              <span className="sr-only">{w.label}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 whitespace-nowrap ${isStrongWind(weather) ? "bg-amber-400 text-black" : "bg-surface"}`}
              title={`Viento del ${cardinal(weather.windDir)}, ráfagas de ${weather.gusts} km/h`}
            >
              <Wind className={`size-4 ${isStrongWind(weather) ? "" : "text-mango"}`} aria-hidden />
              <span className="font-bold tabular-nums">{weather.wind}</span>
              <span className="text-[11px]">km/h</span>
              <span className="sr-only">
                , viento del {cardinal(weather.windDir)}, ráfagas de {weather.gusts} km/h
              </span>
            </span>
            {weather.source === "geo" ? (
              <span className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted" title="Clima en tu ubicación">
                <MapPin className="size-3.5" aria-hidden /> Acá
              </span>
            ) : (
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted transition active:scale-95 disabled:opacity-60"
                aria-label="Ver el clima en mi ubicación"
              >
                <LocateFixed className={`size-3.5 ${locating ? "animate-pulse text-mango" : ""}`} aria-hidden />
                Gral. Acha
              </button>
            )}
          </div>
        ) : null}
      </div>
      {alert && <WindAlert wind={weather.wind} gusts={weather.gusts} onClose={dismissAlert} />}
    </>
  );
}

/** Aviso naranja de viento fuerte: llamativo pero no bloqueante (se cierra por esta sesión). */
function WindAlert({ wind, gusts, onClose }: { wind: number; gusts: number; onClose: () => void }) {
  const speed = Math.max(wind, gusts);
  return (
    <div
      role="alert"
      className="mt-2 flex items-start gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-400 to-mango px-3.5 py-3 text-black shadow-lg shadow-mango/20"
    >
      <TriangleAlert className="mt-0.5 size-5 shrink-0 animate-pulse" aria-hidden />
      <div className="min-w-0 flex-1 text-sm leading-snug">
        <p className="font-bold">
          ⚠ Viento fuerte: {speed} km/h — Conducí con precaución en la 152
        </p>
        <p className="mt-0.5 text-xs font-medium text-black/75">
          Viento sostenido de {wind} km/h con ráfagas de {gusts} km/h. Agarrá firme el volante, ojo con camiones y
          remolques, y bajá la velocidad.
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="-m-1 rounded-full p-1 transition active:scale-90"
        aria-label="Cerrar aviso de viento"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
