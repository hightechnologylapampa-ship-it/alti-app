"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { serverClient } from "./supabase/server";
import { isDemo } from "./supabase/env";
import { SITE_URL } from "./config";
import { CIUDAD, CLIMA_ACHA, esLluvia } from "./pasaporte";
import { spotifyTrackId, TIP_CATEGORIA, TIP_MAX } from "./playlist";

export type ActionState = { ok: boolean; message: string; data?: Record<string, string | number> } | null;

const DEMO: ActionState = {
  ok: false,
  message: "Modo demo: conectá Supabase (ver README) para activar esta función.",
};

function fail(e: unknown): ActionState {
  const msg = e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: string }).message) : "Algo salió mal";
  return { ok: false, message: msg };
}

// ---------------- Sesión ----------------

export async function signInWithEmail(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const email = String(form.get("email") ?? "").trim();
  const next = String(form.get("next") ?? "/puntos");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, message: "Ingresá un email válido" };
  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${SITE_URL}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) return fail(error);
  return {
    ok: true,
    message: "Te mandamos un código a tu email. Escribilo acá abajo para entrar.",
    data: { email },
  };
}

/**
 * Ingreso con Google (OAuth + PKCE). Guarda el verificador en una cookie y manda
 * al usuario a elegir su cuenta; vuelve por /auth/callback con `code`.
 */
