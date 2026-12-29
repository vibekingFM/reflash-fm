"use client";

import { CaretDown, DotsThree } from "@phosphor-icons/react";
import type { DeviceOption } from "@/lib/deviceOptions";
import { setMyDevices, useMyDevices } from "@/lib/myDevices";
import { openSynths } from "@/lib/synthSheet";
import { Segments } from "./Choose";
import { DeviceArt } from "./DeviceArt";

/** How many synths the shelf offers, those with the most firmwares. */
const SHOWN = 6;

/**
 * The start page's synth: what the page below is about, and the way to change it. On a phone the one synth with "Change",
 * on a wide screen a shelf of the most wanted. Whoever has one synth is switching; whoever has several goes between them.
 */
export function SynthTiles({ devices, current }: { devices: DeviceOption[]; current: string }) {
  const { devices: mine, ready } = useMyDevices();
  const own = mine.flatMap((k) => devices.find((d) => d.key === k) ?? []);
  const now = devices.find((d) => d.key === current)!;
  const choices = [...devices].sort((a, b) => b.firmwareCount - a.firmwareCount);
  const top = choices.slice(0, SHOWN);
  // One picked elsewhere takes the last place, so the shelf keeps its order and its length.
  const extra = choices.filter((d) => own.includes(d) && !top.includes(d)).slice(0, SHOWN - 1);
  const shown = [...top.slice(0, SHOWN - extra.length), ...extra];
  const pick = (key: string) => setMyDevices(mine.length > 1 ? [key, ...mine.filter((k) => k !== key)] : [key]);
  const item = "flex h-full w-full flex-col items-center rounded-2xl px-2 pt-4 pb-3.5 text-center";

  return (
    <>
      <div className="lg:hidden">
        <button type="button" aria-haspopup="dialog" onClick={openSynths} className="flex w-full items-center gap-4 rounded-2xl bg-raised px-4 py-3.5 text-left sm:max-w-[460px]">
          <span className="flex h-13 w-19 shrink-0 items-center text-accent [&_svg]:max-h-13 [&_svg]:w-full">
            <DeviceArt form={now.form} device={now.key} height={52} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] leading-tight font-normal text-fg-3">Your synth</span>
            <span className="mt-0.5 block text-[18px] leading-tight font-bold tracking-[-0.02em] text-fg">{now.short}</span>
          </span>
          <span className="btn btn-sm pointer-events-none shrink-0">
            Change
            <CaretDown size={12} weight="bold" aria-hidden="true" />
          </span>
        </button>
        {ready && own.length > 1 && (
          <div className="mt-3 overflow-x-auto [scrollbar-width:none]">
            <Segments label="Your synths" value={current} onChange={pick} items={[...own].sort((a, b) => a.label.localeCompare(b.label)).map((d) => ({ value: d.key, label: d.short }))} />
          </div>
        )}
      </div>
      <ul aria-label="Your synth" className="m-0 grid list-none grid-cols-7 gap-1.5 p-0 max-lg:hidden">
        {shown.map((d) => {
          const on = d === now;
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
          <button type="button" aria-haspopup="dialog" onClick={openSynths} className={`${item} bg-transparent text-fg hover:bg-fill`}>
            <span className="flex h-14 items-center justify-center">
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-fill">
                <DotsThree size={24} weight="bold" aria-hidden="true" />
              </span>
            </span>
            <span className="mt-3 text-[15px] leading-tight font-semibold">All synths</span>
            <span className="mt-1 text-[13px] font-normal text-fg-3">{devices.length} to pick from</span>
          </button>
        </li>
      </ul>
    </>
  );
}
