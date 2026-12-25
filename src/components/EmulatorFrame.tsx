"use client";

import { ArrowSquareOut, ArrowsOut, DeviceRotate, Question, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { SourcedSheet } from "@/lib/controls";
import { applySkin, setFullView } from "@/lib/emulatorSkin";
import { layoutFor } from "@/lib/layouts";
import { KeyHelpCoach, KeyHelpLayer, KeyHelpList, useKeyHelp } from "./KeyHelp";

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
export function EmulatorFrame({
  base,
  full,
  packagePath,
  name,
  mhz,
  toolbar,
  device,
  controls,
  playing,
  manual,
  file,
}: {
  base: string;
  full: string;
  /** Our address of the package; not needed with `file`. */
  packagePath?: string;
  name: string;
  mhz?: number;
  /** "m-vave/fm-1": whose panel this is, for the key help. */
  device: string;
  /** What the controls do in this firmware, when someone wrote it down. */
  controls?: SourcedSheet;
  /** How it is played, from its description: the one line shown when there is no sheet. */
  playing?: string;
  manual?: string;
  /** A package from the visitor's computer (their own build). It stays in the browser. */
  file?: File;
  /** Shown in the bar over the player, before Fullscreen (the page's "Play another" dropdown). */
  toolbar?: ReactNode;
}) {
  const origin = useSyncExternalStore(noSubscribe, () => (location.protocol === "https:" ? location.origin : FALLBACK_ORIGIN), () => null);

  const frame = useRef<HTMLIFrameElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  // Fullscreen (owner, 2026-12-13: "auf mobil mit einem Klick im Querformat im Vollbild"): only the synth, as big as the
  // screen allows. Where the browser has a fullscreen mode it is used and the phone is turned to landscape (Android);
  // an iPhone has none for a page, so the player then simply covers the page and asks to turn the phone.
  const [big, setBig] = useState(false);
  const help = useKeyHelp(frame, wrap, device, controls, !!origin);
  const layout = layoutFor(device);
  const enter = () => {
    setBig(true);
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const ask = el?.requestFullscreen ? el.requestFullscreen({ navigationUI: "hide" }) : (el?.webkitRequestFullscreen?.(), undefined);
    Promise.resolve(ask)
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.("landscape"))
      .catch(() => {});
    frame.current?.focus();
  };
  const leave = () => {
    setBig(false);
    try {
      (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
    } catch {}
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };

  useEffect(() => {
    const f = frame.current;
    if (f) setFullView(f, big);
    if (!big) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    // leaving the browser's fullscreen (Back, Esc, a swipe) leaves ours too
    let wasNative = false;
    const change = () => {
      if (document.fullscreenElement) wasNative = true;
      else if (wasNative) setBig(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBig(false);
    document.addEventListener("fullscreenchange", change);
    window.addEventListener("keydown", esc);
    f?.contentWindow?.addEventListener("keydown", esc);
    return () => {
      root.style.overflow = before;
      document.removeEventListener("fullscreenchange", change);
      window.removeEventListener("keydown", esc);
      f?.contentWindow?.removeEventListener("keydown", esc);
    };
  }, [big]);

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
      setFullView(f, f.dataset.full === "1");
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

  // The visitor's own file goes into the emulator's own file picker, as if they had chosen it there, then Start.
  useEffect(() => {
    const f = frame.current;
    if (!f || !file || !origin) return;
    let given = false;
    const id = window.setInterval(() => {
      const doc = f.contentDocument;
      const input = doc?.getElementById("open") as HTMLInputElement | null;
      const win = f.contentWindow as (Window & typeof globalThis) | null;
      if (!doc || !win || !input) return;
      if (given) {
        // it has read the file; an older one the emulator remembers must not start in its place
        if (!doc.getElementById("status")?.textContent?.includes(file.name)) return;
        window.clearInterval(id);
        const start = doc.getElementById("start") as HTMLButtonElement | null;
        if (start && !start.hidden && !start.disabled) start.click();
        return;
      }
      const dt = new win.DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new win.Event("change"));
      given = input.files?.length === 0; // the emulator empties its picker once it listens
    }, 400);
    return () => window.clearInterval(id);
  }, [file, origin]);

  if (!origin) return <div className="emulator-frame emulator-loading" aria-hidden="true" />;
  const src = packagePath ? emulatorUrl(base, packagePath, name, origin, mhz, true) : `${base}?embed=1`;
  return (
    <div ref={wrap} className={`emulator-wrap${big ? " is-full" : ""}${help.on ? " has-help" : ""}`}>
      <div className="emulator-bar">
        {toolbar}
        {help.available && (
          <button type="button" className="button keyhelp-toggle" aria-pressed={help.on} onClick={() => help.setOn(!help.on)}>
            <Question size={18} weight="bold" aria-hidden="true" />
            {help.on ? "Hide controls" : "What do the buttons do?"}
          </button>
        )}
        <button type="button" className="button emulator-fs" onClick={enter}>
          <ArrowsOut size={18} weight="bold" aria-hidden="true" />
          Fullscreen
        </button>
      </div>
      {layout && <KeyHelpCoach help={help} layout={layout} name={name} playing={playing} manual={manual} />}
      <iframe
        ref={frame}
        className="emulator-frame"
        src={src}
        title={`${name} running in the FM-1 emulator`}
        allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
      />
      {layout && <KeyHelpLayer help={help} layout={layout} />}
      {layout && <KeyHelpList help={help} layout={layout} />}
      {big && (
        <>
          {help.available && (
            <button type="button" className="emulator-close emulator-ask" aria-pressed={help.on} onClick={() => help.setOn(!help.on)} aria-label={help.on ? "Hide controls" : "What do the buttons do?"} title={help.on ? "Hide controls" : "What do the buttons do?"}>
              <Question size={22} weight="bold" aria-hidden="true" />
            </button>
          )}
          <button type="button" className="emulator-close" onClick={leave} aria-label="Leave fullscreen" title="Leave fullscreen">
            <X size={22} weight="bold" aria-hidden="true" />
          </button>
          <p className="emulator-turn">
            <DeviceRotate size={20} aria-hidden="true" />
            Turn your phone sideways for the biggest synth.
          </p>
        </>
      )}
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
          Press <strong>Start</strong> if your browser asks for a click. Sound stutters? Pick another clock under the synth.{" "}
          <a href={packagePath ? emulatorUrl(full, packagePath, name, origin, mhz).replace("&embed=1", "") : full} target="_blank" rel="noopener" className="inline-flex items-center gap-1">
            Full emulator <ArrowSquareOut size={14} aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  );
}
