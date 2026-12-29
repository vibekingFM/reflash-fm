// Builds src/data/catalog.json from the CC0 list "awesome-music-gear-firmware", plus the FM-1
// lists in scripts/sources-fm1.mjs,
// and enriches GitHub entries with repo facts (stars, license, last push, release).
//
// Usage:  node scripts/import-catalog.mjs
// Optional: GITHUB_TOKEN=... for higher rate limits and release data.
// Without a token, at most ~55 repos are refreshed per run; the rest stay cached.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findImages } from "./images.mjs";
import { INSTALL_MODELS, findPackages } from "./packages.mjs";
import { findLinks } from "./links.mjs";
import { findInstallPages } from "./install-pages.mjs";
import { applyCaptures } from "./captures.mjs";
import { dropSharedImages } from "./shared-images.mjs";
import { rateQuality } from "./quality.mjs";
import { discover } from "./discover.mjs";
import { FM1_HINTS, FM1_LIST, GAME, mergeFm1, parseAroum, parseAwesomeFm1 } from "./sources-fm1.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_URL =
  "https://raw.githubusercontent.com/Lapin/awesome-music-gear-firmware/main/README.md";
const SOURCE_PAGE = "https://github.com/Lapin/awesome-music-gear-firmware";
const OUT = path.join(ROOT, "src", "data", "catalog.json");
const CACHE = path.join(ROOT, "data", "github-cache.json");
const IMG_CACHE = path.join(ROOT, "data", "images-cache.json");
const PKG_CACHE = path.join(ROOT, "data", "packages-cache.json");
const LINK_CACHE = path.join(ROOT, "data", "links-cache.json");
const INSTALL_CACHE = path.join(ROOT, "data", "install-cache.json");
const DISCOVER_CACHE = path.join(ROOT, "data", "discover-cache.json");
const QUALITY_CACHE = path.join(ROOT, "data", "quality-cache.json");
const STARS_HISTORY = path.join(ROOT, "data", "stars-history.json");
const RECENT_OUT = path.join(ROOT, "src", "data", "recent-stars.json");
const OWN_ENTRIES = path.join(ROOT, "src", "data", "own-entries.json");
const TOKEN = process.env.GITHUB_TOKEN || "";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const SKIP_SECTIONS = new Set(["Latest additions", "Contents", "Communities", "Related lists", "Contributing"]);

export function slugify(s) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\+/g, "-plus")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------- classification ----------

const TOOL = /\b(installer|install,|flasher|patcher|patch the|librar|manager|manage|editor|docs|notes|sysex|framework|template|simulator|emulator|catalog|back up|backup|desktop app|app\b|utility|research|reverse|dump|sdk|server|intercepts?|controller|loader|converter|convert|build\b|builds|toolkit|cli\b|gui\b|run (any|max|the|organelle)|run your own|panel for|vst|plugin|read and write|read |parse|export|extract|how to|analysis|analy[sz]er|wiki|scripts?|example|client|inspect|stream|web tool|registry|ghidra|teardown|early work|downloads|unpack|cross-flash|make \w+ patches|switch|create and edit|tools\b|file format|settings|overbridge|loopback)/i;
const FIRMWARE_CLAUSE = /\b(official|community|replacement|alternative|alt|custom|extended|open[- ]sourced?|modified)\b[^,.:;]*\b(firmwares?|os|edition)\b/i;
// A change to the device's own firmware, whatever it adds.
const MOD_OF_OWN = /\b(bug fixes|new features|community edition|applied as a patch|patch(es)? (for|to)|firmware (mods?|modification|extensions?|patches)|mods? for)\b/i;
const OS_MOD = /\b(mods?|firmwares?|os\b|modes?|machines?|trig|lfo|kits?|scenes?|scale|per-track|workflow|boot animations?|themes?|palettes?|overlay|readout|screen|fork|perform|midi|filter|transpose|tune range|remap|port|reimplementation)\b/i;

