"use client";

import { Heart } from "@phosphor-icons/react";
import { toggleHeart, useHearts } from "@/lib/hearts";

/** The heart beside a firmware page's buttons: keeps it in "My hearts", in this browser only (src/lib/hearts.ts). */
export function HeartToggle({ id, name }: { id: string; name: string }) {
  const { hearts, ready } = useHearts();
  const on = ready && hearts.includes(id);
  return (
    <button
      type="button"
      onClick={() => toggleHeart(id)}
      aria-pressed={on}
      aria-label={`Keep ${name} in My hearts`}
      title={on ? "In My hearts. Click to remove" : "Keep in My hearts, to find it again"}
      className="btn btn-lg btn-icon shrink-0"
    >
      <Heart size={21} weight={on ? "fill" : "regular"} aria-hidden="true" />
    </button>
  );
}
