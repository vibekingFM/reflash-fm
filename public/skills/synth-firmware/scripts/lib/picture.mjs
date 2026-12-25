// Pictures without dependencies: a small RGB canvas with labels, and PNG files.
import { deflateSync } from "node:zlib";

const FONT = Buffer.from("AAAAAAAAAAAAAAAMMMMEAMAAAAAMMMAAAAAAAAAKKfI/UUAAAAAAeQcGCeAAAAAYoaMWFGAAAAAMQYdnyfAAAAAAAAAAAAAAAAEEIIIIIEEAAAIIEEEEEIIAAAASMMSAAAAAAAAAII+IIAAAAAAAAAAAAMMIAAAAAAAMAAAAAAAAAAAAAMAAAAACCEEIIQQAAAAMSSeSSMAAAAAcEEEEEeAAAAAcSCEIQeAAAAAcSCMCCeAAAAAGOCS/CCAAAAAeQcCCCcAAAAAOQQeSSOAAAAAeCGEEIIAAAAAeSSOSSeAAAAAcSSeCCcAAAAAAAMAAAMAAAAAAAMAAAMMIAAAADMwMDAAAAAAAA/A/AAAAAAAAwMDMwAAAAAAeCGEIAIAAAAAORnpppnQOAAAMMISeShAAAAAeSSeSTeAAAAAOQQQQQOAAAAAcSSSSScAAAAAeQQeQQeAAAAAfQQeQQQAAAAAOQQ2SSOAAAAASSSeSSSAAAAAeMMMMMeAAAAAOCCCCGcAAAAASUccUSTAAAAAQQQQQQfAAAAAzztthhhAAAAASaaSWWSAAAAAMSSSSSMAAAAAeTTeQQQAAAAAMSSSSSOCAAAAeSScSSRAAAAAcSQMCSeAAAAA/MMMMMMAAAAASSSSSSeAAAAAhSSSMMMAAAAAhhtteSSAAAAATSMMMSxAAAAAzSMMMMMAAAAAfCEEIQfAAAAMIIIIIIIMAAAAQQIIEECCAAAMEEEEEEEMAAAAMeSAAAAAAAAAAAAAAAAA/AAIIAAAAAAAAAAAAAeCeSeAAAAQQQeSSSeAAAAAAAOQQQOAAAACCCeSSSeAAAAAAAOSeQOAAAAGMIeIIIIAAAAAAAeSSSeCcAAQQQeSSSSAAAAEAAcEEEeAAAAEAAcEEEEEYAAQQQSUcSTAAAAYIIIIIIGAAAAAAA+9lllAAAAAAAeSSSSAAAAAAAeSSSeAAAAAAAeSSSeQQAAAAAeSSSeCCAAAAAPIIIIAAAAAAAeQMCeAAAAAIIeIIIOAAAAAAASSSSeAAAAAAASSSMMAAAAAAAhheeSAAAAAAASMMMSAAAAAAASSKMMIYAAAAAeAAAeAAAAGEEIYIEEGAAAAAAAAAAAAAAAYIIEGEIIYAAAAAAAYGAAAA", "base64");           // 6x12 px, ASCII 32..126, from DejaVu Sans Mono
export const CHAR = 6, LINE = 12;

export class Picture {
  constructor(w, h, bg = [24, 26, 30]) {
    this.w = w; this.h = h; this.data = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) this.data.set(bg, i * 3);
  }
  set(x, y, [r, g, b]) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.data[i] = r; this.data[i + 1] = g; this.data[i + 2] = b;
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  text(x, y, s, c = [225, 228, 232]) {
    for (const ch of String(s)) {
      const k = ch.charCodeAt(0) - 32;
      if (k >= 0 && k < 95) for (let j = 0; j < LINE; j++) for (let i = 0; i < CHAR; i++) {
        const bit = k * CHAR * LINE + j * CHAR + i;
        if ((FONT[bit >> 3] >> (7 - (bit & 7))) & 1) this.set(x + i, y + j, c);
      }
      x += CHAR;
    }
    return x;
  }
  screen(x, y, fb, scale = 1) {                            // an RGB565 screen: 240 x 240, or fb.w x fb.h
    const w = fb.w ?? 240, h = fb.h ?? 240;
    for (let j = 0; j < h * scale; j++) for (let i = 0; i < w * scale; i++) {
      const v = fb[Math.floor(j / scale) * w + Math.floor(i / scale)];
      this.set(x + i, y + j, [((v >> 11) * 255) / 31, (((v >> 5) & 63) * 255) / 63, ((v & 31) * 255) / 31]);
    }
  }
  png() { return png(this.w, this.h, this.data, 3); }
}

const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(type, body) {
  const b = Buffer.alloc(body.length + 12);
  b.writeUInt32BE(body.length, 0); b.write(type, 4, "latin1"); body.copy(b, 8);
  let c = 0xffffffff;
  for (let i = 4; i < b.length - 4; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  b.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length - 4);
  return b;
}
export function png(w, h, data, channels) {
  const head = Buffer.alloc(13), row = w * channels, raw = Buffer.alloc((row + 1) * h);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = channels === 4 ? 6 : 2;
  for (let y = 0; y < h; y++) raw.set(data.subarray(y * row, (y + 1) * row), y * (row + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

/** Screens side by side, each with a line or two under it. items: { fb, label, note? } */
export function sheet(items, { columns = 4, scale = 1 } = {}) {
  const W = Math.max(...items.map((it) => it.fb.w ?? 240)), H = Math.max(...items.map((it) => it.fb.h ?? 240)); if (W < 200) scale = Math.max(scale, Math.floor(256 / W)); else if (W > 400) columns = Math.min(columns, 2);
  const cw = W * scale + 12, ch = H * scale + 2 * LINE + 14, cols = Math.min(columns, items.length);
  const p = new Picture(cols * cw + 12, Math.ceil(items.length / cols) * ch + 12);
  items.forEach((it, i) => {
    const x = 12 + (i % cols) * cw, y = 12 + Math.floor(i / cols) * ch, fit = Math.floor((W * scale) / CHAR);
    p.screen(x, y, it.fb, scale);
    p.text(x, y + H * scale + 3, it.label.slice(0, fit));
    if (it.note) p.text(x, y + H * scale + 3 + LINE, it.note.slice(0, fit), it.colour ?? [150, 156, 164]);
  });
  return p;
}
