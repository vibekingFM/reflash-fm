// The FM-1 (or SMK-37) in software: Joakim Eriksson's fm1-emu core (MIT, github.com/joakimeriksson/fm1-emu), driven
// from Node. It runs the real .fwsc package, so what you see and hear here is what the device would do.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { Twin, find, isTwin } from "./twin.mjs";

export const RATE = 44100;
const SOURCES = ["https://synthcoders.com/emu/fm1_web.wasm", "https://joakimeriksson.github.io/fm1-emu/fm1_web.wasm"];

export async function coreBytes() {
  const own = process.env.FM1_EMU_WASM;
  if (own) return readFile(own);
  const file = path.join(homedir(), ".cache", "synth-firmware", "fm1_web.wasm");
  if (existsSync(file)) return readFile(file);
  const errors = [];
  for (const url of SOURCES) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const bytes = Buffer.from(await r.arrayBuffer());
      if (bytes.readUInt32LE(0) !== 0x6d736100) throw new Error("not a WebAssembly file");
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file + ".part", bytes);
      await rename(file + ".part", file);
      return bytes;
    } catch (e) {
      errors.push(`${url}: ${e.cause?.code ?? e.message}`);
    }
  }
  throw new Error(`The emulator could not be downloaded. Save it by hand and set FM1_EMU_WASM to it.\n${errors.join("\n")}`);
}

// ---- the panel by name. Ids as on synthcoders.com's device drawing (controls.json uses the same ones).
export let BUTTONS = ["oct_down", "oct_up", "fx", "sel", "env", "lfo", "edit", "glo", "home", "save", "arp", "seq", "play", "rec"];
export let ENCODERS = { select: 0, algorithm: 1, knob1: 2, knob2: 3, knob3: 4, knob4: 5, presets: 6 };
const NOTES = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const WHITE = [], BLACK = [];
for (let k = 0; k < 27; k++) (NOTES[(53 + k) % 12].length === 1 ? WHITE : BLACK).push(k);
export let KEYS = [...WHITE.map((k, i) => ({ id: `w${i + 1}`, k })), ...BLACK.map((k, i) => ({ id: `b${i + 1}`, k }))];
export let ALL_CONTROLS = [...BUTTONS, ...Object.keys(ENCODERS), "master", ...KEYS.map((x) => x.id)];
/** The controls that have a light, in the order of lights(). */
export let LIT = [...BUTTONS, ...KEYS.slice().sort((a, b) => a.k - b.k).map((x) => x.id)];
let twin = null;
/** From here on the names are those of another synth (twin.mjs). */
export function usePanel(controls) {
  twin = controls; const is = (...k) => controls.filter((c) => k.includes(c.kind)).map((c) => c.id);
  BUTTONS = is("button"); KEYS = is("key", "pad").map((id, k) => ({ id, k })); ENCODERS = Object.fromEntries(is("dial", "knob", "fader").map((id, i) => [id, i])); ALL_CONTROLS = controls.map((c) => c.id); LIT = ALL_CONTROLS;
}

