"use client";

import { useActionState } from "react";
import { updateProfile, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action] = useActionState<ActionState, FormData>(updateProfile, null);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-line bg-surface/90 p-4">
      <input name="display_name" defaultValue={profile.display_name} maxLength={40} placeholder="Tu nombre" className={inputCls} />
      <div className="grid grid-cols-2 gap-2 text-sm">
        {(["viajero", "local"] as const).map((k) => (
          <label key={k} className="cursor-pointer">
            <input type="radio" name="kind" value={k} defaultChecked={profile.kind === k} className="peer sr-only" />
            <span className="block rounded-xl border border-line py-2.5 text-center text-muted peer-checked:border-brand peer-checked:bg-brand/15 peer-checked:text-brand">
              {k === "viajero" ? "Soy viajero" : "Soy de la zona"}
            </span>
          </label>
        ))}
      </div>
      <input name="city" defaultValue={profile.city ?? ""} placeholder="Ciudad de origen (opcional)" className={inputCls} />
      <SubmitButton className="h-11">Guardar</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
