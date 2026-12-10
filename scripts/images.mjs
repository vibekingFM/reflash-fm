// Finds a real screenshot for each firmware: the best image from the project's GitHub README
// (hotlinked, links back to the repo). Cached in data/images-cache.json, refreshed after a week.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const UA = { "User-Agent": "synthcoders-catalog-importer/0.1 (prototype)" };
// Two days: a picture a maker moved or deleted (owner, 2026-12-10: a broken one on "Newly added") goes soon.
const MAX_AGE_MS = 2 * 24 * 60 * 60 * 1000;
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
    const res = await fetch(`https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${ref.branch}/${dir}${name}`, { headers: UA, signal: AbortSignal.timeout(15000) });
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

export async function listRepoFiles(ref) {
  const branches = ref.branch === "HEAD" ? ["main", "master"] : [ref.branch];
  for (const branch of branches) {
    const res = await fetch(`https://data.jsdelivr.com/v1/packages/gh/${ref.owner}/${ref.repo}@${encodeURIComponent(branch)}?structure=flat`, { headers: UA, signal: AbortSignal.timeout(20000) });
    if (!res.ok) continue;
    const j = await res.json();
    if (Array.isArray(j.files)) return { branch, files: j.files };
  }
  // jsDelivr refuses repos over 50 MB; GitHub's own file tree has no such limit.
  const branch = ref.branch;
  const res = await fetch(`https://api.github.com/repos/${ref.owner}/${ref.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`, {
    headers: { ...UA, Accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (!res?.ok) return null;
  const tree = await res.json();
  if (!Array.isArray(tree.tree)) return null;
  return { branch, files: tree.tree.filter((t) => t.type === "blob").map((t) => ({ name: `/${t.path}`, size: t.size })) };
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
  const res = await fetch(url, { headers: { ...UA, Range: "bytes=0-16383" }, signal: AbortSignal.timeout(15000) });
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
    .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path, "en", { numeric: true }))
    .slice(0, 160);

  // Repos with a landing page can hold hundreds of images; check them in small parallel batches.
  const screens = [];
  for (let i = 0; i < candidates.length && screens.length < MAX_SCREENS; i += 8) {
    const batch = candidates.slice(i, i + 8).map((c) => rawUrl(ref, listing.branch, c.path));
    const sizes = await Promise.all(batch.map((src) => fetchSize(src).catch(() => null)));
    batch.forEach((src, k) => {
      if (isCapture(sizes[k], display) && screens.length < MAX_SCREENS) screens.push(src);
    });
  }
  return screens;
}

function rawUrl(ref, branch, p) {
  return `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${branch}/${p.split("/").map(encodeURIComponent).join("/")}`;
}

// ---------- fallbacks for projects without a README image ----------

const PHOTO_NAME = /screen|screenshot|photo|device|hardware|front|preview|demo|ui|display|overview|main|home|cover|hero|banner|social|card|header/;
const NOT_PHOTO = /logo|icon|favicon|avatar|glyph|badge|qr|schematic|wiring|pinout|diagram|font|sprite|tile|button|knob|arrow|cursor/i;

/** The best-looking picture anywhere in the repo: named like a screenshot or photo, at least 320 px wide. */
async function findRepoPhoto(ref) {
  const listing = await listRepoFiles(ref);
  if (!listing) return null;
  const dir = ref.dir ? `/${ref.dir}/` : "/";
  const candidates = listing.files
    .filter((f) => /\.(png|jpe?g|webp|gif)$/i.test(f.name) && f.name.startsWith(dir) && f.size > 8_000 && f.size < 3_000_000)
    .filter((f) => !BAD_PATH.test(f.name) && !NOT_PHOTO.test(f.name.split("/").pop()))
    .map((f) => {
      const s = f.name.toLowerCase();
      let score = PHOTO_NAME.test(s.split("/").pop()) ? 3 : 0;
      if (/docs?\/|images?\/|img\/|media\/|assets\/|screens?\//.test(s)) score += 1;
      return { path: f.name.slice(1), score, size: f.size };
    })
    .sort((a, b) => b.score - a.score || b.size - a.size)
    .slice(0, 16);
  for (const c of candidates) {
    const src = rawUrl(ref, listing.branch, c.path);
    const size = await fetchSize(src).catch(() => null);
    if (size && size[0] >= 320 && size[1] >= 160 && size[0] / size[1] < 3) return { src, alt: "" };
  }
  return null;
}

/** The preview image a project's own website declares for link previews. */
async function fetchOgImage(homepage) {
  if (!homepage || /github\.com\/[^/]+\/[^/]+\/?$/i.test(homepage)) return null;
  const url = /^https?:\/\//i.test(homepage) ? homepage : `https://${homepage}`;
  const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(8000) });
  if (!res.ok || !/html/i.test(res.headers.get("content-type") ?? "")) return null;
  const html = (await res.text()).slice(0, 200_000);
  const m =
    html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)(?::src)?["'][^>]*content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["']/i);
  if (!m) return null;
  const src = new URL(m[1].replace(/&amp;/g, "&"), res.url).toString();
  if (/opengraph\.githubassets\.com|logo|favicon|icon/i.test(src)) return null;
  return { src, alt: "" };
}

