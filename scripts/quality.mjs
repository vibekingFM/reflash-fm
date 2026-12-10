// Sorts the catalog into quality tiers, so the site leads with finished, good-looking firmware and
// unfinished or abandoned projects drop to the end of the lists (nothing is deleted):
//
//   top         "Recommended": ready to install, a good picture, some following
//   normal      everything in between
//   experiment  not ready, no picture, or hardly anyone uses it yet (under 3 GitHub stars)
//   outdated    archived, or abandoned for years without a following
//
// The picture counts a lot: a list of broken or tiny images makes the whole site look sloppy. Each
// image is fetched once (cached for two weeks) to read its size; a picture that no longer loads is
// removed from the entry. The owner can overrule any tier on /admin (src/data/curation.json).
//
// Runs inside the daily import, or on its own: node scripts/quality.mjs (rates src/data/catalog.json).

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const UA = { "User-Agent": "synthcoders-catalog-importer/0.1 (prototype)" };
// Three days, so a picture that disappeared from its project is noticed soon (owner, 2026-12-10).
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const DAY = 86_400_000;
// How long a new project is not judged by its GitHub stars.
const GRACE_DAYS = 90;

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

/** Width and height from the first bytes of a PNG, GIF, JPEG or WebP file. */
export function imageSize(buf) {
  const b = buf;
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return { w: b.readUInt16LE(6), h: b.readUInt16LE(8) };
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") {
      const v = b.readUInt32LE(21);
      return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 };
    }
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

/** "ok" with the size, "broken" when the picture is gone, "unknown" when the server didn't say. */
async function checkImage(src) {
  try {
    if (src.startsWith("/")) {
      const file = path.join(ROOT, "public", decodeURIComponent(src));
      if (!existsSync(file)) return { state: "broken" };
      const size = imageSize((await readFile(file)).subarray(0, 256 * 1024));
      return size ? { state: "ok", ...size } : { state: "unknown" };
    }
    const res = await fetch(src, { headers: { ...UA, Range: "bytes=0-262143" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
    if (res.status === 404 || res.status === 410) return { state: "broken" };
    if (!res.ok) return { state: "unknown" };
    const type = res.headers.get("content-type") ?? "";
    if (type && !type.startsWith("image/") && !type.startsWith("application/octet-stream")) return { state: "broken" };
    const buf = Buffer.from(await res.arrayBuffer());
    const size = imageSize(buf);
    return size ? { state: "ok", ...size } : { state: "unknown" };
  } catch {
    return { state: "unknown" };
  }
}

/** good: a real, sharp screenshot. ok: usable (video still, size unknown). weak: logo, tiny or a banner. none: no picture. */
function pictureQuality(image, check) {
  if (!image) return "none";
  if (image.display) return "good";
  if (image.logo) return "weak";
  if (/img\.youtube\.com/.test(image.src)) return "ok";
  if (!check || check.state !== "ok") return "ok";
  const { w, h } = check;
  const ratio = w / h;
  if (w < 320 || h < 180 || Math.min(w, h) < 160) return "weak";
  if (ratio > 3.2 || ratio < 0.3) return "weak";
  return "good";
}

const SCORE_PICTURE = { good: 3, ok: 1, weak: 0, none: -2 };

/** The tier and the reasons for it, from facts the catalog already has. */
export function rate(f, picture, now) {
  const g = f.github;
  const stars = g?.stars ?? 0;
  const ready = Boolean(f.install || g?.release || f.status === "Released");
  const sinceChange = g?.pushedAt ? (now - Date.parse(g.pushedAt)) / DAY : null;
  const age = g?.createdAt ? (now - Date.parse(g.createdAt)) / DAY : null;
  const reasons = [];

  let score = SCORE_PICTURE[picture];
  if (ready) score += 3;
  else reasons.push("no release");
  if (picture === "none") reasons.push("no picture");
  if (picture === "weak") reasons.push("weak picture");
  if (g?.license) score += 1;
  else if (g) reasons.push("no license");
  if ((f.description ?? "").length >= 40) score += 1;
  else reasons.push("short description");
  score += stars >= 50 ? 4 : stars >= 20 ? 3 : stars >= 10 ? 2 : stars >= 3 ? 1 : 0;
  if (stars < 3) reasons.push(`${stars} stars`);
  if (sinceChange != null && sinceChange < 180) score += 1;
  if (age != null && age >= 30) score += 1;
  if (age != null && age < 14) reasons.push("brand new");

  let tier;
  if (g?.archived || f.status === "Archived") {
    tier = "outdated";
    reasons.unshift("archived by its maker");
  } else if (sinceChange != null && ((sinceChange > 730 && stars < 50) || (sinceChange > 365 && !ready && stars < 10))) {
    tier = "outdated";
    reasons.unshift(`no change for ${Math.round(sinceChange / 365)} year${sinceChange > 547 ? "s" : ""}`);
  } else if (stars < 20 && (score <= 4 || (!ready && stars < 10) || stars < 3)) {
    // Hardly anyone uses it yet: listed, but after the proven ones, until users or the owner lift it.
    tier = "experiment";
    // Grace period: a young project cannot have GitHub stars yet, so that alone must not bury it.
    // If it looks finished it is listed normally, where visitors can find and rate it.
    const young = age != null && age < GRACE_DAYS;
    const finished = ready && (picture === "good" || picture === "ok") && (f.description ?? "").length >= 40;
    if (young && finished) {
      tier = "normal";
      reasons.unshift("new, grace period");
    }
  }
  else if (picture === "good" && ready && stars >= 5 && score >= 9) tier = "top";
  else tier = "normal";
  return { tier, score, picture, reasons };
}

/** Rates every entry in place: f.quality, and f.image dropped when it no longer loads. */
export async function rateQuality(firmwares, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  const now = Date.now();
  const todo = [...new Set(firmwares.map((f) => f.image?.src).filter(Boolean))].filter(
    (src) => !cache[src] || now - Date.parse(cache[src].checkedAt) > MAX_AGE_MS,
  );
  await pool(todo, 8, async (src) => {
    cache[src] = { checkedAt: new Date().toISOString(), ...(await checkImage(src)) };
  });

  let broken = 0;
  const tiers = { top: 0, normal: 0, experiment: 0, outdated: 0 };
  for (const f of firmwares) {
    const check = f.image ? cache[f.image.src] : null;
    if (check?.state === "broken") {
      f.image = null;
      broken++;
    }
    f.quality = rate(f, pictureQuality(f.image, check), now);
    if (f.kind === "firmware") tiers[f.quality.tier]++;
  }
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache, null, 1));
  console.log(
    `Quality: ${tiers.top} recommended, ${tiers.normal} normal, ${tiers.experiment} experiments, ${tiers.outdated} outdated; ${todo.length} pictures checked, ${broken} broken ones removed`,
  );
}

// On its own: rate the catalog as it is, with the repository dates from the GitHub cache.
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const file = path.join(ROOT, "src", "data", "catalog.json");
  const catalog = JSON.parse(await readFile(file, "utf8"));
  const gh = JSON.parse(await readFile(path.join(ROOT, "data", "github-cache.json"), "utf8"));
  for (const f of catalog.firmwares) {
    const c = f.github && gh[`${f.github.owner}/${f.github.repo}`.toLowerCase()];
    if (c?.createdAt && f.github) f.github.createdAt = c.createdAt;
  }
  await rateQuality(catalog.firmwares, path.join(ROOT, "data", "quality-cache.json"));
  await writeFile(file, JSON.stringify(catalog, null, 1));
}
