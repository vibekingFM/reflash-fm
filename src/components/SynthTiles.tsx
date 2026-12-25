"use client";

import { CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import { setMyDevices, useMyDevices } from "@/lib/myDevices";
import { DeviceArt } from "./DeviceArt";
import type { DeviceOption } from "./SynthPicker";

/** How many synths the shelf offers, the visitor's own first, then those with the most firmwares. */
const SHOWN = 6;

/**
 * The start page's synth choice, a shelf of drawings: a tap makes it the visitor's synth and the page below shows only
 * what fits it. Whoever has one synth is switching, so the new one takes its place; whoever collected several adds one more.
 */
export function SynthTiles({ devices, current }: { devices: DeviceOption[]; current: string }) {
  const { devices: mine, ready } = useMyDevices();
  const choices = devices.filter((d) => d.choice).sort((a, b) => b.firmwareCount - a.firmwareCount);
  const top = choices.slice(0, SHOWN);
  // One picked elsewhere takes the last place, so the shelf keeps its order and its length.
  const extra = choices.filter((d) => ready && mine.includes(d.key) && !top.includes(d));
  const shown = [...top.slice(0, Math.max(0, SHOWN - extra.length)), ...extra];
  const pick = (key: string) => setMyDevices(mine.length > 1 || mine.includes(key) ? [key, ...mine.filter((k) => k !== key)] : [key]);
  const item = "flex h-full w-full flex-col items-center rounded-2xl px-2 pt-4 pb-3.5 text-center";

  return (
    <ul
      aria-label="Your synth"
      className="relative m-0 grid list-none grid-cols-7 gap-1.5 p-0 max-lg:-mx-4 max-lg:flex max-lg:snap-x max-lg:scroll-px-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:[scrollbar-width:none] max-lg:[&>li]:w-[132px] max-lg:[&>li]:shrink-0 max-lg:[&>li]:snap-start"
    >
      {shown.map((d) => {
        const on = d.key === current;
        return (
          <li key={d.key}>
            <button type="button" aria-pressed={on} onClick={() => pick(d.key)} className={`${item} ${on ? "bg-raised" : "bg-transparent hover:bg-fill"}`}>
              <span className={`flex h-14 items-center transition-colors [&_svg]:h-13 [&_svg]:w-auto [&_svg]:max-w-full ${on ? "text-accent" : "text-fg-2"}`}>
                <DeviceArt form={d.form} device={d.key} height={52} />
              </span>
              <span className={`mt-3 text-[15px] leading-tight ${on ? "font-bold text-fg" : "font-semibold text-fg-2"}`}>{d.short}</span>
              <span className="mt-1 text-[13px] font-normal whitespace-nowrap text-fg-3">{d.firmwareCount} firmwares</span>
            </button>
          </li>
        );
      })}
      <li>
        <Link href="/devices" className={`${item} justify-end text-fg no-underline transition-colors hover:bg-fill`}>
          <span className="flex h-14 items-center justify-center">
            <span className="inline-flex size-11 items-center justify-center rounded-full bg-fill">
              <CaretRight size={18} weight="bold" aria-hidden="true" />
            </span>
          </span>
          <span className="mt-3 text-[15px] leading-tight font-semibold">Another synth</span>
          <span className="mt-1 text-[13px] text-fg-3">{choices.length} in all</span>
        </Link>
      </li>
    </ul>
  );
}
