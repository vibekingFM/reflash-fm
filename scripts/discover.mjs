// Finds firmware on GitHub that no list knows yet, for every device in the catalog.
//
// Two ways in:
//  1. the topic "synthcoders-firmware", which makers set themselves (the README of the submit page
//     tells them how). The device comes from a "synthcoders.json" file or from the description.
//  2. a search per device ("<device> firmware"), kept strict: the repository must name the device and
//     say it is firmware, a mod or an OS, must not be a fork or an archive, and must have been worked
//     on in the last three years.
//
// Results are cached for a week in data/discover-cache.json, so the daily import costs nothing extra
// on most days. Descriptions always come from the repository itself.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const FRESH = 3 * 365 * 24 * 60 * 60 * 1000;
const FIRMWARE_WORD = /\b(firmware|custom os|alternative os|\bos\b|mod|mods|hack|replacement|operating system)\b/i;
const NOT_FIRMWARE = /\b(awesome|list of|editor only|sample pack|presets? pack|patch(es)? for|librarian|max for live|m4l|vst3?|plug-?ins?|lv2|companion app|ableton live set|case|enclosure|3d print|pcb only)\b/i;

/**
 * Names a repository would use for a device. Short, unique names are used as they are; generic
 * ones ("Move", "Play", "Tracker") only together with the brand, so the search stays clean.
 */
const ALIASES = {
  "mpc-live-one-x-key-and-force": ["MPC Live", "MPC One", "MPC X", "MPC Key", "Akai Force"],
  "op-1-and-op-1-field": ["OP-1", "OP-1 Field", "OP1"],
  "push-3-standalone": ["Push 3"],
  "push-2-and-push-3-controller": ["Push 2"],
  "sp-404mkii": ["SP-404MKII", "SP-404 MKII", "SP404MK2", "SP-404MK2"],
  "sp-404-sp-404sx-and-sp-404a": ["SP-404SX", "SP-404A", "SP404SX"],
  "microfreak-and-minifreak": ["MicroFreak", "MiniFreak"],
  "logue-sdk-devices": ["logue-sdk", "minilogue xd", "prologue", "NTS-1"],
  "fm-1": ["M-VAVE FM-1", "FM-1 synth", "FM1 synth"],
  "smk-37": ["SMK-37", "SMK37"],
  "ep-133-k-o-ii": ["EP-133", "EP133", "KO II", "K.O. II"],
  "move": ["Ableton Move"],
  "play": ["Polyend Play"],
  "tracker": ["Polyend Tracker"],
  "tracker-plus": ["Tracker+", "Tracker Plus"],
  "circuit": ["Novation Circuit"],
  "circuit-tracks": ["Circuit Tracks"],
  "launchpad": ["Novation Launchpad", "Launchpad Pro", "Launchpad X", "Launchpad Mini"],
  "boutique": ["Roland Boutique"],
  "volca": ["Volca"],
  "pocket-operators": ["Pocket Operator"],
  "aira-compact": ["AIRA Compact"],
  "aira-modular": ["AIRA Modular"],
  "multistomp": ["MultiStomp", "MS-70CDR", "MS-50G"],
  "model-cycles": ["Model:Cycles", "Model Cycles"],
  "prophecy": ["Korg Prophecy"],
  "pocket-amp": ["Pocket AMP"],
  "play-plus": ["Play+"],
};

function aliasesFor(device) {
  if (ALIASES[device.slug]) return ALIASES[device.slug];
  if (/^Various|^Other/i.test(device.name)) return [];
  // "MPC2000 and MPC2000XL", "BeatStep and BeatStep Pro" -> each name on its own.
  const parts = device.name.split(/,\s*|\s+and\s+/).map((p) => p.trim()).filter(Boolean);
  return parts.every((p) => p.split(/\s+/).length <= 3) ? parts : [];
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[-\s]/g, "[-\\s]?");

const repoText = (repo) => `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")}`;
const nameRe = (n) => new RegExp(`(^|[^a-z0-9])${escape(n)}([^a-z0-9]|$)`, "i");

function mentions(repo, names) {
  const text = repoText(repo);
  return names.some((n) => nameRe(n).test(text));
}

