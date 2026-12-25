"use client";

import { Star } from "@phosphor-icons/react";
import { useState } from "react";

export type Rating = { average: number; count: number };

/**
 * The visitors' rating in a firmware list, and a vote right there (owner's wish, docs/KONZEPT.md): one star with the
 * average, which opens into five when the pointer or the keyboard reaches it, or on a tap. The same vote as on the
 * firmware's own page (src/app/api/rating).
 */
export function RateInline({
  id,
  name,
  rating,
  mine,
  onRated,
}: {
  id: string;
  name: string;
  rating?: Rating;
  mine?: number;
  onRated: (id: string, rating: Rating, mine: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(stars: number) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/rating", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stars }),
    }).catch(() => null);
    setBusy(false);
    const body = res ? await res.json().catch(() => null) : null;
    if (!res?.ok || !body) return setError(body?.error ?? "Not saved. Try again in a minute.");
    onRated(id, { average: body.average, count: body.count }, body.mine ?? stars);
    setOpen(false);
  }

  const button = "inline-flex items-center rounded-md! border-0! bg-transparent! p-0! text-[14px]! disabled:opacity-50";
  return (
    <span
      className="relative z-10 inline-flex min-h-7 flex-wrap items-center gap-x-1.5 text-fg-2"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        setOpen(false);
        setHover(0);
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      {open ? (
        <span role="radiogroup" aria-label={`Rate ${name}`} className="-ml-1 inline-flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={mine === n}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              title={mine ? `You gave ${mine}. Click to change.` : `Rate ${name}: ${n} of 5`}
              disabled={busy}
              autoFocus={n === 1}
              onMouseEnter={() => setHover(n)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover(n)}
              onClick={() => send(n)}
              className={`${button} size-7 justify-center text-accent!`}
            >
              <Star size={17} weight={n <= (hover || mine || 0) ? "fill" : "regular"} aria-hidden="true" />
            </button>
          ))}
        </span>
      ) : (
        <button type="button" onClick={() => setOpen(true)} aria-label={rating?.count ? `Rated ${rating.average.toFixed(1)} of 5. Rate ${name}` : `Rate ${name}`} className={`${button} h-7 gap-1.5 text-fg-2!`}>
          <Star size={16} weight={rating?.count ? "fill" : "regular"} aria-hidden="true" className={rating?.count ? "text-accent" : "text-fg-3"} />
          {rating?.count ? (
            <span>
              <span className="font-semibold text-fg">{rating.average.toFixed(1)}</span> ({rating.count})
            </span>
          ) : (
            "Rate it"
          )}
        </button>
      )}
      {error && (
        <span role="alert" className="w-full text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
