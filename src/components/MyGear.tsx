"use client";

import { CaretRight, PlusCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useMyDevices } from "@/lib/myDevices";

/** Header entry to the visitor's devices ("brand/device" keys, shown by device name). */
export function MyGear({ names }: { names: Record<string, string> }) {
  const { devices, ready } = useMyDevices();
  const mine = devices.filter((k) => names[k]);
  const pill = "rounded-full bg-surface px-2.5 py-1 text-[13px] whitespace-nowrap text-fg";
  return (
    <Link
      href="/devices"
      className={`ml-auto inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line pr-2 pl-4 text-sm text-fg-2 no-underline transition-opacity hover:border-fg-3 hover:text-fg ${ready ? "" : "opacity-0"}`}
    >
      {mine.length ? (
        <>
          <span className="hidden sm:inline">My gear</span>
          {mine.slice(0, 2).map((k) => (
            <span key={k} className={pill}>
              {names[k]}
            </span>
          ))}
          {mine.length > 2 && <span className={pill}>+{mine.length - 2}</span>}
          <CaretRight size={14} className="mr-1.5" aria-hidden="true" />
        </>
      ) : (
        <>
          <PlusCircle size={18} aria-hidden="true" />
          <span className="sm:hidden">Add synth</span>
          <span className="hidden sm:inline">Add your synth</span>
          <span className={`${pill} hidden sm:inline`}>no device yet</span>
        </>
      )}
    </Link>
  );
}
