// Reads which firmwares need a faster emulated chip than the web player's default (100 MHz).
// fm1-emu measures that per package (its firmwares.json: minMhz, minMhzPackage) and applies it
// only to its own list. Our player opens packages by link, so it passes the clock itself.
// Writes src/data/emulator-clocks.json: { "<firmware id>": <MHz> }.

import { readFile, writeFile } from "node:fs/promises";

const LISTS = {
  "m-vave/fm-1": "https://joakimeriksson.github.io/fm1-emu/firmwares.json",
  "m-vave/smk-37": "https://joakimeriksson.github.io/fm1-emu/smk37/firmwares.json",
};
const OUT = new URL("../src/data/emulator-clocks.json", import.meta.url);
const catalog = JSON.parse(await readFile(new URL("../src/data/catalog.json", import.meta.url), "utf8"));
const firmwares = catalog.firmwares ?? catalog;
const norm = (u) => (u || "").toLowerCase().replace(/\.git$/, "").replace(/\/+$/, "");

const clocks = {};
for (const [device, url] of Object.entries(LISTS)) {
  const res = await fetch(url, { headers: { "User-Agent": "synthcoders-catalog-importer/0.1 (prototype)" } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const measured = (await res.json()).firmwares.filter((e) => e.minMhz);
  for (const f of firmwares) {
    if (!f.install || !f.id.startsWith(`${device}/`)) continue;
    // The same package first; else the same project (another build usually needs about the same).
    const hit =
      measured.find((e) => e.minMhzPackage && f.install.sha256.startsWith(e.minMhzPackage)) ??
      measured.find((e) => norm(e.repo) === norm(f.url));
    if (hit) clocks[f.id] = hit.minMhz;
  }
}

const sorted = Object.fromEntries(Object.entries(clocks).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(OUT, JSON.stringify(sorted, null, 2) + "\n");
console.log(`emulator clocks: ${Object.keys(sorted).length} firmwares with a measured minimum clock`);
