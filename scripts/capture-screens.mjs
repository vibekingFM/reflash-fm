// Takes a real screenshot of every firmware that runs in the web player: boots its package in the
// fm1-emu emulator in a headless browser and saves the 240x240 display, doubled to 480x480.
// Runs in the daily GitHub Action after the import. Only new firmwares and new versions are
// captured again (keyed by the package's SHA-256), so a normal day takes seconds.
//
// Usage:  node scripts/capture-screens.mjs [--all] [id ...]
// Env:    PACKAGE_ORIGIN  where the emulator fetches packages (default: the live site)
//         CAPTURE_CHANNEL a locally installed browser instead of Playwright's Chromium, e.g. msedge

import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { CAPTURES_FILE, SCREENS_DIR, applyCaptures, loadCaptures } from "./captures.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG = path.join(ROOT, "src", "data", "catalog.json");
const CORRECTIONS = path.join(ROOT, "src", "data", "corrections.json");
const PLAYER_CHECK = path.join(ROOT, "src", "data", "player-check.json");
const ORIGIN = process.env.PACKAGE_ORIGIN ?? "https://synthcoders.com";
// Same pages as EMULATOR.pages in src/lib/catalog.ts.
const EMULATOR = {
  "m-vave/fm-1": "https://joakimeriksson.github.io/fm1-emu/",
  "m-vave/smk-37": "https://joakimeriksson.github.io/fm1-emu/smk37/",
};
const BOOT_MS = 9000;
const GIVE_UP_MS = 35000;

const args = process.argv.slice(2);
const force = args.includes("--all");
const only = args.filter((a) => !a.startsWith("--"));

async function capture(page, f) {
  const pkgUrl = `${ORIGIN}/api/package/${f.id}`;
  const params = new URLSearchParams({ package: pkgUrl, name: f.name, mhz: "200" });
  // If the package can't be fetched (not on the live site yet, blocked), the emulator boots its own
  // built-in firmware instead, and every capture would show that. Only go on once ours has arrived.
  let loaded = false;
  page.on("response", (r) => {
    if (r.url() === pkgUrl && r.ok()) loaded = true;
  });
  await page.goto(`${EMULATOR[`${f.brand}/${f.device}`]}?${params}`, { waitUntil: "load", timeout: 60000 });
  // The emulator fetches a linked package only once Start is pressed (since its December 2026 update; before, it
  // fetched on load). Give the page a moment to set up, press Start, then wait for our package.
  await page.waitForTimeout(3500);
  await page.click("#start");
  const started = Date.now();
  for (let i = 0; !loaded && i < 15; i++) await page.waitForTimeout(1000);
  if (!loaded) throw new Error(`package did not load from ${ORIGIN}`);
  await page.waitForTimeout(2500);
  await page.click("#bigscreen");
  await page.waitForTimeout(BOOT_MS - 2500);

  // Wait until the screen shows more than a blank or nearly blank boot frame.
  let settled = false;
  while (Date.now() - started < GIVE_UP_MS) {
    const shot = await page.evaluate(() => {
      const c = document.getElementById("big");
      const d = c?.getContext("2d")?.getImageData(0, 0, c.width, c.height).data;
      if (!d) return null;
      let lit = 0;
      const colours = new Set();
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] + d[i + 1] + d[i + 2] > 60) lit++;
        if (i % 64 === 0) colours.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
      }
      if (lit < 600 || colours.size < 3) return null;
      const out = document.createElement("canvas");
      out.width = c.width * 2;
      out.height = c.height * 2;
      const x = out.getContext("2d");
      x.imageSmoothingEnabled = false;
      x.drawImage(c, 0, 0, out.width, out.height);
      return out.toDataURL("image/png");
    });
    if (shot) {
      // Many firmwares show a splash first; the screen a few seconds later is the real one.
      if (!settled) {
        settled = true;
        await page.waitForTimeout(4000);
        continue;
      }
      return Buffer.from(shot.split(",")[1], "base64");
    }
    await page.waitForTimeout(2000);
  }
  return null;
}

async function main() {
  const catalog = JSON.parse(await readFile(CATALOG, "utf8"));
  const captures = await loadCaptures();
  // what does not work in the emulator gives no picture of the firmware
  const { noPlay } = JSON.parse(await readFile(CORRECTIONS, "utf8"));
  const checked = JSON.parse(await readFile(PLAYER_CHECK, "utf8"));
  const dead = (f) => [noPlay[f.id], checked[f.id]?.runs === false && checked[f.id].sha256].includes(f.install.sha256);
  const todo = catalog.firmwares.filter(
    (f) =>
      f.install &&
      !dead(f) &&
      EMULATOR[`${f.brand}/${f.device}`] &&
      (only.length || force || !(f.screens ?? []).some((s) => !s.startsWith("/screens/"))) &&
      (only.length ? only.includes(f.id) : force || captures[f.id]?.sha256 !== f.install.sha256),
  );
  console.log(`Capturing ${todo.length} firmware screens`);
  if (!todo.length) return;

  const browser = await chromium.launch({
    ...(process.env.CAPTURE_CHANNEL ? { channel: process.env.CAPTURE_CHANNEL } : {}),
    args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio"],
  });
  let ok = 0;
  const seen = new Map();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    for (const f of todo) {
      const page = await context.newPage();
      try {
        const png = await capture(page, f);
        const hash = png && createHash("sha256").update(png).digest("hex");
        if (png && seen.has(hash) && seen.get(hash) !== f.install.sha256) {
          // Same picture as a different firmware: almost always the emulator's own firmware.
          console.log(`  none ${f.id} (same screen as another firmware)`);
        } else if (png) {
          seen.set(hash, f.install.sha256);
          const file = `screens/${f.id}.png`;
          await mkdir(path.dirname(path.join(SCREENS_DIR, "..", file)), { recursive: true });
          await writeFile(path.join(SCREENS_DIR, "..", file), png);
          captures[f.id] = { sha256: f.install.sha256, version: f.install.version, file, capturedAt: new Date().toISOString() };
          ok++;
          console.log(`  ok   ${f.id}`);
        } else {
          console.log(`  none ${f.id} (screen stayed blank)`);
        }
      } catch (err) {
        console.log(`  fail ${f.id}: ${err.message.split("\n")[0]}`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }

  await mkdir(path.dirname(CAPTURES_FILE), { recursive: true });
  await writeFile(CAPTURES_FILE, JSON.stringify(captures, null, 1));
  await applyCaptures(catalog.firmwares);
  await writeFile(CATALOG, JSON.stringify(catalog, null, 1));
  console.log(`Captured ${ok} of ${todo.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
