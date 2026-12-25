"use client";

import { EMULATOR_PAGE } from "./emulatorPages";

/** What the emulator asks its sound for (public/emu/main.js). */
const RATE = 44100;
const LATENCY_KEY = "fm1.latency";
/** Sound nobody came for is closed again after this long, in ms. */
const WAIT = 20_000;

declare global {
  interface Window {
    /** Asked by our copy of the emulator (public/emu/main.js, startAudio). */
    synthcodersSound?: () => AudioContext | null;
  }
}

/** Opened by a press, and taken over by the synth that runs. */
let waiting: AudioContext | null = null;
let playing: AudioContext | null = null;
let timer = 0;
let ending = 0;

const closeSound = (sound: AudioContext | null) => void (sound && sound.state !== "closed" && sound.close().catch(() => {}));

/**
 * Opens the sound within the press on Play. Safari and iPhones allow sound only right there, but the synth is loaded a
 * moment later: it takes this one over (`takeSound`), so one press is enough everywhere.
 */
export function openSound() {
  closeSound(waiting);
  waiting = null;
  endSound();
  window.synthcodersSound = takeSound;
  try {
    const latency = localStorage.getItem(LATENCY_KEY) as AudioContextLatencyCategory | null;
    const sound = new AudioContext({ sampleRate: RATE, latencyHint: latency ?? "interactive" });
    sound.resume().catch(() => {});
    waiting = sound;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      closeSound(waiting);
      waiting = null;
    }, WAIT);
  } catch {
    // no sound this way: the synth asks for a press itself
  }
}

/** The sound the last press opened, once. */
function takeSound(): AudioContext | null {
  endSound();
  playing = waiting?.state === "closed" ? null : waiting;
  waiting = null;
  window.clearTimeout(timer);
  return playing;
}

/**
 * The sound lives as long as the player: call it when the player appears, and what it returns when it goes. (A player that
 * is back at once, as React does it in development, keeps its sound.)
 */
export function holdSound() {
  window.clearTimeout(ending);
  return () => {
    ending = window.setTimeout(endSound);
  };
}

function endSound() {
  closeSound(playing);
  playing = null;
}

const warmed = new Set<string>();
const warm = (url: string) => {
  if (warmed.has(url)) return Promise.resolve(null);
  warmed.add(url);
  return fetch(url, { priority: "low" }).catch(() => null);
};

/** Loads what a firmware's player needs ("m-vave/fm-1/sloop") while the pointer is still on its way to the button. */
export async function warmPlayer(id: string) {
  const page = EMULATOR_PAGE[id.split("/").slice(0, 2).join("/")];
  if (!page) return;
  if (location.protocol === "https:") void warm(`/api/package/${id}`);
  const html = await (await warm(page))?.text();
  const version = html?.match(/main\.js(\?v=[\w-]+)/)?.[1];
  if (!version) return;
  for (const file of ["main.js", "worklet.js", "fm1_web.wasm"]) void warm(new URL(file + version, new URL(page, location.href)).href);
}
