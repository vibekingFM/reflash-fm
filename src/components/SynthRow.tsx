"use client";

import { ArrowRight, Check } from "@phosphor-icons/react";
import Link from "next/link";
import { useMyDevices } from "@/lib/myDevices";
import type { DeviceOption } from "./SynthPicker";

/** How many synths the row offers, the visitor's own first, then those with the most firmwares. */
const SHOWN = 6;

/**
 * The start page's synth choice as one slim row (owner, 2026-12-13: the maker-then-device picker took the whole first
 * screen for a choice most visitors make in one tap). A tap opens the device's page; "All devices" leads to /devices,
 * which keeps the full picker. On a phone the row swipes sideways instead of wrapping.
 */
export function SynthRow({ devices }: { devices: DeviceOption[] }) {
  const { devices: mine, ready } = useMyDevices();
  const choices = devices.filter((d) => d.choice).sort((a, b) => b.firmwareCount - a.firmwareCount);
  const own = ready ? choices.filter((d) => mine.includes(d.key)) : [];
  const shown = [...own, ...choices.filter((d) => !own.includes(d))].slice(0, Math.max(SHOWN, own.length));
  const chip =
    "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap no-underline transition-colors";

  return (
    <nav aria-label="Your synth" className="mt-6">
      <div className="relative flex items-center gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] sm:flex-wrap">
        <span className="mr-1 shrink-0 font-mono text-[13px] font-semibold tracking-[0.08em] text-accent-ink uppercase">Your synth</span>
        {shown.map((d) => {
          const isOwn = own.includes(d);
          return (
            <Link
              key={d.key}
              href={`/${d.key}`}
              className={`${chip} ${isOwn ? "border-accent bg-accent-bg text-accent-ink" : "border-line text-fg hover:border-fg-3"}`}
              title={`${d.label}: ${d.firmwareCount} firmwares`}
            >
              {isOwn && <Check size={14} weight="bold" aria-hidden="true" />}
              {d.short}
              <span className="text-[13px] font-normal text-fg-3">{d.firmwareCount}</span>
            </Link>
          );
        })}
        <Link href="/devices" className={`${chip} border-transparent text-accent-ink hover:underline`}>
          All devices
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
