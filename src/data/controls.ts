import makers from "@/data/controls/makers.json";
import own from "@/data/controls/own.json";
import type { SourcedSheet } from "@/lib/controls";

/**
 * What each control does, per firmware (format: src/lib/controls.ts).
 *   makers.json  controls.json files from the makers' repositories, written by the daily import. Never edit by hand.
 *   own.json     written by us from the maker's own manual, in short words, with the link to it.
 * The maker's own file wins.
 */
export function controlsFor(id: string): SourcedSheet | undefined {
  const maker = (makers as unknown as Record<string, SourcedSheet>)[id];
  return maker ?? (own as unknown as Record<string, SourcedSheet>)[id];
}
