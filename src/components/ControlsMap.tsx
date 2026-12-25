"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";
import { useState } from "react";
import type { SourcedSheet } from "@/lib/controls";
import type { Layout } from "@/lib/layouts";
import { DeviceDrawing } from "./DeviceDrawing";
import { printedNames } from "./KeyHelp";

/** A firmware's controls on the device drawing, one page at a time: point at a control or a line to see which is which. */
export function ControlsMap({ layout, sourced, name, device }: { layout: Layout; sourced: SourcedSheet; name: string; device: string }) {
  const { sheet, source, by } = sourced;
  const [pageId, setPageId] = useState(sheet.pages[0].id);
  const [active, setActive] = useState<string | null>(null);
  const page = sheet.pages.find((p) => p.id === pageId) ?? sheet.pages[0];
  const marks: Record<string, number> = {};
  page.controls.forEach((c, i) => c.ids.forEach((id) => (marks[id] = i + 1)));

  return (
    <section aria-labelledby="controls-h" className="mt-10">
      <h2 id="controls-h" className="m-0 text-2xl font-semibold tracking-tight">
        Controls
      </h2>
      <p className="mt-2 max-w-[65ch] text-fg-2">
        What the buttons and knobs do in {name}, {by === "maker" ? "written by its maker" : "from the maker\u2019s manual"}.{" "}
        <a href={source} rel="noopener" className="inline-flex items-center gap-1">
          {by === "maker" ? "The maker\u2019s file" : "Full manual"}
          <ArrowSquareOut size={14} aria-hidden="true" />
        </a>
      </p>
      {sheet.start && (
        <p className="mt-2 max-w-[65ch]">
          <strong>Start here</strong> {sheet.start}
        </p>
      )}
      {sheet.pages.length > 1 && (
        <div className="keyhelp-pages mt-4" role="group" aria-label={`Pages of ${name}`}>
          {sheet.pages.map((p) => (
            <button key={p.id} type="button" aria-pressed={p === page} onClick={() => setPageId(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      )}
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-line bg-surface p-4 text-fg-2 lg:sticky lg:top-6">
          <DeviceDrawing layout={layout} height="auto" labels marks={marks} active={active} onPick={setActive} label={`${device} panel with ${name}'s controls numbered`} />
        </div>
        <ol className="m-0 grid list-none gap-1 p-0">
          {page.controls.map((c, i) => {
            const on = active != null && marks[active] === i + 1;
            return (
              <li key={`${c.label}-${c.ids[0]}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(c.ids[0])}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(c.ids[0])}
                  onBlur={() => setActive(null)}
                  className={`flex w-full items-baseline gap-3 rounded-xl border px-3 py-2 text-left ${on ? "border-accent bg-accent-bg" : "border-transparent bg-transparent"}`}
                >
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-on-accent">{i + 1}</span>
                  <span>
                    <span className="font-mono text-sm font-semibold">{printedNames(c.ids, layout)}</span>{" "}
                    <span className="text-fg-2">
                      {c.label}. {c.does}
                    </span>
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
