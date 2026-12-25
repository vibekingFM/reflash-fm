import { Star } from "@phosphor-icons/react/dist/ssr";
import type { Rating } from "@/lib/rating";

/** Visitors' stars in short, "★ 4.7 (3)". Nothing where nobody has voted yet. */
export function RatingBadge({ r, className = "" }: { r?: Rating; className?: string }) {
  if (!r?.count) return null;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap tabular-nums ${className}`} title={`${r.average.toFixed(1)} of 5 from ${r.count} visitor${r.count === 1 ? "" : "s"}`}>
      <Star size={12} weight="fill" aria-hidden="true" className="text-star" />
      <span className="font-semibold text-fg">{r.average.toFixed(1)}</span>
      <span>({r.count})</span>
    </span>
  );
}
