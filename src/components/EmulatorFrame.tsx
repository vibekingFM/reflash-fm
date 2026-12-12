"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * The emulator (our copy in public/emu) fetches the package from /api/package and takes it only over https. A local
 * http dev server cannot give it that, so there it uses the live site's copy (which answers any origin).
 */
const FALLBACK_ORIGIN = process.env.NEXT_PUBLIC_PACKAGE_ORIGIN ?? "https://synthcoders.com";

/**
 * `mhz`: the clock this firmware needs at least, as fm1-emu measured it (src/data/emulator-clocks.json).
 * The emulator applies that only to its own list; a package opened by link would start at 100 MHz
 * and stutter or stay silent, so the player asks for the faster chip itself.
 * `autostart`: our copy starts at once where the browser lets the page play sound, else it shows Start.
 */
export function emulatorUrl(base: string, packagePath: string, name: string, origin: string, mhz?: number, autostart = false) {
  const params = new URLSearchParams({ package: `${origin}${packagePath}`, name, embed: "1" });
  if (mhz && mhz > 100) params.set("mhz", String(mhz));
  if (autostart) params.set("autostart", "1");
  return `${base}?${params}`;
}

/**
 * The emulated device, playing one firmware package. It is on this site, so it loads with the page and
 * starts by itself where the browser allows sound without a click (after the click on Play that led here,
 * in most browsers); otherwise its Start button is the one click left.
 */
export function EmulatorFrame({ base, full, packagePath, name, mhz }: { base: string; full: string; packagePath: string; name: string; mhz?: number }) {
  const origin = useSyncExternalStore(noSubscribe, () => (location.protocol === "https:" ? location.origin : FALLBACK_ORIGIN), () => null);

  if (!origin) return <div className="emulator-frame emulator-loading" aria-hidden="true" />;
  const src = emulatorUrl(base, packagePath, name, origin, mhz, true);
  return (
    <div className="emulator-wrap">
      <iframe
        className="emulator-frame"
        src={src}
        title={`${name} running in the FM-1 emulator`}
        allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
      />
      <p className="small muted" style={{ margin: "6px 0 0" }}>
        It starts by itself; if your browser wants a click first, press <strong>Start</strong>. Some firmwares open with a setup guide or menu: follow it on the screen first (often <strong>HOME</strong> skips it), then the keys play. Keys: <span className="mono">A S D F G H J K L</span> (white),{" "}
        <span className="mono">W E R Y U O P</span> (black), <span className="mono">Z X</span> octave. Sound stutters?
        Pick a lower clock in the emulator or close the browser&apos;s developer tools.{" "}
        <a href={emulatorUrl(full, packagePath, name, origin, mhz).replace("&embed=1", "")} target="_blank" rel="noopener">
          Open the full emulator ↗
        </a>
      </p>
    </div>
  );
}
