"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, LocateFixed, MapPin, Moon, Sun,
} from "lucide-react";
import { STORE } from "@/lib/config";

/**
 * Fecha de hoy + temperatura actual (Open-Meteo: gratis y sin API key).
 * - Arranca con el clima de General Acha (la mayoría escanea el QR en el local).
 * - Si el usuario ya dio permiso de ubicación, usa su posición sin preguntar.
 * - Si no, ofrece "Mi ubicación" con un toque: nunca abre el pedido de permiso solo.
 * - Se pide después de la carga y se guarda 20 min: no frena la app. Si falla, se ve solo la fecha.
 */

const TZ = "America/Argentina/Buenos_Aires";
const CACHE_KEY = "alti-weather";
const CACHE_MS = 20 * 60_000;

type Source = "acha" | "geo";
type Weather = { temp: number; code: number; isDay: boolean; source: Source; at: number };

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
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,weather_code,is_day&timezone=auto`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const c = (await res.json())?.current;
    if (typeof c?.temperature_2m !== "number") return null;
    return { temp: Math.round(c.temperature_2m), code: Number(c.weather_code) || 0, isDay: c.is_day !== 0, source, at: Date.now() };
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
    return w && Date.now() - w.at < CACHE_MS ? w : null;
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
    const first = setTimeout(() => setDate(todayLabel()), 0);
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

  if (!date) return <div className="h-9" aria-hidden />;

  const w = weather && describe(weather.code, weather.isDay);

  return (
    <div className="flex h-9 items-center justify-between gap-3 text-sm">
      <p className="font-bold">{date}</p>
      {weather && w ? (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1" title={w.label}>
            <w.Icon className="size-4 text-mango" aria-hidden />
            <span className="font-bold tabular-nums">{weather.temp}°</span>
            <span className="sr-only">{w.label}</span>
          </span>
          {weather.source === "geo" ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <MapPin className="size-3.5" aria-hidden /> Tu ubicación
            </span>
          ) : (
            <button
              type="button"
              onClick={useMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-1 text-xs text-muted transition active:scale-95 disabled:opacity-60"
              aria-label="Ver el clima en mi ubicación"
            >
              <LocateFixed className={`size-3.5 ${locating ? "animate-pulse text-mango" : ""}`} aria-hidden />
              General Acha
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