/**
 * How well a repository fits a device; lower is better, null means it doesn't fit.
 * "firmware for the M-VAVE FM-1" beats a device named earlier ("CLATTER's LXR-02 ... for the FM-1"),
 * and a repository that names another brand but not this one ("Roland SP-808 ... sampler") is out.
 */
function fit(repo, brandName, names, allBrands) {
  const text = repoText(repo);
  const pos = Math.min(...names.map((n) => text.search(nameRe(n))).filter((i) => i >= 0));
  if (!Number.isFinite(pos)) return null;
  const ownBrand = nameRe(brandName).test(text);
  if (!ownBrand && allBrands.some((b) => b !== brandName && b.length > 3 && nameRe(b).test(text))) return null;
  const forThis = names.some((n) => new RegExp(`\\b(for|on) (the |an? |your )?(${escape(brandName)} )?${escape(n)}`, "i").test(text));
  return (forThis ? 0 : 1000) + pos;
}

function looksLikeFirmware(repo) {
  const text = `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")}`;
  return FIRMWARE_WORD.test(text) && !NOT_FIRMWARE.test(text);
}

/** Found by the search but not firmware for a device in the catalog (checked by hand). */
const SKIP = new Set(["peteranthony1st/pzd-daisy-pod-groovebox", "olegglzr-tech/smc-mixer-opz", "pocketmidi/kb1"]);

function usable(repo) {
  return !SKIP.has(repo.full_name.toLowerCase()) && !repo.fork && !repo.archived && !!repo.description && Date.now() - Date.parse(repo.pushed_at) < FRESH;
}

async function search(q, token) {
  const res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&per_page=50`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "synthcoders-catalog-importer", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(30000),
  }).catch(() => null);
  if (!res) return [];
  if (res.status === 403 || res.status === 429) {
    // Search allows 30 requests a minute; wait it out once.
    await new Promise((r) => setTimeout(r, 61000));
    return search(q, token);
  }
  if (!res.ok) return [];
  const j = await res.json();
  return j.items ?? [];
}

/**
 * @param devices  [{ brand, device: { slug, name } }] with brand/device names as the catalog uses them
 * @returns entries shaped like the list parsers' output
 */
export async function discover(devices, token, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  if (cache.fetchedAt && Date.now() - Date.parse(cache.fetchedAt) < WEEK && Array.isArray(cache.entries)) {
    console.log(`Discover: ${cache.entries.length} found on GitHub (cached ${cache.fetchedAt.slice(0, 10)})`);
    return cache.entries;
  }
  if (!token) {
    console.log("Discover: skipped (needs GITHUB_TOKEN)");
    return cache.entries ?? [];
  }

  // A repository can turn up for several devices; it goes to the one it fits best.
  const allBrands = [...new Set(devices.map((d) => d.brand.name))];
  const found = new Map();
  const add = (repo, brand, device, names) => {
    const score = fit(repo, brand, names, allBrands);
    if (score == null) return;
    const key = repo.full_name.toLowerCase();
    const had = found.get(key);
    if (had && had.score <= score) return;
    found.set(key, {
      score,
      brand,
      device,
      name: repo.name,
      url: repo.html_url,
      external: false,
      description: "", // filled from the repository by the import
      category: null,
      via: "github-search",
    });
  };

  // 1. Makers who tagged their repository.
  for (const repo of await search("topic:synthcoders-firmware", token)) {
    if (!usable(repo)) continue;
    for (const { brand, device } of devices) add(repo, brand.name, device.name, aliasesFor(device));
  }

  // 2. A careful search per device.
  for (const { brand, device } of devices) {
    const names = aliasesFor(device);
    if (!names.length) continue;
    const query = `${names.map((n) => `"${n}"`).join(" OR ")} firmware`;
    for (const repo of await search(query, token)) {
      if (usable(repo) && mentions(repo, names) && looksLikeFirmware(repo)) add(repo, brand.name, device.name, names);
    }
    await new Promise((r) => setTimeout(r, 2200)); // stay under 30 searches a minute
  }

  const entries = [...found.values()].map(({ score, ...e }) => e);
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify({ fetchedAt: new Date().toISOString(), entries }, null, 1));
  console.log(`Discover: ${entries.length} found on GitHub`);
  return entries;
}
