"use client";

import { Star } from "@phosphor-icons/react";
import { useState } from "react";

export type Rating = { average: number; count: number };

/**
 * Star rating right in the firmware list (owner's wish, docs/KONZEPT.md): shows the visitors' average
 * and takes a vote with one click, the same vote as on the firmware's own page (src/app/api/rating).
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
  }

  const average = rating?.count ? rating.average : 0;
  const shown = hover || mine || Math.round(average);
  const yours = Boolean(hover || mine);
  return (
    <span className="relative z-10 inline-flex flex-wrap items-center gap-x-1.5 font-sans text-sm text-fg">
      <span role="radiogroup" aria-label={`Rate ${name}`} className="-my-1 -ml-1 inline-flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={mine === n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            title={mine ? `You gave ${mine}. Click to change.` : `Rate ${name}: ${n} of 5`}
            disabled={busy}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => send(n)}
            className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 transition-transform hover:scale-110 disabled:opacity-50 ${yours ? "text-accent" : "text-accent-ink"}`}
          >
            <Star size={17} weight={n <= shown ? "fill" : "regular"} className={n <= shown ? "" : "text-fg-3"} aria-hidden="true" />
          </button>
        ))}
      </span>
      {rating?.count ? (
        <span title={`Rated ${rating.average.toFixed(1)} of 5 by ${rating.count} visitor${rating.count === 1 ? "" : "s"}`}>
          <span className="font-semibold">{rating.average.toFixed(1)}</span> <span className="text-fg-3">({rating.count})</span>
        </span>
      ) : (
        <span className="text-fg-3">Rate it</span>
      )}
      {mine ? <span className="text-fg-3">· you {mine}</span> : null}
      {error && (
        <span role="alert" className="w-full text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
