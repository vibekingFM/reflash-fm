// Finds a firmware's own resources: play-in-the-browser demo/emulator, manual, cheat sheet,
// web editor and video. Sources: the links in the project's README, and for devices with the
// browser installer also the usual GitHub Pages addresses (…github.io/<repo>/emu/ and the like).
// Everything links to the developer's own pages; nothing is copied. Cached for a week.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fetchReadme, repoRef } from "./images.mjs";

const UA = { "User-Agent": "synthcoders-catalog-importer/0.1 (prototype)" };
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const LINK_KINDS = ["play", "manual", "cheatsheet", "editor", "video"];

// Probed on GitHub Pages when the README names no demo/editor (FM-1 family conventions).
const PLAY_PATHS = ["emu/", "try/", "webapp/try/", "emulator/", "simulator/", "play/", "sim/", "demo/"];
const EDITOR_PATHS = ["webapp/editor/", "editor/"];
const PROBE_DEVICES = new Set(["m-vave/fm-1", "m-vave/smk-37"]);

const RULES = [
  ["video", (t, u) => /youtube\.com\/(watch|shorts|embed)|youtu\.be\/|vimeo\.com\/\d/.test(u) && !/\/@|\/channel\/|\/c\//.test(u)],
  ["cheatsheet", (t, u) => /cheat ?sheet|quick ?ref(erence)?|reference card|overview card|controls? (sheet|card|map)/i.test(`${t} ${u}`)],
  ["play", (t, u) => /(try|play|test)( it)?( out)? (in|from) (your|the|a) browser|browser (demo|emulator|simulator|version|player)|web (demo|player|emulator|simulator)|\bemulator\b|\bsimulator\b|live demo|online demo|\btry it\b|\/emu\/|\/try\//i.test(`${t} ${u}`)],
  ["editor", (t, u) => /\b(web|patch|sound|preset|online|browser)[ -]?editor\b|\beditor\b.*\b(web|browser)\b|\/editor\/?$|webapp\/editor/i.test(`${t} ${u}`)],
  ["manual", (t, u) => /\bmanual\b|user ?guide|handbook|documentation|\bwiki\b|getting started|how to use/i.test(t) || /\/wiki(\/|$)|manual|user-?guide|\bguide\b/i.test(u)],
];

/** Developer docs, not something a player needs. */
const NOT_FOR_PLAYERS = /protocol|checklist|porting|contributing|changelog|building|develop|spec\.md|api\.md|release-?notes|\/plans\//i;

/** Only the developer's own pages: GitHub links must stay with the repo's owner, so a fork
 *  does not show the original project's demo or editor as its own. */
function ownLink(url, ref) {
  const gh = url.match(/^https:\/\/github\.com\/([^/]+)/i);
  if (gh) return gh[1].toLowerCase() === ref.owner.toLowerCase();
  const pages = url.match(/^https:\/\/([^.]+)\.github\.io\//i);
  if (pages) return pages[1].toLowerCase() === ref.owner.toLowerCase();
  return true;
}

function resolveLink(href, ref) {
  href = href.trim().replace(/^<|>$/g, "");
  if (!href || href.startsWith("#") || href.startsWith("mailto:")) return null;
  if (/^https?:\/\//i.test(href)) return href;
  if (href.startsWith("//")) return `https:${href}`;
  const base = ref.dir ? `${ref.dir}/` : "";
  const rel = href.startsWith("/") ? href.slice(1) : path.posix.normalize(base + href.replace(/^\.\//, ""));
  if (rel.startsWith("..")) return null;
  return `https://github.com/${ref.owner}/${ref.repo}/blob/${ref.branch}/${rel}`;
}

function badLink(url) {
  return /shields\.io|badge|\.(zip|fwsc|bin|uf2|hex|syx|wav|tar\.gz)(\?|#|$)|\/releases(\/|$)|\/issues|\/pulls|\/actions|ko-fi|patreon|paypal|buymeacoffee|sponsors|discord\.(gg|com)|twitter\.com|x\.com\/|instagram|license/i.test(url);
}

export function readmeLinks(markdown, ref) {
  const found = [];
  const md = markdown.replace(/```[\s\S]*?```/g, "");
  for (const m of md.matchAll(/(?<!!)\[([^\]]{1,120})\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g)) found.push({ text: m[1], href: m[2] });
  for (const m of md.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) found.push({ text: m[2].replace(/<[^>]+>/g, " "), href: m[1] });
  // Bare video links on their own.
  for (const m of md.matchAll(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=[\w-]+|youtu\.be\/[\w-]+)/g)) found.push({ text: "video", href: m[0] });

  const links = {};
  for (const f of found) {
    const url = resolveLink(f.href, ref);
    if (!url || badLink(url) || !ownLink(url, ref)) continue;
    const text = f.text.replace(/\s+/g, " ").trim();
    for (const [kind, test] of RULES) {
      if (!links[kind] && test(text, url)) {
        if (kind !== "video" && NOT_FOR_PLAYERS.test(url)) break;
        if ((kind === "editor" || kind === "play") && /\.md(#|$)/i.test(url)) break;
        // The repo's own front page is not a manual or a demo.
        if (/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(url)) break;
        links[kind] = url;
        break;
      }
    }
  }
  return links;
}

async function isPage(url) {
  try {
    const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(15000) });
    if (!res.ok) return false;
    const type = res.headers.get("content-type") || "";
    const body = type.includes("html") ? await res.text() : "";
    // GitHub Pages serves its 404 page with status 404, but some sites redirect to the home page.
    return type.includes("html") && body.length > 200 && new URL(res.url).pathname.length > 1;
  } catch {
    return false;
  }
}

async function probe(ref, paths) {
  const base = `https://${ref.owner.toLowerCase()}.github.io/${ref.repo}/`;
  for (const p of paths) if (await isPage(base + p)) return base + p;
  return null;
}

export async function findLinks(entries, cacheFile) {
  const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
  const now = Date.now();
  const todo = entries.map((e) => ({ e, ref: repoRef(e.url) })).filter((x) => x.ref);
  const counts = Object.fromEntries(LINK_KINDS.map((k) => [k, 0]));

  let i = 0;
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (i < todo.length) {
        const { e, ref } = todo[i++];
        const key = `${ref.owner}/${ref.repo}/${ref.branch}/${ref.dir}`.toLowerCase();
        const c = cache[key];
        if (!c || now - Date.parse(c.fetchedAt) > MAX_AGE_MS) {
          try {
            const md = await fetchReadme(ref);
            const links = md ? readmeLinks(md, ref) : {};
            if (PROBE_DEVICES.has(`${e.brand}/${e.device}`) && !ref.dir) {
              links.play ??= await probe(ref, PLAY_PATHS);
              links.editor ??= await probe(ref, EDITOR_PATHS);
            }
            for (const k of Object.keys(links)) if (!links[k]) delete links[k];
            cache[key] = { fetchedAt: new Date().toISOString(), links };
          } catch {
            /* keep what we had */
          }
        }
        const all = cache[key]?.links ?? {};
        // Tools often list other people's projects: keep only their own GitHub pages.
        const links = Object.fromEntries(
          Object.entries(all).filter(
            ([k, u]) => e.kind !== "tool" || k === "video" || /^https:\/\/(github\.com|[^.]+\.github\.io)\//i.test(u),
          ),
        );
        e.links = Object.keys(links).length ? links : undefined;
        for (const k of Object.keys(links)) counts[k]++;
      }
    }),
  );

  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(cache, null, 1));
  console.log(`Links: ${LINK_KINDS.map((k) => `${counts[k]} ${k}`).join(", ")}`);
}
