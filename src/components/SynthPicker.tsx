"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { DeviceArt } from "@/components/DeviceArt";
import type { Form } from "@/lib/catalog";
import { setMyDevices, useMyDevices } from "@/lib/myDevices";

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
 * "Which synth do you have?": makers first, then that maker's devices. Used on the start page and on
 * /devices (owner's wish, docs/KONZEPT.md). A device clicked here is remembered for "My gear".
 */
export function SynthPicker({ devices }: { devices: DeviceOption[] }) {
  const { devices: mine, ready } = useMyDevices();
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const saved = ready ? mine.filter((k) => byKey.get(k)?.choice) : [];
  // The visitor's own synths first, then by number of firmwares.
  const choices = [...devices.filter((d) => d.choice)].sort((a, b) => Number(saved.includes(b.key)) - Number(saved.includes(a.key)));
  const remember = (key: string) => setMyDevices([key, ...mine.filter((k) => k !== key)]);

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
  const current = makers.find((m) => m.name === maker);


  return (
    <>
        <div role="group" aria-label="Maker" className="mt-5 flex flex-wrap gap-2">
          {makers.map((m) => {
            const on = m.name === maker;
            return (
              <button
                key={m.name}
                type="button"
                aria-pressed={on}
                aria-controls="synth-devices"
                onClick={() => setPicked(on ? "" : m.name)}
                className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[15px] whitespace-nowrap transition-colors active:scale-[0.98] ${
                  on ? "border-accent bg-accent font-semibold text-on-accent" : "border-line bg-surface text-fg hover:border-fg-3"
                }`}
              >
                {m.name}
                <span className={`font-mono text-xs ${on ? "text-on-accent/75" : "text-fg-3"}`}>{m.devices.length}</span>
              </button>
            );
          })}
        </div>

        <div id="synth-devices" aria-live="polite">
          {current ? (
            <div className="mt-3 rounded-[10px] border border-line bg-surface p-4">
              <p className="m-0 mb-3 text-sm text-fg-3">{current.name} devices</p>
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {current.devices.map((d) => {
                  const yours = saved.includes(d.key);
                  return (
                    <li key={d.key} className="min-w-0">
                      <Link
                        href={`/${d.key}`}
                        onClick={() => remember(d.key)}
                        className={`group flex h-full flex-col gap-3 rounded-[10px] border bg-bg p-4 text-fg no-underline transition-colors hover:border-accent active:scale-[0.99] ${
                          yours ? "border-accent" : "border-line"
                        }`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="flex h-12 items-center text-fg-2 group-hover:text-accent-ink [&_svg]:max-w-full">
                            <DeviceArt form={d.form} device={d.key} height={44} />
                          </span>
                          {yours && (
                            <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] text-on-accent uppercase">
                              Yours
                            </span>
                          )}
                        </span>
                        <span className="mt-auto">
                          <span className="block text-base leading-tight font-bold">{d.short}</span>
                          <span className="mt-1 flex items-center gap-1 font-mono text-xs text-fg-2">
                            {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
                            <ArrowRight size={12} className="text-accent-ink transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="m-0 mt-3 text-sm text-fg-3">Pick a maker to see its devices. Your choice is remembered in this browser.</p>
          )}
        </div>
    </>
  );
}
