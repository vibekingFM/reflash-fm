import type { ReactNode } from "react";
import type { DeviceOption } from "@/lib/deviceOptions";
import { DeviceArt } from "./DeviceArt";

/** All synths at a glance, under their makers: M-VAVE first (the most searched), then the maker with the most firmwares. */
export function SynthGroups({ devices, row, className = "", heading = "" }: { devices: DeviceOption[]; row: (d: DeviceOption) => ReactNode; className?: string; heading?: string }) {
  const makers = new Map<string, DeviceOption[]>();
  for (const d of devices) makers.set(d.brand, [...(makers.get(d.brand) ?? []), d]);
  const total = (list: DeviceOption[]) => list.reduce((n, d) => n + d.firmwareCount, 0);
  const sorted = [...makers].sort((a, b) => Number(b[0] === "M-VAVE") - Number(a[0] === "M-VAVE") || total(b[1]) - total(a[1]));
  return (
    <div className={className}>
      {sorted.map(([maker, list]) => (
        <section key={maker} aria-label={maker} className="break-inside-avoid pb-6">
          <h2 className={`m-0 text-[14px] leading-none font-semibold text-fg-3 ${heading}`}>{maker}</h2>
          <ul className="m-0 list-none p-0">
            {list.map((d) => (
              <li key={d.key}>{row(d)}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** One synth in that list: its drawing, its name, how many firmwares there are, and at the end what a press does. */
export function SynthRow({ d, end }: { d: DeviceOption; end?: ReactNode }) {
  return (
    <>
      <span className="flex h-9 w-14 shrink-0 items-center justify-center text-fg-2 [&_svg]:max-h-9 [&_svg]:w-full">
        <DeviceArt form={d.form} device={d.key} height={36} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[16px] leading-tight font-semibold tracking-[-0.012em] text-fg">{d.short}</span>
        <span className="mt-0.5 block text-[13px] leading-tight font-normal text-fg-3">
          {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
        </span>
      </span>
      {end}
    </>
  );
}

export const SYNTH_ROW = "flex min-h-15 w-full items-center gap-3.5 rounded-xl px-2.5 py-2 no-underline transition-colors";
