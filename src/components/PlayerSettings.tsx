"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { useEffect, useReducer, type ReactNode, type RefObject } from "react";
import { Choose, Segments } from "./Choose";

/** The synth's colours as the emulator names them: the case and the keys. */
const COLOURS: Record<string, [string, string]> = {
  "Grey (Emulator Classic)": ["#54585c", "#6b5049"],
  "Cool Gray": ["#d5cbc6", "#3d3a33"],
  Black: ["#2c2e2d", "#211c14"],
  Orange: ["#a9583c", "#7d4634"],
  "Black & Green": ["#2f3133", "#63b89d"],
  Purple: ["#ad80c4", "#6a4f86"],
  "White & Blue": ["#e6e1d8", "#52687c"],
};

/** The player mends its sound by itself unless switched off (scripts/emulator/sound.js, which keeps the choice). */
type MendingWindow = Window & { synthcodersMend?: (on: boolean) => void };
const mends = () => {
  try {
    return localStorage.getItem("synthcoders:mend-sound") !== "0";
  } catch {
    return true;
  }
};

function Row({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-15 items-center justify-between gap-5 border-t border-line py-2.5">
      <span className="min-w-0">
        <span className="block text-[15px] leading-tight font-semibold">{label}</span>
        {note && <span className="mt-0.5 block text-[13px] leading-snug text-fg-3">{note}</span>}
      </span>
      {children}
    </div>
  );
}

/**
 * The emulator's own settings in plain words, under the synth. They stay the emulator's: each one here works the control
 * of the same name in the frame (hidden there, src/lib/emulatorSkin.ts), so it also remembers them.
 */
export function PlayerSettings({ frame, letters, onLetters, full }: { frame: RefObject<HTMLIFrameElement | null>; letters: boolean | null; onLetters: (on: boolean) => void; full: string }) {
  const [, look] = useReducer((n: number) => n + 1, 0);
  // the frame changes some by itself (a MIDI keyboard plugged in, a faster chip picked), so look again now and then
  useEffect(() => {
    const again = window.setInterval(look, 700);
    return () => window.clearInterval(again);
  }, []);

  const doc = frame.current?.contentDocument;
  const list = (id: string) => doc?.getElementById(id) as HTMLSelectElement | null | undefined;
  const button = (id: string) => doc?.getElementById(id) as HTMLButtonElement | null | undefined;
  const pick = (id: string, value: string) => {
    const select = list(id);
    if (!select) return;
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    look();
  };
  const press = (id: string) => {
    button(id)?.click();
    look();
  };
  const choice = (id: string, label: string, name: (text: string, value: string) => string = (text) => text) => (
    <Choose
      label={label}
      value={list(id)?.value ?? ""}
      onChange={(v) => pick(id, v)}
      groups={[{ items: Array.from(list(id)?.options ?? []).filter((o) => !o.disabled).map((o) => ({ value: o.value, label: name(o.text, o.value) })) }]}
      className="btn btn-sm max-w-[190px] shrink-0"
    />
  );
  const flip = (label: string, on: boolean, change: () => void) => (
    <Switch aria-label={label} checked={on} onCheckedChange={change} className="switch">
      <SwitchThumb className="switch-thumb" />
    </Switch>
  );

  const themes = Array.from(list("theme")?.options ?? []).map((o) => o.value);
  const has3d = button("view3d") && !button("view3d")!.hidden;
  const midi = list("midi");
  return (
    <section aria-label="Settings" className="player-settings mt-4 grid gap-x-12 rounded-3xl bg-raised px-7 py-3 md:grid-cols-2">
      <div className="[&>:first-child]:border-t-0">
        {themes.length > 1 && (
          <Row label="Colour">
            <span role="radiogroup" aria-label="Colour" className="flex flex-wrap justify-end gap-1.5">
              {themes.map((t) => {
                const [shell, keys] = COLOURS[t] ?? ["#777", "#444"];
                const on = list("theme")?.value === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={t.replace(/ \(.*\)/, "")}
                    title={t.replace(/ \(.*\)/, "")}
                    onClick={() => pick("theme", t)}
                    className={`size-8 rounded-full p-0 outline-offset-2 ${on ? "outline-2 outline-accent" : ""}`}
                    style={{ background: `linear-gradient(${shell} 58%, ${keys} 58%)` }}
                  />
                );
              })}
            </span>
          </Row>
        )}
        <Row label="Screen colours">{choice("colours", "Screen colours", (text, value) => (value === "" ? "Original" : text))}</Row>
        {letters !== null && <Row label="Letters on the keys">{flip("Letters on the keys", letters, () => onLetters(!letters))}</Row>}
        <Row label="Big screen">{flip("Big screen", button("bigscreen")?.getAttribute("aria-pressed") === "true", () => press("bigscreen"))}</Row>
        {has3d && (
          <Row label="View">
            <Segments label="View" value={button("view3d")!.getAttribute("aria-pressed") === "true" ? "3d" : "flat"} onChange={() => press("view3d")} items={[{ value: "flat", label: "Flat" }, { value: "3d", label: "3D" }]} />
          </Row>
        )}
      </div>
      <div className="max-md:border-t max-md:border-line md:[&>:first-child]:border-t-0">
        <Row label="MIDI keyboard">{midi?.disabled ? <span className="text-right text-[14px] text-fg-3">Not in this browser</span> : choice("midi", "MIDI keyboard", (text, value) => (value === "" ? "Off" : value === "*" ? "Any" : text))}</Row>
        {midi?.value && <Row label="MIDI channel">{choice("midich", "MIDI channel", (text, value) => (value === "0" ? "Any" : text))}</Row>}
        <Row label="Fix crackling sound" note="May delay the keys a little.">
          {flip("Fix crackling sound", mends(), () => {
            (frame.current?.contentWindow as MendingWindow | null)?.synthcodersMend?.(!mends());
            look();
          })}
        </Row>
        <Row label="Speed" note="Changing it restarts the synth.">
          {choice("mhz", "Speed")}
        </Row>
        <Row label="More options">
          <a href={full} target="_blank" rel="noopener" className="btn btn-sm shrink-0">
            Full emulator
            <ArrowSquareOut size={15} aria-hidden="true" />
          </a>
        </Row>
      </div>
    </section>
  );
}
