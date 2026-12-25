"use client";

import { useState, useSyncExternalStore } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { groupName } from "@/lib/categories";
import { useMyDevices } from "@/lib/myDevices";
import { useRatings } from "@/lib/useRatings";
import { FilterChips } from "./FirmwareFilters";
import { FirmwareTile, TILE_GRID } from "./FirmwareTile";
import { RatingBadge } from "./RatingBadge";

/** Tiles shown before "Show all". */
const PAGE = 40;

// The synth stands in the address (/play#m-vave-smk-37), so links and Back find it again.
const onHash = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};
const anchor = (key: string) => key.replace("/", "-");

/** Everything the browser player can run, one synth at a time (the visitor's own first), by kind. A tile starts it. */
export function PlayGrid({ synths }: { synths: { key: string; name: string; cards: FirmwareCard[] }[] }) {
  const { devices } = useMyDevices();
  const { ratings } = useRatings();
  const hash = useSyncExternalStore(onHash, () => location.hash.slice(1), () => "");
  const [kind, setKind] = useState("");
  const [all, setAll] = useState(false);
  const synth = synths.find((s) => anchor(s.key) === hash) ?? synths.find((s) => devices.includes(s.key)) ?? synths[0];
  const per = new Map<string, number>();
  for (const c of synth.cards) per.set(c.category, (per.get(c.category) ?? 0) + 1);
  const options = [
    { key: "", label: "All", count: synth.cards.length },
    // Effects have no button of their own anywhere (owner: it says too little); they stay under All.
    ...[...per].filter(([key]) => key !== "Effects").sort((a, b) => Number(a[0] === "Other") - Number(b[0] === "Other") || b[1] - a[1]).map(([key, count]) => ({ key, label: groupName(key), count })),
  ];
  const list = synth.cards.filter((c) => !kind || c.category === kind);
  const shown = all ? list : list.slice(0, PAGE);
  return (
    <section aria-label="Firmwares to play" className="mt-6">
      <div role="group" aria-label="Synth" className="mb-3.5 inline-flex rounded-[10px] bg-raised p-1 shadow-card">
        {synths.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={s === synth}
            onClick={() => {
              location.replace(`#${anchor(s.key)}`);
              setKind("");
              setAll(false);
            }}
            className={`h-10 rounded-[7px]! border-0! px-4! text-[15px]! ${s === synth ? "bg-accent-bg! font-semibold text-accent-ink!" : "bg-transparent! text-fg-2! hover:text-fg!"}`}
          >
            {s.name} <span className="ml-1 text-[13px] font-normal tabular-nums">{s.cards.length}</span>
          </button>
        ))}
      </div>
      <FilterChips
        options={options}
        value={kind}
        onPick={(k) => {
          setKind(k);
          setAll(false);
        }}
      />
      <ul className={`${TILE_GRID} mt-4!`}>
        {shown.map((c) => (
          <li key={c.id} className="min-w-0">
            <FirmwareTile c={c} plays meta={<RatingBadge r={ratings[c.id]} />} />
          </li>
        ))}
      </ul>
      {list.length > shown.length && (
        <button type="button" onClick={() => setAll(true)} className="mt-4 h-12 w-full rounded-[10px]! border-line-strong! bg-raised! text-[15px]! font-semibold hover:border-fg-3!">
          Show all {list.length}
        </button>
      )}
    </section>
  );
}
