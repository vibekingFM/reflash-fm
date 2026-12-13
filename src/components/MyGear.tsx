"use client";

import { CaretRight, PlusCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useMyDevices } from "@/lib/myDevices";

/** Header entry to "My synths", the visitor's saved devices ("brand/device" keys, shown by device name). */
export function MyGear({ names }: { names: Record<string, string> }) {
  const { devices, ready } = useMyDevices();
  const mine = devices.filter((k) => names[k]);
  const pill = "rounded-full bg-surface px-2.5 py-1 text-[13px] whitespace-nowrap text-fg";
  return (
    <Link
      href="/devices"
      className={`ml-auto inline-flex h-10 min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-line pr-2 pl-3 sm:shrink-0 sm:pl-4 text-sm text-fg-2 no-underline transition-opacity hover:border-fg-3 hover:text-fg ${ready ? "" : "opacity-0"}`}
    >
      {mine.length ? (
        <>
          <span className="hidden sm:inline">My synths</span>
          {/* phones: one saved synth and a count, so the menu button always stays on screen */}
          {mine.slice(0, 2).map((k, i) => (
            <span key={k} className={`${pill} min-w-0 truncate ${i ? "max-sm:hidden" : ""}`}>
              {names[k]}
            </span>
          ))}
          {mine.length > 1 && <span className={`${pill} sm:hidden`}>+{mine.length - 1}</span>}
          {mine.length > 2 && <span className={`${pill} max-sm:hidden`}>+{mine.length - 2}</span>}
          <CaretRight size={14} className="mr-1.5" aria-hidden="true" />
        </>
      ) : (
        <>
          <PlusCircle size={18} aria-hidden="true" />
          <span className="truncate">My synths</span>
          <span className={`${pill} hidden sm:inline`}>none yet</span>
        </>
      )}
    </Link>
  );
}
