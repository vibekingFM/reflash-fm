"use client";

import { CaretDown, PianoKeys } from "@phosphor-icons/react";
import type { DeviceOption } from "@/lib/deviceOptions";
import { useMyDevices } from "@/lib/myDevices";
import { openSynths } from "@/lib/synthSheet";

/** The visitor's synth in the header (kept in this browser). A press opens the list to pick another. */
export function MyGear({ devices }: { devices: DeviceOption[] }) {
  const { devices: mine, ready } = useMyDevices();
  const own = mine.flatMap((k) => devices.find((d) => d.key === k) ?? []);
  return (
    <button type="button" aria-haspopup="dialog" onClick={openSynths} className={`btn btn-sm min-w-0 shrink-0 gap-1.5 px-3.5 max-sm:shrink ${ready ? "" : "opacity-0"} ${own.length ? "bg-accent-bg text-accent-ink" : ""}`}>
      <PianoKeys size={17} aria-hidden="true" className="shrink-0 max-[360px]:hidden" />
      <span className="max-w-32 truncate">
        {own.length ? (
          <>
            <span className="sr-only">Your synth: </span>
            {own[0].short}
          </>
        ) : (
          <>
            <span className="max-sm:hidden">Pick your synth</span>
            <span className="sm:hidden">Your synth</span>
          </>
        )}
      </span>
      {own.length > 1 && <span className="font-normal">+{own.length - 1}</span>}
      <CaretDown size={12} weight="bold" aria-hidden="true" className="shrink-0 opacity-70" />
    </button>
  );
}
