"use client";

import { useOptimistic, useTransition } from "react";
import { ThumbsUp } from "lucide-react";
import { toggleLike } from "@/lib/actions";

export function LikeButton({ postId, likes }: { postId: number; likes: number }) {
  const [optimistic, bump] = useOptimistic(likes, (n: number) => n + 1);
  const [, start] = useTransition();
  return (
    <button
      onClick={() =>
        start(async () => {
          bump(null);
          await toggleLike(postId);
        })
      }
      className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-xs text-muted active:scale-95"
    >
      <ThumbsUp className="size-3.5" /> Útil · {optimistic}
    </button>
  );
}
