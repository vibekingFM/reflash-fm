// A twin of any synth: its own code as WebAssembly behind a drawing of its front panel. Behaves like Machine (machine.mjs), so
// that hand, let, play, versus, judge and page work with it. What it cannot know: how much of the real processor the code needs.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import { RATE, usePanel } from "./machine.mjs";
import { Picture } from "./picture.mjs";

const KIT = fileURLToPath(new URL("./twin", import.meta.url));
/** twin.json with its rows written out: { id: "pad", row: 8, step: 68 } becomes pad1 to pad8. */
export function panelOf(j) {
  const out = []; if (!Array.isArray(j.controls) || !j.controls.length) throw new Error("twin.json: \"controls\" is missing");
  for (const c of j.controls) for (let i = 0; i < (c.row ?? 1); i++) {
    const per = c.columns ?? c.row ?? 1, x = { ...c, id: String(c.id).toLowerCase() + (c.row ? i + 1 : ""), label: c.row ? (c.labels?.[i] ?? c.label ?? "") : c.label ?? c.id, x: c.x + (i % per) * (c.step ?? c.w + 6), y: c.y + Math.floor(i / per) * (c.down ?? c.h + 6) };
    if (c.note !== undefined) x.note = (c.notes?.[i] ?? c.note + i); delete x.row; delete x.labels; delete x.notes; delete x.columns;
    if (!["key", "pad", "button", "dial", "knob", "fader"].includes(x.kind)) throw new Error(`twin.json: ${x.id}: kind is key, pad, button, dial (endless), knob or fader`);
    for (const k of ["x", "y", "w", "h"]) if (!Number.isFinite(x[k])) throw new Error(`twin.json: ${x.id}: ${k} is missing`);
    if (out.some((o) => o.id === x.id)) throw new Error(`twin.json: ${x.id} is there twice`); out.push(x);
  }
  return { name: j.name ?? "Twin", device: j.device ?? "", rate: j.rate ?? 48000, flash: j.flash ?? 65536, size: j.size ?? [640, 360], colour: j.colour ?? "#22252b", screen: j.screen, controls: out };
}
/** The compiler for WebAssembly comes from PyPI (zig, about 80 MB, once): the same on every computer, with libc and C++. */
function zig() {
  const has = () => spawnSync("python3", ["-m", "ziglang", "version"], { encoding: "utf8" }).status === 0; if (has()) return ["python3", "-m", "ziglang"];
  if (spawnSync("zig", ["version"]).status === 0) return ["zig"];
  console.log("(first time: getting the compiler, pip install ziglang, about 80 MB)");
  for (const more of [[], ["--break-system-packages"], ["--user", "--break-system-packages"]]) if (spawnSync("python3", ["-m", "pip", "install", "-q", "ziglang", ...more], { stdio: "ignore" }).status === 0 && has()) return ["python3", "-m", "ziglang"];
  throw new Error("The compiler is missing: pip install ziglang");
}
/** DIR/twin.json and the files it names -> DIR/build/NAME.twin (built again only if something is newer). */
export function buildTwin(dir) {
  dir = path.resolve(dir); const file = path.join(dir, "twin.json"), j = JSON.parse(readFileSync(file, "utf8")), p = panelOf(j), files = (j.files ?? []).map((f) => path.resolve(dir, f)), into = path.join(dir, "build"), out = path.join(into, `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.twin`);
  if (!files.length) throw new Error("twin.json: \"files\" names no source"); for (const f of files) if (!existsSync(f)) throw new Error(`twin.json: ${f} does not exist`);
  const places = [...new Set([dir, ...files.map((f) => path.dirname(f)), ...(j.flags ?? []).filter((f) => f.startsWith("-I")).map((f) => path.resolve(dir, f.slice(2)))])], newest = Math.max(statSync(file).mtimeMs, ...places.flatMap((d) => existsSync(d) ? readdirSync(d).filter((f) => /\.(c|cc|cpp|h|hpp|inc)$/.test(f)).map((f) => statSync(path.join(d, f)).mtimeMs) : []));
  if (existsSync(out) && statSync(out).mtimeMs > newest) return out;
  mkdirSync(into, { recursive: true }); const s = p.screen;
  writeFileSync(path.join(into, "twin_panel.h"), `/* from twin.json */\n#pragma once\n#define TWIN_RATE ${p.rate}\n#define TWIN_W ${s?.w ?? 1}\n#define TWIN_H ${s?.h ?? 1}\n#define TWIN_FLASH ${p.flash}\nenum { ${p.controls.map((c) => `TWIN_${c.id.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`).join(", ")}, TWIN_COUNT };\n`);
  const z = zig(), cxx = files.some((f) => /\.(cc|cpp)$/.test(f)), wasm = path.join(into, "twin.wasm"), glue = path.join(into, "glue.o");
  const run = (a) => { const r = spawnSync(z[0], [...z.slice(1), ...a], { encoding: "utf8", cwd: dir }); if (r.status) throw new Error(`It does not build:\n${(r.stderr || r.error?.message || "").split("\n").slice(0, 40).join("\n")}`); if (/warning:/.test(r.stderr)) console.log(r.stderr.split("\n").filter((l) => /warning:/.test(l)).slice(0, 12).join("\n")); };
  const target = ["-target", "wasm32-wasi", "-O2", "-Wall", `-I${into}`, `-I${KIT}`];
  run(["cc", ...target, "-c", path.join(KIT, "glue.c"), "-o", glue]);
  run([cxx ? "c++" : "cc", ...target, "-mexec-model=reactor", ...(j.flags ?? []), ...files, glue, "-lm", "-o", wasm]);
  writeFileSync(out, wrap(readFileSync(wasm), p)); return out;
}
const leb = (n) => { const b = []; do { b.push((n & 127) | (n > 127 ? 128 : 0)); n >>>= 7; } while (n); return Buffer.from(b); };
const wrap = (wasm, p) => { const name = Buffer.from("twin"), body = Buffer.from(JSON.stringify(p)), inside = Buffer.concat([leb(name.length), name, body]); return Buffer.concat([wasm, Buffer.from([0]), leb(inside.length), inside]); };
export const isTwin = (b) => b.length > 8 && b[0] === 0 && b[1] === 0x61 && b[2] === 0x73 && b[3] === 0x6d;

const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export class Twin {
  static async boot(pkg) {
    const m = new Twin(), mod = new WebAssembly.Module(pkg), own = WebAssembly.Module.customSections(mod, "twin")[0]; if (!own) throw new Error("not a twin (fm1.mjs builds one from a folder with twin.json)");
    m.pkg = pkg; m.mod = mod; m.panelData = JSON.parse(Buffer.from(own).toString()); usePanel(m.panelData.controls); m.missed = 0; m.starved = 0; m.at = m.panelData.controls.map((c) => c.at ?? 512); m.down = new Set(); m.#start(); return m;
  }
  #start(flash) {
    const imports = {}; for (const i of WebAssembly.Module.imports(this.mod)) (imports[i.module] ??= {})[i.name] = i.name === "proc_exit" ? () => { throw new Error("exit"); } : () => (i.name === "fd_write" ? 0 : 52);
    this.x = new WebAssembly.Instance(this.mod, { env: {}, ...imports }).exports; this.crashed = null; this.t = 0; this.frame = 0; this.rest = 0; this.last = [0, 0]; const x = this.x;
    this.#safe(() => { x._initialize?.(); if (flash) new Uint8Array(x.memory.buffer).set(flash, x.t_flash()); x.t_start(); this.panelData.controls.forEach((c, i) => ["knob", "fader"].includes(c.kind) && x.t_control(i, this.at[i])); if (this.panelData.screen) x.t_picture(); });
  }
  #safe(f) { if (this.crashed) return; try { return f(); } catch (e) { this.crashed = e.message; console.log(`CRASHED: ${e.message}`); } }
  get halted() { return !!this.crashed; }
  get ms() { return this.t * 1000 / this.panelData.rate; }
  power() { const p = this.x.t_flash(); this.#start(new Uint8Array(this.x.memory.buffer, p, this.panelData.flash).slice()); return 1; }
  run(ms) {
    const { rate, screen } = this.panelData, want = Math.round(ms * RATE / 1000), out = new Float32Array(want * 2), step = rate / RATE; let i = 0;
    this.buf ??= []; const need = () => { const p = this.#safe(() => this.x.t_sound(64)); const f = p === undefined ? new Float32Array(128) : new Float32Array(this.x.memory.buffer, p, 128); for (let k = 0; k < 64; k++) this.buf.push([f[2 * k], f[2 * k + 1]]); this.t += 64; if (screen && this.t >= this.frame) { this.frame = this.t + rate / 30; this.#safe(() => this.x.t_picture()); } };
    for (; i < want; i++) { this.rest += step; while (this.rest >= 1) { if (!this.buf.length) need(); this.last2 = this.last; this.last = this.buf.shift(); this.rest -= 1; } const a = this.last2 ?? this.last, b = this.last, t = this.rest; out[2 * i] = a[0] + (b[0] - a[0]) * t; out[2 * i + 1] = a[1] + (b[1] - a[1]) * t; }
    return out;
  }
  #nr(name) { const c = this.panelData.controls, n = c.findIndex((x) => x.id === name.toLowerCase()); return n >= 0 ? n : c.findIndex((x) => x.id === find(c, name).id); }
  press(name) { const i = this.#nr(name), k = this.panelData.controls[i].kind; if (["dial", "knob", "fader"].includes(k)) throw new Error(`${name} is a ${k}: turn it`); this.down.add(i); this.#safe(() => this.x.t_control(i, k === "button" ? 1 : 100)); }
  release(name) { const i = this.#nr(name); this.down.delete(i); this.#safe(() => this.x.t_control(i, 0)); }
  turn(name, clicks) { const i = this.#nr(name), k = this.panelData.controls[i].kind; if (k === "dial") this.#safe(() => this.x.t_control(i, clicks)); else if (k === "knob" || k === "fader") this.set(name, this.at[i] + clicks * 16); else throw new Error(`${name} is no knob`); }
  set(name, v) { const i = this.#nr(name); this.at[i] = Math.max(0, Math.min(1023, Math.round(v))); this.#safe(() => this.x.t_control(i, this.at[i])); }
  midi(b) { for (let i = 0; i + 2 < b.length || i < b.length; i += 3) this.#safe(() => this.x.t_midi(b[i], b[i + 1] ?? 0, b[i + 2] ?? 0)); }
  #lamps() { return new Uint32Array(this.x.memory.buffer, this.x.t_light(), this.panelData.controls.length).slice(); }
  lights() { return Float32Array.from(this.#lamps(), (c) => Math.max(c >> 16 & 255, c >> 8 & 255, c & 255) / 255 * 0.09); }
  said() { return []; }
  screen() {
    const s = this.panelData.screen; if (s) return Object.assign(new Uint16Array(this.x.memory.buffer, this.x.t_px(), s.w * s.h).slice(), { w: s.w, h: s.h });
    const p = this.panel([...this.down].map((i) => this.panelData.controls[i].id)), fb = new Uint16Array(p.w * p.h); for (let i = 0; i < fb.length; i++) fb[i] = p.data[4 * i] >> 3 << 11 | p.data[4 * i + 1] >> 2 << 5 | p.data[4 * i + 2] >> 3; return Object.assign(fb, { w: p.w, h: p.h });      // no screen: what you see is the panel
  }
  save() { return { memory: new Uint8Array(this.x.memory.buffer).slice(), t: this.t, frame: this.frame, rest: this.rest, last: this.last, last2: this.last2, buf: [...(this.buf ?? [])], at: [...this.at], down: [...this.down] }; }
  restore(s) { const more = s.memory.length - this.x.memory.buffer.byteLength; if (more > 0) this.x.memory.grow(Math.ceil(more / 65536)); new Uint8Array(this.x.memory.buffer).set(s.memory); Object.assign(this, { ...s, buf: [...s.buf], at: [...s.at], down: new Set(s.down), memory: undefined }); }
  freeze() { const s = this.save(), head = Buffer.from(JSON.stringify({ ...s, memory: 0 })), n = Buffer.alloc(4); n.writeUInt32LE(head.length); return gzipSync(Buffer.concat([n, head, s.memory]), { level: 1 }); }
  static async thaw(pkg, file) { const m = await Twin.boot(pkg), all = gunzipSync(file), n = all.readUInt32LE(0); m.restore({ ...JSON.parse(all.subarray(4, 4 + n).toString()), memory: new Uint8Array(all.subarray(4 + n)) }); return m; }

  panel(held = []) {
    const d = this.panelData, [W, H] = d.size, p = new Picture(W, H, rgb(d.colour)), lamps = this.#lamps(), s = d.screen, down = new Set(held.map((h) => this.#nr(h)));
    if (s) { const fb = new Uint16Array(this.x.memory.buffer, this.x.t_px(), s.w * s.h), w = s.width ?? s.w, h = s.height ?? s.h; p.rect(s.x - 4, s.y - 4, w + 8, h + 8, [6, 7, 9]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = fb[Math.floor(y * s.h / h) * s.w + Math.floor(x * s.w / w)]; p.set(s.x + x, s.y + y, [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31]); } }
    d.controls.forEach((c, i) => {
      const l = lamps[i], lit = [l >> 16 & 255, l >> 8 & 255, l & 255], on = Math.max(...lit) > 8, round = c.kind === "dial" || c.kind === "knob", base = c.colour ? rgb(c.colour) : c.kind === "key" ? [226, 226, 220] : round ? [70, 74, 82] : [86, 90, 98], k = down.has(i) ? 0.62 : 1;
      if (round) {
        const r = Math.min(c.w, c.h) / 2, cx = c.x + c.w / 2, cy = c.y + c.h / 2; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x, y); if (q <= r) p.set(Math.round(cx + x), Math.round(cy + y), on && q > r - 4 ? lit : base); }
        if (c.kind === "knob") { const a = (this.at[i] / 1023 * 270 - 225) * Math.PI / 180; for (let q = r * 0.3; q < r - 2; q += 0.5) p.rect(Math.round(cx + Math.cos(a) * q) - 1, Math.round(cy + Math.sin(a) * q) - 1, 2, 2, [240, 240, 240]); }
      } else {
        p.rect(c.x, c.y, c.w, c.h, (on ? lit.map((v, j) => v * 0.8 + base[j] * 0.2) : base).map((v) => v * k)); if (down.has(i)) for (const [x, y, w, h] of [[0, 0, c.w, 2], [0, c.h - 2, c.w, 2], [0, 0, 2, c.h], [c.w - 2, 0, 2, c.h]]) p.rect(c.x + x, c.y + y, w, h, [255, 255, 255]);
        if (c.kind === "fader") { p.rect(c.x, c.y, c.w, c.h, [40, 43, 48]); p.rect(c.x, Math.round(c.y + (c.h - 8) * (1 - this.at[i] / 1023)), c.w, 8, [230, 230, 230]); }
      }
      if (c.label) p.text(Math.round(c.x + c.w / 2 - c.label.length * 3), c.y + c.h + 3, c.label, [200, 204, 210]);
    });
    const data = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { data[4 * i] = p.data[3 * i]; data[4 * i + 1] = p.data[3 * i + 1]; data[4 * i + 2] = p.data[3 * i + 2]; data[4 * i + 3] = 255; } return { w: W, h: H, data };
  }
}
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
/** A control by its id, its label or, for keys and pads, its note. */
export function find(controls, name) {
  const n = name.toLowerCase(), c = controls.find((x) => x.id === n) ?? controls.find((x) => x.label && x.label.toLowerCase().replace(/\s+/g, "_") === n); if (c) return c;
  const m = /^([a-g])(#|b)?(-?\d)$/.exec(n), note = m && NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] ? -1 : 0) + 12 * (Number(m[3]) + 1), k = m && controls.find((x) => x.note === note); if (k) return k;
  throw new Error(`unknown control "${name}". There are: ${controls.map((x) => x.id).join(" ")}`);
}
export const panelIn = (bytes) => JSON.parse(Buffer.from(WebAssembly.Module.customSections(new WebAssembly.Module(bytes), "twin")[0]).toString());
