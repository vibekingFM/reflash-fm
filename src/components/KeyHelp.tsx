"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import PANELS from "@/data/emulator-panel.json";
import { pageForLights, type Control, type ControlPage, type SourcedSheet } from "@/lib/controls";
import type { Layout } from "@/lib/layouts";

/**
 * Key help in the player: what every control does right now, written on the synth itself. The labels lie over the
 * emulator's frame and let every touch through, so you keep playing. The page follows the firmware's own button
 * lights (read from the emulator's messages to its page; nothing in public/emu is changed); where the lights say
 * nothing, the visitor turns the page. A firmware nobody wrote a sheet for still gets the computer keys and what
 * kind of control each one is, never a made-up function.
 */

type Box = [number, number, number, number];
type Panel = { width: number; height: number; lights: string[]; boxes: Record<string, Box> };
const panels = PANELS as unknown as Record<string, Panel>;

const KEYBOARD = "keyboard";
const PIANO = "awsedftgyhujkolp;'";

/** Which computer key presses which control (public/emu/main.js). */
function computerKeys(device: string): Map<string, string> {
  const m = new Map<string, string>();
  const semis = (first: number, n: number) => {
    let w = 0, b = 0;
    return Array.from({ length: n }, (_, i) => ([1, 3, 6, 8, 10].includes((first + i) % 12) ? `b${++b}` : `w${++w}`));
  };
  const smk = device === "m-vave/smk-37";
  const notes = smk ? semis(0, 37).slice(12) : semis(5, 27).slice(7);
  [...PIANO].forEach((k, i) => notes[i] && m.set(k, notes[i]));
  if (smk) {
    m.set("z", "octave_down").set("x", "octave_up").set(" ", "seq_play");
    for (let i = 1; i <= 8; i++) m.set(String(i), `pad${i}`);
  } else {
    m.set("z", "oct_down").set("x", "oct_up").set(" ", "play");
    ["fx", "sel", "env", "lfo", "edit", "glo", "home", "save", "arp", "seq"].forEach((id, i) => m.set(String((i + 1) % 10), id));
  }
  return m;
}
const keyName = (k: string) => (k === " " ? "SPACE" : k.toUpperCase());

/** The page that is true for every firmware: the computer keys, and how to work a control with a mouse or finger. */
function keyboardPage(device: string, touch: boolean): ControlPage {
  const smk = device === "m-vave/smk-37";
  const keys = computerKeys(device);
  const controls: Control[] = [];
  const knobs = smk ? Array.from({ length: 8 }, (_, i) => `k${i + 1}`) : ["knob1", "knob2", "knob3", "knob4"];
  if (touch) {
    controls.push({ ids: knobs, label: "DRAG", does: "Knobs: put a finger on one and drag up or down." });
    if (!smk) controls.push({ ids: ["select", "presets", "algorithm", "master"], label: "DRAG", does: "These turn the same way." });
  } else {
    controls.push({ ids: knobs, label: "DRAG", does: "Knobs: drag up or down, or scroll over one." });
    if (!smk)
      controls.push(
        { ids: ["select"], label: "← →", does: "Left and right arrow keys turn it." },
        { ids: ["presets"], label: "↑ ↓", does: "Up and down arrow keys turn it." },
        { ids: ["algorithm"], label: ", .", does: "Comma and period turn it." },
      );
    for (const [k, id] of keys) controls.push({ ids: [id], label: keyName(k), does: `Computer key ${k === " " ? "Space" : k.toUpperCase()}.` });
    if (!smk) controls.push({ ids: ["rec"], label: "SHIFT SPC", does: "Shift and Space." });
  }
  return { id: KEYBOARD, name: touch ? "Touch" : "Computer keys", controls };
}

