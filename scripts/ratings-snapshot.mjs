// Copies the visitors' star ratings (kept in Cloudflare D1, read through the site's public /api/rating?all=1) into
// src/data/ratings.json, so the firmware pages can tell search engines about them (schema.org AggregateRating):
// the pages are built ahead and cannot ask the database while they are built. Runs in the daily import.
// Only averages and counts, nothing about who rated.
//
// Usage: node scripts/ratings-snapshot.mjs [site]   (default https://synthcoders.com)

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src", "data", "ratings.json");
const site = (process.argv[2] || "https://synthcoders.com").replace(/\/$/, "");

const res = await fetch(`${site}/api/rating?all=1`, { headers: { "User-Agent": "synthcoders-import" } });
if (!res.ok) throw new Error(`${site}/api/rating answered ${res.status}`);
const all = await res.json();

const out = {};
for (const id of Object.keys(all).sort()) {
  const { average, count } = all[id] ?? {};
  if (typeof average === "number" && Number.isInteger(count) && count > 0 && /^[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) {
    out[id] = { average: Math.round(average * 100) / 100, count };
  }
}
await writeFile(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`Ratings of ${Object.keys(out).length} firmwares -> ${path.relative(ROOT, OUT)}`);