// Checked in this order, first on the first clause, then on the whole description. The owner's category
// rules (docs/KONZEPT.md): self-playing music is Generative even as a groovebox; several tracks with their own
// sequencer make a Groovebox even when they are drums, and so do a band, a trio or an arranger.
const RULES = [
  ["Game & toy", /\b(doom|game|games|toy|fart|tetris|snake|kids|kid-friendly|virtual pet|arcade|rpg|adventure|larp|pico-8|lessons|exercises)\b/i],
  ["Generative", /\b(generative|self-playing|plays (by )?itself|evolving|always-on)\b/i],
  ["Groovebox", /\b(groovebox|grooves?|multi-track|\w+-track (live|sequencer|groove)|(four|five|six|seven|eight|\d+) tracks|(five|six|seven)-track|tracker|arranger|band|trio|song mode)\b/i],
  ["Drums", /\b(drum|909|808|rhythm|breaks?|percussion|beat ?box)\b/i],
  ["Sampler", /\b(sampl|slic|chop)/i],
  ["Sequencer", /\b(sequencer|arpeggiat|arranger|step|conditional trig)/i],
  ["Generative", /\b(generative|ambien|drone|random|euclid|seed)/i],
  ["Effects", /\b(effects?|reverb|delay|fx|amp\b|looper|compressor|guitar)/i],
  ["Synth", /\b(synth|engine|voice|emulation|oscillator|fm synth|analog|chord|harp|wavetable|303|polysynth|organ|piano|keys)/i],
];

function classify(desc) {
  const clause = desc.split(/[,:;.]/)[0];
  const isFirmware = FIRMWARE_CLAUSE.test(clause);
  const lead = clause.split(/\s+/).slice(0, 3).join(" ");
  if (TOOL.test(lead)) return "Tool";
  for (const [cat, re] of RULES) if (re.test(clause)) return cat;
  if (!isFirmware && TOOL.test(clause)) return "Tool";
  if (isFirmware || OS_MOD.test(clause) || MOD_OF_OWN.test(desc)) return "OS mod";
  for (const [cat, re] of RULES) if (re.test(desc)) return cat;
  if (TOOL.test(desc)) return "Tool";
  if (OS_MOD.test(desc)) return "OS mod";
  return "Other";
}

function formFactor(brand, device) {
  const s = `${brand} ${device}`.toLowerCase();
  if (/move|launchpad|push/.test(s)) return "grid";
  if (/mpc|sp-404|sp-1200|circuit|ep-133|tr-8s|blackbox|bitbox/.test(s)) return "pads";
  if (/elektron|lxr|beatstep|sq-64|torso|volca|aira|mc-101|play/.test(s)) return "steps";
  if (/op-1|op-xy|op-z|pocket|tracker|dirtywave|stem player|zoom|livetrak|multistomp/.test(s)) return "pocket";
  if (/fm-1|smk|freak|brute|keystep|prophecy|logue|casio|moog|sequential|modal|yamaha|boutique|synthstrom|deluge|critter|novation/.test(s)) return "keys";
  return "box";
}

// ---------- parsing ----------

