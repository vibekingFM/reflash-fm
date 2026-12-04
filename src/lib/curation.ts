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

export type Curation = { features: CuratedFeature[]; hidden: HiddenEntry[] };

export const curation = data as Curation;
export const hiddenIds = new Set(curation.hidden.map((h) => h.id));

/** Features still running on the given day, in the owner's order. */
export function activeFeatures(now: number) {
  return curation.features.filter((f) => !f.until || now <= Date.parse(f.until) + 86_400_000);
}
