"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";
import { useState } from "react";
import type { ControlSheet } from "@/data/controls";
import type { Layout } from "@/lib/layouts";
import { DeviceDrawing } from "./DeviceDrawing";

/** A firmware's cheat sheet on the device drawing: point at a control or a line to see which is which. */
export function ControlsMap({ layout, sheet, name, device }: { layout: Layout; sheet: ControlSheet; name: string; device: string }) {
  const [active, setActive] = useState<string | null>(null);
  const marks: Record<string, number> = {};
  sheet.entries.forEach((e, i) => e.ids.forEach((id) => (marks[id] = i + 1)));
  const activeEntry = active ? marks[active] : null;

  return (
    <section aria-labelledby="controls-h" className="mt-12">
      <h2 id="controls-h" className="m-0 text-[24px] font-bold tracking-[-0.02em]">
        Controls
      </h2>
      <p className="mt-2 max-w-[65ch] text-fg-2">
        What the buttons and knobs do in {name}, from the maker&apos;s manual.{" "}
        <a href={sheet.source} rel="noopener" className="inline-flex items-center gap-1">
          Full manual
          <ArrowSquareOut size={14} aria-hidden="true" />
        </a>
      </p>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="rounded-[10px] border border-line bg-raised p-4 text-fg-2 lg:sticky lg:top-21">
          <DeviceDrawing
            layout={layout}
            height="auto"
            labels
            marks={marks}
            active={active}
            onPick={setActive}
            label={`${device} panel with ${name}'s controls numbered`}
          />
        </div>
        <ol className="m-0 grid list-none gap-1 p-0">
          {sheet.entries.map((e, i) => {
            const on = activeEntry === i + 1;
            return (
              <li key={e.name}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(e.ids[0])}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(e.ids[0])}
                  onBlur={() => setActive(null)}
                  className={`flex w-full items-baseline gap-3 rounded-xl border px-3 py-2 text-left ${on ? "border-accent bg-accent-bg" : "border-transparent bg-transparent"}`}
                >
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-on-accent">
                    {i + 1}
                  </span>
                  <span>
                    <span className="font-mono text-sm font-semibold">{e.name}</span>{" "}
                    <span className="text-fg-2">{e.does}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
