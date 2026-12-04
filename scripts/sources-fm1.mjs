// Extra sources for the M-VAVE FM-1 and SMK-37, where the general list holds only a small part of
// what exists.
//
// awesome-fm-1 (CC0) is imported like the main list, descriptions included.
// aroum/fm1-custom-fw has no licence, so it only tells us which repositories exist: we take a
// project's name and GitHub address, and its description comes from the repository itself.

export const FM1_LIST = {
  name: "awesome-fm-1",
  url: "https://github.com/cicloid/awesome-fm-1",
  raw: "https://raw.githubusercontent.com/cicloid/awesome-fm-1/main/README.md",
  license: "CC0-1.0",
};
export const FM1_HINTS = {
  name: "fm1-custom-fw",
  url: "https://github.com/aroum/fm1-custom-fw",
  raw: "https://raw.githubusercontent.com/aroum/fm1-custom-fw/main/README.md",
};

const BRAND = "M-VAVE";
const GAME = /\b(doom|game|games|nes|game boy|gameboy|lsdj|pico-8|arcade|tetris|snake|pong|quest|\w+agotchi)\b/i;

/**
 * Sections of awesome-fm-1 we take, keyed by "## heading / ### heading".
 * kind "firmware" lets the normal classifier pick a category; "tool" and "notsynth" fix it.
 */
const FM1_SECTIONS = {
  "Custom firmware / Open source": { device: "FM-1", kind: "firmware" },
  "Custom firmware / Closed source": { device: "FM-1", kind: "firmware" },
  "Custom firmware / Not a synth": { device: "FM-1", kind: "notsynth" },
  "Reverse engineering and firmware development": { device: "FM-1", kind: "tool" },
  "Firmware update and recovery": { device: "FM-1", kind: "tool" },
  "Editors, librarians and companion software": { device: "FM-1", kind: "tool" },
  "SMK-37 / Firmware": { device: "SMK-37", kind: "firmware" },
  "SMK-37 / Tools and documentation": { device: "SMK-37", kind: "tool" },
};

const ENTRY = /^- \[([^\]]+)\]\(([^)\s]+)\)\s*(?:-\s*(.*))?$/;

function categoryFor(kind, name, description) {
  if (kind === "tool") return "Tool";
  if (kind === "notsynth") return GAME.test(`${name} ${description}`) ? "Game & toy" : "Other";
  return null; // let the main classifier decide
}

export function parseAwesomeFm1(md) {
  const entries = [];
  let h2 = null;
  let h3 = null;
  for (const line of md.split(/\r?\n/)) {
    const a = line.match(/^## (.+)$/);
    if (a) {
      h2 = a[1].trim();
      h3 = null;
      continue;
    }
    const b = line.match(/^### (.+)$/);
    if (b) {
      h3 = b[1].trim();
      continue;
    }
    const section = FM1_SECTIONS[h3 ? `${h2} / ${h3}` : h2];
    if (!section) continue;
    const m = line.match(ENTRY);
    if (!m) continue;
    const [, name, url, description = ""] = m;
    entries.push({
      brand: BRAND,
      device: section.device,
      name: name.trim(),
      url: url.trim(),
      external: !/github\.com\//i.test(url),
      description: description.trim(),
      category: categoryFor(section.kind, name, description),
      via: FM1_LIST.name,
    });
  }
  return entries;
}

/** Sections of the aroum table, by the number its "### N." heading starts with. */
const HINT_SECTIONS = { 1: "firmware", 2: "firmware", 3: "notsynth", 4: "tool" };

export function parseAroum(md) {
  const entries = [];
  let kind = null;
  for (const line of md.split(/\r?\n/)) {
    const h = line.match(/^###\s+(\d+)\./);
    if (h) {
      kind = HINT_SECTIONS[h[1]] ?? null;
      continue;
    }
    if (/^## /.test(line)) kind = null;
    if (!kind || !line.startsWith("|")) continue;
    const cell = line.split("|")[2] ?? "";
    const repo = cell.match(/https?:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/tree\/[^)\s|]+)?/);
    if (!repo) continue;
    // "**Felucca [Salt] by Chance Roth (ChanceTheMaker)**" -> "Felucca [Salt]"
    const bold = cell.match(/\*\*(.+?)\*\*/)?.[1] ?? "";
    const name = bold.replace(/\s+by\s+.*$/i, "").trim() || repo[0].split("/")[4];
    const smk = /smk-?37|mke-?p37/i.test(name) || /smk-?37/i.test(repo[0]) && !/fm-?1/i.test(repo[0]);
    entries.push({
      brand: BRAND,
      device: smk ? "SMK-37" : "FM-1",
      name,
      url: repo[0].replace(/\.git$/, ""),
      external: false,
      description: "", // filled from the repository's own description
      category: kind === "tool" ? "Tool" : null,
      gameHint: kind === "notsynth",
      via: FM1_HINTS.name,
    });
  }
  return entries;
}

/** Same project? Plain repository links compare by owner/repo, deeper links by their full address. */
export function entryKey(url) {
  const u = url.trim().replace(/\/+$/, "").replace(/\.git$/, "").toLowerCase();
  const m = u.match(/^https?:\/\/(?:www\.)?github\.com\/([^/#?]+)\/([^/#?]+)$/);
  return m ? `gh:${m[1]}/${m[2]}` : u.replace(/^https?:\/\/(www\.)?/, "");
}

/** Adds the FM-1 entries that the main list doesn't have yet. */
export function mergeFm1(entries, ...extra) {
  const seen = new Set(entries.map((e) => entryKey(e.url)));
  let added = 0;
  for (const list of extra) {
    for (const e of list) {
      const key = entryKey(e.url);
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push(e);
      added++;
    }
  }
  return added;
}

export { GAME };
