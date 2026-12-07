/**
 * Measured front panels, for drawings that look like the real device.
 *
 * Positions come from the makers' product photos and manual drawings (source on each layout), scaled so the
 * housing is 1000 units wide.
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

/**
 * Moves parts measured on a picture into the layout's own units: (x0, y0) is the housing's top-left corner in
 * the picture, s the factor that makes the housing 1000 units wide. Keeps the raw measurements readable.
 */
function fit(parts: Part[], x0: number, y0: number, s: number): Part[] {
  const r = (v: number) => Math.round(v * 10) / 10;
  return parts.map((p) => {
    const q: Record<string, unknown> = { ...p };
    for (const [k, v] of Object.entries(p)) {
      if (typeof v !== "number") continue;
      if (k === "x") q[k] = r((v - x0) * s);
      else if (k === "y" || k === "y1" || k === "y2" || k === "cap" || k === "ly") q[k] = r((v - y0) * s);
      else q[k] = r(v * s);
    }
    return q as Part;
  });
}

const btn = (id: string, x: number, y: number, w: number, h: number, label?: string, rx = 6, dark?: boolean): Part => ({ kind: "button", id, x, y, w, h, rx, label, dark });
const round = (id: string, cx: number, cy: number, r: number, label?: string): Part => ({ kind: "button", id, x: cx - r, y: cy - r, w: r * 2, h: r * 2, rx: r, label });

/* Elektron Digitakt: panel drawing on page 11 of the Digitakt Quick Guide, measured at 250 % (housing 842 x 689). */
const DT_DATA_X = [831, 929, 1028, 1125];
const DT_PAGE_X = [829, 903, 978, 1052, 1126];
const DT_TRIG_X = [508, 589, 671, 753, 835, 917, 999, 1081];
const digitakt: Layout = {
  width: 1000,
  height: 818,
  rx: 10,
  source: "https://www.elektron.se/support-downloads/digitakt",
  parts: fit(
    [
      { kind: "knob", id: "master", x: 421, y: 191, r: 26, label: "MASTER", ly: 229 },
      { kind: "knob", id: "level", x: 421, y: 288, r: 26, label: "LEVEL", ly: 327 },
      { kind: "frame", x: 482, y: 149, w: 288, h: 199, rx: 3 },
      { kind: "screen", x: 507, y: 175, w: 240, h: 130, rx: 2 },
      { kind: "frame", x: 806, y: 165, w: 346, h: 150, rx: 3 },
      ...DT_DATA_X.flatMap((x, i): Part[] => [
        { kind: "knob", id: `data_${"abcd"[i]}`, x, y: 191, r: 25, label: "ABCD"[i], ly: 229 },
        { kind: "knob", id: `data_${"efgh"[i]}`, x, y: 288, r: 25, label: "EFGH"[i], ly: 327 },
      ]),
      { kind: "frame", x: 806, y: 352, w: 344, h: 45, rx: 3 },
      ...["TRIG", "SRC", "FLTR", "AMP", "LFO"].map((l, i) => btn(l.toLowerCase(), DT_PAGE_X[i] - 22, 354, 44, 40, l)),
      btn("func", 397, 395, 67, 42, "FUNC"),
      btn("trk", 397, 457, 67, 42, "TRK"),
      btn("ptn", 397, 572, 67, 43, "PTN"),
      btn("bank", 397, 660, 67, 43, "BANK"),
      ...["song", "settings", "sampling", "tempo"].map((id, i) => btn(id, [507, 570, 632, 694][i], 394, 43, 43)),
      ...["copy", "clear", "paste"].map((id, i) => btn(id, [507, 589, 671][i], 457, 67, 42)),
      btn("yes", 808, 426, 44, 42, "YES"),
      btn("no", 808, 489, 44, 42, "NO"),
      { kind: "frame", x: 870, y: 424, w: 170, h: 107, rx: 3 },
      btn("up", 934, 426, 43, 42),
      btn("left", 871, 489, 43, 42),
      btn("down", 934, 489, 43, 42),
      btn("right", 997, 489, 43, 42),
      btn("page", 1082, 489, 68, 42, "PAGE"),
      { kind: "frame", x: 506, y: 559, w: 644, h: 157, rx: 3 },
      ...range(16).map((i) => btn(`trig${i + 1}`, DT_TRIG_X[i % 8], i < 8 ? 561 : 648, 67, 66, String(i + 1))),
    ],
    352,
    63,
    1000 / 842,
  ),
};

