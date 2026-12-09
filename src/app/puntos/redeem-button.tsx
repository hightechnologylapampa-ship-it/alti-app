"use client";

import { useActionState } from "react";
import { redeemReward, type ActionState } from "@/lib/actions";

export function RedeemButton({ rewardId, cost, disabled }: { rewardId: number; cost: number; disabled: boolean }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(redeemReward, null);
  if (state?.ok) {
    return (
      <span className="rounded-xl bg-ok/15 px-3 py-2 text-center text-xs font-semibold text-ok">
        Código<br />
        <span className="font-mono text-base">{state.data?.code}</span>
      </span>
    );
  }
  return (
    <form action={action} className="text-right">
      <input type="hidden" name="reward_id" value={rewardId} />
      <button
        disabled={disabled || pending}
        className="rounded-xl bg-points px-3 py-2 text-sm font-bold text-bg disabled:bg-surface-2 disabled:text-muted"
      >
        {pending ? "…" : `${cost} pts`}
      </button>
      {state && !state.ok && <p className="mt-1 max-w-28 text-[11px] text-danger">{state.message}</p>}
    </form>
  );
}
