// SPDX-License-Identifier: GPL-3.0-only
//
// The M-VAVE FM-1 / SMK-37 firmware update over USB MIDI, in the browser (Web MIDI, SysEx).
// TypeScript port of the protocol in Felucca's web/fm1ota.js and tools/fm1_install.py
// (Copyright (C) 2026 Leo Kuroshita (@kurogedelic), Hügelton Instruments, GPL-3.0-only):
// https://github.com/hugelton/Felucca. This file is therefore GPL-3.0-only as well.
//
// How it works: we ask the device who it is (handshake), then send UPGRADE. In step 1 the
// running firmware reads parts of the package and stages the update loader ("ota-<model>").
// In step 2 the loader reads the whole package and writes it to flash. In both steps the
// device asks for byte ranges of the package and we answer; we never push data unasked.
// Nothing is written before step 2, and an interrupted step 2 can be finished later because
// the device stays in update mode until a write completes.

const HS_QUERY = [0xf0, 0x00, 0x32, 0x45, 0x00, 0x00, 0x00, 0x40, 0x7f, 0xf7];
const UPGRADE = [0xf0, 0x22, 0x24, 0x35, 0x7f, 0xf7];
const FINISH_CHECK = 0xe0000000;
const FINISH_WRITE = 0xf0000000;
const MAX_CHUNK = 512;
/** Only ports with these names are ever probed, so other MIDI gear is left alone. */
export const PORT_NAMES = /fm-?1|smk|mke|m-?vave|minifm|felucca|ota|composite|sinco|usb-midi/i;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type Identity = { text: string; model: string; version: number; updateMode: boolean };

export type Step =
  | { phase: "start"; device: string }
  | { phase: "check"; requests: number }
  | { phase: "loader" }
  | { phase: "write"; percent: number }
  | { phase: "reboot" }
  | { phase: "done"; device: string };

export type UpdateErrorCode =
  | "notfound" // no answering device
  | "model" // device and package are for different hardware
  | "stopped" // device stopped asking
  | "lost" // USB disconnected
  | "noloader" // update loader did not appear after step 1
  | "noreturn" // device did not come back after writing
  | "mismatch" // came back, but reports another firmware
  | "badreq"; // device asked for bytes outside the package

export class UpdateError extends Error {
  constructor(
    public code: UpdateErrorCode,
    message: string,
    /** true when the flash may already have been changed (step 2 started) */
    public written = false,
  ) {
    super(message);
  }
}

// ---------- package ----------

/** Identity a package carries in its first 20 blocks, e.g. "FM-1_906". */
export function packageIdentity(raw: Uint8Array): string | null {
  if (raw.length < 20 * 0x30) return null;
  let id = "";
  for (let i = 0; i < 20; i++) {
    const m = raw[i * 0x30 + 0x2f];
    if (m !== 0x7d) id += String.fromCharCode((m - i - 1) & 0xff);
  }
  return /^[A-Za-z0-9-]+_\d+$/.test(id) ? id : null;
}

/** What the device reads during an update: the package without the 20 marker bytes. */
export function updateImage(raw: Uint8Array): Uint8Array {
  const out = new Uint8Array(raw.length - 20);
  let o = 0;
  for (let i = 0; i < 20; i++) {
    out.set(raw.subarray(i * 0x30, i * 0x30 + 0x2f), o);
    o += 0x2f;
  }
  out.set(raw.subarray(20 * 0x30), o);
  return out;
}

