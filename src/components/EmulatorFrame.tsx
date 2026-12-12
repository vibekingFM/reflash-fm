"use client";

import { Play } from "@phosphor-icons/react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * The emulator runs on its own site and fetches the package from our /api/package over https.
 * A local http dev server cannot serve it, and Vercel's preview deployments (from before the move to Cloudflare)
 * sit behind a login the emulator's site cannot pass (the fetch ends in "Failed to fetch"): both use the live
 * site's copy.
 */
const FALLBACK_ORIGIN = process.env.NEXT_PUBLIC_PACKAGE_ORIGIN ?? "https://synthcoders.com";

/**
 * `mhz`: the clock this firmware needs at least, as fm1-emu measured it (src/data/emulator-clocks.json).
 * The emulator applies that only to its own list; a package opened by link would start at 100 MHz
 * and stutter or stay silent, so the player asks for the faster chip itself.
 */
export function emulatorUrl(base: string, packagePath: string, name: string, origin: string, mhz?: number) {
  const params = new URLSearchParams({ package: `${origin}${packagePath}`, name, embed: "1" });
  if (mhz && mhz > 100) params.set("mhz", String(mhz));
  return `${base}?${params}`;
}

/** The emulated device, playing one firmware package. */
export function EmulatorFrame({ base, packagePath, name, mhz }: { base: string; packagePath: string; name: string; mhz?: number }) {
  const origin = useSyncExternalStore(
    noSubscribe,
    () => (location.protocol === "https:" && !location.hostname.endsWith(".vercel.app") ? location.origin : FALLBACK_ORIGIN),
    () => null,
  );

  // Nothing loads from the emulator's site until the visitor asks for it (see /privacy).
  const [started, setStarted] = useState(false);

  if (!origin) return <div className="emulator-frame emulator-loading" aria-hidden="true" />;
  const src = emulatorUrl(base, packagePath, name, origin, mhz);
  if (!started) {
    return (
      <div className="emulator-frame emulator-loading flex flex-col items-center justify-center gap-3 p-6 text-center">
        <button type="button" onClick={() => setStarted(true)} className="button-primary inline-flex h-12 items-center gap-2 px-6 text-base font-semibold">
          <Play size={20} weight="fill" aria-hidden="true" />
          Load the emulator
        </button>
        <p className="small m-0 max-w-[46ch] text-fg-3">
          It loads from {new URL(base).host} (GitHub Pages), which then sees your IP address.{" "}
          <Link href="/privacy">Privacy</Link>
        </p>
      </div>
    );
  }
  return (
    <div className="emulator-wrap">
      <iframe
        className="emulator-frame"
        src={src}
        title={`${name} running in the FM-1 emulator`}
        allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
      />
      <p className="small muted" style={{ margin: "6px 0 0" }}>
        Press <strong>Start</strong> to boot it. Some firmwares open with a setup guide or menu: follow it on the screen first (often <strong>HOME</strong> skips it), then the keys play. Keys: <span className="mono">A S D F G H J K L</span> (white),{" "}
        <span className="mono">W E R Y U O P</span> (black), <span className="mono">Z X</span> octave. Sound stutters?
        Pick a lower clock in the emulator or close the browser&apos;s developer tools.{" "}
        <a href={src.replace("&embed=1", "")} target="_blank" rel="noopener">
          Open the full emulator ↗
        </a>
      </p>
    </div>
  );
}
