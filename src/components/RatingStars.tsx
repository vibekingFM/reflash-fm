"use client";

import { Star } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { keep, recall } from "@/lib/remembered";

type State = { average: number; count: number; mine: number | null };

/** Keeps this firmware's numbers and this browser's own stars for the next visit. */
function remember(id: string, s: State) {
  keep("ratings", { ...recall<Record<string, unknown>>("ratings"), [id]: { average: s.average, count: s.count } });
  const mine = recall<Record<string, number>>("my-ratings") ?? {};
  if (s.mine) mine[id] = s.mine;
  else delete mine[id];
  keep("my-ratings", mine);
}

/**
 * Visitors rate a firmware with 1 to 5 stars, no account needed (see src/app/api/rating). The stars
 * are there at once, with the last numbers this browser saw; they hide only if ratings are off, so
 * the page never offers a broken button.
 */
export function RatingStars({ id, name }: { id: string; name: string }) {
  const [state, setState] = useState<State | null>({ average: 0, count: 0, mine: null });
  const [loaded, setLoaded] = useState(false);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => {
      const all = recall<Record<string, { average: number; count: number }>>("ratings")?.[id];
      const mine = recall<Record<string, number>>("my-ratings")?.[id] ?? null;
      if (live && (all || mine)) setState({ average: all?.average ?? 0, count: all?.count ?? 0, mine });
    });
    fetch(`/api/rating?id=${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((s: State | null) => {
        if (!live) return;
        setState(s);
        setLoaded(true);
        if (s) remember(id, s);
      })
      .catch(() => live && setState(null));
    return () => {
      live = false;
    };
  }, [id]);

  if (!state) return null;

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
    if (!res?.ok || !body) return setError(body?.error ?? "Your rating could not be saved. Try again in a minute.");
    setState(body as State);
    remember(id, body as State);
    setThanks(true);
  }

  const shown = hover || state.average || state.mine || 0;
  return (
    <div id="rating" className="mt-5 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-fg-2">
      <span role="radiogroup" aria-label={`Rate ${name}`} className="-ml-1 flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={state.mine === n}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            title={state.mine ? `You gave ${state.mine}. Click to change.` : `Give ${n} of 5`}
            disabled={busy}
            onMouseEnter={() => setHover(n)}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => send(n)}
            className="relative inline-flex size-8 cursor-pointer items-center justify-center rounded-md bg-transparent p-0 text-star active:scale-85"
          >
            <Star size={22} weight="fill" aria-hidden="true" className="opacity-18" />
            {/* the average, or the stars being given: each one filled as far as it counts */}
            <span aria-hidden="true" className="absolute inset-y-0 left-[5px] flex items-center overflow-hidden" style={{ width: 22 * Math.min(1, Math.max(0, shown - n + 1)) }}>
              <Star size={22} weight="fill" className="shrink-0" />
            </span>
          </button>
        ))}
      </span>
      <span aria-live="polite">
        {thanks && state.mine ? (
          <>Thanks! You gave {state.mine}.</>
        ) : state.count > 0 ? (
          <>
            <span className="font-semibold text-fg">{state.average.toFixed(1)}</span> from {state.count} visitor{state.count === 1 ? "" : "s"}
            {state.mine ? <span className="text-fg-3"> · you gave {state.mine}</span> : ""}
          </>
        ) : (
          loaded && "Not rated yet. Give it the first stars."
        )}
      </span>
      {error && (
        <p role="alert" className="m-0 w-full text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
