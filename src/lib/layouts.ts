/**
 * Measured front panels, for drawings that look like the real device.
 *
 * Positions come from the maker's product photos (m-vave.com), scaled so the housing fills the viewBox.
 * Every control has an id; cheat sheets in src/data/controls.ts refer to these ids.
 */

export type Part =
  | { kind: "frame"; x: number; y: number; w: number; h: number; rx: number; fill?: boolean }
  | { kind: "screen"; x: number; y: number; w: number; h: number; rx: number }
  | { kind: "knob"; id: string; x: number; y: number; r: number; label?: string; ly?: number }
  | { kind: "button"; id: string; x: number; y: number; w: number; h: number; rx: number; label?: string; dark?: boolean }
  | { kind: "key"; id: string; x: number; y: number; w: number; h: number; rx: number; black?: boolean; label?: string }
  | { kind: "pad"; id: string; x: number; y: number; w: number; h: number; rx: number }
  | { kind: "fader"; id: string; x: number; y1: number; y2: number; cap: number; label?: string }
  | { kind: "wheel"; id: string; x: number; y: number; w: number; h: number; label?: string }
  | { kind: "text"; x: number; y: number; text: string };

export type Layout = {
  width: number;
  height: number;
  rx: number;
  parts: Part[];
  source: string;
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* M-VAVE FM-1: 1000 x 595, from fm-1-1.webp (housing 836 px wide in the photo). */
const FM1_KNOBS: Part[] = [
  { kind: "knob", id: "master", x: 80, y: 93, r: 22, label: "MASTER", ly: 47 },
  { kind: "knob", id: "select", x: 185, y: 93, r: 22, label: "SELECT", ly: 47 },
  { kind: "knob", id: "presets", x: 78, y: 198, r: 22, label: "PRESETS", ly: 152 },
  { kind: "knob", id: "algorithm", x: 185, y: 198, r: 22, label: "ALGORITHM", ly: 152 },
  ...[565, 679, 793, 907].map((x, i): Part => ({ kind: "knob", id: `knob${i + 1}`, x, y: 93, r: 22, label: `KNOB${i + 1}`, ly: 47 })),
];
const FM1_BUTTON_X = [578, 640, 703, 765, 830, 892];
const FM1_ROW1 = ["fx", "sel", "env", "lfo", "edit", "glo"];
const FM1_ROW2 = ["home", "save", "arp", "seq", "play", "rec"];
const FM1_NAMES: Record<string, string> = { play: "PLAY", oct_down: "OCT-", oct_up: "OCT+" };
const FM1_WHITE_X = [73, 129, 187, 244, 302, 358, 416, 472, 530, 586, 644, 700, 759, 815, 871, 927];
const FM1_BLACK_X = [99, 157, 213, 328, 384, 500, 556, 614, 728, 784, 899];
const FM1_BLACK_LABEL = ["OP1", "OP2", "OP3", "OP4", "OP5", "OP6", "PIT", "GLO", "MONO", "POLY", ""];

const fm1: Layout = {
  width: 1000,
  height: 595,
  rx: 34,
  source: "https://www.m-vave.com/product.html?id=fm-1",
  parts: [
    ...FM1_KNOBS,
    { kind: "frame", x: 48, y: 253, w: 172, h: 57, rx: 10 },
    { kind: "button", id: "oct_down", x: 56, y: 261, w: 75, h: 41, rx: 8, label: "OCT-" },
    { kind: "button", id: "oct_up", x: 140, y: 261, w: 71, h: 41, rx: 8, label: "OCT+" },
    { kind: "frame", x: 256, y: 41, w: 237, h: 239, rx: 30 },
    { kind: "screen", x: 284, y: 69, w: 182, h: 181, rx: 4 },
    { kind: "frame", x: 537, y: 170, w: 400, h: 136, rx: 16 },
    ...FM1_ROW1.map((id, i): Part => ({ kind: "button", id, x: FM1_BUTTON_X[i] - 24, y: 185, w: 47, h: 40, rx: 8, label: id.toUpperCase() })),
    ...FM1_ROW2.map((id, i): Part => ({ kind: "button", id, x: FM1_BUTTON_X[i] - 24, y: 247, w: 47, h: 40, rx: 8, label: FM1_NAMES[id] ?? id.toUpperCase() })),
    { kind: "frame", x: 32, y: 343, w: 936, h: 228, rx: 40 },
    ...FM1_BLACK_X.map((x, i): Part => ({ kind: "key", id: `b${i + 1}`, x: x - 21, y: 360, w: 42, h: 86, rx: 21, black: true, label: FM1_BLACK_LABEL[i] || undefined })),
    ...FM1_WHITE_X.map((x, i): Part => ({ kind: "key", id: `w${i + 1}`, x: x - 23, y: 457, w: 46, h: 90, rx: 23 })),
  ],
};

/* M-VAVE SMK-37 Pro and Elite (same panel): 936 x 376, from smk-37-pro-1.webp at 1:1. */
const SMK_KNOB_X = [261, 318, 375, 431, 489, 543, 602, 658];
const SMK_PAD_X = [241, 297, 353, 409, 466, 522, 577, 634];
const SMK_BTN_X = [710, 743.5, 776, 809.75, 843, 876];
const SMK_BTN_ROW1: [string, string][] = [["arp", "ARP"], ["note_repeat", "NOTE REPEAT"], ["scale", "SCALE"], ["chord", "CHORD"], ["globe", "GLOBE"], ["rt", "RT"]];
const SMK_BTN_ROW2: [string, string][] = [["play", "PLAY"], ["stop", "STOP"], ["rec", "REC"], ["seq", "SEQ"], ["seq_play", "SEQ PLAY"], ["seq_rec", "SEQ REC"]];
const SMK_WHITE_EDGES = [32, 73, 113, 153, 193, 233, 273, 312, 352, 391, 431, 471, 510, 549, 589, 629, 668, 707, 746, 785, 824, 862, 901];
const SMK_BLACK: [number, number][] = [[58, 81], [105, 127], [177, 199], [222, 244], [267, 289], [339, 360], [385, 407], [456, 478], [501, 522], [545, 567], [616, 638], [662, 684], [732, 754], [776, 798], [820, 842]];

const smk37: Layout = {
  width: 936,
  height: 376,
  rx: 10,
  source: "https://www.m-vave.com/product.html?id=smk-37-pro",
  parts: [
    { kind: "wheel", id: "pitch", x: 28, y: 49, w: 29, h: 86, label: "PITCH" },
    { kind: "wheel", id: "mod", x: 74, y: 49, w: 29, h: 86, label: "MOD" },
    { kind: "frame", x: 129, y: 22, w: 78, h: 77, rx: 9 },
    { kind: "screen", x: 139, y: 32, w: 59, h: 60, rx: 3 },
    { kind: "frame", x: 135, y: 111, w: 66, h: 51, rx: 6, fill: true },
    ...(
      [
        ["knob_bank", "KNOB BANK"],
        ["fader_bank", "FADER BANK"],
        ["left", "<"],
        ["right", ">"],
        ["octave_down", "OCTAVE-"],
        ["octave_up", "OCTAVE+"],
      ] as const
    ).map(([id, label], i): Part => ({ kind: "button", id, x: 138 + (i % 2) * 31, y: 114 + Math.floor(i / 2) * 16, w: 29, h: 13, rx: 3, label, dark: true })),
    ...SMK_KNOB_X.map((x, i): Part => ({ kind: "knob", id: `k${i + 1}`, x, y: 45, r: 15, label: `K${i + 1}`, ly: 18 })),
    ...range(16).map((i): Part => ({ kind: "pad", id: `pad${i + 1}`, x: SMK_PAD_X[i % 8], y: i < 8 ? 74 : 116, w: 45, h: 36, rx: 4 })),
    ...[723, 779.5, 835.5, 892].map((x, i): Part => ({ kind: "fader", id: `f${i + 1}`, x, y1: 38, y2: 112, cap: [87, 90, 104, 64][i], label: `FADER${i + 1}` })),
    { kind: "frame", x: 703, y: 129, w: 207, h: 37, rx: 8, fill: true },
    ...[...SMK_BTN_ROW1, ...SMK_BTN_ROW2].map(([id, label], i): Part => ({ kind: "button", id, x: SMK_BTN_X[i % 6], y: i < 6 ? 133 : 149, w: 28, h: 12, rx: 3, label, dark: true })),
    ...range(22).map((i): Part => ({ kind: "key", id: `w${i + 1}`, x: SMK_WHITE_EDGES[i], y: 200, w: SMK_WHITE_EDGES[i + 1] - SMK_WHITE_EDGES[i], h: 172, rx: 3 })),
    ...SMK_BLACK.map(([a, b], i): Part => ({ kind: "key", id: `b${i + 1}`, x: a, y: 200, w: b - a, h: 108, rx: 2, black: true })),
  ],
};

export const LAYOUTS: Record<string, Layout> = { "m-vave/fm-1": fm1, "m-vave/smk-37": smk37 };

export function layoutFor(key: string): Layout | undefined {
  return LAYOUTS[key];
}

/** Every control a layout draws, for checking cheat sheets. */
export function controlIds(layout: Layout): Set<string> {
  return new Set(layout.parts.flatMap((p) => ("id" in p ? [p.id] : [])));
}
