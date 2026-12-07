"use client";

import { ArrowRight, Check, Plus, X } from "@phosphor-icons/react";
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
 * /devices (owner's wish, docs/KONZEPT.md). The plus on a device adds it to "My synths"
 * (saved in this browser, one term site-wide, owner 2026-12-07); the device itself links to its list.
 */
export function SynthPicker({ devices }: { devices: DeviceOption[] }) {
  const { devices: mine, ready } = useMyDevices();
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const saved = ready ? mine.filter((k) => byKey.get(k)?.choice) : [];
  // The visitor's own synths first, then by number of firmwares.
  const choices = [...devices.filter((d) => d.choice)].sort((a, b) => Number(saved.includes(b.key)) - Number(saved.includes(a.key)));
  // Adding and opening are two separate actions (owner: with one click doing both, nobody knew how to add a
  // synth or when the list would open, docs/KONZEPT.md).
  const toggle = (key: string) => setMyDevices(mine.includes(key) ? mine.filter((k) => k !== key) : [...mine, key]);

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
      {saved.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-fg-2">My synths:</span>
          {saved.map((k) => {
            const d = byKey.get(k)!;
            return (
              <span key={k} className="inline-flex h-10 items-center rounded-full border border-accent bg-accent-bg text-sm font-medium text-accent-ink">
                <Link href={`/${k}`} className="pl-4 pr-1 text-accent-ink no-underline hover:underline">
                  {d.label}
                </Link>
                <button
                  type="button"
                  onClick={() => toggle(k)}
                  title={`Remove ${d.label} from My synths`}
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-accent hover:text-on-accent"
                >
                  <X size={16} weight="bold" aria-hidden="true" />
                  <span className="sr-only">Remove {d.label} from My synths</span>
                </button>
              </span>
            );
          })}
        </div>
      )}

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
            <p className="m-0 mb-3 text-sm leading-relaxed text-fg-2">
              <span className="mr-1.5 inline-flex size-6 items-center justify-center rounded-full border border-line-strong bg-bg align-middle">
                <Plus size={13} weight="bold" aria-label="Plus" />
              </span>
              adds a synth to My synths, so the start page shows its firmware first. Click the synth itself to open its full list.
            </p>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {current.devices.map((d) => {
                const yours = saved.includes(d.key);
                return (
                  <li key={d.key} className="relative min-w-0">
                    <Link
                      href={`/${d.key}`}
                      className={`group flex h-full flex-col gap-3 rounded-[10px] border bg-bg p-4 text-fg no-underline transition-colors hover:border-accent active:scale-[0.99] ${
                        yours ? "border-accent" : "border-line"
                      }`}
                    >
                      <span className="flex h-12 items-center pr-12 text-fg-2 group-hover:text-accent-ink [&_svg]:max-w-full">
                        <DeviceArt form={d.form} device={d.key} height={44} />
                      </span>
                      <span className="mt-auto">
                        <span className="block text-base leading-tight font-bold">{d.short}</span>
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-accent-ink group-hover:underline">
                          Show {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
                          <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                    <button
                      type="button"
                      aria-pressed={yours}
                      disabled={!ready}
                      onClick={() => toggle(d.key)}
                      title={yours ? `Remove ${d.label} from My synths` : `Add ${d.label} to My synths`}
                      className={`absolute top-2 right-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border transition-colors active:scale-[0.95] disabled:opacity-0 ${
                        yours ? "border-accent bg-accent text-on-accent" : "border-line-strong bg-surface text-fg-2 hover:border-accent hover:text-accent-ink"
                      }`}
                    >
                      {yours ? <Check size={22} weight="bold" aria-hidden="true" /> : <Plus size={22} weight="bold" aria-hidden="true" />}
                      <span className="sr-only">{yours ? `${d.label} is in My synths, remove it` : `Add ${d.label} to My synths`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <p className="m-0 mt-3 text-sm text-fg-3">Pick a maker to see its devices.</p>
        )}
      </div>
    </>
  );
}