/** The name printed on the device, for the list. */
export function printedName(id: string, layout: Layout): string {
  const part = layout.parts.find((p) => "id" in p && p.id === id);
  if (part?.kind === "key") return `${part.black ? "Black" : "White"} key ${id.slice(1)}`;
  if (part?.kind === "pad") return `Pad ${id.slice(3)}`;
  return (part && "label" in part && part.label) || id.toUpperCase();
}
export function printedNames(ids: string[], layout: Layout): string {
  if (ids.length === 1) return printedName(ids[0], layout);
  const groups: [string, number[]][] = [];
  const rest: string[] = [];
  for (const id of ids) {
    const m = printedName(id, layout).match(/^(White key |Black key |Pad |KNOB|K|FADER)(\d+)$/);
    if (!m) rest.push(printedName(id, layout));
    else {
      const g = groups.find(([p]) => p === m[1]);
      if (g) g[1].push(+m[2]);
      else groups.push([m[1], [+m[2]]]);
    }
  }
  const spans = groups.map(([p, n]) => {
    const run = n.length > 1 && n.every((x, i) => i === 0 || x === n[i - 1] + 1);
    const word = p.endsWith(" ") && n.length > 1 ? p.replace(/ $/, "s ") : p;
    return `${word}${run ? `${n[0]} to ${n.at(-1)}` : n.join(", ")}`;
  });
  return [...spans, ...rest].join(", ");
}

type EmuWindow = Window & { AudioWorkletNode?: typeof AudioWorkletNode; __scLights?: boolean };

export type KeyHelpState = ReturnType<typeof useKeyHelp>;

