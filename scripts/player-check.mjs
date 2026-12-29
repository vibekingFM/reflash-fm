// Starts every package of the web player once in the emulator's own core, without a browser, and notes which ones halt.
// Those get no Play button (src/lib/catalog.ts, playerHref), so nobody presses Play and sees a dead screen.
// A package is checked once; one that did not run is tried again each time, because the emulator gets better too.
// Writes src/data/player-check.json: { "<firmware id>": { "sha256": "...", "runs": true } }.
//
//   node scripts/player-check.mjs [firmware id ...] [--shots <folder>]   (--shots also saves each screen as a .ppm)

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const root = fileURLToPath(new URL("..", import.meta.url));
const OUT = path.join(root, "src/data/player-check.json");
const EMU = { "m-vave/fm-1": "public/emu/fm1_web.wasm", "m-vave/smk-37": "public/emu/smk37/fm1_web.wasm" };
const FRAMES = 128;
/** Emulated seconds: long enough for a splash screen and the start of the sound. */
const SECONDS = 10;
/** Real seconds: whatever still runs by then runs. */
const PATIENCE = 25;

/** The host side of the emulator's compiler, as in public/emu/worklet.js. */
function jit(exports) {
  let next;
  return {
    fm1_jit_compile(ptr, len, hRead, hWrite, hOp) {
      try {
        const x = exports();
        const table = x.__indirect_function_table;
        const env = { memory: x.memory, h_read: table.get(hRead), h_write: table.get(hWrite), h_op: table.get(hOp) };
        const code = new Uint8Array(x.memory.buffer, ptr, len).slice();
        const run = new WebAssembly.Instance(new WebAssembly.Module(code), { env }).exports.run;
        if (next === undefined || next >= table.length) {
          next = table.length;
          table.grow(256);
        }
        table.set(next, run);
        return next++;
      } catch {
        return 0;
      }
    },
  };
}

async function start(f, mhz, shots) {
  const res = await fetch(f.install.url);
  if (!res.ok) throw new Error(`package: ${res.status}`);
  const raw = new Uint8Array(await res.arrayBuffer());
  if (createHash("sha256").update(raw).digest("hex") !== f.install.sha256) throw new Error("package changed since the import");
  let x;
  const wasm = await readFile(path.join(root, EMU[`${f.brand}/${f.device}`]));
  x = (await WebAssembly.instantiate(wasm, { env: jit(() => x) })).instance.exports;
  x.fm1_jit(1, 16);
  x.fm1_flash_part?.(0);
  const at = x.fm1_alloc(raw.length);
  new Uint8Array(x.memory.buffer, at, raw.length).set(raw);
  if (x.fm1_boot_fwsc(at, raw.length, 0, 0, mhz) !== 0) return { runs: false, why: "not a package it can start" };
  const until = Date.now() + PATIENCE * 1000;
  try {
    while (x.fm1_ms() < SECONDS * 1000 && !x.fm1_halted() && Date.now() < until) x.fm1_render(FRAMES, mhz * 20000);
  } catch (error) {
    return { runs: false, why: String(error) };
  }
  const lcd = new Uint16Array(x.memory.buffer, x.fm1_lcd(), 240 * 240);
  if (shots) {
    const rgb = Buffer.alloc(240 * 240 * 3);
    lcd.forEach((p, i) => rgb.set([(p >> 11) << 3, ((p >> 5) & 63) << 2, (p & 31) << 3], i * 3));
    await writeFile(path.join(shots, `${f.device}-${f.slug}.ppm`), Buffer.concat([Buffer.from("P6 240 240 255\n"), rgb]));
  }
  return x.fm1_halted() ? { runs: false, why: `halted after ${(x.fm1_ms() / 1000).toFixed(1)} s` } : { runs: true };
}

if (!isMainThread) {
  parentPort.on("message", async ({ f, mhz }) => {
    try {
      parentPort.postMessage({ id: f.id, ...(await start(f, mhz, workerData.shots)) });
    } catch (error) {
      parentPort.postMessage({ id: f.id, error: error.message });
    }
  });
} else {
  const args = process.argv.slice(2);
  const cut = args.indexOf("--shots");
  const shots = cut >= 0 ? path.resolve(args.splice(cut, 2)[1]) : null;
  const read = async (file, none) => JSON.parse(await readFile(path.join(root, file), "utf8").catch(() => none));
  const { firmwares } = await read("src/data/catalog.json");
  const clocks = await read("src/data/emulator-clocks.json", "{}");
  const known = await read("src/data/player-check.json", "{}");
  const all = firmwares.filter((f) => f.install && EMU[`${f.brand}/${f.device}`]);
  const todo = all.filter((f) => (args.length ? args.includes(f.id) : known[f.id]?.sha256 !== f.install.sha256 || !known[f.id].runs));
  console.log(`starting ${todo.length} of ${all.length} packages`);

  await Promise.all(
    Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => {
      const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { shots } });
      for (let f = todo.shift(); f; f = todo.shift()) {
        worker.postMessage({ f, mhz: clocks[f.id] ?? 100 });
        const { error, runs, why } = await new Promise((done) => worker.once("message", done));
        // not fetched says nothing about the firmware: what was known stays
        if (error) console.log(`  skip ${f.id}: ${error}`);
        else {
          known[f.id] = { sha256: f.install.sha256, runs };
          if (!runs) console.log(`  no   ${f.id}: ${why}`);
        }
      }
      await worker.terminate();
    }),
  );
  const kept = all.filter((f) => known[f.id]).map((f) => [f.id, known[f.id]]);
  await writeFile(OUT, JSON.stringify(Object.fromEntries(kept.sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");
  console.log(`player check: ${kept.filter(([, k]) => k.runs).length} run, ${kept.filter(([, k]) => !k.runs).length} do not`);
}
