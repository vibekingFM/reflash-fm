// Lists the firmwares that have no hand-written text in src/data/descriptions.json yet, with a cleaned README
// excerpt for each, so the weekly writing task (docs/BESCHREIBUNGEN.md) knows what to write.
//
// Run: node scripts/missing-descriptions.mjs [out-file]   (default: missing-descriptions.json in the repo root)

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchReadme, repoRef } from "./images.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = async (p) => JSON.parse(await readFile(path.join(ROOT, p), "utf8"));
const catalog = await read("src/data/catalog.json");
const corrections = await read("src/data/corrections.json");
const texts = await read("src/data/descriptions.json");
const out = process.argv[2] ?? path.join(ROOT, "missing-descriptions.json");

// Same rule as src/lib/catalog.ts: a corrected category also settles whether an entry is a firmware or a tool.
const missing = catalog.firmwares
  .map((f) => {
    const cat = corrections.categories[f.id];
    return { ...f, category: cat ?? f.category, kind: cat ? (cat === "Tool" ? "tool" : "firmware") : f.kind };
  })
  .filter((f) => f.kind === "firmware" && !texts[f.id]);

function clean(md) {
  return md
    .replace(/```[\s\S]*?```/g, " [code] ")
    .replace(/<img[^>]*>/gi, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<\/?(p|div|br|a|b|strong|em|i|h\d|sub|sup|picture|source|details|summary|table|tr|td|th|span|center)\b[^>]*>/gi, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

const list = [];
for (const f of missing) {
  const ref = repoRef(f.url);
  const readme = ref ? clean((await fetchReadme(ref).catch(() => null)) ?? "").slice(0, 5000) : "";
  list.push({ id: f.id, name: f.name, device: `${f.brand}/${f.device}`, category: f.category, status: f.status, url: f.url, current: f.description || "", readme: readme || "(no README found)" });
}
await writeFile(out, JSON.stringify(list, null, 1));
console.log(`${list.length} firmwares without a text${list.length ? `, written to ${out}` : ""}`);
