"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useSyncExternalStore } from "react";

// Dark petrol is the default; "light" (scheme K, "Papier hell") is the visitor's choice, kept in localStorage.
// The inline script in layout.tsx sets data-theme before the first paint, so there is no flash.
const KEY = "synthcoders:theme";
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
// Error pages such as the 404 come without the inline script in <head>; apply the choice here as well.
if (typeof window !== "undefined") {
  try {
    if (localStorage.getItem(KEY) === "light") document.documentElement.dataset.theme = "light";
  } catch {
    // storage blocked: dark stays
  }
}
const current = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "dark");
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
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full! border-line! p-0! text-fg-2 hover:border-fg-3! hover:text-fg"
    >
      {theme === "light" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
    </button>
  );
}
