// Somebody who plays in real time: a few lines of JavaScript that see the screen and the lights and press, a human moment late.
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import path from "node:path";
import { ALL_CONTROLS, KEYS, LIT, Machine, RATE, control } from "./machine.mjs";

const FULL = 0.09, bright = (v) => Math.min(1, v / FULL);                     // (the lights take turns: this much of the time is fully on)
/** Which lights are on, and how bright (0..1). A light that blinks or has just gone out is in between. */
export const lit = (lights, from = 0.1) => LIT.map((id, i) => ({ id, v: bright(lights[i]) })).filter((x) => x.v > from);

const dice = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
/** Ready ones, to compare with: nothing at all, and all fingers without looking. */
const READY = {
  nobody: () => {},
  masher: ({ t, tap, random, keys }) => { if (random() < 0.09) tap(keys[Math.floor(random() * keys.length)], 60 + random() * 200); },
};
async function player(name) {
  if (READY[name]) return { name, see: READY[name] };
  const see = (await import(pathToFileURL(path.resolve(name)).href)).default; if (typeof see !== "function") throw new Error(`${name}: write "export default function ({ t, light, pixel, tap }) { ... }"`);
  return { name: path.basename(name), see };
}

/** late: how old (ms) what the player sees is when the finger moves. Returns the sound, `count` screens on the way and what was pressed. */
function perform(m, see, { seconds = 45, late = 200, seed = 1, count = 12 } = {}) {
  const STEP = 20, seen = [], parts = [], shots = [], presses = [], up = new Map(), random = dice(seed), memory = {}, total = seconds * 1000;
  const press = (id) => { if (!up.has(id)) { m.press(id); presses.push({ t, id }); } up.set(id, Infinity); }, release = (id) => { if (up.delete(id)) m.release(id); };
  let t = 0;
  for (; t < total && !m.halted; t += STEP) {
    for (const [id, at] of up) if (t >= at) release(id);
    seen.push({ lights: m.lights(), screen: m.screen() }); if (seen.length > Math.round(late / STEP) + 1) seen.shift();
    const { lights, screen } = seen[0];
    see({
      t, memory, random, press, release, keys: KEYS.map((x) => x.id), controls: ALL_CONTROLS, held: [...up.keys()],
      light: (id) => { const c = control(id); return c.key === undefined ? 0 : bright(lights[c.key]); },
      pixel: (x, y) => { const v = screen[(y | 0) * (screen.w ?? 240) + (x | 0)]; return [(v >> 11) << 3, ((v >> 5) & 63) << 2, (v & 31) << 3]; },
      tap: (id, ms = 90) => { if (up.has(id)) return; press(id); up.set(id, t + ms); }, turn: (id, clicks) => { m.turn(id, clicks); presses.push({ t, id: `${id} ${clicks > 0 ? "+" : ""}${clicks}` }); },
    });
    if (t >= (shots.length * total) / count) shots.push({ fb: m.screen(), label: `${(t / 1000).toFixed(0)} s` });
    parts.push(m.run(STEP));
  }
  shots.push({ fb: m.screen(), label: `${(t / 1000).toFixed(0)} s, the end` }); for (const id of [...up.keys()]) release(id);
  const sound = new Float32Array(parts.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of parts) { sound.set(p, at); at += p.length; }
  return { sound, shots, presses, seconds: at / 2 / RATE };
}

/** All players at the same time, each with a synth of its own. */
export const all = (names, job) => Promise.all(names.map((name) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { let: true, name, ...job } }); w.on("message", (d) => { for (const x of d.shots) if (x.size) Object.assign(x.fb, x.size); ok(d); }); w.on("error", no); })));
if (!isMainThread && workerData?.let) {
  const { name, bytes, ice, chip, options } = workerData, { name: title, see } = await player(name); let m;
  if (ice) m = await Machine.thaw(Buffer.from(bytes), ice, { chip }); else { m = await Machine.boot(Buffer.from(bytes), { chip }); m.run(2500); }
  const gaps = m.starved, d = perform(m, see, options); parentPort.postMessage({ ...d, shots: d.shots.map((x) => ({ ...x, size: x.fb.w && { w: x.fb.w, h: x.fb.h } })), title: title.replace(/\.\w+$/, ""), halted: m.halted, gaps: m.starved > gaps });
}
