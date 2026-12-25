// Reads controls.json (format: src/lib/controls.ts) from the root of every maker's repository into
// src/data/controls/makers.json, for the player's key help. No GitHub API calls: the raw file, asked again every day
// for repositories that changed since, every 14 days for the rest. Also checks our own sheets.
// By hand, only this step: node scripts/controls.mjs
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseControls } from "../src/lib/controls.ts";
import { LAYOUTS, controlIds } from "../src/lib/layouts.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src", "data", "controls", "makers.json");
const OWN = path.join(ROOT, "src", "data", "controls", "own.json");
const CACHE = path.join(ROOT, "data", "controls-cache.json");
const DAY = 24 * 60 * 60 * 1000;
const MAX_BYTES = 256 * 1024;
const LANES = 8;

const load = async (file) => (existsSync(file) ? JSON.parse(await readFile(file, "utf8")) : {});

/** The sheet for one catalog entry out of a maker's file; a repository listed for two devices needs the right one. */
function sheetFor(f, raw) {
  const device = `${f.brand}/${f.device}`;
  return parseControls(raw, device, controlIds(LAYOUTS[device]));
}

export async function findControls(firmwares) {
  const own = await load(OWN);
  for (const [id, entry] of Object.entries(own)) {
    const [b, d] = id.split("/");
    const { sheet, problems } = sheetFor({ brand: b, device: d }, entry.sheet);
    if (!sheet || problems.length) throw new Error(`src/data/controls/own.json, ${id}: ${problems.join("; ")}`);
  }

  const cache = await load(CACHE);
  const list = firmwares.filter((f) => f.kind === "firmware" && f.github && LAYOUTS[`${f.brand}/${f.device}`]);
  const now = Date.now();
  const repos = new Map(list.map((f) => [`${f.github.owner}/${f.github.repo}`.toLowerCase(), f]));
  const todo = [...repos].filter(([key, f]) => {
    const c = cache[key];
    if (!c) return true;
    const age = now - Date.parse(c.fetchedAt);
    return age > 14 * DAY || (age > DAY / 2 && f.github.pushedAt && f.github.pushedAt > c.fetchedAt);
  });
  let failed = 0;
  await Promise.all(
    Array.from({ length: LANES }, async () => {
      for (let next; (next = todo.shift()); ) {
        const [key, f] = next;
        try {
          const res = await fetch(`https://raw.githubusercontent.com/${f.github.owner}/${f.github.repo}/HEAD/controls.json`, {
            headers: { "User-Agent": "synthcoders-import" },
            signal: AbortSignal.timeout(15000),
          });
          if (!res.ok && res.status !== 404) throw new Error(String(res.status));
          let raw = null;
          if (res.ok) {
            const text = await res.text();
            try {
              raw = text.length <= MAX_BYTES ? JSON.parse(text) : { format: "too large" };
            } catch {
              raw = { format: "not JSON" };
            }
            // Another tool's file of the same name is none of our business: only remember ours, broken or not.
            if (typeof raw?.format !== "string" || !raw.format.startsWith("synthcoders-controls/")) raw = null;
          }
          cache[key] = { fetchedAt: new Date().toISOString(), raw };
        } catch {
          failed++; // keep what we had, try again tomorrow
        }
      }
    }),
  );

  const out = {};
  for (const f of list) {
    const raw = cache[`${f.github.owner}/${f.github.repo}`.toLowerCase()]?.raw;
    if (!raw) continue;
    const { sheet, problems } = sheetFor(f, raw);
    for (const p of problems) console.log(`  controls.json of ${f.id}: ${p}`);
    if (sheet) out[f.id] = { source: `https://github.com/${f.github.owner}/${f.github.repo}/blob/HEAD/controls.json`, by: "maker", sheet };
  }
  await mkdir(path.dirname(CACHE), { recursive: true });
  await writeFile(CACHE, `${JSON.stringify(cache, null, 1)}\n`);
  await writeFile(OUT, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`Controls: ${Object.keys(out).length} makers' controls.json, ${Object.keys(own).length} of our own${failed ? `, ${failed} not reachable` : ""}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))
  await findControls(JSON.parse(await readFile(path.join(ROOT, "src", "data", "catalog.json"), "utf8")).firmwares);
