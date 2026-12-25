// Where every control sits on the panel the emulator draws, for the labels the player lays on it (src/components/KeyHelp.tsx).
// Asks the emulator itself: its wasm has a hit test for each pixel of the panel. Runs after every new copy of the
// emulator (scripts/sync-emulator.mjs); by hand: node scripts/emulator-panel.mjs
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LAYOUTS, controlIds } from "../src/lib/layouts.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src", "data", "emulator-panel.json");

/** `n` note keys from the MIDI-like semitone `first` (0 = C) as w1.. and b1.., in the order of the emulator's ids. */
const keys = (n, first) => {
  let w = 0, b = 0;
  return Array.from({ length: n }, (_, i) => ([1, 3, 6, 8, 10].includes((first + i) % 12) ? `b${++b}` : `w${++w}`));
};
const seq = (n, name) => Array.from({ length: n }, (_, i) => `${name}${i + 1}`);

// The emulator's numbers for its controls (panel_hit): knobs from 0, keys and buttons from 100, pads 200, faders 300, wheels 400.
const FM1_BUTTONS = ["oct_down", "oct_up", "fx", "sel", "env", "lfo", "edit", "glo", "home", "save", "arp", "seq", "play", "rec"];
const DEVICES = {
  "m-vave/fm-1": {
    board: 0,
    names: { 0: ["select", "presets", "algorithm", "knob1", "knob2", "knob3", "knob4", "master"], 100: [...FM1_BUTTONS, ...keys(27, 5)] },
    // the order of the lights in the emulator's frames is that of the keys and buttons
    lights: [...FM1_BUTTONS, ...keys(27, 5)],
  },
  "m-vave/smk-37": {
    board: 1,
    names: {
      0: seq(8, "k"),
      100: [...keys(37, 0), "knob_bank", "fader_bank", "left", "right", "octave_down", "octave_up", "arp", "note_repeat", "scale", "chord", "globe", "rt", "play", "stop", "rec", "seq", "seq_play", "seq_rec"],
      200: seq(16, "pad"),
      300: seq(4, "f"),
      400: ["pitch", "mod"],
    },
    lights: [], // not checked against the hardware's order, so the page is switched by hand there
  },
};

export async function writePanel() {
  const wasm = await readFile(path.join(ROOT, "public", "emu", "fm1_web.wasm"));
  const ui = (await WebAssembly.instantiate(wasm, { env: { fm1_jit_compile: () => 0 } })).instance.exports;
  const out = {};
  for (const [device, { board, names, lights }] of Object.entries(DEVICES)) {
    ui.panel_board(board);
    const width = ui.panel_width(), height = ui.panel_height();
    const boxes = {};
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const hit = ui.panel_hit(x, y);
        if (hit < 0) continue;
        const base = hit < 100 ? 0 : Math.floor(hit / 100) * 100;
        const id = names[base]?.[hit - base];
        if (!id) throw new Error(`${device}: the emulator has a control ${hit} this script does not know`);
        const b = (boxes[id] ??= [x, y, x, y]);
        b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y);
      }
    const known = controlIds(LAYOUTS[device]);
    const missing = [...known].filter((id) => !boxes[id]), extra = Object.keys(boxes).filter((id) => !known.has(id));
    if (missing.length || extra.length) throw new Error(`${device}: panel and layout differ (missing ${missing}; extra ${extra})`);
    out[device] = { width, height, lights, boxes };
  }
  await writeFile(OUT, `${JSON.stringify(out)}\n`);
  console.log(`emulator panel: ${Object.entries(out).map(([d, p]) => `${d} ${Object.keys(p.boxes).length} controls`).join(", ")}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await writePanel();
