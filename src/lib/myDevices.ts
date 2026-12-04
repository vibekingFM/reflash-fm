"use client";

import { useSyncExternalStore } from "react";

/**
 * The devices a visitor owns ("brand/device" keys), kept in this browser only: no account, nothing
 * sent to a server. Every component that reads it updates when it changes, also across tabs.
 */
const KEY = "synthcoders:my-devices";
const EVENT = "synthcoders:my-devices";
const EMPTY: string[] = [];
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.list;
  let list: string[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) list = parsed.filter((x): x is string => typeof x === "string");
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

export function setMyDevices(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set(list)]));
  } catch {
    // Private mode or storage full: the choice just isn't remembered.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function toggleMyDevice(key: string) {
  const list = read();
  setMyDevices(list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
}

/** The visitor's devices, and whether the browser has been read yet (false while server rendering). */
export function useMyDevices(): { devices: string[]; ready: boolean } {
  const devices = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return { devices, ready };
}
