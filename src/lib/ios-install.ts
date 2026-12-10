/**
 * Detección de iPhone/iPad para guiar la instalación de la PWA.
 *
 * En iOS solo Safari permite "Agregar a pantalla de inicio" de forma confiable.
 * Los navegadores dentro de otras apps (Instagram, Facebook, TikTok, Gmail…)
 * directamente no tienen esa opción, así que hay que mandar al usuario a Safari.
 */

export type IosInstallState =
  | { kind: "not-ios" }
  | { kind: "standalone" }
  | { kind: "ios-safari"; ipad: boolean }
  | { kind: "ios-other"; ipad: boolean; browser: string; inApp: boolean; canOpenSafari: boolean };

/** Navegadores y apps conocidas en iOS (token del User-Agent → nombre visible). */
const IOS_BROWSERS: { re: RegExp; name: string; inApp: boolean }[] = [
  { re: /Instagram/i, name: "Instagram", inApp: true },
  { re: /FBAN|FBAV|FB_IAB|FBIOS/i, name: "Facebook", inApp: true },
  { re: /Messenger|MESSENGER/i, name: "Messenger", inApp: true },
  { re: /WhatsApp/i, name: "WhatsApp", inApp: true },
  { re: /musical_ly|BytedanceWebview|TikTok/i, name: "TikTok", inApp: true },
  { re: /Snapchat/i, name: "Snapchat", inApp: true },
  { re: /Twitter|TwitterAndroid/i, name: "X (Twitter)", inApp: true },
  { re: /LinkedInApp/i, name: "LinkedIn", inApp: true },
  { re: /Line\//i, name: "LINE", inApp: true },
  { re: /Telegram/i, name: "Telegram", inApp: true },
  { re: /GSA\//i, name: "la app de Google", inApp: true },
  { re: /CriOS/i, name: "Chrome", inApp: false },
  { re: /FxiOS/i, name: "Firefox", inApp: false },
  { re: /EdgiOS/i, name: "Edge", inApp: false },
  { re: /OPiOS|OPT\//i, name: "Opera", inApp: false },
  { re: /DuckDuckGo|Ddg\//i, name: "DuckDuckGo", inApp: false },
  { re: /YaBrowser/i, name: "Yandex", inApp: false },
  { re: /Brave/i, name: "Brave", inApp: false },
];

export function detectIosInstall(): IosInstallState {
  if (typeof window === "undefined") return { kind: "not-ios" };
  const ua = navigator.userAgent;

  // iPadOS 13+ se presenta como Mac: lo distinguimos por la pantalla táctil.
  const iphone = /iPhone|iPod/i.test(ua);
  const ipad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  if (!iphone && !ipad) return { kind: "not-ios" };

  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return { kind: "standalone" };

  const known = IOS_BROWSERS.find((b) => b.re.test(ua));
  if (known) {
    return {
      kind: "ios-other",
      ipad,
      browser: known.name,
      inApp: known.inApp,
      // Desde un navegador "de verdad" (Chrome, Firefox…) el esquema x-safari-https:// abre Safari (iOS 17+).
      canOpenSafari: !known.inApp,
    };
  }

  // Safari real trae "Version/x … Safari/x". Un WebView embebido en una app suele no traer "Safari/".
  if (/Version\/[\d.]+.*Safari\//i.test(ua)) return { kind: "ios-safari", ipad };

  return { kind: "ios-other", ipad, browser: "el navegador de otra app", inApp: true, canOpenSafari: false };
}

/** Link que fuerza la apertura en Safari desde otros navegadores de iOS. */
export function safariUrl(href: string) {
  return href.replace(/^https:\/\//, "x-safari-https://").replace(/^http:\/\//, "x-safari-http://");
}

const DISMISS_KEY = "alti-ios-guide-dismissed";
const DISMISS_DAYS = 7;

export function iosGuideDismissedRecently() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Date.now() - at < DISMISS_DAYS * 864e5;
  } catch {
    return false;
  }
}

export function dismissIosGuide() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {}
}

/** Evento para abrir el instructivo desde cualquier botón de la app. */
export const OPEN_IOS_GUIDE_EVENT = "alti:open-ios-guide";
export function openIosGuide() {
  window.dispatchEvent(new Event(OPEN_IOS_GUIDE_EVENT));
}
