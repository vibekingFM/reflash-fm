// Finds a real screenshot for each firmware: the best image from the project's GitHub README
// (hotlinked, links back to the repo). Cached in data/images-cache.json, refreshed after a week.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const UA = { "User-Agent": "reflash-catalog-importer/0.1 (prototype)" };
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const RASTER = /\.(png|jpe?g|gif|webp)(\?|#|$)/i;

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

// ---------- README screenshots ----------

/** owner/repo plus optional branch and subdirectory from a GitHub URL. */
export function repoRef(url) {
  const m = url.match(/^https?:\/\/(?:www\.)?github\.com\/([^/#?]+)\/([^/#?]+)(?:\/tree\/([^/#?]+)(?:\/([^#?]*))?)?/i);
  if (!m) return null;
  return { owner: m[1], repo: m[2].replace(/\.git$/, ""), branch: m[3] || "HEAD", dir: (m[4] || "").replace(/\/$/, "") };
}

function resolveImage(src, ref) {
  src = src.trim().replace(/^<|>$/g, "");
  if (src.startsWith("//")) src = `https:${src}`;
  const blob = src.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/([^/]+)\/(.+?)(\?.*)?$/i);
  if (blob) return `https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}/${blob[4]}`;
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("data:") || src.startsWith("#")) return null;
  const base = ref.dir ? `${ref.dir}/` : "";
  const rel = src.startsWith("/") ? src.slice(1) : path.posix.normalize(base + src.replace(/^\.\//, ""));
  return `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${ref.branch}/${rel}`;
}

function scoreImage(url, alt) {
  const s = `${url} ${alt}`.toLowerCase();
  if (/shields\.io|badge|badgen|travis-ci|codecov|actions\/workflows|buymeacoffee|ko-fi|paypal|patreon|\.svg(\?|#|$)|sponsor|discord\.com\/api|license/.test(s)) return -100;
  const isRaster = RASTER.test(url) || /user-attachments\/assets|user-images\.githubusercontent|img\.youtube\.com|private-user-images/.test(url);
  if (!isRaster) return -100;
  let score = 0;
  if (/screen|screenshot|display|oled|lcd|ui\b|photo|hardware|device|front|panel|hero|demo|preview|fm-?1|smk|digitakt|mpc|move|op-?1/.test(s)) score += 3;
  if (/user-attachments|user-images/.test(s)) score += 2;
  if (/img\.youtube\.com/.test(s)) score += 1;
  if (/logo|icon|avatar|favicon|banner-small|diagram|schematic|wiring|pinout|qr/.test(s)) score -= 4;
  return score;
}

export function pickReadmeImage(markdown, ref) {
  const found = [];
  for (const m of markdown.matchAll(/!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g)) found.push({ alt: m[1], src: m[2] });
  for (const m of markdown.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["'][^>]*>/gi)) {
    const alt = (m[0].match(/\balt=["']([^"']*)["']/i) || [])[1] || "";
    found.push({ alt, src: m[1] });
  }
  let best = null;
  found.forEach((f, i) => {
    const url = resolveImage(f.src, ref);
    if (!url) return;
    const score = scoreImage(url, f.alt) - i * 0.1; // earlier images win ties
    if (score > -50 && (!best || score > best.score)) best = { url, alt: f.alt, score };
  });
  return best ? { src: best.url, alt: best.alt } : null;
}

export async function fetchReadme(ref) {
  const dir = ref.dir ? `${ref.dir}/` : "";
  for (const name of ["README.md", "readme.md", "Readme.md", "README.MD", "README.markdown"]) {
    const res = await fetch(`https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${ref.branch}/${dir}${name}`, { headers: UA });
    if (res.ok) return res.text();
  }
  return null;
}

// ---------- display captures ----------
// Many developers keep raw captures of the device screen in their repo (manuals, docs/screens).
// For devices with a known display size, an image whose pixel size is a whole multiple of the
// display is such a capture. File lists come from jsDelivr, which mirrors GitHub without the
// 60-requests-per-hour API limit.

/** Display resolution per device ("brand/device"). */
export const DISPLAYS = {
  "m-vave/fm-1": [240, 240],
  "m-vave/smk-37": [240, 240],
};

const MAX_SCREENS = 6;
const BAD_PATH = /node_modules|(^|\/)(vendor|third_party|test|tests|fixtures)\//i;
const BAD_NAME = /logo|icon|favicon|splash|avatar|emulator|panel|skin|mockup|concept|glyph|banner|hero|card|qr|course|video|thumb/i;

function nameScore(p) {
  const s = p.toLowerCase();
  let score = 0;
  if (/(^|[/_\-.])(home|main|idle|play|playing|live|stage|overview|default|start)([/_\-.]|$)/.test(s)) score += 3;
  if (/screen|display|oled|lcd|capture/.test(s)) score += 2;
  if (/screens?\/|manual\/|docs\//.test(s)) score += 1;
  if (/design\/|wip|old|draft/.test(s)) score -= 1;
  return score;
}

async function listRepoFiles(ref) {
  const branches = ref.branch === "HEAD" ? ["main", "master"] : [ref.branch];
  for (const branch of branches) {
    const res = await fetch(`https://data.jsdelivr.com/v1/packages/gh/${ref.owner}/${ref.repo}@${encodeURIComponent(branch)}?structure=flat`, { headers: UA });
    if (!res.ok) continue;
    const j = await res.json();
    if (Array.isArray(j.files)) return { branch, files: j.files };
  }
  return null;
}

/** Width and height from the first bytes of a PNG, GIF, WebP or JPEG. */
function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF") return [b.readUInt16LE(6), b.readUInt16LE(8)];
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
    }
    if (chunk === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}

async function fetchSize(url) {
  const res = await fetch(url, { headers: { ...UA, Range: "bytes=0-16383" } });
  if (!res.ok && res.status !== 206) return null;
  return imageSize(Buffer.from(await res.arrayBuffer()));
}

function isCapture(size, [dw, dh]) {
  if (!size) return false;
  const [w, h] = size;
  const k = w / dw;
  return Number.isInteger(k) && k >= 1 && k <= 4 && h === dh * k;
}

async function findDisplayCaptures(ref, display) {
  const listing = await listRepoFiles(ref);
  if (!listing) return null;
  const dir = ref.dir ? `/${ref.dir}/` : "/";
  const candidates = listing.files
    .filter((f) => RASTER.test(f.name) && f.name.startsWith(dir) && f.size < 400_000)
    .filter((f) => !BAD_PATH.test(f.name) && !BAD_NAME.test(f.name.split("/").pop()))
    .map((f, i) => ({ path: f.name.slice(1), score: nameScore(f.name), i }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 24);

  const screens = [];
  for (const c of candidates) {
    const src = `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${listing.branch}/${c.path.split("/").map(encodeURIComponent).join("/")}`;
    const size = await fetchSize(src).catch(() => null);
    if (isCapture(size, display)) screens.push(src);
    if (screens.length >= MAX_SCREENS) break;
  }
  return screens;
}

// ---------- main entry ----------

export async function findImages(entries, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  cache.firmware ??= {};
  cache.display ??= {};
  const now = Date.now();
  const fresh = (c) => c && now - Date.parse(c.fetchedAt) < MAX_AGE_MS;

  const repoEntries = entries.map((e) => ({ e, ref: repoRef(e.url) })).filter((x) => x.ref);
  let readmeHits = 0;
  let displayHits = 0;
  await pool(repoEntries, 8, async ({ e, ref }) => {
    const key = `${ref.owner}/${ref.repo}/${ref.branch}/${ref.dir}`.toLowerCase();
    if (!fresh(cache.firmware[key])) {
      try {
        const md = await fetchReadme(ref);
        cache.firmware[key] = { fetchedAt: new Date().toISOString(), image: md ? pickReadmeImage(md, ref) : null };
      } catch {
        return;
      }
    }
    e.image = cache.firmware[key]?.image ?? null;

    const display = DISPLAYS[`${e.brand}/${e.device}`];
    if (display) {
      if (!fresh(cache.display[key])) {
        try {
          const screens = await findDisplayCaptures(ref, display);
          if (screens) cache.display[key] = { fetchedAt: new Date().toISOString(), screens };
        } catch {
          /* keep the README image */
        }
      }
      const screens = cache.display[key]?.screens ?? [];
      e.screens = screens;
      if (screens.length) {
        e.image = { src: screens[0], alt: `${e.name} on the display`, display: true };
        displayHits++;
      }
    }
    if (e.image) readmeHits++;
  });

  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache, null, 1));
  console.log(`Images: ${readmeHits}/${repoEntries.length} with a picture, ${displayHits} of them real display captures`);
}
