// The firmware page's text as a lead sentence and sorted facts (owner, 2026-12-12: "kurze Fakten mit Unterpunkten
// sortiert mit passenden Icons"). Written by hand in src/data/descriptions.json next to the older running text
// (`long`), which stays as the fallback. The kinds are fixed and always shown in this order, so firmwares compare
// at a glance; a firmware lists only the kinds it has something to say about. Rules: docs/BESCHREIBUNGEN.md.

export const FACT_KINDS = ["sound", "tracks", "play", "effects", "game", "screen", "features", "connect", "runs", "base", "note"] as const;
export type FactKind = (typeof FACT_KINDS)[number];
export type Fact = [FactKind, string];

export const FACT_LABEL: Record<FactKind, string> = {
  sound: "Sound",
  tracks: "Tracks",
  play: "Playing",
  effects: "Effects",
  game: "Game",
  screen: "Screen",
  features: "Features",
  connect: "Connects",
  runs: "Runs on",
  base: "Built on",
  note: "Note",
};

/** The facts in the fixed order, unknown kinds dropped (a typo in the data must not break a page). */
export function sortedFacts(facts: unknown): Fact[] {
  if (!Array.isArray(facts)) return [];
  const ok = facts.filter(
    (x): x is Fact => Array.isArray(x) && x.length === 2 && (FACT_KINDS as readonly string[]).includes(x[0]) && typeof x[1] === "string" && x[1].trim() !== "",
  );
  return ok.sort((a, b) => FACT_KINDS.indexOf(a[0]) - FACT_KINDS.indexOf(b[0]));
}
