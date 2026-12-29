"use client";

import { CaretDown, Check } from "@phosphor-icons/react";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { Select, SelectContent, SelectGroup, SelectGroupLabel, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Fragment, type ReactNode } from "react";

export type Choice = { value: string; label: string; note?: string };

/** One out of a list, as a button that opens a menu. `groups` without a label simply stand first. */
export function Choose({
  label,
  groups,
  value,
  onChange,
  placeholder,
  className = "btn btn-sm",
  align = "end",
}: {
  /** For screen readers, where no visible label stands beside it. */
  label: string;
  groups: { label?: string; items: Choice[] }[];
  /** Null shows the placeholder. */
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  /** The side the menu lines up with its button on. */
  align?: "start" | "end";
}) {
  return (
    <Select items={groups.flatMap((g) => g.items.map(({ value, label }) => ({ value, label })))} value={value} onValueChange={(v) => typeof v === "string" && onChange(v)} placeholder={placeholder}>
      <SelectTrigger aria-label={label} className={`${className} min-w-0 justify-between`}>
        <span className="truncate leading-[1.4]">
          <SelectValue />
        </span>
        <CaretDown size={14} weight="bold" aria-hidden="true" className="shrink-0 opacity-70" />
      </SelectTrigger>
      <SelectContent className="menu" align={align} sideOffset={6}>
        {groups.map((g, i) => {
          const items = g.items.map((o) => (
            <SelectItem key={o.value} value={o.value} label={o.label} className="menu-item">
              <span className="min-w-0 truncate">
                {o.label}
                {o.note && <span className="ml-2 text-[13px] text-fg-3">{o.note}</span>}
              </span>
              <SelectItemIndicator>
                <Check size={15} weight="bold" aria-hidden="true" className="text-accent" />
              </SelectItemIndicator>
            </SelectItem>
          ));
          return g.label ? (
            <SelectGroup key={g.label}>
              <SelectGroupLabel className="block px-3 pt-3 pb-1.5 text-[13px] font-medium text-fg-3">{g.label}</SelectGroupLabel>
              {items}
            </SelectGroup>
          ) : (
            <Fragment key={i}>{items}</Fragment>
          );
        })}
      </SelectContent>
    </Select>
  );
}

/** One out of two or three, all in view: a white piece slides to the chosen one. */
export function Segments({ label, items, value, onChange, className = "" }: { label: string; items: { value: string; label: ReactNode }[]; value: string; onChange: (value: string) => void; className?: string }) {
  return (
    <SegmentedControl aria-label={label} value={value} onValueChange={(v) => typeof v === "string" && onChange(v)} className={`seg ${className}`}>
      <SegmentedControlIndicator className="seg-slide" />
      {items.map((o) => (
        <SegmentedControlItem key={o.value} value={o.value} className="seg-item">
          {o.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