/* Ableton Move: controls drawing in the Move manual, section 1.2.1, zoomed (housing 1038 x 468). */
const MOVE_PAD_X = [223, 309, 394, 480, 565, 650, 736, 821];
const MOVE_ROW_Y = [137, 202, 268, 333];
const move: Layout = {
  width: 1000,
  height: 451,
  rx: 12,
  source: "https://www.ableton.com/en/move/manual/",
  parts: fit(
    [
      { kind: "screen", x: 56, y: 52, w: 109, h: 54, rx: 2 },
      ...[261, 345, 431, 516, 601, 686, 771, 856].map((x, i): Part => ({ kind: "knob", id: `encoder${i + 1}`, x, y: 70, r: 18 })),
      { kind: "knob", id: "volume", x: 994, y: 75, r: 23 },
      { kind: "knob", id: "wheel", x: 108, y: 196, r: 42 },
      round("back", 79, 293, 21),
      round("menu", 137, 293, 21),
      ...MOVE_ROW_Y.map((y, i) => btn(`track${4 - i}`, 179, y, 26, 53, undefined, 13)),
      ...MOVE_ROW_Y.flatMap((y, r) => MOVE_PAD_X.map((x, c): Part => ({ kind: "pad", id: `pad${(3 - r) * 8 + c + 1}`, x, y, w: 72, h: 53, rx: 3 }))),
      ...(
        [
          ["capture", "sample"],
          ["loop", "mute"],
          ["delete", "copy"],
          ["undo", "shift"],
        ] as const
      ).flatMap(([a, b], i) => [round(a, 937, [161, 228, 294, 360][i], 21), round(b, 994, [161, 228, 294, 360][i], 21)]),
      round("play", 79, 436, 22),
      round("record", 137, 436, 22),
      ...range(16).map((i) => round(`step${i + 1}`, 243 + i * 42.33, 436, 15)),
      round("loop_left", 929, 436, 14),
      round("loop_right", 1002, 436, 14),
      round("octave_up", 965, 414, 14, "+"),
      round("octave_down", 965, 455, 14, "-"),
    ],
    33,
    25,
    1000 / 1038,
  ),
};

