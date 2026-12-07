"use client";

import { Check, PencilSimple, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { FirmwareCard, Form } from "@/lib/catalog";
import { setMyDevices, toggleMyDevice, useMyDevices } from "@/lib/myDevices";
import { DeviceArt } from "./DeviceArt";
import { FirmwareBrowser } from "./FirmwareBrowser";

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

/**
 * Start page core: without a choice, a device grid to tick what you own; with one, the firmware for
 * exactly those devices, and the grid below to change it.
 */
export function MyDevices({ choices, cards, deviceTotal }: { choices: DeviceChoice[]; cards: FirmwareCard[]; deviceTotal: number }) {
  const { devices, ready } = useMyDevices();
  const [showAll, setShowAll] = useState(false);
  const mine = useMemo(() => choices.filter((c) => devices.includes(c.key)), [choices, devices]);
  const myCards = useMemo(
    () => cards.filter((c) => devices.some((k) => c.id.startsWith(`${k}/`))),
    [cards, devices],
  );
  const top = choices.slice(0, 12);
  // Devices the visitor owns stay visible in the grid even when they are not among the top twelve.
  const grid = showAll ? choices : [...top, ...mine.filter((m) => !top.some((t) => t.key === m.key))];

  return (
    <>
      {ready && mine.length > 0 && (
        <section aria-labelledby="mine-h" className="mt-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 id="mine-h" className="m-0 text-2xl font-semibold tracking-tight">
              For your {mine.length === 1 ? mine[0].name : "devices"}
            </h2>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {mine.map((d) => (
                <li key={d.key}>
                  <Link href={`/${d.key}`} className="inline-flex h-8 items-center rounded-full bg-accent-bg px-3 text-sm font-medium text-accent-ink no-underline">
                    {d.brand} {d.name}
                  </Link>
                </li>
              ))}
            </ul>
            <a href="#devices-h" className="ml-auto inline-flex items-center gap-1.5 text-sm text-fg-2">
              <PencilSimple size={16} aria-hidden="true" />
              Change devices
            </a>
          </div>
          <FirmwareBrowser cards={myCards} showDevice={mine.length > 1} />
        </section>
      )}

      <section aria-labelledby="devices-h" className="mt-12 scroll-mt-6">
        <h2 id="devices-h" className="m-0 text-2xl font-semibold tracking-tight">
          {ready && mine.length > 0 ? "My synths" : "Which synths do you have?"}
        </h2>
        <p className="mt-2 max-w-[65ch] text-fg-2">
          Tick them with <Plus size={14} weight="bold" className="inline align-[-2px]" aria-label="plus" /> and this page shows
          their firmware first. Saved in this browser only, no account.
        </p>
        <DeviceGrid choices={grid} />
        <div className="mt-4 flex flex-wrap gap-3">
          {!showAll && choices.length > grid.length && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium hover:border-fg-3"
            >
              Show all {deviceTotal} devices
            </button>
          )}
          {ready && mine.length > 0 && (
            <button
              type="button"
              onClick={() => setMyDevices([])}
              className="inline-flex h-10 items-center rounded-lg px-2 text-sm text-fg-3 hover:text-fg"
            >
              Clear My synths
            </button>
          )}
        </div>
      </section>
    </>
  );
}
