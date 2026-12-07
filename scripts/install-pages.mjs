// Finds a firmware's own install page: the maker's browser installer. Owner's decision: where a maker
// has one, the Install button goes there and our installer stays off for that firmware, because a
// maker's installer may write more than the package (sounds, settings) and the maker supports it.
// Only for firmwares we could install ourselves (devices with the browser installer and a package).
//
// A page counts as an installer when it really is one: it asks for Web MIDI or WebUSB, it handles a
// firmware package (.fwsc), and it talks about installing, flashing or updating. Demo, emulator and
// editor pages are skipped. Candidates, in order: installer links in the README, the maker's
// website, the usual GitHub Pages addresses. Manual corrections: src/data/install-pages.json.
// Cached for a week.
//
// Run alone (updates src/data/catalog.json in place): node scripts/install-pages.mjs

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchReadme, repoRef } from "./images.mjs";

const UA = { "User-Agent": "synthcoders-catalog-importer/0.1 (prototype)" };
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const DEVICES = new Set(["m-vave/fm-1", "m-vave/smk-37"]);
const PROBE_PATHS = ["install/", "installer/", "flash/", "flasher/", "update/", "updater/", "webapp/install/", "webapp/installer/", "webapp/update/", "webapp/flash/", ""];
const NOT_INSTALLER_URL = /\/(emu|emulator|sim|simulator|try|play|demo|editor|manual|docs?)(\/|\.html|$|#)|simulator\.html|emulador/i;
const INSTALL_LINK = /\b(web ?installer|installer|install (it )?(from|in|with) (your|the|a) browser|one[- ]click install|flash (it )?(from|in) (your|the) browser|web ?flasher|flash tool|browser (installer|flasher|updater))\b/i;
const INSTALL_URL = /\/(install|installer|flash|flasher|update|updater)(\/|\.html|$|#)|#install/i;

async function get(url, limit = 3_000_000) {
  try {
    const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(15000) });
    if (!res.ok) return null;
    const type = res.headers.get("content-type") || "";
    const body = await res.text();
    return { url: res.url, type, body: body.slice(0, limit) };
  } catch {
    return null;
  }
}

/** Same-origin scripts the page loads (installers keep their Web MIDI code there). */
function scriptUrls(html, base) {
  const out = [];
  for (const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    try {
      const u = new URL(m[1], base);
      if (u.origin === new URL(base).origin) out.push(u.href);
    } catch {
      /* skip */
    }
  }
  return out.slice(0, 6);
}

const pageCache = new Map();
/** True when the page is a working firmware installer, not a demo or an editor. */
async function isInstaller(url) {
  if (NOT_INSTALLER_URL.test(url)) return false;
  if (pageCache.has(url)) return pageCache.get(url);
  const run = (async () => {
    const page = await get(url);
    if (!page || !page.type.includes("html") || page.body.length < 300) return false;
    if (NOT_INSTALLER_URL.test(page.url)) return false;
    let code = page.body;
    for (const s of scriptUrls(page.body, page.url)) code += (await get(s, 2_000_000))?.body ?? "";
    const midi = /requestMIDIAccess|navigator\.usb\b|requestDevice\(/.test(code);
    const pkg = /\.fwsc\b/i.test(code);
    // Many installers draw their text with JavaScript, so the words may sit in the code only.
    const says = /\b(install|installer|installing|flash|flasher|flashing|update firmware|firmware update)\b/i.test(code);
    return midi && pkg && says;
  })();
  pageCache.set(url, run);
  return run;
}

/** Links in the README that name an installer, on the maker's own pages. */
function readmeCandidates(md, ref) {
  const out = [];
  const plain = md.replace(/```[\s\S]*?```/g, "");
  const found = [];
  for (const m of plain.matchAll(/(?<!!)\[([^\]]{1,120})\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g)) found.push([m[1], m[2]]);
  for (const m of plain.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) found.push([m[2].replace(/<[^>]+>/g, " "), m[1]]);
  for (const [text, href] of found) {
    if (!/^https?:\/\//i.test(href) || /github\.com\//i.test(href) || /\.(zip|fwsc|bin|md)(\?|#|$)/i.test(href)) continue;
    if (!ownPage(href, ref)) continue;
    if (INSTALL_LINK.test(text) || INSTALL_URL.test(href)) out.push(href);
  }
  return out;
}

/** GitHub Pages must belong to the repo's owner, so a fork never points to the original's installer. */
function ownPage(url, ref) {
  const pages = url.match(/^https?:\/\/([^.]+)\.github\.io\//i);
  return pages ? pages[1].toLowerCase() === ref.owner.toLowerCase() : true;
}

async function findOne(e, ref) {
  const md = await fetchReadme(ref).catch(() => null);
  const tried = new Set();
  const candidates = [...(md ? readmeCandidates(md, ref) : [])];
  if (e.homepage && /^https?:\/\//i.test(e.homepage) && !/github\.com\//i.test(e.homepage) && ownPage(e.homepage, ref)) {
    candidates.push(e.homepage);
  }
  if (!ref.dir) for (const p of PROBE_PATHS) candidates.push(`https://${ref.owner.toLowerCase()}.github.io/${ref.repo}/${p}`);
  for (const c of candidates) {
    // An FM-1 firmware never installs from an SMK-37 page.
    if (e.device === "fm-1" && /smk-?37/i.test(c)) continue;
    const key = c.replace(/#.*$/, "");
    if (tried.has(key)) continue;
    tried.add(key);
    if (await isInstaller(c)) return c;
  }
  return null;
}

export async function findInstallPages(entries, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  const now = Date.now();
  const todo = entries
    .filter((e) => e.install && DEVICES.has(`${e.brand}/${e.device}`))
    .map((e) => ({ e, ref: repoRef(e.url) }))
    .filter((x) => x.ref);
  let i = 0;
  let found = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (i < todo.length) {
        const { e, ref } = todo[i++];
        const key = `${e.id}|${e.homepage ?? ""}`;
        const c = cache[key];
        if (!c || now - Date.parse(c.fetchedAt) > MAX_AGE_MS || (e.device === "fm-1" && /smk-?37/i.test(c.page ?? ""))) {
          try {
            cache[key] = { fetchedAt: new Date().toISOString(), page: await findOne(e, ref) };
          } catch {
            /* keep what we had */
          }
        }
        const page = cache[key]?.page ?? null;
        if (page) {
          e.installPage = page;
          found++;
        } else delete e.installPage;
      }
    }),
  );
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache, null, 1));
  console.log(`Install pages: ${found} of ${todo.length} installable firmwares have their own installer`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const file = path.join(ROOT, "src", "data", "catalog.json");
  const catalog = JSON.parse(await readFile(file, "utf8"));
  await findInstallPages(catalog.firmwares, path.join(ROOT, "data", "install-cache.json"));
  for (const f of catalog.firmwares.filter((x) => x.installPage)) console.log(`  ${f.id}  ${f.installPage}`);
  await writeFile(file, JSON.stringify(catalog, null, 1));
}
