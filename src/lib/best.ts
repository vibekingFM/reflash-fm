import type { FirmwareCard } from "./catalog";

export const deviceOf = (c: Pick<FirmwareCard, "id">) => c.id.split("/").slice(0, 2).join("/");
export const isFinished = (c: FirmwareCard) => c.tier === "top" || c.tier === "normal";

/**
 * The order of "Popular": "Recommended" first, then the editor's stars, then the GitHub stars of the last 14 days (owner,
 * 2026-12-07: the oldest projects have the most stars only because they came first), then all stars and the better picture.
 */
export const byBest = (a: FirmwareCard, b: FirmwareCard) =>
  Number(b.tier === "top") - Number(a.tier === "top") ||
  (b.editor ?? 0) - (a.editor ?? 0) ||
  (b.recentStars ?? 0) - (a.recentStars ?? 0) ||
  (b.stars ?? 0) - (a.stars ?? 0) ||
  Number(b.picture === "good") - Number(a.picture === "good");

/** "Tessera" and "Tessera (Melodee Tess)" are the same project twice: show it once. */
const stem = (c: FirmwareCard) => c.name.split(/[ (]/)[0].toLowerCase();

/** The first n cards in the given order, leaving out projects already taken. */
export function take(list: FirmwareCard[], n: number, seen: Set<string>) {
  const out: FirmwareCard[] = [];
  for (const c of list) {
    if (out.length >= n) break;
    if (seen.has(stem(c))) continue;
    out.push(c);
    seen.add(stem(c));
  }
  return out;
}

/** What leads a synth's "Popular": finished work with a good picture, the owner's picks first, then whatever there is. */
export function popular(scope: FirmwareCard[], picks: string[], n: number, seen: Set<string>) {
  const finished = scope.filter(isFinished).sort(byBest);
  return take([...picks.flatMap((id) => scope.filter((c) => c.id === id)), ...finished.filter((c) => c.picture === "good"), ...finished, ...[...scope].sort(byBest)], n, seen);
}
