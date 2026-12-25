"use client";

import { Check, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import type { Form } from "@/lib/catalog";
import { toggleMyDevice, useMyDevices } from "@/lib/myDevices";
import { DeviceArt } from "./DeviceArt";

/** Add to / remove from "My synths" for one device; as a round button on tiles, in words on the device page. */
export function OwnToggle({ deviceKey, label, compact = false }: { deviceKey: string; label: string; compact?: boolean }) {
  const { devices, ready } = useMyDevices();
  const own = devices.includes(deviceKey);
  const Icon = own ? Check : Plus;
  return (
    <button
      type="button"
      aria-pressed={own}
      disabled={!ready}
      onClick={() => toggleMyDevice(deviceKey)}
      title={own ? `Remove ${label} from My synths` : `Add ${label} to My synths`}
      className={`btn disabled:opacity-0 ${compact ? "btn-icon" : ""}`}
    >
      {/* big enough to hit with a thumb (owner: "viel zu klein") */}
      <Icon size={compact ? 19 : 17} weight="bold" aria-hidden="true" />
      {compact ? <span className="sr-only">{own ? `${label} is in My synths, remove it` : `Add ${label} to My synths`}</span> : own ? "In My synths" : "Add to My synths"}
    </button>
  );
}

export type DeviceChoice = { key: string; label: string; name: string; form: Form; firmwareCount: number; toolCount?: number };

/**
 * One synth: the tile opens its list, the plus keeps it in "My synths". Two separate actions (owner: with one click doing
 * both, nobody knew how to add a synth or when the list would open, docs/KONZEPT.md).
 */
export function DeviceTile({ d }: { d: DeviceChoice }) {
  return (
    <div className="relative h-full">
      <Link href={`/${d.key}`} className="tile group flex h-full flex-col p-5 text-fg no-underline max-sm:p-4">
        <span className="flex h-[142px] items-end justify-center text-fg-2 max-sm:h-[108px] [&_svg]:h-auto [&_svg]:max-h-[84px] [&_svg]:w-auto [&_svg]:max-w-full max-sm:[&_svg]:max-h-[56px]">
          <DeviceArt form={d.form} device={d.key} height={84} />
        </span>
        <span className="mt-auto pt-6 text-[18px] max-sm:pt-5 leading-tight font-semibold tracking-[-0.02em] max-sm:text-[16px]">{d.name}</span>
        <span className="mt-1 text-[14px] text-fg-3 max-sm:text-[13px]">
          {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
          {d.toolCount ? `, ${d.toolCount} tool${d.toolCount === 1 ? "" : "s"}` : ""}
        </span>
      </Link>
      <span className="absolute top-3 right-3 max-sm:top-2 max-sm:right-2">
        <OwnToggle deviceKey={d.key} label={d.label} compact />
      </span>
    </div>
  );
}

export function DeviceGrid({ choices }: { choices: DeviceChoice[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {choices.map((d) => (
        <li key={d.key} className="min-w-0">
          <DeviceTile d={d} />
        </li>
      ))}
    </ul>
  );
}
