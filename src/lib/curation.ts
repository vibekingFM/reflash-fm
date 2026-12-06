import data from "@/data/curation.json";

/**
 * The owner's picks, edited on /admin and saved to src/data/curation.json in the repository.
 * Plain data, used on the server and in the browser.
 */
export type CuratedFeature = {
  /** Catalog id of the firmware. */
  id: string;
  /** Small line above the headline, e.g. "Brand new · Akai MPC Sample". */
  kicker: string;
  /** The short article, one string per paragraph. */
  article: string[];
  /** Last day (YYYY-MM-DD) it stays on the start page; empty for no end. */
  until: string;
};

export type HiddenEntry = {
  id: string;
  /** Why it was taken off the site, for the owner. */
  reason: string;
  /** Day it was hidden (YYYY-MM-DD). */
  at: string;
};

/** Quality tiers (set by the import, see scripts/quality.mjs). */
export type Tier = "top" | "normal" | "experiment" | "outdated";
export const TIERS: Tier[] = ["top", "normal", "experiment", "outdated"];

/** The owner checked an entry on /admin and set its tier; this wins over the automatic one. */
export type TierEntry = { id: string; tier: Tier; at: string };

export type Curation = { features: CuratedFeature[]; hidden: HiddenEntry[]; tiers: TierEntry[] };

const raw = data as Partial<Curation>;
export const curation: Curation = { features: raw.features ?? [], hidden: raw.hidden ?? [], tiers: raw.tiers ?? [] };
export const hiddenIds = new Set(curation.hidden.map((h) => h.id));
export const tierOverrides = new Map(curation.tiers.map((t) => [t.id, t.tier]));

/** Features still running on the given day, in the owner's order. */
export function activeFeatures(now: number) {
  return curation.features.filter((f) => !f.until || now <= Date.parse(f.until) + 86_400_000);
}