/** What a name means: { key: matrix id } for buttons and keys, { enc } for knobs, { pot }. Notes work too: C4, F#3, B4 (b4 is the fourth black key). */
export function control(name) {
  if (twin) { const c = find(twin, name), i = twin.indexOf(c); return c.kind === "dial" || c.kind === "knob" || c.kind === "fader" ? { enc: i } : { key: i }; }
  const n = name.toLowerCase().replace("oct-", "oct_down").replace("oct+", "oct_up").replace("algo", "algorithm").replace("algorithmrithm", "algorithm").replace(/^preset$/, "presets");
  if (BUTTONS.includes(n)) return { key: BUTTONS.indexOf(n) };
  if (n in ENCODERS) return { enc: ENCODERS[n] };
  if (n === "master") return { pot: true };
  const key = KEYS.find((x) => x.id === (/^B[34]$/.test(name) ? "" : n));      // B3 and B4 are notes, b3 and b4 black keys
  if (key) return { key: 14 + key.k };
  const m = /^([a-g])(#|b)?(-?\d)$/.exec(n);
  if (m) {
    const note = NOTES.indexOf(m[1]) + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 12 * (Number(m[3]) + 1);
    if (note >= 53 && note <= 79) return { key: 14 + note - 53 };
    throw new Error(`${name}: the keys go from F3 to G5`);
  }
  throw new Error(`unknown control "${name}". Buttons: ${BUTTONS.join(" ")}. Knobs: ${Object.keys(ENCODERS).join(" ")} master. Keys: w1..w16, b1..b11 or F3..G5.`);
}

/** Words that run out of the picture or into each other, from Machine.said(). */
export function crowded(said) {
  const out = new Set(), t = said.filter((w) => w.s.trim());
  for (const w of t) { const off = [w.x0 < -1 && "left", w.x1 > 241 && "right", w.y0 < 0 && "top", w.y1 > 239 && "bottom"].filter(Boolean); if (off.length) out.add(`"${w.s}" runs out of the picture (${off.join(", ")})`); }
  for (const [i, a] of t.entries()) for (const b of t.slice(i + 1)) {
    const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + 1, low = Math.min(a.y1 - a.y0, b.y1 - b.y0) + 1;
    if (a.s !== b.s && x > 0 && y > low / 2) out.add(`"${a.s}" and "${b.s}" run into each other`);
  }
  return [...out];
}
export class Machine {
  /** mhz: the emulated clock. 240 is the FM-1's; less finds out how much room the sound has. */
  static async boot(pkg, { mhz = 240, chip = "p25q80" } = {}) {
    if (isTwin(pkg)) return Twin.boot(pkg);
    const m = new Machine();
    Machine.module ??= await WebAssembly.compile(await coreBytes());
    m.mhz = mhz; m.chip = chip; m.pkg = pkg; m.samples = 0; m.missed = 0; m.pot = 1023; m.lit = new Float32Array(41);
    m.#start();
    return m;
  }
  #start(sectors) {
    const m = this, { pkg, mhz, chip } = m; let x, next; m.compiled = [];
    const env = {
      fm1_jit_compile(ptr, len, hRead, hWrite, hOp) {
        try {
          const bytes = new Uint8Array(x.memory.buffer, ptr, len).slice();
          const table = x.__indirect_function_table;
          const imports = { memory: x.memory, h_read: table.get(hRead), h_write: table.get(hWrite), h_op: table.get(hOp) };
          const run = new WebAssembly.Instance(new WebAssembly.Module(bytes), { env: imports }).exports.run;
          if (next === undefined || next >= table.length) { next = table.length; table.grow(256); }
          table.set(next, run); m.compiled.push([hRead, hWrite, hOp, bytes]);
          return next++;
        } catch { return 0; }
      },
    };
    x = new WebAssembly.Instance(Machine.module, { env }).exports;
    m.x = x; m.compile = (h1, h2, h3, b) => { const p = x.fm1_alloc(b.length); new Uint8Array(x.memory.buffer, p, b.length).set(b); env.fm1_jit_compile(p, b.length, h1, h2, h3); };
    x.fm1_jit(1, 0);
    x.fm1_flash_part(chip === "uc25hq80" ? 1 : 0);
    x.fm1_ahead(0);
    x.fm1_lcd_timed(1);                                    // the screen as slow as the real one: 77 ms for a full picture
    const put = (b) => { const p = x.fm1_alloc(b.length); new Uint8Array(x.memory.buffer, p, b.length).set(b); return p; };
    if (x.fm1_boot_fwsc(put(pkg), pkg.length, 0, 0, mhz) !== 0) throw new Error("not an FM-1 update package (.fwsc)");
    if (sectors?.length && x.fm1_flash_restore(put(sectors), sectors.length) !== 0) throw new Error("the emulated flash could not be put back");
    x.fm1_pot(m.pot);
    m.board = x.fm1_board();
    m.playing = false;
  }

  /** What the firmware has written into the flash since it was installed: [number, 4096 bytes] per sector. */
  written() {
    const x = this.x, n = x.fm1_flash_len(), all = new Uint8Array(x.memory.buffer), was = all.subarray(x.fm1_flash_base(), x.fm1_flash_base() + n), is = all.subarray(x.fm1_flash(), x.fm1_flash() + n), out = [];
    for (let at = 0; at < n; at += 4096) if (is.subarray(at, at + 4096).some((v, i) => v !== was[at + i])) { const s = new Uint8Array(4100); new DataView(s.buffer).setUint32(0, at, true); s.set(is.subarray(at, at + 4096), 4); out.push(s); }
    return out;
  }
  /** Off and on again: only the flash survives, as on the real one. */
  power() { this.missed += this.x.fm1_starved(); const s = this.written(); this.#start(Buffer.concat(s)); return s.length; }

  get ms() { return this.x.fm1_ms(); }
  get halted() { return this.x.fm1_halted() !== 0; }
  get starved() { return this.missed + this.x.fm1_starved(); }

  /** Runs for `ms`; returns the sound as interleaved floats (zeros before the firmware starts its audio). */
  run(ms) {
    const x = this.x, end = this.ms + ms, out = [];
    let frames = 0, guard = 0;
    while (this.ms < end && !this.halted) {
      const have = x.fm1_render(64, this.mhz * 1500);
      if (have) {
        const l = new Float32Array(x.memory.buffer, x.fm1_out_l(), have), r = new Float32Array(x.memory.buffer, x.fm1_out_r(), have);
        const part = new Float32Array(have * 2);
        for (let i = 0; i < have; i++) { part[2 * i] = l[i]; part[2 * i + 1] = r[i]; }
        out.push(part);
        frames += have;
      }
      if (++guard > 2000 + ms * 200) throw new Error("the emulator stopped making progress");
    }
    // Until the firmware starts its audio there is nothing to hear: silence, so that the take keeps its timing.
    const quiet = this.playing ? 0 : Math.max(0, Math.round((ms * RATE) / 1000) - frames), all = new Float32Array((quiet + frames) * 2);
    this.playing ||= frames > 0;
    let at = quiet * 2;
    for (const p of out) { all.set(p, at); at += p.length; }
    return all;
  }

  press(name) { this.#key(name, 1); }
  release(name) { this.#key(name, 0); }
  #key(name, down) {
    const c = control(name);
    if (c.key === undefined) throw new Error(`${name} is a knob: turn it`);
    this.x.fm1_key(c.key, down);
  }
  turn(name, clicks) {
    const c = control(name);
    if (c.pot) this.x.fm1_pot(this.pot = clicks);
    else if (c.enc !== undefined) this.x.fm1_enc(c.enc, clicks);
    else throw new Error(`${name} is no knob`);
  }
  midi(bytes) { for (const b of bytes) this.x.fm1_midi(b); }

  screen() { return new Uint16Array(this.x.memory.buffer, this.x.fm1_lcd(), 240 * 240).slice(); }
  lights() { return new Float32Array(this.x.memory.buffer, this.x.fm1_leds(), 41).slice(); }

  /** What kit/paint.h has written into the last whole picture: [{s, x0, x1, y0, y1}]. Empty with another painter. */
  said() {
    const mem = Buffer.from(this.x.memory.buffer), mark = Buffer.alloc(8); mark.writeUInt32LE(0x57a1d5ee, 0); mark.writeUInt32LE(~0x57a1d5ee >>> 0, 4);
    if (this.saidAt === undefined || mem.compare(mark, 0, 8, this.saidAt, this.saidAt + 8)) { const i = mem.indexOf(mark); if (i < 0) return []; this.saidAt = i; }
    const at = this.saidAt, last = mem.readUInt32LE(at + 12), out = [];
    for (let k = 0; k < Math.min(64, mem.readUInt32LE(at + 8)); k++) {
      const p = at + 16 + k * 28, picture = mem.readUInt32LE(p); if (picture !== last - 1 && !(last === 0 && picture === 0)) continue;            // the last one may be half done
      const s = mem.subarray(p + 12, p + 28); out.push({ s: s.subarray(0, s.indexOf(0)).toString(), x0: mem.readInt16LE(p + 4), x1: mem.readInt16LE(p + 6), y0: mem.readInt16LE(p + 8), y1: mem.readInt16LE(p + 10) });
    }
    return out;
  }

  /** The whole machine as it is now, to come back to: the same moment can be played twice, with and without a press. */
  save() { return new Uint8Array(this.x.memory.buffer).slice(); }
  restore(state) { new Uint8Array(this.x.memory.buffer).set(state); }

  /** The same as a file, to go on in another process. The compiled code goes with it: the memory refers to it by number. */
  freeze() {
    const memory = this.save(), code = this.compiled.map(([a, b, c, bytes]) => [a, b, c, bytes.length]), head = Buffer.from(JSON.stringify({ code, pot: this.pot, playing: this.playing, missed: this.missed, memory: memory.length }));
    const size = Buffer.alloc(4); size.writeUInt32LE(head.length); return gzipSync(Buffer.concat([size, head, ...this.compiled.map((c) => c[3]), memory]), { level: 1 });
  }
  static async thaw(pkg, file, options) {
    if (isTwin(pkg)) return Twin.thaw(pkg, file);
    const m = await Machine.boot(pkg, options), all = gunzipSync(file), n = all.readUInt32LE(0), head = JSON.parse(all.subarray(4, 4 + n).toString()); let at = 4 + n;
    for (const [a, b, c, length] of head.code) { m.compile(a, b, c, all.subarray(at, at + length)); at += length; }
    const more = head.memory - m.x.memory.buffer.byteLength; if (more > 0) m.x.memory.grow(Math.ceil(more / 65536));
    m.restore(all.subarray(at)); Object.assign(m, { pot: head.pot, playing: head.playing, missed: head.missed }); return m;
  }

  /** The front panel as a picture (RGBA), with the screen, the lights and what is held. */
  panel(held = [], lights = this.lights()) {
    const x = this.x;
    x.panel_board(this.board);
    new Uint16Array(x.memory.buffer, x.panel_lcd(), 240 * 240).set(this.screen());
    new Float32Array(x.memory.buffer, x.panel_leds(), 41).set(lights);
    for (let i = 0; i < 41; i++) x.panel_set(0, i, 0);
    for (const h of held) { const c = control(h); if (c.key !== undefined) x.panel_set(0, c.key, 1); }
    x.panel_redraw();
    const p = x.panel_draw(), w = x.panel_width(), h = x.panel_height();
    const data = new Uint8Array(x.memory.buffer, p, w * h * 4).slice();
    if (!this.board) for (let y = 548; y < 560; y++) data.copyWithin((y * w + 630) * 4, (y * w + 690) * 4, (y * w + 745) * 4);   // (the emulator prints another firmware's name there)
    return { w, h, data };
  }
}
