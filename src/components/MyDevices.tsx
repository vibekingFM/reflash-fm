"use client";

import { Check, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import type { Form } from "@/lib/catalog";
import { toggleMyDevice, useMyDevices } from "@/lib/myDevices";
import { DeviceArt } from "./DeviceArt";

export type DeviceChoice = {
  key: string; // "brand/device"
  brand: string;
  name: string;
  form: Form;
  firmwareCount: number;
  toolCount: number;
};

/** Add to / remove from "My synths" for one device; used on tiles and on the device page. */
export function OwnToggle({ deviceKey, label, compact = false }: { deviceKey: string; label: string; compact?: boolean }) {
  const { devices, ready } = useMyDevices();
  const own = devices.includes(deviceKey);
  return (
    <button
      type="button"
      aria-pressed={own}
      disabled={!ready}
      onClick={() => toggleMyDevice(deviceKey)}
      title={own ? `Remove ${label} from My synths` : `Add ${label} to My synths`}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border text-sm font-medium transition-colors active:scale-[0.97] disabled:opacity-0 ${
        compact ? "size-11 justify-center" : "h-10 px-4"
      } ${own ? "border-accent bg-accent text-on-accent" : "border-line-strong bg-surface text-fg-2 hover:border-accent hover:text-accent-ink"}`}
    >
      {/* big enough to hit with a thumb (owner: "viel zu klein") */}
      {own ? <Check size={compact ? 24 : 18} weight="bold" aria-hidden="true" /> : <Plus size={compact ? 24 : 18} weight="bold" aria-hidden="true" />}
      {compact ? <span className="sr-only">{own ? `${label} is in My synths, remove it` : `Add ${label} to My synths`}</span> : own ? "In My synths" : "Add to My synths"}
    </button>
  );
}

export function DeviceGrid({ choices }: { choices: DeviceChoice[] }) {
  return (
    <ul className="mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {choices.map((d) => (
        <li key={d.key} className="relative">
          <Link
            href={`/${d.key}`}
            className="flex h-full flex-col rounded-2xl border border-line bg-surface p-3 pr-14 text-fg-2 no-underline transition-colors hover:border-accent"
          >
            <span className="mb-2 block text-fg-2">
              <DeviceArt form={d.form} device={d.key} height={44} />
            </span>
            <span className="text-xs text-fg-3">{d.brand}</span>
            <span className="text-sm font-semibold leading-snug text-fg">{d.name}</span>
            <span className="mt-1 text-xs">
              {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
              {d.toolCount > 0 ? `, ${d.toolCount} tool${d.toolCount === 1 ? "" : "s"}` : ""}
            </span>
          </Link>
          <span className="absolute top-2 right-2">
            <OwnToggle deviceKey={d.key} label={`${d.brand} ${d.name}`} compact />
          </span>
        </li>
      ))}
    </ul>
  );
}
