"use client";

import { useSyncExternalStore } from "react";

/**
 * The firmwares a visitor marked with the heart, so they find them again: kept in this browser only, never
 * counted and never sent to a server (owner, 2026-12-07: "die herzen werden gar nicht gezählt, es werden nur die
 * eigenen herzen angezeigt"). Every list that reads it updates when it changes, also across tabs.
 */
const KEY = "synthcoders:hearts";
const EVENT = "synthcoders:hearts";
/** Until 2026-12-07 hearts were counted on the server; this browser's own ones were cached here. */
const OLD_KEY = "synthcoders:likes";
const EMPTY: string[] = [];
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

const strings = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : EMPTY);

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw === null) {
      // Take over the hearts given before, once.
      const old = localStorage.getItem(OLD_KEY);
      const mine = old ? strings((JSON.parse(old) as { mine?: unknown }).mine) : EMPTY;
      if (mine.length) {
        raw = JSON.stringify(mine);
        localStorage.setItem(KEY, raw);
      }
    }
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.list;
  let list: string[] = EMPTY;
  try {
    list = strings(raw ? JSON.parse(raw) : []);
  } catch {
    list = EMPTY;
  }
  cache = { raw, list };
  return list;
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && onChange();
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function toggleHeart(id: string) {
  const list = read();
  try {
    localStorage.setItem(KEY, JSON.stringify(list.includes(id) ? list.filter((k) => k !== id) : [...list, id]));
  } catch {
    // Private mode or storage full: the heart just isn't remembered.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The visitor's hearted firmware ids, and whether the browser has been read yet (false while server rendering). */
export function useHearts(): { hearts: string[]; ready: boolean } {
  const hearts = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return { hearts, ready };
}
