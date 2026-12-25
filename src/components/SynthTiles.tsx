"use client";

import { CaretRight, Check } from "@phosphor-icons/react";
import Link from "next/link";
import { setMyDevices, useMyDevices } from "@/lib/myDevices";
import { DeviceArt } from "./DeviceArt";
import type { DeviceOption } from "./SynthPicker";

/** How many synths the row offers, the visitor's own first, then those with the most firmwares. */
const SHOWN = 6;

/**
 * The start page's synth choice, on the stage: a tap makes it the visitor's synth and the page below shows only what fits
 * it. Whoever has one synth is switching, so the new one takes its place; whoever collected several adds one more.
 */
export function SynthTiles({ devices, current }: { devices: DeviceOption[]; current: string }) {
  const { devices: mine, ready } = useMyDevices();
  const choices = devices.filter((d) => d.choice).sort((a, b) => b.firmwareCount - a.firmwareCount);
  const top = choices.slice(0, SHOWN);
  // One picked elsewhere takes the last place, so the row keeps its order and its length.
  const extra = choices.filter((d) => ready && mine.includes(d.key) && !top.includes(d));
  const shown = [...top.slice(0, Math.max(0, SHOWN - extra.length)), ...extra];
  const pick = (key: string) => setMyDevices(mine.length > 1 || mine.includes(key) ? [key, ...mine.filter((k) => k !== key)] : [key]);

  return (
    <ul
      aria-label="Your synth"
      className="relative m-0 grid list-none grid-cols-4 gap-2.5 p-0 lg:grid-cols-7 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:scroll-px-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&>li]:w-[136px] max-sm:[&>li]:shrink-0 max-sm:[&>li]:snap-start"
    >
      {shown.map((d) => {
        const on = d.key === current;
        const own = on && ready && mine.includes(d.key);
        return (
          <li key={d.key}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => pick(d.key)}
              className={`relative flex h-full w-full flex-col items-start rounded-xl! px-3.5! pt-3! pb-2.5! text-left transition-colors ${on ? "border-accent! bg-accent-bg! text-accent-ink!" : "border-line! bg-white/4! text-fg-2! hover:border-line-strong! hover:bg-white/9!"}`}
            >
              <span className="flex h-11 items-center [&_svg]:h-10.5 [&_svg]:w-auto [&_svg]:max-w-full">
                <DeviceArt form={d.form} device={d.key} height={42} />
              </span>
              <span className="mt-2 text-[15px] leading-tight font-bold text-fg">{d.short}</span>
              <span className={`mt-0.5 text-[13px] whitespace-nowrap ${on ? "text-fg-2" : "text-fg-3"}`}>{d.firmwareCount} firmwares</span>
              {own && <Check size={17} weight="bold" aria-hidden="true" className="absolute top-2.5 right-2.5" />}
            </button>
          </li>
        );
      })}
      <li>
        <Link href="/devices" className="flex h-full flex-col justify-end rounded-xl border border-dashed border-line-strong px-3.5 pt-3 pb-2.5 text-fg no-underline hover:bg-white/9">
          <span className="inline-flex items-center gap-1 text-[15px] leading-tight font-bold">
            Another synth
            <CaretRight size={14} weight="bold" aria-hidden="true" />
          </span>
          <span className="mt-0.5 text-[13px] text-fg-3">{choices.length} in all</span>
        </Link>
      </li>
    </ul>
  );
}
