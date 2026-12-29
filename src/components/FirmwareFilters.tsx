"use client";

import { Check, DownloadSimple, Heart, Play } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export type Option = { key: string; label: string; count: number };
export type Toggle = { key: string; label: string; icon: "play" | "install" | "heart"; count: number; on: boolean; onToggle: () => void };

const ICON = {
  play: <Play size={14} weight="fill" aria-hidden="true" />,
  install: <DownloadSimple size={16} weight="bold" aria-hidden="true" />,
  heart: <Heart size={15} weight="fill" aria-hidden="true" />,
};

/** The filters beside a list on a computer: what kind it is, and what it can do. */
export function FilterPanel({ groups, toggles }: { groups: { title: string; options: Option[]; value: string; onPick: (key: string) => void }[]; toggles: Toggle[] }) {
  const line = "flex min-h-9 w-full items-center gap-2.5 rounded-[10px] px-3 py-1 text-left text-[15px] transition-colors duration-150";
  const look = (on: boolean) => (on ? "bg-fill font-semibold text-fg" : "bg-transparent font-normal text-fg-2 hover:text-fg");
  const number = "text-[13px] font-normal text-fg-3 tabular-nums";
  const block = (title: string, children: ReactNode) => (
    <div key={title} role="group" aria-label={title} className="grid gap-px">
      <p className="m-0 mb-1.5 px-3 text-[13px] font-medium text-fg-3">{title}</p>
      {children}
    </div>
  );
  return (
    <div className="-ml-3 grid gap-7">
      {groups.map((g) =>
        block(
          g.title,
          g.options.map((o) => (
            <button key={o.key} type="button" aria-pressed={o.key === g.value} onClick={() => g.onPick(o.key)} className={`${line} justify-between ${look(o.key === g.value)}`}>
              <span className="truncate">{o.label}</span>
              <span className={number}>{o.count}</span>
            </button>
          )),
        ),
      )}
      {toggles.length > 0 &&
        block(
          "Show only",
          toggles.map((t) => (
            <label key={t.key} className={`${line} cursor-pointer ${t.on ? "font-semibold text-fg" : "text-fg-2 hover:text-fg"}`}>
              <span className="relative inline-flex size-[18px] shrink-0">
                <input type="checkbox" checked={t.on} onChange={t.onToggle} className="peer m-0 size-full cursor-pointer appearance-none rounded-[6px] bg-fill-2 transition-colors duration-150 checked:bg-accent" />
                <Check size={12} weight="bold" aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto text-on-accent opacity-0 transition-opacity duration-150 peer-checked:opacity-100" />
              </span>
              <span className="flex-1">{t.label}</span>
              <span className={number}>{t.count}</span>
            </label>
          )),
        )}
    </div>
  );
}

/** The same filters on a phone and a narrow window: one line of buttons to swipe. */
export function FilterChips({ options, value, onPick, toggles = [], label = "Kind" }: { options: Option[]; value: string; onPick: (key: string) => void; toggles?: Toggle[]; label?: string }) {
  const chip = (on: boolean) => `btn btn-sm shrink-0 font-medium ${on ? "bg-fg! text-bg!" : ""}`;
  return (
    <div role="group" aria-label={label} className="relative -mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={o.key === value} onClick={() => onPick(o.key)} className={chip(o.key === value)}>
          {o.label}
        </button>
      ))}
      {toggles.map((t) => (
        <button key={t.key} type="button" aria-pressed={t.on} onClick={t.onToggle} className={chip(t.on)}>
          {ICON[t.icon]}
          {t.label}
        </button>
      ))}
    </div>
  );
}