export function useKeyHelp(frame: RefObject<HTMLIFrameElement | null>, wrap: RefObject<HTMLDivElement | null>, device: string, sourced: SourcedSheet | undefined, ready: boolean) {
  const sheet = sourced?.sheet;
  const panel = panels[device];
  const [on, setOnState] = useState(false);
  const [touch, setTouch] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [lit, setLit] = useState<string>("");
  const [auto, setAuto] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [rect, setRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const pages = useMemo(() => (panel ? [...(sheet?.pages ?? []), keyboardPage(device, touch)] : []), [sheet, device, touch, panel]);
  const page = pages.find((p) => p.id === picked) ?? pages[0];

  useEffect(() => {
    // the visitor's own choice from the last time, and what they hold in their hand; both only known in the browser
    const t = window.setTimeout(() => {
      setTouch(matchMedia("(hover: none)").matches);
      try {
        setOnState(localStorage.getItem("synthcoders:keyhelp") === "on");
      } catch {}
    });
    return () => window.clearTimeout(t);
  }, []);
  const setOn = useCallback((v: boolean) => {
    setOnState(v);
    try {
      localStorage.setItem("synthcoders:keyhelp", v ? "on" : "off");
    } catch {}
  }, []);

  // the lights decide the page, until the visitor picks one; the next change of the lights takes over again
  const handleLights = useRef<(ids: Set<string>) => void>(() => {});
  useEffect(() => {
    handleLights.current = (ids) => {
      const key = [...ids].sort().join(" ");
      if (key === lit) return;
      setLit(key);
      if (!sheet) return;
      setPicked((now) => {
        const next = pageForLights(sheet, ids, now ?? undefined);
        if (next) setAuto(true);
        return next ?? now;
      });
    };
  });

  useEffect(() => {
    const f = frame.current;
    if (!f || !panel || !ready) return;
    const keys = computerKeys(device);
    let doc: Document | null = null;
    let undo = () => {};

    const listenLights = () => {
      const win = f.contentWindow as EmuWindow | null;
      if (!win?.AudioWorkletNode || win.__scLights || f.contentDocument?.URL === "about:blank") return;
      win.__scLights = true;
      const Base = win.AudioWorkletNode;
      win.AudioWorkletNode = class extends Base {
        constructor(...args: ConstructorParameters<typeof AudioWorkletNode>) {
          super(...args);
          this.port.addEventListener("message", (e: MessageEvent) => {
            if (e.data?.type !== "frame" || !e.data.leds) return;
            const leds = e.data.leds as Float32Array;
            // dim "find me in the dark" lights are not a lit button: at least half as bright as the brightest one
            const buttons = panel.lights.map((id, i) => [id, leds[i]] as const).filter(([id]) => !/^[wb]\d/.test(id));
            const max = Math.max(0, ...buttons.map(([, v]) => v));
            handleLights.current(new Set(buttons.filter(([, v]) => v > 0.02 && v >= max / 2).map(([id]) => id)));
          });
        }
      };
    };

    const hook = () => {
      listenLights();
      const d = f.contentDocument;
      const canvas = d?.getElementById("panel") as HTMLCanvasElement | null;
      if (!d || !canvas || d === doc) return;
      undo();
      doc = d;
      const measure = () => {
        const w = wrap.current?.getBoundingClientRect(), o = f.getBoundingClientRect(), c = canvas.getBoundingClientRect();
        if (!w || !c.width) return setRect(null); // hidden: the 3D view is on
        const next = { left: o.left - w.left + c.left, top: o.top - w.top + c.top, width: c.width, height: c.height };
        setRect((r) => (r && Math.abs(r.left - next.left) + Math.abs(r.top - next.top) + Math.abs(r.width - next.width) < 0.5 ? r : next));
      };
      const at = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * panel.width, y = ((e.clientY - r.top) / r.height) * panel.height;
        const hit = Object.entries(panel.boxes).find(([, b]) => x >= b[0] - 4 && x <= b[2] + 4 && y >= b[1] - 4 && y <= b[3] + 4);
        if (hit) setActive(hit[0]);
      };
      const key = (e: KeyboardEvent) => {
        const arrows: Record<string, string> = device === "m-vave/fm-1" ? { ArrowLeft: "select", ArrowRight: "select", ArrowUp: "presets", ArrowDown: "presets", ",": "algorithm", ".": "algorithm" } : {};
        const id = e.key === " " && e.shiftKey && device === "m-vave/fm-1" ? "rec" : (arrows[e.key] ?? keys.get(e.key.toLowerCase()));
        if (id) setActive(id);
      };
      const ro = new ResizeObserver(measure);
      ro.observe(canvas);
      if (d.body) ro.observe(d.body);
      ro.observe(f);
      if (wrap.current) ro.observe(wrap.current);
      canvas.addEventListener("pointerdown", at);
      canvas.addEventListener("pointermove", at);
      d.defaultView?.addEventListener("keydown", key);
      undo = () => {
        ro.disconnect();
        canvas.removeEventListener("pointerdown", at);
        canvas.removeEventListener("pointermove", at);
        d.defaultView?.removeEventListener("keydown", key);
      };
      measure();
    };
    // early and often enough to be there before the emulator makes its audio node, then only on a new page
    const early = window.setInterval(hook, 25);
    const stop = window.setTimeout(() => window.clearInterval(early), 20000);
    f.addEventListener("load", hook);
    return () => {
      window.clearInterval(early);
      window.clearTimeout(stop);
      f.removeEventListener("load", hook);
      undo();
    };
  }, [frame, wrap, device, panel, ready]);

  const shown = rect !== null;
  // the labels need the flat panel, and the line above it some of the window's height
  useEffect(() => {
    frame.current?.contentDocument?.documentElement.style.setProperty("--site-help", on ? "84px" : "0px");
    if (!on) return;
    const b = frame.current?.contentDocument?.getElementById("view3d");
    if (b?.getAttribute("aria-pressed") === "true") b.click();
  }, [on, frame, shown]);

  return {
    available: !!panel, on, setOn, sourced, sheet, pages, page, active, setActive, rect, panel,
    auto: auto && page?.id !== KEYBOARD,
    pick: (id: string) => setPicked(id),
    control: page?.controls.find((c) => active && c.ids.includes(active)),
  };
}

/* ---------------------------------------------------------------- the labels on the synth */

type Tag = { key: string; ids: string[]; label: string; x: number; y: number; w: number; from?: [number, number]; span?: [number, number] };

