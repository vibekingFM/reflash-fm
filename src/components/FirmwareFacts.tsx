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

/** What a firmware does, each fact under its fixed icon and label (src/lib/facts.ts). */
export function FirmwareFacts({ facts }: { facts: Fact[] }) {
  return (
      <ul className="m-0 grid max-w-[64ch] list-none gap-3.5 p-0">
        {facts.map(([kind, text], i) => {
          const Icon = ICON[kind];
          const warn = kind === "note";
          return (
            <li key={i} className="grid grid-cols-[22px_minmax(0,1fr)] gap-3 text-[15px] leading-snug text-fg-2 @md:text-[16px]">
              <Icon size={20} className={warn ? "mt-px text-warn" : "mt-px text-accent"} aria-hidden />
              <span>
                <span className="font-semibold text-fg">{FACT_LABEL[kind]}</span> {text}
              </span>
            </li>
          );
        })}
      </ul>
  );
}
