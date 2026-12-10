"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import type { ActionState } from "@/lib/actions";

export function SubmitButton({
  children,
  className = "",
  variant = "primary",
}: {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl font-bold transition ${variant === "primary" ? "bg-brand text-bg" : "border border-line bg-surface-2 text-ink"} active:scale-[0.98] disabled:opacity-60 ${className}`}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state?.message) return null;
  return (
    <p role="status" className={`mt-3 text-sm ${state.ok ? "text-ok" : "text-danger"}`}>
      {state.message}
    </p>
  );
}

export const inputCls =
  "h-12 w-full rounded-xl border border-line bg-surface-2 px-4 text-base text-ink placeholder:text-muted/70 outline-none focus:border-brand";