/** Where each label goes, in the panel's own pixels. Buttons are narrow, so theirs stand beside the row, in two steps. */
function place(page: ControlPage, panel: Panel, h: number, layout: Layout): Tag[] {
  const tags: Tag[] = [];
  const rows: { y: number; bottom: number; ids: string[] }[] = [];
  const isKey = (id: string) => /^([wb]\d+|pad\d+)$/.test(id);
  const isKnob = (id: string) => /^(knob\d|k\d|master|select|presets|algorithm)$/.test(id);
  for (const [id, b] of Object.entries(panel.boxes)) {
    if (isKey(id) || isKnob(id)) continue;
    const row = rows.find((r) => Math.abs(r.y - b[1]) < 6);
    if (row) row.ids.push(id);
    else rows.push({ y: b[1], bottom: b[3], ids: [id] });
  }
  for (const c of page.controls) {
    // neighbours in one row with one meaning share one label
    const groups: string[][] = [];
    for (const id of [...c.ids].sort((a, b) => panel.boxes[a][0] - panel.boxes[b][0])) {
      const b = panel.boxes[id];
      const g = groups.find((x) => {
        const last = panel.boxes[x.at(-1)!];
        return Math.abs(last[1] - b[1]) < 6 && b[0] - last[2] < (b[2] - b[0]) * 2.4 && x.at(-1)![0] === id[0];
      });
      if (g) g.push(id);
      else groups.push([id]);
    }
    for (const ids of groups) {
      // PLAY that plays needs no second label
      if (ids.length === 1 && c.label === printedName(ids[0], layout)) continue;
      const first = panel.boxes[ids[0]], last = panel.boxes[ids.at(-1)!];
      const x = (first[0] + last[2]) / 2, w = last[2] - first[0];
      const key = `${c.label}-${ids[0]}`;
      if (ids.length > 1) tags.push({ key, ids, label: c.label, x, y: isKey(ids[0]) ? (first[1] + first[3]) / 2 : first[3] - h * 0.1, w, span: [first[0], last[2]] });
      else if (isKey(ids[0])) tags.push({ key, ids, label: c.label, x, y: first[3] - h * 0.95, w: w + 6 });
      else if (isKnob(ids[0])) tags.push({ key, ids, label: c.label, x, y: first[3] - h * 0.5, w: w + 6 });
      else {
        const row = rows.find((r) => r.ids.includes(ids[0]))!;
        const col = row.ids.indexOf(ids[0]);
        const wide = w > 90;
        const above = rows.some((r) => r !== row && r.y > row.y && r.y - row.bottom < 40 && r.ids.length === row.ids.length && row.ids.length > 2);
        const step = wide ? 0 : col % 2;
        const y = above ? first[1] - h * (0.65 + step * 1.08) : last[3] + h * (0.75 + step * 1.12);
        tags.push({ key, ids, label: c.label, x, y, w: wide ? w : w * 2.1, from: [x, above ? first[1] : first[3]] });
      }
    }
  }
  return tags;
}

/** Barlow Condensed's capitals are about 0.46 of the font size wide. */
const fit = (label: string, w: number, size: number) => Math.min(size, w / (label.length * 0.47 + 0.5));

