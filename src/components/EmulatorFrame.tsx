"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { applySkin } from "@/lib/emulatorSkin";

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

  const frame = useRef<HTMLIFrameElement>(null);

  // The site's look in the frame, and the frame as tall as what is in it (no box with empty room or a scrollbar).
  useEffect(() => {
    const f = frame.current;
    if (!f) return;
    let observed: Element | null = null;
    const fit = new ResizeObserver(() => {
      const doc = f.contentDocument;
      if (doc?.body) f.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`;
    });
    const dress = () => {
      if (!applySkin(f)) return false;
      const body = f.contentDocument?.body;
      if (body && body !== observed) {
        if (observed) fit.unobserve(observed);
        fit.observe(body);
        observed = body;
      }
      return true;
    };
    // as soon as the frame's page has a head (before its scripts and the chip load), so it never shows dark first
    const early = window.setInterval(() => dress() && window.clearInterval(early), 30);
    f.addEventListener("load", dress);
    const theme = new MutationObserver(dress);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", dress);
    return () => {
      window.clearInterval(early);
      f.removeEventListener("load", dress);
      theme.disconnect();
      fit.disconnect();
      window.removeEventListener("resize", dress);
    };
  }, [origin]);

  if (!origin) return <div className="emulator-frame emulator-loading" aria-hidden="true" />;
  const src = emulatorUrl(base, packagePath, name, origin, mhz, true);
  return (
    <div className="emulator-wrap">
      <iframe
        ref={frame}
        className="emulator-frame"
        src={src}
        title={`${name} running in the FM-1 emulator`}
        allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
      />
      <div className="emulator-help">
        <dl className="keymap">
          <div>
            <dt>White keys</dt>
            <dd>{"ASDFGHJKL".split("").map((k) => <kbd key={k}>{k}</kbd>)}</dd>
          </div>
          <div>
            <dt>Black keys</dt>
            <dd>{"WERYUOP".split("").map((k) => <kbd key={k}>{k}</kbd>)}</dd>
          </div>
          <div>
            <dt>Octave</dt>
            <dd><kbd>Z</kbd><kbd>X</kbd></dd>
          </div>
        </dl>
        <p className="small muted m-0">
          It starts by itself; if your browser wants a click first, press <strong>Start</strong>. Some firmwares open with a
          setup guide or menu: follow it on the screen first (often <strong>HOME</strong> skips it). Sound stutters? Pick a
          lower clock below the synth or close the browser&apos;s developer tools.{" "}
          <a href={emulatorUrl(full, packagePath, name, origin, mhz).replace("&embed=1", "")} target="_blank" rel="noopener" className="inline-flex items-center gap-1">
            Full emulator <ArrowSquareOut size={14} aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  );
}
