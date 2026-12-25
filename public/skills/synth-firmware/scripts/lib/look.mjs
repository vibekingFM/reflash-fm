// One round of polishing: the same views every time, each from exactly the moment of waking up, so that two rounds can be compared.
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { Machine } from "./machine.mjs";
import { parse, play } from "./take.mjs";
import { faults, measure, soundPicture, words } from "./sound.mjs";
import { sheet } from "./picture.mjs";

const VIEWS = `# The views of every round, one per line: name: steps. Each one starts at the moment of waking up. Make them yours: the moments of
# CONCEPT.md, every page, the busiest moment, the reward. What the screen shows last is kept (or while the last keys were held, or at a shot).
wake: wait 400
first key: keys C4 for 1200
chord: keys C4 E4 G4 for 1500
play: tap PLAY; wait 7000
knob 1 right: hold C4; turn KNOB1 +30; shot now; release C4
knob 1 left: hold C4; turn KNOB1 -30; shot now; release C4
other sound: turn PRESETS +1; keys C4 for 900
busy: tap PLAY; keys C4 E4 G4 B4 for 2500; turn KNOB2 +20; keys F3 A3 C4 for 1500
later: tap PLAY; wait 24000
`;
const pad = (n) => String(n).padStart(2, "0"), LOG = (dir) => path.join(dir, "look", "LOG.md");
const folders = (dir) => (existsSync(path.join(dir, "look")) ? readdirSync(path.join(dir, "look")).filter((f) => /^\d\d+$/.test(f)).sort((a, b) => a - b) : []);

/** How many rounds there were, and how many fresh players in a row found nothing at the end. */
export function rounds(dir) {
  if (!existsSync(LOG(dir))) return { count: 0, clean: 0 };
  const rows = readFileSync(LOG(dir), "utf8").split(/^## /m).slice(1), fresh = rows.flatMap((r) => [...r.matchAll(/^- fresh player: (.*)$/gm)].map((m) => m[1]));
  let clean = 0; for (const f of fresh.reverse()) { if (!/^clean\b/i.test(f)) break; clean++; }
  return { count: rows.length, clean };
}
export function verdict(dir, text) {
  if (!folders(dir).length) throw new Error("There is no round yet: fm1.mjs look .");
  appendFileSync(LOG(dir), `- fresh player: ${text.replace(/\s+/g, " ").trim()}\n`);
  const r = rounds(dir); return r.count >= 6 && r.clean >= 2 ? `Written down. ${r.count} rounds, ${r.clean} clean ones in a row: finished, unless you yourself still see something.` : `Written down. ${r.count} rounds, ${r.clean} clean in a row. Go on until there are six rounds and two clean ones.`;
}

const pixels = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
/** The screen at a quarter of its size, averaged: what is left from across the room. */
function far(fb) {
  const out = new Uint16Array(240 * 240).fill(0x18e3);
  for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) { let r = 0, g = 0, b = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = fb[(y * 4 + j) * 240 + x * 4 + i]; r += v >> 11; g += (v >> 5) & 63; b += v & 31; } out[(y + 90) * 240 + x + 90] = (r >> 4) << 11 | (g >> 4) << 5 | b >> 4; }
  return out;
}

// Each worker has its own synth and takes one view after the other. A job without steps is the strip of movement.
if (!isMainThread && workerData?.look) {
  const m = await Machine.boot(workerData.bytes, { chip: workerData.chip }); m.run(2500); const woke = m.save(), start = m.starved;
  parentPort.on("message", ({ n, job }) => {
    m.restore(woke);
    if (job.steps) {
      const { sound, log } = play(m, job.steps), last = (v) => log.filter((l) => l.v === v).at(-1), shot = last("shot") ?? last("keys") ?? log.at(-1);
      parentPort.postMessage({ n, value: { sound, log: log.map((l) => ({ from: l.from, line: l.line })), screen: shot.screen, halted: m.halted, gaps: m.starved > start } }); return;
    }
    const strip = [], grab = (label) => strip.push({ fb: m.screen(), label });
    m.press("c4"); for (let i = 0; i < 8; i++) { m.run(i ? 250 : 60); if (i === 3) m.release("c4"); grab(`key +${i * 250 + 60} ms`); }
    m.restore(woke); m.press("play"); m.run(80); m.release("play"); m.run(3000); for (let i = 0; i < 8; i++) { m.run(125); grab(`PLAY +${3000 + (i + 1) * 125} ms`); }
    parentPort.postMessage({ n, value: strip });
  });
  parentPort.postMessage({ ready: true });
}
async function takes(bytes, chip, jobs) {
  const out = [], length = (j) => (j.steps ? j.steps.reduce((a, s) => a + (s.ms ?? 300) * (s.v === "play" ? s.names.length : 1), 0) : 8000), order = jobs.map((_, i) => i).sort((a, b) => length(jobs[b]) - length(jobs[a]));
  await Promise.all(Array.from({ length: Math.min(jobs.length, Math.max(1, Math.min(6, (os.availableParallelism?.() ?? os.cpus().length) - 1))) }, () => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { look: true, bytes, chip } });
    w.on("error", no);
    w.on("message", ({ n, value }) => { if (n !== undefined) out[n] = value; if (!order.length) { w.terminate(); ok(); return; } const next = order.shift(); w.postMessage({ n: next, job: jobs[next] }); });
  })));
  return out;
}

