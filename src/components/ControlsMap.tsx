"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";
import { useState } from "react";
import type { ControlSheet } from "@/data/controls";
import type { Layout } from "@/lib/layouts";
import { DeviceDrawing } from "./DeviceDrawing";
import { Section } from "./Section";

/** A firmware's cheat sheet on the device drawing: point at a control or a line to see which is which. */
export function ControlsMap({ layout, sheet, name, device }: { layout: Layout; sheet: ControlSheet; name: string; device: string }) {
  const [active, setActive] = useState<string | null>(null);
  const marks: Record<string, number> = {};
  sheet.entries.forEach((e, i) => e.ids.forEach((id) => (marks[id] = i + 1)));
  const activeEntry = active ? marks[active] : null;

  return (
    <Section
      id="controls"
      title="What the buttons do"
      note={
        <>
          From the maker&apos;s manual for {name}.{" "}
          <a href={sheet.source} rel="noopener" className="inline-flex items-center gap-1 text-fg-2">
            Full manual
            <ArrowSquareOut size={14} aria-hidden="true" />
          </a>
        </>
      }
    >
      <div className="grid items-start gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="tile p-7 text-fg-2 max-sm:p-4 lg:sticky lg:top-20">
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
        <ol className="m-0 -my-1 grid list-none p-0">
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
                  className={`flex w-full items-baseline gap-3.5 rounded-xl px-3 py-2.5 text-left font-normal text-[15px] leading-snug ${on ? "bg-accent-bg" : "bg-transparent"}`}
                >
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] font-semibold text-on-accent">
                    {i + 1}
                  </span>
                  <span>
                    <span className="font-semibold">{e.name}</span>{" "}
                    <span className="text-fg-2">{e.does}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
