"use client";

import { useActionState } from "react";
import { staffCreateNews, staffCreatePurchaseCode, staffDeliverRedemption, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

export function PurchaseCodeForm() {
  const [state, action] = useActionState<ActionState, FormData>(staffCreatePurchaseCode, null);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-brand/30 bg-brand/5 p-4">
      <p className="font-semibold">1 · Registrar venta (genera QR de puntos)</p>
      <input name="amount" inputMode="decimal" placeholder="Monto de la venta, ej: 25000" className={inputCls} />
      <SubmitButton>Generar QR</SubmitButton>
      <FormMessage state={state} />
      {state?.ok && state.data?.qr && (
        <div className="rounded-xl bg-white p-3 text-center text-bg">
          <div className="mx-auto w-56" dangerouslySetInnerHTML={{ __html: String(state.data.qr) }} />
          <p className="mt-2 font-mono text-2xl font-black tracking-widest">{state.data.code}</p>
          <p className="text-xs">El cliente lo escanea con la cámara. Vence en 7 días.</p>
        </div>
      )}
    </form>
  );
}

export function DeliverForm() {
  const [state, action] = useActionState<ActionState, FormData>(staffDeliverRedemption, null);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-line bg-surface/90 p-4">
      <p className="font-semibold">2 · Entregar un canje</p>
      <input name="code" placeholder="Código de canje del cliente" autoCapitalize="characters" className={`${inputCls} font-mono uppercase`} />
      <SubmitButton>Marcar entregado</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}

export function NewsForm() {
  const [state, action] = useActionState<ActionState, FormData>(staffCreateNews, null);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-line bg-surface/90 p-4">
      <p className="font-semibold">3 · Publicar novedad o beneficio</p>
      <select name="kind" className={inputCls}>
        <option value="beneficio">Beneficio</option>
        <option value="lanzamiento">Lanzamiento</option>
        <option value="novedad">Novedad</option>
      </select>
      <input name="title" required placeholder="Título" className={inputCls} />
      <textarea name="body" required rows={3} placeholder="Detalle" className="w-full rounded-xl border border-line bg-surface-2 p-3 text-base outline-none focus:border-brand" />
      <input name="highlight" placeholder='Destacado (ej: "-20%" o "NUEVO")' className={inputCls} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="members_only" className="size-4 accent-[var(--color-brand)]" /> Exclusivo para miembros
      </label>
      <SubmitButton>Publicar</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
