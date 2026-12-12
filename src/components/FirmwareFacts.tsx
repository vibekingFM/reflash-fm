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

/** A firmware's lead sentence and its facts, each under its fixed icon and label (src/lib/facts.ts). */
export function FirmwareFacts({ lead, facts }: { lead: string; facts: Fact[] }) {
  return (
    <div className="mt-4 max-w-[64ch]">
      <p className="m-0 text-lg leading-relaxed text-fg">{lead}</p>
      <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
        {facts.map(([kind, text], i) => {
          const Icon = ICON[kind];
          const warn = kind === "note";
          return (
            <li key={i} className="grid grid-cols-[22px_minmax(0,1fr)] gap-3 text-[15px] leading-snug text-fg-2">
              <Icon size={20} className={warn ? "mt-px text-[#a86a12]" : "mt-px text-accent"} aria-hidden />
              <span>
                <span className="font-semibold text-fg">{FACT_LABEL[kind]}</span> {text}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