export async function signInWithGoogle(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const next = String(form.get("next") ?? "/puntos");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/puntos";
  const h = await headers();
  const origin = h.get("origin") ?? SITE_URL;
  const supabase = await serverClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?via=google&next=${encodeURIComponent(safeNext)}`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return { ok: false, message: "No pudimos abrir Google. Probá de nuevo o entrá con el código por email." };
  redirect(data.url);
}

/** Ingreso con el código del email: la sesión queda en la app desde donde se pidió (ideal para la PWA instalada). */
export async function verifyEmailCode(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const email = String(form.get("email") ?? "").trim();
  const token = String(form.get("token") ?? "").replace(/\D/g, "");
  const next = String(form.get("next") ?? "/puntos");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/puntos";
  if (!email) return { ok: false, message: "Volvé a pedir el código" };
  if (token.length < 6) return { ok: false, message: "El código tiene 6 números" };
  const supabase = await serverClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) {
    const expired = /expired|invalid/i.test(error.message);
    return { ok: false, message: expired ? "Código incorrecto o vencido. Revisá el último email o pedí uno nuevo." : error.message };
  }
  redirect(safeNext);
}

export async function signOut() {
  if (!isDemo) {
    const supabase = await serverClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Ingresá primero" };
  const display_name = String(form.get("display_name") ?? "").trim().slice(0, 40);
  const kind = form.get("kind") === "local" ? "local" : "viajero";
  const city = String(form.get("city") ?? "").trim().slice(0, 60) || null;
  const { error } = await supabase.from("profiles").update({ display_name, kind, city }).eq("id", user.id);
  if (error) return fail(error);
  updateTag("posts");
  updateTag("reviews");
  return { ok: true, message: "Perfil actualizado" };
}

// ---------------- Gamificación ----------------

export async function claimPurchase(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const code = String(form.get("code") ?? "").trim();
  if (!code) return { ok: false, message: "Ingresá el código del ticket" };
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("claim_purchase_code", { p_code: code });
  if (error) return fail(error);
  return { ok: true, message: `¡Sumaste ${data} puntos! Ya podés dejar tu reseña verificada.`, data: { points: data as number, code: code.toUpperCase() } };
}

export async function redeemReward(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("redeem_reward", { p_reward: Number(form.get("reward_id")) });
  if (error) return fail(error);
  updateTag("rewards");
  return { ok: true, message: `Canje confirmado. Mostrá el código ${data} en el mostrador.`, data: { code: data as string } };
}

// ---------------- Reseñas ----------------

export async function submitReview(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const service = Number(form.get("rating_service"));
  const product = Number(form.get("rating_product"));
  if (!(service >= 1 && service <= 5 && product >= 1 && product <= 5)) {
    return { ok: false, message: "Calificá la atención y el producto" };
  }
  const supabase = await serverClient();
  const { error } = await supabase.rpc("submit_review", {
    p_code: String(form.get("code")),
    p_service: service,
    p_product: product,
    p_comment: String(form.get("comment") ?? "").slice(0, 600),
  });
  if (error) return fail(error);
  updateTag("reviews");
  return { ok: true, message: "¡Gracias! Tu reseña verificada ya está publicada (+30 pts)." };
}

// ---------------- Comunidad ----------------

export async function createPost(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const body = String(form.get("body") ?? "").trim();
  const kind = String(form.get("kind") ?? "tip");
  if (body.length < 3) return { ok: false, message: "Escribí un poco más" };
  if (!["tip", "pregunta", "ruta"].includes(kind)) return { ok: false, message: "Tipo inválido" };
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Ingresá para publicar" };
  const { error } = await supabase.from("posts").insert({ user_id: user.id, kind, body: body.slice(0, 400) });
  if (error) return fail(error);
  updateTag("posts");
  return { ok: true, message: "Publicado (+5 pts)" };
}

export async function toggleLike(postId: number): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Ingresá para reaccionar" };
  const { error } = await supabase.from("post_likes").insert({ post_id: postId, user_id: user.id });
  if (error?.code === "23505") {
    await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", user.id);
  } else if (error) return fail(error);
  updateTag("posts");
  return { ok: true, message: "" };
}

// ---------------- Pulso de la Ruta ----------------

const VOTE_MSG: Record<string, string> = {
  confirmada: "¡Gracias! Confirmaste la alerta y le sumaste puntos a quien la reportó.",
  renovada: "Alerta renovada: sigue visible para los que vienen.",
  cerrada: "Cerraste tu alerta. ¡Gracias por avisar!",
  anotado: "Anotado. Si otro viajero confirma, la alerta se cierra.",
  descartada: "Listo, la alerta se cerró.",
};

export async function reportRouteAlert(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const kind = String(form.get("kind") ?? "");
  const tramo = String(form.get("tramo") ?? "").trim();
  const note = String(form.get("note") ?? "").trim().slice(0, 80);
  if (!kind) return { ok: false, message: "Elegí qué pasa en la ruta" };
  if (tramo.length < 2) return { ok: false, message: "Elegí el tramo" };
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("report_route_alert", { p_kind: kind, p_tramo: tramo, p_note: note || null });
  if (error) return fail(error);
  updateTag("pulso");
  const r = data as { merged: boolean; result: string };
  if (r.merged) {
    return { ok: true, message: r.result === "renovada" ? VOTE_MSG.renovada : "Ya estaba reportada: sumaste tu confirmación. ¡Gracias!" };
  }
  return { ok: true, message: "¡Alerta publicada! Sumás +10 pts cada vez que otro viajero la confirme." };
}

export async function voteRouteAlert(alertId: number, vote: "sigue" | "ya_no"): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("vote_route_alert", { p_alert: alertId, p_vote: vote });
  if (error) return fail(error);
  updateTag("pulso");
  return { ok: true, message: VOTE_MSG[data as string] ?? "Listo" };
}

// ---------------- Mostrador (staff) ----------------

export async function staffCreatePurchaseCode(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const amount = Number(String(form.get("amount") ?? "").replace(/\./g, "").replace(",", "."));
  if (!(amount > 0)) return { ok: false, message: "Ingresá el monto de la compra" };
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("create_purchase_code", { p_amount: amount });
  if (error) return fail(error);
  const code = (data as { code: string; points: number }).code;
  const qr = await QRCode.toString(`${SITE_URL}/canjear?code=${code}`, { type: "svg", margin: 1, width: 220 });
  return { ok: true, message: `Código ${code} · ${(data as { points: number }).points} pts`, data: { code, qr } };
}

export async function staffDeliverRedemption(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("deliver_redemption", { p_code: String(form.get("code") ?? "") });
  if (error) return fail(error);
  return { ok: true, message: `Entregado: ${data}` };
}

export async function staffCreateNews(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { error } = await supabase.from("news").insert({
    kind: String(form.get("kind") ?? "novedad"),
    title: String(form.get("title") ?? "").trim(),
    body: String(form.get("body") ?? "").trim(),
    highlight: String(form.get("highlight") ?? "").trim() || null,
    members_only: form.get("members_only") === "on",
  });
  if (error) return fail(error);
  updateTag("news");
  return { ok: true, message: "Novedad publicada" };
}

// ---------------- Trivia Rutera ----------------

export type TriviaFinishResult = {
  ok: boolean;
  message?: string;
  score?: number;
  correct?: number;
  answered?: number;
  points?: number;
  daily_left?: number;
  pos?: number | null;
  best?: number | null;
};

/** Abre una partida en la base (sólo con sesión). Devuelve null si no hay sesión o en modo demo. */
export async function startTrivia(): Promise<{ id: string | null; message?: string }> {
  if (isDemo) return { id: null };
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { id: null };
  const { data, error } = await supabase.rpc("trivia_start");
  if (error) return { id: null, message: error.message };
  return { id: data as string };
}

/** Cierra la partida: la base recalcula el puntaje, suma Alti Puntos y devuelve tu puesto. */
export async function finishTrivia(gameId: string, answers: { q: string; ok: boolean; ms: number }[]): Promise<TriviaFinishResult> {
  if (isDemo) return { ok: false, message: "Modo demo: conectá Supabase para guardar puntajes." };
  const clean = answers.slice(0, 30).map((a) => ({ q: String(a.q).slice(0, 10), ok: !!a.ok, ms: Math.round(Number(a.ms) || 0) }));
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("trivia_finish", { p_game: gameId, p_answers: clean });
  if (error) return { ok: false, message: error.message };
  updateTag("trivia");
  return { ok: true, ...(data as Omit<TriviaFinishResult, "ok">) };
}

// ---------------- Pasaporte de Viajero ----------------

/** ¿Llueve ahora en General Acha? (Open-Meteo, desde el servidor). Si falla, "no". */
async function lloviendoEnAcha(): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${CLIMA_ACHA.lat}&longitude=${CLIMA_ACHA.lng}&current=precipitation,weather_code&timezone=America%2FArgentina%2FBuenos_Aires`;
    const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
    if (!res.ok) return false;
    const c = (await res.json())?.current;
    return esLluvia(Number(c?.weather_code) || 0, Number(c?.precipitation) || 0);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function pasaporteCheckin(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const origen = String(form.get("origen") ?? "");
  const destino = String(form.get("destino") ?? "");
  if (!CIUDAD[origen] || !CIUDAD[destino]) return { ok: false, message: "Elegí de dónde venís y adónde vas" };
  if (origen === destino) return { ok: false, message: "El origen y el destino tienen que ser distintos" };
  const supabase = await serverClient();
  const llueve = await lloviendoEnAcha();
  const { data, error } = await supabase.rpc("pasaporte_checkin", { p_origen: origen, p_destino: destino, p_llueve: llueve });
  if (error) return fail(error);
  updateTag("pasaporte");
  const r = data as { km: number; points: number; nuevas: string[] };
  const extra = r.points > 0 ? ` +${r.points} pts.` : "";
  return {
    ok: true,
    message: `¡Pasaporte sellado! Sumaste ${r.km.toLocaleString("es-AR")} km al contador de la comunidad.${extra}`,
    data: { km: r.km, points: r.points, nuevas: (r.nuevas ?? []).join(",") },
  };
}

// ---------------- Playlist de la 152 ----------------

export async function addPlaylistTrack(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const titulo = String(form.get("titulo") ?? "").trim().slice(0, 80);
  const artista = String(form.get("artista") ?? "").trim().slice(0, 80);
  const link = String(form.get("link") ?? "").trim();
  if (!titulo || !artista) return { ok: false, message: "Completá el tema y el artista" };
  const sid = link ? spotifyTrackId(link) : null;
  if (link && !sid) return { ok: false, message: "El link tiene que ser de un tema de Spotify (o dejalo vacío)" };
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("playlist_add_track", { p_titulo: titulo, p_artista: artista, p_spotify_id: sid });
  if (error) return fail(error);
  updateTag("playlist");
  const r = data as { nuevo: boolean; points: number };
  return r.nuevo
    ? { ok: true, message: `¡Tema sumado! +${r.points} pts. Va a sonar en el local y entra en la votación de la semana.` }
    : { ok: true, message: "Ese tema ya estaba en la lista: le sumamos tu voto 🎵" };
}

export async function togglePlaylistVote(trackId: number): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("playlist_toggle_vote", { p_track: trackId });
  if (error) return fail(error);
  updateTag("playlist");
  return { ok: true, message: data ? "Votado" : "Voto quitado" };
}

