// Finds an installable package (.fwsc) for firmwares on devices that update over USB MIDI
// (M-VAVE FM-1 and SMK-37). Looks at the project's latest GitHub release first, then at
// .fwsc files in the repo. Every package is downloaded once, checked (size, FM-1 package
// format, identity) and pinned by SHA-256: the browser installer refuses bytes that differ.
// Release pages are read as HTML, so the GitHub API limit does not apply.

import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { listRepoFiles, repoRef } from "./images.mjs";

const UA = { "User-Agent": "synthcoders-catalog-importer/0.1 (prototype)" };
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Devices whose firmware installs through the FM-1 USB-MIDI update, with the model name the
 * device reports and its packages carry. The installer refuses any other pairing.
 */
export const INSTALL_MODELS = { "m-vave/fm-1": "FM-1", "m-vave/smk-37": "MKE-P37" };

// Never offered as a firmware install: bootloaders, recovery loaders, the vendor's stock files.
const NOT_A_FIRMWARE = /u-?boot|bootloader|loader|recovery|stock|official|^fm-?1(_\d+)?\.fwsc$|^v1[56]/i;
const MIN_SIZE = 100_000;
const MAX_SIZE = 4_000_000;

// ---------- package format (FM-1 .fwsc) ----------
// The first 20 blocks of 0x30 bytes each carry one marker byte at 0x2F; together they spell
// the package identity, e.g. "FM-1_906" (model, underscore, version).

export function packageIdentity(raw) {
  if (raw.length < 20 * 0x30) return null;
  let id = "";
  for (let i = 0; i < 20; i++) {
    const m = raw[i * 0x30 + 0x2f];
    if (m !== 0x7d) id += String.fromCharCode((m - i - 1) & 0xff);
  }
  return /^[A-Za-z0-9-]+_\d+$/.test(id) ? id : null;
}

// ---------- where packages live ----------

async function latestReleaseAssets(ref) {
  const res = await fetch(`https://github.com/${ref.owner}/${ref.repo}/releases/latest`, { headers: UA, redirect: "manual", signal: AbortSignal.timeout(20000) });
  const loc = res.headers.get("location") || "";
  const tag = decodeURIComponent((loc.match(/\/releases\/tag\/([^?#]+)$/) || [])[1] || "");
  if (!tag) return [];
  const page = await fetch(`https://github.com/${ref.owner}/${ref.repo}/releases/expanded_assets/${encodeURIComponent(tag)}`, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!page.ok) return [];
  const html = await page.text();
  const out = [];
  for (const m of html.matchAll(/href="(\/[^"]+\/releases\/download\/[^"]+?\.fwsc)"/gi)) {
    const href = m[1].replace(/&amp;/g, "&");
    out.push({ url: `https://github.com${href}`, file: decodeURIComponent(href.split("/").pop()), version: tag, source: "release" });
  }
  return out;
}

/**
 * "Latest release" skips pre-releases, and many makers only publish betas. The newest release
 * of any kind that carries a package, from the API (with the import's token when there is one).
 */
async function anyReleaseAssets(ref) {
  const res = await fetch(`https://api.github.com/repos/${ref.owner}/${ref.repo}/releases?per_page=10`, {
    headers: { ...UA, Accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (!res?.ok) return [];
  const releases = await res.json();
  for (const r of Array.isArray(releases) ? releases : []) {
    if (r.draft) continue;
    const out = (r.assets ?? [])
      .filter((a) => /\.fwsc$/i.test(a.name))
      .map((a) => ({ url: a.browser_download_url, file: a.name, version: r.tag_name, source: "release" }));
    if (rank(out, "fm-1").length || rank(out, "smk-37").length) return out;
  }
  return [];
}

/** Packages committed to the repo itself (jsDelivr listing, or GitHub's tree for big repos). */
async function repoPackages(ref) {
  const listing = await listRepoFiles(ref);
  if (!listing) return [];
  const dir = ref.dir ? `/${ref.dir}/` : "/";
  return listing.files
    .filter((f) => /\.fwsc$/i.test(f.name) && f.name.startsWith(dir) && f.size >= MIN_SIZE && f.size <= MAX_SIZE)
    .filter((f) => !/(^|\/)(tests?|fixtures|sdk|vendor|diagnostics?)\//i.test(f.name) && !/\.app\//i.test(f.name))
    .map((f) => {
      const p = f.name.slice(1);
      return {
        url: `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${listing.branch}/${p.split("/").map(encodeURIComponent).join("/")}`,
        file: p.split("/").pop(),
        version: (p.match(/(\d+(?:\.\d+)+)/) || [])[1] || "",
        source: "repo",
      };
    });
}

function versionKey(s) {
  return (s.match(/\d+/g) || []).map((n) => n.padStart(6, "0")).join(".");
}

/** Best candidate for this device: right device in the name, newest version. */
function rank(cands, device) {
  const smk = device === "smk-37";
  return cands
    .filter((c) => !NOT_A_FIRMWARE.test(c.file))
    .filter((c) => (smk ? true : !/smk/i.test(c.file)))
    .sort((a, b) => {
      const fit = (c) => (smk && /smk/i.test(c.file) ? 1 : 0);
      return fit(b) - fit(a) || versionKey(b.version || b.file).localeCompare(versionKey(a.version || a.file));
    });
}

async function check(cand, model) {
  const res = await fetch(cand.url, { headers: UA, signal: AbortSignal.timeout(90000) });
  if (!res.ok) return null;
  const raw = Buffer.from(await res.arrayBuffer());
  if (raw.length < MIN_SIZE || raw.length > MAX_SIZE) return null;
  const product = packageIdentity(raw);
  if (!product) return null;
  // Version 099 is how bootloader packages identify themselves.
  if (/_099$/.test(product)) return null;
  if (product.split("_")[0] !== model) return null;
  return { ...cand, size: raw.length, sha256: createHash("sha256").update(raw).digest("hex"), product };
}

async function findPackage(ref, device, model) {
  for (const get of [latestReleaseAssets, anyReleaseAssets, repoPackages]) {
    const list = await get(ref);
    for (const cand of rank(list, device).slice(0, 3)) {
      const ok = await check(cand, model).catch(() => null);
      if (ok) return ok;
    }
  }
  return null;
}

// ---------- main entry ----------

export async function findPackages(entries, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  const now = Date.now();
  const todo = entries
    .filter((e) => e.kind === "firmware" && INSTALL_MODELS[`${e.brand}/${e.device}`])
    .map((e) => ({ e, ref: repoRef(e.url) }))
    .filter((x) => x.ref);

  let hits = 0;
  let i = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (i < todo.length) {
        const { e, ref } = todo[i++];
        const key = `${e.device}:${ref.owner}/${ref.repo}/${ref.branch}/${ref.dir}`.toLowerCase();
        const model = INSTALL_MODELS[`${e.brand}/${e.device}`];
        const c = cache[key];
        if (!c || now - Date.parse(c.fetchedAt) > MAX_AGE_MS || (c.pkg && c.pkg.product.split("_")[0] !== model)) {
          try {
            cache[key] = { fetchedAt: new Date().toISOString(), pkg: await findPackage(ref, e.device, model) };
          } catch {
            /* network trouble: keep what we had */
          }
        }
        const pkg = cache[key]?.pkg ?? null;
        e.install = pkg;
        if (pkg) hits++;
      }
    }),
  );

  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache, null, 1));
  console.log(`Packages: ${hits}/${todo.length} firmwares installable in the browser`);
}