// ---------- last resort: the project's own logo or wordmark ----------

const LOGO_NAME = /(^|[/_\-.])(logo|wordmark|logotype|title|banner|brand|icon)([/_\-.\d]|$)/i;
const LOGO_PATH = /\.(png|svg|webp|jpe?g)$/i;
const looksLikeLogo = (url) => LOGO_NAME.test(decodeURIComponent(url.split("?")[0].split("/").pop() ?? ""));

/** A logo in the repo, preferring a named logo or wordmark over a banner and a small icon. */
async function findRepoLogo(ref) {
  const listing = await listRepoFiles(ref);
  if (!listing) return null;
  const dir = ref.dir ? `/${ref.dir}/` : "/";
  const rank = (n) => (/logo|wordmark|logotype/i.test(n) ? 0 : /title|banner|brand/i.test(n) ? 1 : 2);
  const candidates = listing.files
    .filter((f) => LOGO_PATH.test(f.name) && f.name.startsWith(dir) && f.size > 600 && f.size < 2_000_000)
    .filter((f) => !BAD_PATH.test(f.name) && !/favicon|badge|apple-touch|android-chrome|font|(^|\/)(packages|libs?|deps|external|third[-_]?party)\//i.test(f.name) && LOGO_NAME.test(f.name.split("/").pop()))
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.split("/").length - b.name.split("/").length || b.size - a.size)
    .slice(0, 6);
  for (const c of candidates) {
    const src = rawUrl(ref, listing.branch, c.name.slice(1));
    if (/\.svg$/i.test(c.name)) return { src, alt: "" };
    const size = await fetchSize(src).catch(() => null);
    if (size && size[0] >= 64 && size[1] >= 32) return { src, alt: "" };
  }
  return null;
}

/**
 * Which background a logo needs. Transparent logos are mostly dark ink (needs a light card) or
 * white (needs a dark one); a logo with its own background keeps the dark card.
 */
async function logoBackground(src) {
  try {
    const { default: sharp } = await import("sharp");
    const res = await fetch(src, { headers: UA, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return "dark";
    const { data, info } = await sharp(Buffer.from(await res.arrayBuffer()), { density: 72 })
      .resize(96, 96, { fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let ink = 0;
    let lum = 0;
    let clear = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      if (data[i + 3] < 128) {
        clear++;
        continue;
      }
      ink++;
      lum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    }
    if (!ink || clear < (ink + clear) * 0.1) return "dark";
    return lum / ink < 0.5 ? "light" : "dark";
  } catch {
    return "light";
  }
}

function youtubeThumb(video) {
  const id = video?.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts)\/)([\w-]{11})/)?.[1];
  return id ? { src: `https://img.youtube.com/vi/${id}/hqdefault.jpg`, alt: "" } : null;
}

// ---------- main entry ----------

export async function findImages(entries, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  cache.firmware ??= {};
  cache.display ??= {};
  cache.extra ??= {};
  cache.logo ??= {};
  const now = Date.now();
  const fresh = (c) => c && now - Date.parse(c.fetchedAt) < MAX_AGE_MS;

  const repoEntries = entries.map((e) => ({ e, ref: repoRef(e.url) })).filter((x) => x.ref);
  let readmeHits = 0;
  let displayHits = 0;
  let extraHits = 0;
  let logoHits = 0;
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

    if (!e.image) {
      if (!fresh(cache.extra[key])) {
        let image = null;
        try {
          image = (await findRepoPhoto(ref)) ?? (await fetchOgImage(e.homepage).catch(() => null)) ?? youtubeThumb(e.links?.video);
        } catch {
          image = youtubeThumb(e.links?.video);
        }
        cache.extra[key] = { fetchedAt: new Date().toISOString(), image };
      }
      e.image = cache.extra[key]?.image ?? null;
      if (e.image) extraHits++;
    }

    // No published picture: the project's logo or wordmark, shown whole on a fitting background.
    if (!e.image || looksLikeLogo(e.image.src)) {
      if (!fresh(cache.logo[key])) {
        let image = e.image ? { ...e.image } : null;
        try {
          image ??= await findRepoLogo(ref);
          if (image) image.logo = await logoBackground(image.src);
        } catch {
          /* keep the title card */
        }
        cache.logo[key] = { fetchedAt: new Date().toISOString(), image };
      }
      const logo = cache.logo[key]?.image ?? null;
      if (logo && (!e.image || e.image.src === logo.src)) {
        if (!e.image) logoHits++;
        e.image = logo;
      }
    }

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
  console.log(`Images: ${readmeHits}/${repoEntries.length} with a picture, ${displayHits} of them real display captures, ${extraHits} from repo photos, websites or videos, ${logoHits} logos`);
}