export async function sha256Hex(raw: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", raw as BufferSource);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- wire format: 8-bit data in 7-bit SysEx bytes ----------

function to7bit(data: ArrayLike<number>): number[] {
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  for (let i = 0; i < data.length; i++) {
    acc |= data[i] << bits;
    bits += 8;
    while (bits >= 7) {
      out.push(acc & 0x7f);
      acc >>>= 7;
      bits -= 7;
    }
  }
  if (bits) out.push(acc & 0x7f);
  return out;
}

function from7bit(data: ArrayLike<number>): number[] {
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  for (let i = 0; i < data.length; i++) {
    acc |= (data[i] & 0x7f) << bits;
    bits += 7;
    while (bits >= 8) {
      out.push(acc & 0xff);
      acc >>>= 8;
      bits -= 8;
    }
  }
  return out;
}

function answer(addr: number, data: ArrayLike<number>, flags = 0): number[] {
  const n = data.length;
  const body = [0x00, 0x59, 0x30, (n + 8) & 0xff, ((n + 8) >> 8) & 0xff, 0, flags];
  body.push(addr & 0xff, (addr >>> 8) & 0xff, (addr >>> 16) & 0xff, (addr >>> 24) & 0xff);
  body.push(n & 0xff, (n >> 8) & 0xff, 0);
  for (let i = 0; i < n; i++) body.push(data[i]);
  let sum = 0;
  for (let i = 6; i < body.length; i++) sum += body[i];
  body.push(~sum & 0xff);
  return [0xf0, ...to7bit(body), 0xf7];
}

function readRequest(msg: number[]): { flags: number; addr: number; len: number } | null {
  if (msg[0] !== 0xf0 || msg[msg.length - 1] !== 0xf7) return null;
  const u = from7bit(msg.slice(1, -1));
  if (u.length !== 15 || u[0] !== 0x00 || u[1] !== 0x59 || u[2] !== 0x30) return null;
  let sum = 0;
  for (let i = 6; i < 14; i++) sum += u[i];
  if ((~sum & 0xff) !== u[14]) return null;
  return {
    flags: u[6],
    addr: (u[7] | (u[8] << 8) | (u[9] << 16) | (u[10] << 24)) >>> 0,
    len: u[11] | (u[12] << 8) | (u[13] << 16),
  };
}

function readIdentity(msg: number[]): Identity | null {
  if (msg[0] !== 0xf0 || msg[msg.length - 1] !== 0xf7) return null;
  const d = from7bit(msg.slice(1, -1));
  if (d.length !== 34 || d[0] !== 0x00 || d[1] !== 0x59 || d[2] !== 0x11) return null;
  const text = d
    .slice(6, 33)
    .map((c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : c === 0 ? "" : "?"))
    .join("");
  const m = /^([^_]+)_(\d+)$/.exec(text);
  if (!m) return null;
  const updateMode = /^ota-/i.test(m[1]);
  return { text, model: m[1].replace(/^ota-/i, ""), version: Number(m[2]), updateMode };
}

// ---------- one MIDI in/out pair ----------

class Link {
  private queue: number[][] = [];
  private wake: (() => void) | null = null;

  constructor(
    public input: MIDIInput,
    public output: MIDIOutput,
  ) {
    input.onmidimessage = (ev) => {
      if (!ev.data || ev.data[0] !== 0xf0) return;
      this.queue.push(Array.from(ev.data));
      this.wake?.();
    };
  }

  get lost() {
    return this.input.state === "disconnected" || this.output.state === "disconnected";
  }

  send(bytes: number[]) {
    try {
      this.output.send(bytes);
      return true;
    } catch {
      return false; // Web MIDI throws on an unplugged port
    }
  }

  async next(ms: number): Promise<number[] | null> {
    if (!this.queue.length) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      await new Promise<void>((resolve) => {
        this.wake = resolve;
        timer = setTimeout(resolve, ms);
      });
      clearTimeout(timer);
      this.wake = null;
    }
    return this.queue.shift() ?? null;
  }

  clear() {
    this.queue.length = 0;
  }

  close() {
    this.input.onmidimessage = null;
  }
}

async function ask(link: Link, tries = 2): Promise<Identity | null> {
  link.clear();
  for (let t = 0; t < tries; t++) {
    if (!link.send(HS_QUERY)) return null;
    const until = Date.now() + 1000;
    while (Date.now() < until) {
      const msg = await link.next(until - Date.now());
      if (!msg) break;
      const id = readIdentity(msg);
      if (id) return id;
    }
  }
  return null;
}

export type Found = { link: Link; id: Identity; port: string };

export async function midiAccess(): Promise<MIDIAccess> {
  if (!("requestMIDIAccess" in navigator)) throw new Error("This browser has no Web MIDI. Use Chrome or Edge on a computer.");
  return navigator.requestMIDIAccess({ sysex: true });
}

export function midiPorts(access: MIDIAccess): string[] {
  return [...access.inputs.values()].filter((i) => i.state !== "disconnected").map((i) => i.name ?? "");
}

/** First port (by name filter, or exactly `portName`) whose device answers and passes `want`. */
export async function findDevice(access: MIDIAccess, want?: (id: Identity) => boolean, portName?: string): Promise<Found | null> {
  const outputs = [...access.outputs.values()];
  for (const input of access.inputs.values()) {
    const name = input.name ?? "";
    if (input.state === "disconnected") continue;
    if (portName ? name !== portName : !PORT_NAMES.test(name)) continue;
    const output = outputs.find((o) => o.name === name && o.state !== "disconnected");
    if (!output) continue;
    try {
      await input.open();
      await output.open();
    } catch {
      continue;
    }
    const link = new Link(input, output);
    const id = await ask(link);
    if (id && (!want || want(id))) return { link, id, port: name };
    link.close();
  }
  return null;
}

