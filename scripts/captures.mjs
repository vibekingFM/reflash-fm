// Screens we captured ourselves by running a firmware in the emulator (scripts/capture-screens.mjs).
// They live in public/screens/<id>.png and are listed in data/captures.json.

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CAPTURES_FILE = path.join(ROOT, "data", "captures.json");
export const SCREENS_DIR = path.join(ROOT, "public", "screens");

export async function loadCaptures() {
  return existsSync(CAPTURES_FILE) ? JSON.parse(await readFile(CAPTURES_FILE, "utf8")) : {};
}

/**
 * The developer's own screen captures stay first. Where there are none, our capture becomes the
 * main picture, so a logo or banner from the README no longer stands in for the real screen.
 */
export async function applyCaptures(firmwares) {
  const captures = await loadCaptures();
  let used = 0;
  for (const f of firmwares) {
    const c = captures[f.id];
    if (!c || !existsSync(path.join(ROOT, "public", c.file))) continue;
    const src = `/${c.file}`;
    // The developer's own captures show the firmware as intended; an emulator frame can show a
    // splash or a "data missing" screen instead, so it only fills in where there are none.
    if (f.screens?.length && !(f.screens.length === 1 && f.screens[0] === src)) continue;
    f.screens = [src];
    f.image = { src, alt: `${f.name} running in the emulator`, display: true };
    used++;
  }
  console.log(`Captures: ${Object.keys(captures).length} on file, ${used} used as the main picture`);
}