export function KeyHelpLayer({ help, layout }: { help: KeyHelpState; layout: Layout }) {
  const { on, rect, panel, page, active } = help;
  if (!on || !rect || !panel || !page) return null;
  const px = panel.width / rect.width;
  const readable = rect.width >= 520;
  const size = 11.5 * px;
  const h = size * 1.3;
  return (
    <svg
      className="keyhelp-layer"
      style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
      viewBox={`0 0 ${panel.width} ${panel.height}`}
      aria-hidden="true"
    >
      {/* too small for words (a phone held upright): only which controls do something; the words are in the list */}
      {!readable
        ? page.controls.flatMap((c) => c.ids.map((id) => {
            const b = panel.boxes[id];
            const hot = help.control === c;
            return <rect key={`${c.label}-${id}`} x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} rx={14} className={hot ? "keyhelp-ring is-on" : "keyhelp-ring"} />;
          }))
        : place(page, panel, h, layout).map((t) => {
            const fs = fit(t.label, t.w, size);
            const w = t.label.length * fs * 0.47 + fs * 0.7;
            const hot = active != null && t.ids.includes(active);
            return (
              <g key={t.key} className={hot ? "keyhelp-tag is-on" : "keyhelp-tag"}>
                {t.span && <path d={`M${t.span[0]} ${t.y}H${t.span[1]}`} />}
                {t.from && <path d={`M${t.from[0]} ${t.from[1]}V${t.y}`} />}
                {hot && t.ids.filter((id) => id === active).map((id) => {
                  const b = panel.boxes[id];
                  return <rect key={id} className="keyhelp-ring is-on" x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} rx={14} />;
                })}
                <rect x={t.x - w / 2} y={t.y - h / 2} width={w} height={h} rx={3 * px} />
                <text x={t.x} y={t.y} fontSize={fs} dy="0.35em" textAnchor="middle">{t.label}</text>
              </g>
            );
          })}
    </svg>
  );
}

/* ---------------------------------------------------------------- the words beside it */

/** One line over the synth: how to start, then whatever you last touched. With the help on, also its pages. */
export function KeyHelpCoach({ help, layout, name, playing, manual }: { help: KeyHelpState; layout: Layout; name: string; playing?: string; manual?: string }) {
  const { sheet, pages, page, control, active, on } = help;
  if (!help.available || !page) return null;
  const isKeyboard = page.id === KEYBOARD;
  const text = control && active && on
    ? { head: `${printedName(active, layout)}${control.label !== printedName(active, layout) ? `: ${control.label}` : ""}`, body: control.does }
    : sheet?.start
      ? { head: "Start here", body: sheet.start }
      : playing
        ? { head: "How it plays", body: `${playing[0].toUpperCase()}${playing.slice(1).replace(/\.$/, "")}.` }
        : null;
  if (!text && !on) return null;
  return (
    <div className="keyhelp-coach">
      {text && (
        <p>
          <strong>{text.head}</strong> {text.body}
        </p>
      )}
      {on && pages.length > 1 && (
        <div className="keyhelp-pages" role="group" aria-label={`Pages of ${name}`}>
          {pages.map((p) => (
            <button key={p.id} type="button" aria-pressed={p === page} onClick={() => help.pick(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      )}
      {on && isKeyboard && !sheet && (
        <p className="keyhelp-none">
          Nobody has written down yet what the buttons do in {name}, so this only shows how to press them.
          Watch its screen{manual ? <>, or read <a href={manual} target="_blank" rel="noopener">the maker&apos;s manual</a></> : null}.
        </p>
      )}
    </div>
  );
}

/** Every control of the open page, in words. Pointing at a line shows the control on the synth. */
export function KeyHelpList({ help, layout }: { help: KeyHelpState; layout: Layout }) {
  const { on, page, sourced, control } = help;
  if (!on || !page) return null;
  // the computer keys stand on the synth; a list of forty letters would say nothing more
  const lines = page.controls.filter((c) => page.id !== KEYBOARD || c.does.length > 20);
  return (
    <div className="keyhelp-list">
      <ul>
        {lines.map((c) => (
          <li key={`${c.label}-${c.ids[0]}`}>
            <button type="button" aria-pressed={control === c} onClick={() => help.setActive(c.ids[0])} onMouseEnter={() => help.setActive(c.ids[0])}>
              <span className="keyhelp-name">{printedNames(c.ids, layout)}</span>
              <span className="keyhelp-does">
                <b>{c.label}</b> {c.does}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {sourced?.source && page.id !== KEYBOARD && (
        <p className="small muted">
          {sourced.by === "maker" ? "Written by the maker of the firmware." : "From the maker's manual, in short words."}{" "}
          <a href={sourced.source} target="_blank" rel="noopener">{sourced.by === "maker" ? "Their file" : "Read the manual"}</a>
          {help.auto && ". The page follows the button that is lit"}.
        </p>
      )}
    </div>
  );
}