async function waitForDevice(access: MIDIAccess, want: (id: Identity) => boolean, ms: number) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const found = await findDevice(access, want);
    if (found) return found;
    await sleep(1000);
  }
  return null;
}

/** Answer read requests until the device reports `finish`. */
async function serve(link: Link, image: Uint8Array, finish: number, idleMs: number, progress: (addrEnd: number, n: number) => void) {
  let served = 0;
  let last = Date.now();
  for (;;) {
    const msg = await link.next(1000);
    if (!msg) {
      if (link.lost) return { served, finished: false, lost: true };
      if (Date.now() - last > idleMs) return { served, finished: false, lost: false };
      continue;
    }
    const req = readRequest(msg);
    if (!req) continue;
    last = Date.now();
    if (req.addr === FINISH_CHECK || req.addr === FINISH_WRITE) {
      link.send(answer(req.addr, [...new TextEncoder().encode("success"), 0]));
      if (req.addr === finish) return { served, finished: true, lost: false };
      continue;
    }
    if (req.len > MAX_CHUNK || req.addr + req.len > image.length) {
      throw new UpdateError("badreq", `The device asked for bytes outside the package (${req.addr.toString(16)}+${req.len}).`, finish === FINISH_WRITE);
    }
    await sleep(10);
    if (!link.send(answer(req.addr, image.subarray(req.addr, req.addr + req.len), req.flags))) {
      return { served, finished: false, lost: true };
    }
    served++;
    progress(req.addr + req.len, served);
  }
}

async function writeAndRestart(access: MIDIAccess, loader: Found, image: Uint8Array, product: string, onStep: (s: Step) => void) {
  onStep({ phase: "write", percent: 0 });
  loader.link.send(UPGRADE);
  await sleep(2000);
  const res = await serve(loader.link, image, FINISH_WRITE, 180_000, (end) =>
    onStep({ phase: "write", percent: Math.min(99, Math.floor((end * 100) / image.length)) }),
  );
  loader.link.close();
  if (!res.finished) {
    throw new UpdateError(
      res.lost ? "lost" : "stopped",
      `The write was interrupted (${res.lost ? "USB disconnected" : "the device stopped asking"}). The device stays in update mode: reconnect it and press "Finish the install".`,
      true,
    );
  }
  onStep({ phase: "write", percent: 100 });
  onStep({ phase: "reboot" });
  await sleep(3000);
  const back = await waitForDevice(access, (id) => !id.updateMode, 40_000);
  if (!back) throw new UpdateError("noreturn", "Written, but the device did not come back. Switch it off and on again.", true);
  back.link.close();
  if (back.id.text !== product) throw new UpdateError("mismatch", `Written, but the device reports ${back.id.text} instead of ${product}.`, true);
  onStep({ phase: "done", device: back.id.text });
  return back.id.text;
}

/**
 * Full install on a device found with findDevice(): running firmware -> update loader -> new
 * firmware. A device already in update mode goes straight to the write.
 */
export async function install(access: MIDIAccess, dev: Found, raw: Uint8Array, onStep: (s: Step) => void): Promise<string> {
  const product = packageIdentity(raw);
  if (!product) throw new UpdateError("model", "This file is not an FM-1 update package.");
  const model = product.split("_")[0];
  if (dev.id.model !== model) {
    dev.link.close();
    throw new UpdateError("model", `The connected device is a ${dev.id.model}; this package is for a ${model}.`);
  }
  const image = updateImage(raw);
  if (dev.id.updateMode) return writeAndRestart(access, dev, image, product, onStep);

  onStep({ phase: "start", device: dev.id.text });
  dev.link.send(UPGRADE);
  await sleep(2000);
  const res = await serve(dev.link, image, FINISH_CHECK, 8000, (_, n) => onStep({ phase: "check", requests: n }));
  dev.link.close();
  if (!res.finished) {
    throw new UpdateError(
      res.lost ? "lost" : "stopped",
      res.served === 0
        ? "The device did not start the update. The firmware on it may not support updates over USB MIDI. Nothing was written."
        : `The device ${res.lost ? "was disconnected" : "stopped"} while checking the package. Nothing was written.`,
    );
  }
  onStep({ phase: "loader" });
  await sleep(3000);
  const loader = await waitForDevice(access, (id) => id.updateMode && id.model === model, 30_000);
  if (!loader) {
    throw new UpdateError("noloader", 'The update loader did not appear. Reconnect the USB cable and press "Finish the install".', true);
  }
  return writeAndRestart(access, loader, image, product, onStep);
}
