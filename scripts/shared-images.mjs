// Pictures that belong to another project. Forks and projects built on a template often keep the original's
// screenshots in their README, so a dozen firmwares showed the very same picture (owner, 2026-12-07). The
// first picture of every entry is compared byte by byte; where several entries on one device share it, only
// the original keeps it: not a GitHub fork, then the most stars, then the oldest repository. The others lose their pictures,
// so the emulator capture (scripts/capture-screens.mjs) or the drawn illustration takes their place. The same
// picture on another device is a port of the same firmware and stays.
//
// Run alone (updates src/data/catalog.json in place): node scripts/shared-images.mjs

import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

async function hashOf(src) {
  if (src.startsWith("/")) {
    const file = path.join(ROOT, "public", src);
    return existsSync(file) ? createHash("sha1").update(await readFile(file)).digest("hex") : null;
  }
  try {
    const res = await fetch(src, { headers: { "User-Agent": "synthcoders-catalog-importer" }, signal: AbortSignal.timeout(20000) });
    return res.ok ? createHash("sha1").update(Buffer.from(await res.arrayBuffer())).digest("hex") : null;
  } catch {
    return null;
  }
}

export async function dropSharedImages(entries, cacheFile, hiddenIds = new Set()) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  const ghFile = path.join(ROOT, "data", "github-cache.json");
  const gh = existsSync(ghFile) ? JSON.parse(await readFile(ghFile, "utf8")) : {};
  const isFork = (f) => Boolean(f.github && gh[`${f.github.owner}/${f.github.repo}`.toLowerCase()]?.fork);
  const now = Date.now();
  const first = (f) => f.screens?.[0] ?? f.image?.src ?? null;
  const list = entries.filter((f) => !hiddenIds.has(f.id) && first(f));
  let i = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (i < list.length) {
        const src = first(list[i++]);
        const c = cache[src];
        if (c?.hash && now - Date.parse(c.at) < MAX_AGE_MS) continue;
        const hash = await hashOf(src);
        if (hash) cache[src] = { hash, at: new Date().toISOString() };
      }
    }),
  );

  const groups = new Map();
  for (const f of list) {
    const hash = cache[first(f)]?.hash;
    if (!hash) continue;
    const key = `${f.brand}/${f.device}|${hash}`;
    groups.set(key, [...(groups.get(key) ?? []), f]);
  }
  let dropped = 0;
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    // The original: not a GitHub fork, then the most stars, then the oldest repository.
    const owner = [...group].sort(
      (a, b) =>
        Number(isFork(a)) - Number(isFork(b)) ||
        (b.github?.stars ?? -1) - (a.github?.stars ?? -1) ||
        Date.parse(a.github?.createdAt ?? "2100-01-01") - Date.parse(b.github?.createdAt ?? "2100-01-01"),
    )[0];
    for (const f of group) {
      if (f === owner) continue;
      f.image = null;
      delete f.screens;
      f.sharedImageOf = owner.id;
      dropped++;
    }
  }
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache, null, 1));
  console.log(`Shared pictures: ${dropped} entries showed another project's picture and lost it`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const file = path.join(ROOT, "src", "data", "catalog.json");
  const catalog = JSON.parse(await readFile(file, "utf8"));
  const curation = JSON.parse(await readFile(path.join(ROOT, "src", "data", "curation.json"), "utf8"));
  const hidden = new Set((curation.hidden ?? []).map((h) => h.id));
  await dropSharedImages(catalog.firmwares, path.join(ROOT, "data", "image-hash-cache.json"), hidden);
  for (const f of catalog.firmwares.filter((x) => x.sharedImageOf)) console.log(`  ${f.id}  (picture of ${f.sharedImageOf})`);
  await writeFile(file, JSON.stringify(catalog, null, 1));
}