/* Akai MPC Sample: top view on akaipro.com/mpc-sample, measured from the product photo (housing 936 x 1154). */
const MPC_PAD_X = [270, 388, 506, 624];
const MPC_PAD_Y = [1031, 909, 789, 668];
const mpcSample: Layout = {
  width: 1000,
  height: 1233,
  rx: 22,
  source: "https://www.akaipro.com/mpc-sample",
  parts: fit(
    [
      { kind: "frame", x: 42, y: 212, w: 920, h: 282, rx: 10, fill: true },
      { kind: "knob", id: "volume", x: 150, y: 368, r: 42, label: "MAIN VOLUME", ly: 440 },
      ...[390, 475, 557].map((x, i) => btn(`screen${i + 1}`, x, 236, 56, 35, undefined, 4)),
      { kind: "screen", x: 378, y: 292, w: 244, h: 186, rx: 3 },
      { kind: "frame", x: 745, y: 288, w: 177, h: 177, rx: 10 },
      btn("sample", 69, 537, 72, 41, "SAMPLE", 6, true),
      btn("seq", 163, 537, 73, 41, "SEQ", 6, true),
      btn("pad_fx", 69, 598, 72, 42, "PAD FX", 6, true),
      btn("knob_fx", 163, 598, 73, 42, "KNOB FX", 6, true),
      btn("shift", 66, 680, 75, 42, "SHIFT", 6, true),
      btn("pad_bank", 162, 683, 74, 41, "PAD BANK", 6, true),
      ...[322, 497, 670].map((x, i): Part => ({ kind: "knob", id: `k${i + 1}`, x, y: 590, r: 42, label: `K${i + 1}`, ly: 645 })),
      { kind: "frame", x: 257, y: 658, w: 479, h: 502, rx: 6, fill: true },
      ...range(16).map((i): Part => ({ kind: "pad", id: `pad${i + 1}`, x: MPC_PAD_X[i % 4], y: MPC_PAD_Y[Math.floor(i / 4)], w: 102, h: 104, rx: 6 })),
      btn("chop", 761, 541, 72, 42, "CHOP", 6, true),
      btn("mute", 855, 541, 71, 42, "MUTE", 6, true),
      btn("loop", 761, 602, 72, 42, "LOOP", 6, true),
      btn("levels", 855, 602, 71, 42, "16 LEVELS", 6, true),
      btn("sample_select", 761, 686, 72, 42, "SAMPLE SELECT", 6, true),
      btn("tap_tempo", 855, 686, 71, 42, "TAP TEMPO", 6, true),
      { kind: "knob", id: "encoder", x: 841, y: 843, r: 50 },
      btn("minus", 761, 925, 72, 41, "-", 6, true),
      btn("plus", 855, 925, 71, 41, "+", 6, true),
      btn("sample_record", 761, 1008, 72, 52, "SAMPLE RECORD", 6, true),
      btn("seq_record", 855, 1008, 71, 52, "SEQ RECORD", 6, true),
      btn("stop", 761, 1083, 72, 52, "STOP", 6, true),
      btn("play", 855, 1083, 71, 52, "PLAY", 6, true),
      { kind: "fader", id: "fader", x: 151, y1: 815, y2: 1000, cap: 905 },
      btn("erase", 64, 1091, 73, 42, "ERASE", 6, true),
      btn("note_repeat", 158, 1091, 73, 42, "NOTE REPEAT", 6, true),
      { kind: "frame", x: 38, y: 1173, w: 920, h: 157, rx: 22, fill: true },
    ],
    30,
    190,
    1000 / 936,
  ),
};

/* Polyend Tracker: top view on page 7 of the Tracker manual 1.7.0, zoomed (housing 748 x 548, 282 x 207 mm). */
const TR_BTN_X = [488, 539, 590, 641, 692];
const TR_PAD_X = [50, 85, 120, 154, 189, 224, 259, 294, 329, 363, 398, 433];
const TR_NAV: [string, string?][] = [["n1"], ["n2"], ["n3"], ["up", "UP"], ["n5"], ["n6"], ["n7"], ["left", "LEFT"], ["down", "DOWN"], ["right", "RIGHT"]];
const tracker: Layout = {
  width: 1000,
  height: 733,
  rx: 16,
  source: "https://polyend.com/manuals/tracker/",
  parts: fit(
    [
      { kind: "screen", x: 51, y: 70, w: 404, h: 228, rx: 4 },
      ...range(8).map((i) => btn(`screen${i + 1}`, 53 + i * 51.15, 321, 43, 43, undefined, 4)),
      ...range(15).map((i) => btn(`f${i + 1}`, TR_BTN_X[i % 5], [67, 118, 168][Math.floor(i / 5)], 43, 43, undefined, 4)),
      ...TR_NAV.map(([id, label], i) => btn(id, TR_BTN_X[i % 5], i < 5 ? 274 : 324, 43, 43, label, 4, true)),
      ...range(48).map((i): Part => ({ kind: "pad", id: `pad${i + 1}`, x: TR_PAD_X[i % 12], y: [402, 436, 471, 506][Math.floor(i / 12)], w: 27, h: 26, rx: 2 })),
      { kind: "knob", id: "jog", x: 612, y: 467, r: 62 },
    ],
    18,
    18,
    1000 / 748,
  ),
};

export const LAYOUTS: Record<string, Layout> = {
  "m-vave/fm-1": fm1,
  "m-vave/smk-37": smk37,
  "elektron/digitakt": digitakt,
  "ableton/move": move,
  "akai/mpc-sample": mpcSample,
  "polyend/tracker": tracker,
};

export function layoutFor(key: string): Layout | undefined {
  return LAYOUTS[key];
}

/** Every control a layout draws, for checking cheat sheets. */
export function controlIds(layout: Layout): Set<string> {
  return new Set(layout.parts.flatMap((p) => ("id" in p ? [p.id] : [])));
}
