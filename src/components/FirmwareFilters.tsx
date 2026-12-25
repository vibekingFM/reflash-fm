"use client";

import { DownloadSimple, Heart, Play } from "@phosphor-icons/react";
import type { ReactNode } from "react";

export type Option = { key: string; label: string; count: number };
export type Toggle = { key: string; label: string; icon: "play" | "install" | "heart"; count: number; on: boolean; onToggle: () => void };

const ICON = {
  play: <Play size={15} weight="fill" aria-hidden="true" />,
  install: <DownloadSimple size={16} weight="bold" aria-hidden="true" />,
  heart: <Heart size={16} weight="fill" aria-hidden="true" />,
};

/** The filters beside a list on a computer: what kind it is, and what it can do. */
export function FilterPanel({ groups, toggles }: { groups: { title: string; options: Option[]; value: string; onPick: (key: string) => void }[]; toggles: Toggle[] }) {
  const line = "flex min-h-9 w-full items-center gap-2.5 rounded-lg! border-0! px-2.5! py-1! text-left text-[15px]!";
  const block = (title: string, children: ReactNode) => (
    <div key={title} role="group" aria-label={title} className="border-t border-line px-2 pt-3 pb-3 first:border-t-0">
      <p className="m-0 mb-1 px-2.5 text-[14px] font-semibold text-fg">{title}</p>
      {children}
    </div>
  );
  return (
    <div className="rounded-[10px] border border-line bg-raised">
      {groups.map((g) =>
        block(
          g.title,
          g.options.map((o) => {
            const on = o.key === g.value;
            return (
              <button key={o.key} type="button" aria-pressed={on} onClick={() => g.onPick(o.key)} className={`${line} justify-between ${on ? "bg-accent-bg! font-semibold text-accent-ink!" : "bg-transparent! text-fg-2! hover:text-fg!"}`}>
                <span className="truncate">{o.label}</span>
                <span className={`text-[13px] tabular-nums ${on ? "" : "text-fg-3"}`}>{o.count}</span>
              </button>
            );
          }),
        ),
      )}
      {toggles.length > 0 &&
        block(
          "Show only",
          toggles.map((t) => (
            <label key={t.key} className={`${line} cursor-pointer ${t.on ? "bg-accent-bg font-semibold text-accent-ink" : "text-fg-2 hover:text-fg"}`}>
              <input type="checkbox" checked={t.on} onChange={t.onToggle} className="m-0 size-[17px] shrink-0 cursor-pointer accent-accent" />
              <span className="flex-1">{t.label}</span>
              <span className={`text-[13px] tabular-nums ${t.on ? "" : "font-normal text-fg-3"}`}>{t.count}</span>
            </label>
          )),
        )}
    </div>
  );
}

/** The same filters on a phone and a narrow window: one line of buttons to swipe. */
export function FilterChips({ options, value, onPick, toggles = [] }: { options: Option[]; value: string; onPick: (key: string) => void; toggles?: Toggle[] }) {
  const chip = (on: boolean) =>
    `inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full! px-3.5! text-[14px]! whitespace-nowrap ${on ? "border-accent! bg-accent-bg! font-semibold text-accent-ink!" : "border-line-strong! bg-raised! text-fg-2!"}`;
  return (
    <div role="group" aria-label="Kind" className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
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