export async function look(dir, fw, { note, chip, say }) {
  const list = path.join(dir, "look.txt"); if (!existsSync(list)) { writeFileSync(list, VIEWS); say(`Wrote ${list} with ordinary views. Add the moments that matter in this instrument.`); }
  const views = readFileSync(list, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => { const i = l.indexOf(":"); if (i < 1) throw new Error(`look.txt: "${l}" is no "name: steps"`); return { name: l.slice(0, i).trim(), steps: parse(l.slice(i + 1)) }; });
  const last = folders(dir).at(-1), sha = createHash("sha256").update(fw.bytes).digest("hex").slice(0, 12), old = last && path.join(dir, "look", last, "round.json"), was = old && existsSync(old) ? JSON.parse(readFileSync(old, "utf8")) : null;
  const same = was?.sha === sha, name = same ? last : pad(Number(last ?? 0) + 1), to = path.join(dir, "look", name); mkdirSync(to, { recursive: true });
  const done = await takes(fw.bytes, chip, [...views, {}]), strip = done.pop(), items = [], sounds = [], round = { sha, views: {} };
  views.forEach((v, i) => {
    const { sound, log, screen, halted, gaps } = done[i], r = measure(sound), bad = r.sounding ? faults(sound) : [], before = was && !same ? was.views[v.name] : null;
    if (halted) bad.unshift("IT CRASHED"); if (gaps) bad.unshift("the sound has gaps: too much work for the processor");
    items.push({ fb: screen, label: v.name }); sounds.push({ v, sound, log, r });
    round.views[v.name] = { screen: Buffer.from(screen.buffer, screen.byteOffset, screen.byteLength).toString("base64"), loudness: +r.loudness.toFixed(1), brightness: Math.round(r.brightness) };
    say(`${v.name.padEnd(14)} ${r.sounding ? `${r.loudness.toFixed(1)} dBFS, small speaker ${(r.loudness + r.small).toFixed(1)}, ${r.bands.join("/")} %, ${Math.round(r.brightness)} Hz, stereo ${r.width.toFixed(2)}${before ? ` (before: ${before.loudness} dBFS, ${before.brightness} Hz)` : ""}` : "silent"}`);
    for (const b of bad) say(`${"".padEnd(14)} Hear: ${b}`);
  });
  const png = (f, p) => { writeFileSync(path.join(to, f), p.png()); return path.join(to, f); };
  say(`\nViews:     ${png("views.png", sheet(items))}`);
  say(`From afar: ${png("afar.png", sheet(items.slice(0, 4).map((x) => ({ ...x, fb: far(x.fb) }))))}`);
  say(`Movement:  ${png("motion.png", sheet(strip))}`);
  const loudest = sounds.filter((s) => s.r.sounding).sort((a, b) => b.sound.length * b.r.sounding - a.sound.length * a.r.sounding)[0];
  if (loudest) say(`Sound:     ${png("sound.png", soundPicture(loudest.sound, loudest.log.map((l) => ({ at: l.from, label: l.line })), `${loudest.v.name}: ${words(loudest.r)}`))}`);
  if (was && !same) {
    const pairs = views.filter((v) => was.views[v.name]).map((v) => { const b = Buffer.from(was.views[v.name].screen, "base64"), before = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), now = items.find((x) => x.label === v.name).fb; return { v, before, now, n: pixels(before, now) }; }).filter((p) => p.n > 300).slice(0, 8);
    if (pairs.length) say(`Changed:   ${png("change.png", sheet(pairs.flatMap((p) => [{ fb: p.before, label: `${p.v.name}: before` }, { fb: p.now, label: `${p.v.name}: now` }])))}`); else say("Changed:   nothing you can see since the last round.");
  }
  writeFileSync(path.join(to, "round.json"), JSON.stringify(round));
  const src = path.join(dir, "firmware", "src"); if (existsSync(src)) cpSync(src, path.join(to, "src"), { recursive: true });
  if (existsSync(path.join(dir, "controls.json"))) cpSync(path.join(dir, "controls.json"), path.join(to, "controls.json"));
  if (!existsSync(LOG(dir))) writeFileSync(LOG(dir), "# Rounds\n\nThe sources of each round lie in its folder: copying look/NN/src back to firmware/src undoes everything after it.\n\n");
  if (!same) appendFileSync(LOG(dir), `## ${name}\n- changed: ${note ?? (was ? "(say it with --note)" : "the first round")}\n`); else if (note) appendFileSync(LOG(dir), `- note: ${note}\n`);
  say(same ? `\nThe firmware is the same as in round ${name}: no new round.` : `\nRound ${name}. Open every picture. Name the three weakest points, hands first, then sound, then picture; fix them; look again.`);
}
