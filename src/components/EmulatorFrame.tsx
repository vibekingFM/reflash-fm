"use client";

import { ArrowSquareOut, ArrowsOut, DeviceRotate, Play, SlidersHorizontal, Stop, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore, ViewTransition, type ReactNode } from "react";
import { applySkin, playerState, pressStart, setFullView, setSettings, type PlayerState } from "@/lib/emulatorSkin";
import { holdSound } from "@/lib/player";
import { picName } from "@/lib/picName";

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
 * The emulated device, playing one firmware package. After a press on Play it starts by itself, with the sound that press
 * opened (lib/player.ts). Whoever comes straight to the page (a shared link) sees the synth and presses it anywhere, or any
 * letter key. From then on the computer's keys play it.
 */
export function EmulatorFrame({
  id,
  base,
  full,
  packagePath,
  name,
  mhz,
  toolbar,
  poster,
  onStop,
}: {
  id: string;
  base: string;
  full: string;
  packagePath: string;
  name: string;
  mhz?: number;
  /** At the end of the bar under the synth (the page's "Play another" dropdown). */
  toolbar?: ReactNode;
  /** The firmware's screen, shown until the synth is there. */
  poster?: string;
  onStop: () => void;
}) {
  const origin = useSyncExternalStore(noSubscribe, () => (location.protocol === "https:" ? location.origin : FALLBACK_ORIGIN), () => null);

  const frame = useRef<HTMLIFrameElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  // Fullscreen (owner, 2026-12-13: "auf mobil mit einem Klick im Querformat im Vollbild"): only the synth, as big as the
  // screen allows. Where the browser has a fullscreen mode it is used and the phone is turned to landscape (Android);
  // an iPhone has none for a page, so the player then simply covers the page and asks to turn the phone.
  const [big, setBig] = useState(false);
  const [settings, showSettings] = useState(false);
  const [state, setState] = useState<PlayerState>("loading");
  const started = state === "running";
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

  useEffect(holdSound, []);
  useEffect(() => {
    if (started) return;
    const look = window.setInterval(() => frame.current && setState(playerState(frame.current)), 120);
    return () => window.clearInterval(look);
  }, [started]);
  // The computer's keys go to the synth as soon as it runs (not while the visitor writes in a field).
  useEffect(() => {
    if (started && !document.activeElement?.matches("input, textarea, select")) frame.current?.focus({ preventScroll: true });
  }, [started]);
  const asks = state === "waiting" || state === "failed";
  const press = () => {
    if (!frame.current) return;
    pressStart(frame.current);
    setState("loading");
  };
  useEffect(() => {
    if (!asks) return;
    const key = (e: KeyboardEvent) => /^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as Element).matches?.("input, textarea, select") && press();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [asks]);
  useEffect(() => {
    if (frame.current) setSettings(frame.current, settings);
  }, [settings, started]);

  return (
    <div ref={wrap} className={big ? "emulator-wrap is-full" : "emulator-wrap"}>
      <ViewTransition name={picName(id)} share="pic" default="none">
        <div className="emulator-stage">
          {origin && (
            <iframe
              ref={frame}
              className="emulator-frame"
              src={emulatorUrl(base, packagePath, name, origin, mhz, true)}
              title={`${name} running in the browser player`}
              allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
            />
          )}
          <div className="emulator-poster" data-gone={started || asks || undefined} aria-hidden={started || asks}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the firmware's screen, from the maker's repository or our captures */}
            {poster && <img src={poster} alt="" referrerPolicy="no-referrer" />}
            <p role="status">{state === "loading" ? `Starting ${name}` : ""}</p>
          </div>
          {asks && (
            <button type="button" className="emulator-press" onClick={press}>
              <span className="emulator-press-play">
                <Play size={34} weight="fill" aria-hidden="true" />
              </span>
              {state === "failed" ? "It did not start. Press to try again" : `Play ${name}`}
            </button>
          )}
        </div>
      </ViewTransition>
      {big && (
        <>
          <button type="button" className="emulator-close" onClick={leave} aria-label="Leave fullscreen" title="Leave fullscreen">
            <X size={22} weight="bold" aria-hidden="true" />
          </button>
          <p className="emulator-turn">
            <DeviceRotate size={20} aria-hidden="true" />
            Turn your phone sideways for the biggest synth.
          </p>
        </>
      )}
      <div className="emulator-bar">
        <button type="button" className="btn emulator-fs" onClick={enter}>
          <ArrowsOut size={18} weight="bold" aria-hidden="true" />
          Fullscreen
        </button>
        <button type="button" className="btn" onClick={onStop}>
          <Stop size={16} weight="fill" aria-hidden="true" />
          Stop
        </button>
        <button type="button" className="btn max-md:hidden" aria-pressed={settings} onClick={() => showSettings(!settings)}>
          <SlidersHorizontal size={18} aria-hidden="true" />
          Settings
        </button>
        {toolbar}
      </div>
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
        <p className="m-0 text-[14px] text-fg-3">
          The sound stutters? Pick another clock under Settings, or try the{" "}
          <a href={origin ? emulatorUrl(full, packagePath, name, origin, mhz).replace("&embed=1", "") : full} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-fg-2">
            full emulator <ArrowSquareOut size={14} aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  );
}
