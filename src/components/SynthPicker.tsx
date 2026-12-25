"use client";

import { X } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import type { Form } from "@/lib/catalog";
import { toggleMyDevice, useMyDevices } from "@/lib/myDevices";
import { DeviceGrid } from "./DeviceTile";
import { FilterChips } from "./FirmwareFilters";

export type DeviceOption = {
  key: string; // "brand/device"
  label: string; // "M-VAVE FM-1"
  short: string; // "FM-1"
  brand: string; // "M-VAVE"
  form: Form;
  firmwareCount: number;
  /** Offered as a choice; catch-all entries such as "Various Polyend devices" only label cards. */
  choice: boolean;
};

/**
 * "Which synth do you have?": makers first, then that maker's devices (owner's wish, docs/KONZEPT.md). The plus on a
 * device adds it to "My synths" (saved in this browser, one term site-wide, owner 2026-12-07); the device itself links
 * to its list.
 */
export function SynthPicker({ devices }: { devices: DeviceOption[] }) {
  const { devices: mine, ready } = useMyDevices();
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const saved = ready ? mine.filter((k) => byKey.get(k)?.choice) : [];
  const choices = devices.filter((d) => d.choice);

  // Makers, the one with the most firmwares first. A returning visitor finds their own maker open; everyone
  // else finds M-VAVE open, the most searched maker (owner's wish, docs/KONZEPT.md).
  const makers: { name: string; devices: DeviceOption[]; total: number }[] = [];
  for (const d of choices) {
    let m = makers.find((x) => x.name === d.brand);
    if (!m) makers.push((m = { name: d.brand, devices: [], total: 0 }));
    m.devices.push(d);
    m.total += d.firmwareCount;
  }
  makers.sort((x, y) => y.total - x.total);
  const [picked, setPicked] = useState<string | null>(null);
  const maker = picked ?? (saved.length ? (byKey.get(saved[0])?.brand ?? "") : (makers.find((m) => m.name === "M-VAVE") ?? makers[0])?.name ?? "");
  const current = makers.find((m) => m.name === maker) ?? makers[0];

  return (
    <>
      <div className="mt-9 max-sm:mt-7">
        <FilterChips label="Maker" options={makers.map((m) => ({ key: m.name, label: m.name, count: m.devices.length }))} value={current.name} onPick={setPicked} />
      </div>
      <div aria-live="polite" className="mt-6">
        <DeviceGrid choices={current.devices.map((d) => ({ key: d.key, label: d.label, name: d.short, form: d.form, firmwareCount: d.firmwareCount }))} />
      </div>
      <p className="mt-5 mb-0 text-[15px] text-fg-3">Open a synth to see its firmwares. The plus keeps it in My synths, so the whole site shows it first.</p>

      {saved.length > 0 && (
        <div className="mt-12">
          <h2 className="m-0 mb-4 text-[21px] tracking-[-0.025em]">My synths</h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {saved.map((k) => {
              const d = byKey.get(k)!;
              return (
                <li key={k} className="flex h-11 items-center rounded-full bg-accent-bg text-accent-ink">
                  <Link href={`/${k}`} className="pl-5 text-[15px] font-semibold no-underline">
                    {d.label}
                  </Link>
                  <button type="button" onClick={() => toggleMyDevice(k)} title={`Remove ${d.label} from My synths`} aria-label={`Remove ${d.label} from My synths`} className="btn btn-icon bg-transparent text-accent-ink">
                    <X size={15} weight="bold" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
