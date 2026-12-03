"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * The emulator runs on its own site and fetches the package from our /api/package over https.
 * On a local http dev server that is not possible, so it then uses the deployed site's copy.
 */
const FALLBACK_ORIGIN = process.env.NEXT_PUBLIC_PACKAGE_ORIGIN ?? "https://reflash-fm.vercel.app";

export function emulatorUrl(base: string, packagePath: string, name: string, origin: string) {
  const params = new URLSearchParams({ package: `${origin}${packagePath}`, name, embed: "1" });
  return `${base}?${params}`;
}

/** The emulated device, playing one firmware package. */
export function EmulatorFrame({ base, packagePath, name }: { base: string; packagePath: string; name: string }) {
  const origin = useSyncExternalStore(
    noSubscribe,
    () => (location.protocol === "https:" ? location.origin : FALLBACK_ORIGIN),
    () => null,
  );

  if (!origin) return <div className="emulator-frame emulator-loading" aria-hidden="true" />;
  const src = emulatorUrl(base, packagePath, name, origin);
  return (
    <div className="emulator-wrap">
      <iframe
        className="emulator-frame"
        src={src}
        title={`${name} running in the FM-1 emulator`}
        allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
      />
      <p className="small muted" style={{ margin: "6px 0 0" }}>
        Press <strong>Start</strong> to boot it. Keys: <span className="mono">A S D F G H J K L</span> (white),{" "}
        <span className="mono">W E R Y U O P</span> (black), <span className="mono">Z X</span> octave. Sound stutters?
        Pick a lower clock in the emulator or close the browser&apos;s developer tools.{" "}
        <a href={src.replace("&embed=1", "")} target="_blank" rel="noopener">
          Open the full emulator ↗
        </a>
      </p>
    </div>
  );
}
