"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";

// Light (scheme K, "Papier hell") is the default since 2026-12-10 (owner: "mache das helle design als standard");
// dark petrol is the visitor's choice, kept in localStorage. layout.tsx renders data-theme="light" and its inline
// script removes it before the first paint when the visitor chose dark, so there is no flash.
const KEY = "synthcoders:theme";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
// Error pages such as the 404 come without the inline script in <head>; apply the choice here as well.
if (typeof window !== "undefined") {
  try {
    if (localStorage.getItem(KEY) === "dark") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = "light";
  } catch {
    document.documentElement.dataset.theme = "light";
  }
}
const current = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** The colour switch: a round button in the header, a named line in the menu on a phone. */
export function ThemeToggle({ row = false }: { row?: boolean }) {
  const theme = useSyncExternalStore(subscribe, current, () => "light");
  const next = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      onClick={() => {
        if (next === "light") document.documentElement.dataset.theme = "light";
        else delete document.documentElement.dataset.theme;
        try {
          localStorage.setItem(KEY, next);
        } catch {
          // storage blocked: the choice holds for this page only
        }
        listeners.forEach((fn) => fn());
      }}
      aria-label={next === "light" ? "Switch to light colours" : "Switch to dark colours"}
      title={next === "light" ? "Light colours" : "Dark colours"}
      className={
        row
          ? "flex min-h-12 w-full items-center justify-between rounded-none! border-0! border-b! border-line! bg-transparent! px-0! text-[17px]! sm:hidden"
          : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full! border-line! p-0! text-fg-2 hover:border-fg-3! hover:text-fg max-sm:hidden"
      }
    >
      {row && (next === "light" ? "Light colours" : "Dark colours")}
      {theme === "light" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
    </button>
  );
}