// ---------------- Tips de Viajeros ----------------

export async function createRouteTip(_: ActionState, form: FormData): Promise<ActionState> {
  if (isDemo) return DEMO;
  const categoria = String(form.get("categoria") ?? "");
  const lugar = String(form.get("lugar") ?? "").trim().slice(0, 80);
  const texto = String(form.get("texto") ?? "").trim();
  const estrellas = Number(form.get("estrellas"));
  if (!(categoria in TIP_CATEGORIA)) return { ok: false, message: "Elegí una categoría" };
  if (lugar.length < 2) return { ok: false, message: "Contanos qué lugar es" };
  if (texto.length < 3) return { ok: false, message: "Escribí un poco más" };
  if (texto.length > TIP_MAX) return { ok: false, message: `Máximo ${TIP_MAX} caracteres` };
  if (!(estrellas >= 1 && estrellas <= 5)) return { ok: false, message: "Calificá de 1 a 5 estrellas" };
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("route_tip_create", { p_categoria: categoria, p_lugar: lugar, p_texto: texto, p_estrellas: Math.round(estrellas) });
  if (error) return fail(error);
  updateTag("tips");
  const pts = (data as { points: number }).points;
  return { ok: true, message: `¡Gracias por el dato!${pts ? ` +${pts} pts.` : ""} Ya lo ven los que vienen en camino.` };
}

export async function toggleTipUtil(tipId: number): Promise<ActionState> {
  if (isDemo) return DEMO;
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("route_tip_toggle_util", { p_tip: tipId });
  if (error) return fail(error);
  updateTag("tips");
  return { ok: true, message: data ? "Marcado como útil" : "Listo" };
}
