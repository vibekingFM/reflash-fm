// One HTML file that holds one or more synths, ready to play in any browser, also on a phone, without installing anything.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { Machine, coreBytes } from "./machine.mjs";

const b64 = (bytes) => gzipSync(bytes, { level: 9 }).toString("base64");
const text = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The first bold sentence of CONCEPT.md or of the README: what the instrument is. */
function sentence(dir) {
  for (const f of ["CONCEPT.md", "README.md"]) {
    const p = path.join(dir, f); if (!existsSync(p)) continue;
    const m = /\*\*([^*]{15,400}?)\*\*/s.exec(readFileSync(p, "utf8")); if (m) return m[1].replace(/\s+/g, " ").trim();
  }
  return "";
}

/** synths: [{ dir, bytes, name?, line?, prompt? }] -> the page as text. */
/** Whose work it stands on, as LICENSING.md of a project made with new.py says. */
function base(dir) {
  const f = dir && path.join(dir, "LICENSING.md");
  return f && existsSync(f) && readFileSync(f, "utf8").includes("github.com/zvenson/dinghy") ? "Dinghy (zvenson, GPL-3.0)" : "";
}

export async function page(synths, { title, lang, more = "" } = {}) {
  const blobs = [], list = [];
  for (const [i, s] of synths.entries()) {
    const f = s.dir && path.join(s.dir, "controls.json"), c = f && existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { pages: [] };
    const m = await Machine.boot(s.bytes); m.run(3500);
    const id = String(i + 1), screen = m.screen();
    blobs.push([`scr-${id}`, b64(Buffer.from(screen.buffer, screen.byteOffset, screen.byteLength))], [`fw-${id}`, b64(s.bytes)]);
    list.push({ id, name: s.name ?? c.name ?? "My synth", line: s.line ?? (s.dir ? sentence(s.dir) : ""), prompt: s.prompt, by: s.by ?? base(s.dir), start: c.start ?? "", pages: c.pages ?? [] });
  }
  blobs.push(["emu", b64(await coreBytes())]);
  const name = title ?? list[0].name, put = {
    TITLE: text(name), MORE: more,
    SEARCH: text(`A playable virtual FM-1 synthesizer: ${list.map((l) => l.name).join(", ")}. Switch it on, press its keys and turn its knobs with a mouse, a finger or the computer keyboard; the page says what every control does.`),
    BLOBS: blobs.map(([id, b]) => `<script type="text/plain" id="${id}">${b}</script>`).join("\n"),
    DATA: JSON.stringify({ lang, synths: list }).replaceAll("<", "\\u003c"),
  };
  return readFileSync(new URL("./player.html", import.meta.url), "utf8").replace(/%([A-Z]+)%/g, (all, k) => (k in put ? put[k] : all));
}
