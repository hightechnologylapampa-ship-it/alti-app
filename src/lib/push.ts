import "server-only";
import { sendNotification, setVapidDetails } from "web-push";
import { adminClient } from "./supabase/admin";
import { SITE_URL, STORE } from "./config";

/**
 * Notificaciones push (Web Push + VAPID).
 * Variables en Vercel:
 *   NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY  → `npx web-push generate-vapid-keys`
 *   SUPABASE_SERVICE_ROLE_KEY                        → Supabase → Project Settings → API
 * Sin ellas, la app funciona igual y simplemente no manda avisos.
 */
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export function pushConfigured() {
  return !!(VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Avisa a los locales de General Acha que activaron las notificaciones. Nunca tira error. */
export async function avisarLocales(p: { preguntaId: number; texto: string; autorId: string }) {
  if (!pushConfigured()) return;
  const db = adminClient();
  if (!db) return;
  try {
    setVapidDetails(process.env.VAPID_SUBJECT || SITE_URL, VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY!);
    const { data } = await db
      .from("push_subscriptions")
      .select("id,endpoint,p256dh,auth,profiles!inner(is_local)")
      .eq("profiles.is_local", true)
      .neq("user_id", p.autorId)
      .limit(500);
    const subs = (data as { id: number; endpoint: string; p256dh: string; auth: string }[] | null) ?? [];
    if (!subs.length) return;

    const payload = JSON.stringify({
      title: "🧉 Un rutero necesita una mano",
      body: p.texto,
      url: `/rincon#pregunta-${p.preguntaId}`,
      tag: `auxilio-${p.preguntaId}`,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      from: STORE.name,
    });
    const vencidas: number[] = [];
    await Promise.allSettled(
      subs.map((s) =>
        sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 3, urgency: "high" })
          .catch((e: { statusCode?: number }) => {
            if (e?.statusCode === 404 || e?.statusCode === 410) vencidas.push(s.id);
          })
      )
    );
    if (vencidas.length) await db.from("push_subscriptions").delete().in("id", vencidas);
  } catch (e) {
    console.error("[push] no se pudo avisar a los locales", e);
  }
}
