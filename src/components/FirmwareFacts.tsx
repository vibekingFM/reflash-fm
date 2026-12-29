import { Desktop, GameController, GitFork, HandTap, ListChecks, Monitor, Plugs, Rows, SlidersHorizontal, Warning, Waveform } from "@phosphor-icons/react/dist/ssr";
import type { ComponentType } from "react";
import { FACT_LABEL, type Fact, type FactKind } from "@/lib/facts";

const ICON: Record<FactKind, ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>> = {
  sound: Waveform,
  tracks: Rows,
  play: HandTap,
  effects: SlidersHorizontal,
  game: GameController,
  screen: Monitor,
  features: ListChecks,
  connect: Plugs,
  runs: Desktop,
  base: GitFork,
  note: Warning,
};

/** What a firmware does, each fact on its own card (on a phone: one card with lines) under its fixed icon and label (src/lib/facts.ts). */
export function FirmwareFacts({ facts }: { facts: Fact[] }) {
  return (
    <ul className="m-0 grid list-none p-0 max-sm:rounded-[20px] max-sm:bg-raised max-sm:px-5 max-sm:py-1 sm:grid-cols-2 sm:gap-3">
      {facts.map(([kind, text], i) => {
        const Icon = ICON[kind];
        // an odd one takes the whole row, at the end
        const alone = facts.length % 2 === 1 && i === facts.length - 1;
        return (
          <li key={i} className={`grid grid-cols-[24px_minmax(0,1fr)] gap-x-3.5 border-line py-4 max-sm:not-first:border-t sm:rounded-[20px] sm:bg-raised sm:p-5 ${alone ? "sm:col-span-2" : ""}`}>
            <Icon size={24} className={kind === "note" ? "text-warn" : "text-accent"} aria-hidden />
            <div className="min-w-0">
              <h3 className="m-0 text-[17px] leading-6 font-semibold tracking-[-0.015em]">{FACT_LABEL[kind]}</h3>
              {parts(text).map((part) => (
                <p key={part} className="m-0 mt-1 max-w-[60ch] text-[15px] leading-[1.45] text-pretty text-fg-2">
                  {part}
                </p>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** A fact is written as one line; its halves (split by a semicolon) read better as two. */
const parts = (text: string) => text.split(/;\s+/).map((p) => p[0].toUpperCase() + p.slice(1));
