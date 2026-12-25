"use client";

import { PianoKeys, Plus } from "@phosphor-icons/react";
import Link from "next/link";
import { useMyDevices } from "@/lib/myDevices";

/** How many of the visitor's synths have room in the header; the rest wait behind the plus. */
const SHOWN = 2;

/** The visitor's synths in the header (saved in this browser): one tap opens the list for that synth, the plus
 * changes them. A phone has room for the first one only; the menu leads to the rest. */
export function MyGear({ names }: { names: Record<string, string> }) {
  const { devices, ready } = useMyDevices();
  const mine = devices.filter((k) => names[k]);
  const hidden = mine.length - SHOWN;
  if (!mine.length) {
    return (
      <Link
        href="/devices"
        className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-raised px-3 text-sm font-semibold whitespace-nowrap text-fg no-underline hover:border-fg-3 sm:px-4 ${ready ? "" : "opacity-0"}`}
      >
        <PianoKeys size={18} aria-hidden="true" />
        <span className="max-sm:sr-only">Pick your synth</span>
      </Link>
    );
  }
  return (
    <span role="group" aria-label="My synths" className="inline-flex h-10 min-w-0 shrink-0 items-center rounded-full border border-accent max-sm:shrink bg-accent-bg pl-1 text-sm max-sm:pr-1 font-semibold text-accent-ink">
      {mine.slice(0, SHOWN).map((k, i) => (
        <Link
          key={k}
          href={`/${k}`}
          title={`All firmwares for ${names[k]}`}
          className={`inline-flex h-8 min-w-0 max-w-28 items-center gap-1.5 truncate rounded-full px-2.5 text-accent-ink no-underline hover:bg-accent hover:text-on-accent ${i ? "max-sm:hidden" : ""}`}
        >
          {i === 0 && <PianoKeys size={16} aria-hidden="true" className="shrink-0 max-[360px]:hidden" />}
          <span className="truncate">{names[k]}</span>
        </Link>
      ))}
      <Link href="/devices" title="Change My synths" className="inline-flex size-9 items-center justify-center rounded-full text-accent-ink no-underline max-sm:hidden hover:bg-accent hover:text-on-accent">
        {hidden > 0 ? <span className="text-[13px]">+{hidden}</span> : <Plus size={15} weight="bold" aria-hidden="true" />}
        <span className="sr-only">Change My synths</span>
      </Link>
    </span>
  );
}
