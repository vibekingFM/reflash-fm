// One HTML file that holds one or more synths, ready to play in any browser, also on a phone, without installing anything.
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { Machine, coreBytes } from "./machine.mjs";
import { panelIn } from "./twin.mjs";

const b64 = (bytes) => gzipSync(bytes, { level: 9 }).toString("base64");
const text = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** What the instrument is, in one sentence: the first bold one in the README, else how the text begins. */
function sentence(dir) {
  for (const f of ["README.md"]) {
    const p = path.join(dir, f); if (!existsSync(p)) continue;
    const t = readFileSync(p, "utf8"), clean = (x) => x.replace(/\s+/g, " ").replace(/(Film|Video|Movie): \S+/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/ ?A firmware for the M-VAVE FM-1\.?/, "").trim();
    const bold = [...t.slice(0, 1200).matchAll(/\*\*([^*]+)\*\*/g)].map((m) => clean(m[1])).find((x) => x.length > 24 && !x.startsWith("<") && !/[:`]$|^`/.test(x)); if (bold) return bold;
    const start = t.replace(/^# .*$/m, "").split(/\n\s*\n/).map((x) => x.trim()).find((x) => x && !/^[#!|<*\-`]/.test(x)); if (start) return clean(start).slice(0, 300);
  }
  return "";
}

export const build = (bytes) => createHash("sha256").update(bytes).digest("hex").slice(0, 12);
/** What a player elsewhere needs to know about it (format synthcoders-live/1). */
export function about(bytes, dir, firmware) {
  const f = dir && path.join(dir, "controls.json"); let c = { pages: [] }; try { c = JSON.parse(readFileSync(f, "utf8")); } catch { /* not there yet, or half written */ }
  return { format: "synthcoders-live/1", build: build(bytes), firmware, name: c.name ?? "My synth", line: dir ? sentence(dir) : "", start: c.start ?? "", pages: c.pages ?? [], by: base(dir) };
}
/** synths: [{ dir, bytes, name?, line?, prompt? }] -> the page as text. */
/** Whose work it stands on, as LICENSING.md of a project made with new.py says. */
function base(dir) {
  const f = dir && path.join(dir, "LICENSING.md");
  return f && existsSync(f) && readFileSync(f, "utf8").includes("github.com/zvenson/dinghy") ? "Dinghy (zvenson, GPL-3.0)" : "";
}

/** The same for a twin of another synth: its panel, its code, sound and lights, in one file. */
export function twinPage(bytes, dir, { title, line } = {}) {
  const p = panelIn(bytes), f = dir && path.join(dir, "controls.json"), c = f && existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { pages: [] }, how = (c.pages ?? []).flatMap((x) => x.controls ?? []).map((x) => [x.label, x.does]);
  const put = { TITLE: text(title ?? p.name), LINE: text(line ?? (dir ? sentence(dir) : "")), START: text(c.start ?? ""), CODE: b64(bytes), PANEL: JSON.stringify(p).replaceAll("<", "\\u003c"), HOW: JSON.stringify(how).replaceAll("<", "\\u003c") };
  return readFileSync(new URL("./twin.html", import.meta.url), "utf8").replace(/%([A-Z]+)%/g, (all, k) => (k in put ? put[k] : all));
}
export async function page(synths, { title, lang, more = "", ask, live } = {}) {
  const blobs = [], list = [];
  for (const [i, s] of synths.entries()) {
    const f = s.dir && path.join(s.dir, "controls.json"), c = f && existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { pages: [] };
    const m = await Machine.boot(s.bytes); m.run(3500);
    const id = String(i + 1), screen = m.screen();
    blobs.push([`scr-${id}`, b64(Buffer.from(screen.buffer, screen.byteOffset, screen.byteLength))], [`fw-${id}`, b64(s.bytes)]);
    list.push({ id, name: s.name ?? c.name ?? "My synth", line: s.line ?? (s.dir ? sentence(s.dir) : ""), prompt: s.prompt, by: s.by ?? base(s.dir), start: c.start ?? "", pages: c.pages ?? [], build: build(s.bytes) });
  }
  blobs.push(["emu", b64(await coreBytes())]);
  const name = title ?? list[0].name, put = {
    TITLE: text(name), MORE: more,
    SEARCH: text(`A playable virtual FM-1 synthesizer: ${list.map((l) => l.name).join(", ")}. Switch it on, press its keys and turn its knobs with a mouse, a finger or the computer keyboard; the page says what every control does.`),
    BLOBS: blobs.map(([id, b]) => `<script type="text/plain" id="${id}">${b}</script>`).join("\n"),
    DATA: JSON.stringify({ lang, ask, live, synths: list }).replaceAll("<", "\\u003c"),
  };
  return readFileSync(new URL("./player.html", import.meta.url), "utf8").replace(/%([A-Z]+)%/g, (all, k) => (k in put ? put[k] : all));
}