export function parseReadme(md) {
  const lines = md.split(/\r?\n/);
  const entries = [];
  let brand = null;
  let device = null;
  let skip = true;
  const entryRe = /^- \[([^\]]+)\]\(([^)]+)\)(\s*\(external\))?\s*(?:-\s*(.*))?$/;
  for (const line of lines) {
    const h2 = line.match(/^## (.+)$/);
    if (h2) {
      brand = h2[1].trim();
      device = null;
      skip = SKIP_SECTIONS.has(brand);
      continue;
    }
    const h3 = line.match(/^### (.+)$/);
    if (h3) {
      device = h3[1].trim();
      continue;
    }
    if (skip || !brand) continue;
    const m = line.match(entryRe);
    if (!m) continue;
    const [, name, url, external, desc = ""] = m;
    entries.push({ brand, device: device || `Various ${brand} devices`, name: name.trim(), url: url.trim(), external: !!external, description: desc.trim() });
  }
  return entries;
}

function githubRepo(url) {
  const m = url.match(/^https?:\/\/(?:www\.)?github\.com\/([^/#?]+)\/([^/#?]+)/i);
  if (!m) return null;
  return { owner: m[1], repo: m[2].replace(/\.git$/, "") };
}

// ---------- GitHub enrichment ----------

async function gh(pathname) {
  const res = await fetch(`https://api.github.com${pathname}`, {
    signal: AbortSignal.timeout(30000),
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "synthcoders-catalog-importer",
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  });
  const remaining = Number(res.headers.get("x-ratelimit-remaining") ?? "1");
  if (res.status === 404) return { notFound: true, remaining };
  if (!res.ok) return { error: res.status, remaining };
  return { data: await res.json(), remaining };
}

async function enrich(entries) {
  const cache = existsSync(CACHE) ? JSON.parse(await readFile(CACHE, "utf8")) : {};
  const repos = [...new Map(entries.map((e) => githubRepo(e.url)).filter(Boolean).map((r) => [`${r.owner}/${r.repo}`.toLowerCase(), r])).values()];
  const now = Date.now();
  const stale = repos
    .filter((r) => {
      const c = cache[`${r.owner}/${r.repo}`.toLowerCase()];
      return !c || now - Date.parse(c.fetchedAt) > MAX_AGE_MS;
    })
    .sort((a, b) => Number(!!cache[`${a.owner}/${a.repo}`.toLowerCase()]) - Number(!!cache[`${b.owner}/${b.repo}`.toLowerCase()]));

  // Actions token: 1,000 requests per hour; a personal token allows more (GITHUB_BUDGET).
  let budget = TOKEN ? Number(process.env.GITHUB_BUDGET ?? 900) : 55;
  let done = 0;
  for (const r of stale) {
    if (budget <= 1) break;
    const key = `${r.owner}/${r.repo}`.toLowerCase();
    const repo = await gh(`/repos/${r.owner}/${r.repo}`);
    budget = Math.min(budget - 1, repo.remaining);
    if (repo.error) {
      if (repo.error === 403 || repo.error === 429) break;
      continue;
    }
    const entry = { fetchedAt: new Date().toISOString() };
    if (repo.notFound) entry.notFound = true;
    else {
      const d = repo.data;
      Object.assign(entry, {
        // The repository's current name: GitHub forwards a renamed or moved repository from its old address.
        fullName: d.full_name,
        fork: d.fork,
        stars: d.stargazers_count,
        license: d.license?.spdx_id && d.license.spdx_id !== "NOASSERTION" ? d.license.spdx_id : null,
        pushedAt: d.pushed_at,
        createdAt: d.created_at,
        archived: d.archived,
        topics: d.topics ?? [],
        homepage: d.homepage || null,
        description: d.description || null,
      });
      if (TOKEN && budget > 1) {
        const rel = await gh(`/repos/${r.owner}/${r.repo}/releases/latest`);
        budget = Math.min(budget - 1, rel.remaining);
        entry.release = rel.data ? { tag: rel.data.tag_name, date: rel.data.published_at } : null;
      } else if (cache[key]?.release !== undefined) {
        entry.release = cache[key].release;
      }
    }
    cache[key] = entry;
    done++;
  }
  await mkdir(path.dirname(CACHE), { recursive: true });
  await writeFile(CACHE, JSON.stringify(cache, null, 2));
  console.log(`GitHub: ${repos.length} repos, refreshed ${done}, still stale ${Math.max(0, stale.length - done)}${TOKEN ? "" : " (set GITHUB_TOKEN for more)"}`);
  return cache;
}

// ---------- recent stars ----------

// Owner, 2026-12-07: the projects that came first collected the most GitHub stars and stay on top, so the new good
// ones go under. "Best" on the start page ranks by the stars of the last 14 days instead. Every run notes each
// repository's star count; the gain over 14 days is the difference. No extra GitHub requests.
const RECENT_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;

export async function recentStars(cache) {
  const history = existsSync(STARS_HISTORY) ? JSON.parse(await readFile(STARS_HISTORY, "utf8")) : {};
  const now = Date.now();
  const since = now - RECENT_DAYS * DAY;
  const recent = {};
  for (const [key, g] of Object.entries(cache)) {
    if (g.notFound || typeof g.stars !== "number" || !g.fetchedAt) continue;
    const h = (history[key] ??= []);
    if (!h.some(([t]) => t === g.fetchedAt)) h.push([g.fetchedAt, g.stars]);
    h.sort((a, b) => Date.parse(a[0]) - Date.parse(b[0]));
    // Keep a month, plus the last count before it as the starting point.
    const old = h.filter(([t]) => Date.parse(t) < now - 31 * DAY);
    history[key] = [...old.slice(-1), ...h.filter(([t]) => Date.parse(t) >= now - 31 * DAY)];
    const latest = history[key].at(-1);
    const before = history[key].filter(([t]) => Date.parse(t) <= since).at(-1);
    // Younger than 14 days: all its stars are new. Otherwise the first count we have, until 14 days are noted.
    const base = before ?? (g.createdAt && Date.parse(g.createdAt) >= since ? [g.createdAt, 0] : history[key][0]);
    const gain = latest[1] - base[1];
    if (gain > 0) recent[key] = gain;
  }
  await writeFile(STARS_HISTORY, JSON.stringify(history));
  await writeFile(RECENT_OUT, `${JSON.stringify(recent, null, 1)}\n`);
  console.log(`Recent stars: ${Object.keys(recent).length} repos gained stars in the last ${RECENT_DAYS} days`);
}

// ---------- build ----------

function status(description, g) {
  if (/no releases yet/i.test(description)) return "In development";
  if (/\bbeta\b/i.test(description)) return "Beta";
  if (g?.archived) return "Archived";
  if (g?.release) return "Released";
  return "Listed";
}

async function main() {
  console.log(`Fetching ${SOURCE_URL}`);
  const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`Source fetch failed: ${res.status}`);
  const entries = parseReadme(await res.text());
  const extra = [];
  for (const [list, parse] of [[FM1_LIST, parseAwesomeFm1], [FM1_HINTS, parseAroum]]) {
    try {
      const r = await fetch(list.raw, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(String(r.status));
      extra.push(parse(await r.text()));
    } catch (err) {
      console.log(`Skipping ${list.name}: ${err.message}`);
    }
  }
  console.log(`FM-1 lists: ${mergeFm1(entries, ...extra)} projects the main list doesn't have`);
  // The owner's own entries, for firmware that is not on GitHub (owner, 2026-12-10: SHRUB by Steve Duda).
  const own = existsSync(OWN_ENTRIES) ? JSON.parse(await readFile(OWN_ENTRIES, "utf8")).entries ?? [] : [];
  for (const e of own) entries.push({ external: false, ...e });
  console.log(`Own entries: ${own.length}`);
  const devices = [...new Map(entries.map((e) => [`${slugify(e.brand)}/${slugify(e.device)}`, { brand: { name: e.brand }, device: { slug: slugify(e.device), name: e.device } }])).values()];
  console.log(`GitHub search: ${mergeFm1(entries, await discover(devices, TOKEN, DISCOVER_CACHE))} new projects`);
  // Makers who asked us to take their projects off the site (src/data/corrections.json, "removed").
  const removed = JSON.parse(await readFile(path.join(ROOT, "src", "data", "corrections.json"), "utf8")).removed ?? {};
  const removedOwners = new Set((removed.owners ?? []).map((o) => o.toLowerCase()));
  const removedIds = new Set(removed.ids ?? []);
  const isRemoved = (e) =>
    removedOwners.has(githubRepo(e.url)?.owner?.toLowerCase()) || removedIds.has(`${slugify(e.brand)}/${slugify(e.device)}/${slugify(e.name)}`);
  const before0 = entries.length;
  entries.splice(0, entries.length, ...entries.filter((e) => !isRemoved(e)));
  if (before0 !== entries.length) console.log(`Removed on request: ${before0 - entries.length} entries`);
  const cache = await enrich(entries);
  await recentStars(cache);

  // Renamed or moved repositories (owner, 2026-12-07: duplicates on the site): two list entries whose addresses
  // lead to the same repository are one project. The entry that already uses the current address stays, else the
  // first one; the other is dropped. Entries with the very same address on several devices are left alone.
  const current = (url) => {
    const r = githubRepo(url);
    const name = r && cache[`${r.owner}/${r.repo}`.toLowerCase()]?.fullName;
    return r && name ? { r, name, url: url.replace(/^(https?:\/\/(?:www\.)?github\.com\/)[^/#?]+\/[^/#?]+/i, `$1${name}`) } : null;
  };
  const byRepo = new Map();
  for (const e of entries) {
    const c = current(e.url);
    if (c) byRepo.set(c.url.toLowerCase().replace(/\/$/, ""), [...(byRepo.get(c.url.toLowerCase().replace(/\/$/, "")) ?? []), e]);
  }
  const renamedAway = new Set();
  for (const group of byRepo.values()) {
    if (new Set(group.map((e) => e.url.toLowerCase())).size < 2) continue;
    const keep = group.find((e) => current(e.url).url.toLowerCase() === e.url.toLowerCase()) ?? group[0];
    for (const e of group) if (e !== keep && e.url.toLowerCase() !== keep.url.toLowerCase()) renamedAway.add(e);
  }
  if (renamedAway.size) console.log(`Renamed repositories: dropped ${renamedAway.size} duplicate entries`);

  const brands = new Map();
  const firmwares = [];
  const usedIds = new Set();

  for (const e of entries) {
    const brandSlug = slugify(e.brand);
    const deviceSlug = slugify(e.device);
    if (!brands.has(brandSlug)) brands.set(brandSlug, { slug: brandSlug, name: e.brand, devices: new Map() });
    const b = brands.get(brandSlug);
    if (!b.devices.has(deviceSlug)) b.devices.set(deviceSlug, { slug: deviceSlug, name: e.device, form: formFactor(e.brand, e.device), count: 0, firmwareCount: 0 });

    let slug = slugify(e.name) || "entry";
    let id = `${brandSlug}/${deviceSlug}/${slug}`;
    for (let i = 2; usedIds.has(id); i++) id = `${brandSlug}/${deviceSlug}/${slug}-${i}`;
    usedIds.add(id);
    slug = id.split("/")[2];
    // Dropped after its id is taken, so the ids of the other entries stay as they were.
    if (renamedAway.has(e)) continue;

    const g0 = githubRepo(e.url);
    const g = g0 ? cache[`${g0.owner}/${g0.repo}`.toLowerCase()] : null;
    // Links and the maker's name follow a renamed repository to its current address.
    const moved = current(e.url);
    if (moved) e.url = moved.url;
    const repo = githubRepo(e.url);
    // Entries from the hint list have no text of their own; a gone repository is dropped.
    if (e.via && (g?.notFound || (!e.description && !g))) {
      usedIds.delete(id);
      continue;
    }
    const description = e.description || g?.description?.trim() || "";
    const category = e.category ?? (e.gameHint && GAME.test(`${e.name} ${description}`) ? "Game & toy" : classify(description));
    const fw = {
      id,
      slug,
      name: e.name,
      url: e.url,
      external: e.external,
      description,
      brand: brandSlug,
      device: deviceSlug,
      category,
      kind: category === "Tool" ? "tool" : "firmware",
      status: status(description, g),
      paid: /\bpaid\b/i.test(description),
      homepage: g?.homepage ?? null,
      github: repo && g && !g.notFound
        ? { owner: repo.owner, repo: repo.repo, stars: g.stars ?? null, license: g.license ?? null, pushedAt: g.pushedAt ?? null, createdAt: g.createdAt ?? null, archived: !!g.archived, release: g.release ?? null }
        : repo ? { owner: repo.owner, repo: repo.repo, stars: null, license: null, pushedAt: null, archived: false, release: null } : null,
    };
    // Picture, links, installer, maker, version and license of an own entry come from src/data/own-entries.json.
    if (e.own) Object.assign(fw, e.own);
    firmwares.push(fw);
    const d = b.devices.get(deviceSlug);
    d.count++;
    if (fw.kind === "firmware") d.firmwareCount++;
  }

  const catalog = {
    generatedAt: new Date().toISOString(),
    source: { name: "awesome-music-gear-firmware", url: SOURCE_PAGE, license: "CC0-1.0" },
    sources: [
      { name: "awesome-music-gear-firmware", url: SOURCE_PAGE, license: "CC0-1.0" },
      { name: FM1_LIST.name, url: FM1_LIST.url, license: FM1_LIST.license },
    ],
    brands: [...brands.values()]
      .map((b) => ({ ...b, devices: [...b.devices.values()].sort((x, y) => y.count - x.count) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    firmwares,
  };
  await findLinks(catalog.firmwares, LINK_CACHE);
  await findImages(catalog.firmwares, IMG_CACHE);
  await findPackages(catalog.firmwares, PKG_CACHE);
  await findInstallPages(catalog.firmwares, INSTALL_CACHE);
  const curation = JSON.parse(await readFile(path.join(ROOT, "src", "data", "curation.json"), "utf8"));
  await dropSharedImages(catalog.firmwares, path.join(ROOT, "data", "image-hash-cache.json"), new Set((curation.hidden ?? []).map((h) => h.id)));
  await applyCaptures(catalog.firmwares);
  await rateQuality(catalog.firmwares, QUALITY_CACHE);

  // On devices that install from the browser, only firmwares with a ready package are listed
  // (owner's decision): a project that is only source code can't be tried or installed here.
  // A maker's own browser installer counts too (own entries such as SHRUB).
  const hidden = catalog.firmwares.filter((f) => f.kind === "firmware" && INSTALL_MODELS[`${f.brand}/${f.device}`] && !f.install && !f.installPage);
  if (hidden.length) {
    const drop = new Set(hidden.map((f) => f.id));
    catalog.firmwares = catalog.firmwares.filter((f) => !drop.has(f.id));
    for (const b of catalog.brands)
      for (const d of b.devices)
        for (const f of hidden)
          if (f.brand === b.slug && f.device === d.slug) {
            d.count--;
            d.firmwareCount--;
          }
    console.log(`Hidden: ${hidden.length} firmwares without an installable package`);
  }
  // The day each entry first appeared here, kept from the last catalog; new ones get today ("Newly added").
  const before = existsSync(OUT) ? JSON.parse(await readFile(OUT, "utf8")) : { firmwares: [] };
  const addedBefore = new Map(before.firmwares.map((f) => [f.id, f.added]));
  const today = new Date().toISOString().slice(0, 10);
  for (const f of catalog.firmwares) f.added = addedBefore.get(f.id) ?? today;

  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(catalog, null, 1));
  const devCount = catalog.brands.reduce((n, b) => n + b.devices.length, 0);
  console.log(`Wrote ${catalog.firmwares.length} entries, ${catalog.brands.length} brands, ${devCount} devices -> ${path.relative(ROOT, OUT)}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
