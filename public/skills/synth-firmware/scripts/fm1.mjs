#!/usr/bin/env node
// Play, look at, listen to and check an FM-1 or SMK-37 firmware without the device. Node 20 or newer, nothing to install.
const HELP = `node fm1.mjs <command> <firmware.fwsc> [...]

  hand   FW "steps"                          the synth in front of you: it stays on between two calls, so press, look at hand.png,
                                             hand-moments.png, hand-sound.png, and press what you want to press next.
                                             Time stands still in between. "hand FW back" takes the last move back ("back 3": three), to try
                                             the same moment another way; "hand FW off" switches it off. Is something already running, it also plays the same moment
                                             without your hands and says what they changed, and when it was heard
  let    FW [PLAYER..] [--seconds 40]        somebody plays in real time, from where hand left it (or from waking up): "nobody", "masher"
                                             (all fingers, not looking), or a file of yours: export default ({ t, light, pixel, tap,
                                             press, release, turn, memory, random }) => {...}, asked every 20 ms, t in ms. light("C4") 0..1,
                                             pixel(x, y) [r, g, b]. What it sees is --late 200 ms old, as for a human
  versus FW [OTHER.fwsc] ["steps"]           the same hands on two firmwares, by default yours and the build before (all are kept in
                                             preview/builds/). It does not say which is which until you ask: versus who
  others [WORDS | SLUG]                      what others made for it (catalog of synthcoders.com); with a slug it fetches that one and, for
                                             the loved ones, says how to play it so that you see why
  live   PROJECT [--port 4173]               the synth in the person's browser while you make it, on this computer only: opens by itself, each new build
                                             appears there, and they can say "good" or "not good" about a moment
  heard  [FILE | "text they pasted"]         what they said, and the very moment they meant, played again: pictures, sound, what they had touched
  ready                                      is everything here that is needed? If not, exactly what to do about it
  share  PROJECT --by NAME --line "..."      packs firmware, source, pictures and controls into one file for others. Uploads nothing
  shelf  FW ["steps"] | A.png B.png          your screen, playing, among the loved ones on one table, without names, and how loud and full each one is;
                                             or your sketches (240 x 240), before there is anything to build
  judge  PROJECT [SLUG] --wish "..."          somebody else plays: writes a task for another agent who has never seen it. With a slug: yours and that loved
                                             one side by side, without saying which is which; judge who tells you
  play   FW "steps" | FW --script take.txt   play it; writes sheet.png (screen after every step), sound.png
                                             (what it sounds like as a picture), sound.wav, and a line per note
  knobs  FW ["steps"] [--turn "KNOB1 KNOB2"]  each knob turned slowly from one end to the other while the music goes on (steps: what gets it going,
                                             "hold FX" or "hold C3" stay held), next to the same music without: knobs.png, and how far each one goes
  arc    FW "steps" [--tempo 124]            where a longer stretch is going, bar by bar: loud, floor, bright, busy. Is there a build-up, does the drop land,
                                             does it only go round? arc.png. With the tempo it also counts how many bars are different
  load   PROJECT ["steps"]                   how much of the processor the sound needs in these steps, and when it is too much
  probe  FW                                  press and turn everything once: what answers, what is dead, which
                                             pages there are; writes start.png and pages.png
  tour   FW --by "turn PRESETS 1" --count 12 [--phrase "keys C4 E4 G4 for 900"]
                                             the same phrase on every preset: loudness and colour side by side
  film   FW "steps" [--out film.mp4]         the whole synth playing, with sound (needs ffmpeg)
  page   PROJECT [PROJECT..] [--out x.html]  one file to play it in the browser, on a computer or a phone: give it to
                                             the person. --title, --line "what it is", --lang de
  look   PROJECT                             the views in look.txt, each from the moment of waking up, before and after your change:
                                             look/NN/ with views.png, motion.png, change.png, sound.png and the sources as they are
                                             now. --note "what I changed"
  hear   A.wav [B.wav..]                      measures and draws sound files the same way: a sound you made next to one you like
  songs  FILE.h                              tunes written like kit/songs.h: is every bar full, has every note a key, what rubs;
                                             writes a WAV of each
  songs  TUNE.mid [--part N] [--bars N]      a MIDI file somebody brings along -> an entry for songs.h, tune and chords
  check  PROJECT                             what is broken (FIX), and what was measured

Options: --out DIR (default: preview/)   --chip uc25hq80 (the other flash chip)   --busy "steps" (check: your busiest moment, with everything on)
Steps:   tap PLAY; keys C4 E4 G4 for 800; play C4 D4 G4 every 250; turn KNOB1 +12; hold FX; release FX;
         wait 500; master 600; shot name (then the sheet shows only the shots); tempo 120; beat 16
         "keys" takes 150 ms longer than it says, "tap" 340 ms. For exact timing: hold C4; wait 100; release C4; wait 400
         Controls: OCT- OCT+ FX SEL ENV LFO EDIT GLO HOME SAVE ARP SEQ
         PLAY REC, SELECT ALGORITHM KNOB1..4 PRESETS MASTER, keys F3..G5 or w1..w16, b1..b11`;
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, inflateSync } from "node:zlib";
import { ALL_CONTROLS, BUTTONS, ENCODERS, KEYS, LIT, Machine, RATE, control, crowded, usePanel } from "./lib/machine.mjs";
import { parse, play, seconds } from "./lib/take.mjs";
import { added, describe, faults, measure, soundPicture, wav, words } from "./lib/sound.mjs";
import { png, sheet } from "./lib/picture.mjs";
import { fromMidi, noteName, readSongs, sing } from "./lib/songs.mjs";
import { all, lit } from "./lib/player.mjs";
import { look } from "./lib/look.mjs";
import { arc, arcWords, knobWords, knobs } from "./lib/groove.mjs";
import { LABEL, compareControls, probe } from "./lib/probe.mjs";
import { about, build, page, twinPage } from "./lib/page.mjs";
import { buildTwin, panelIn } from "./lib/twin.mjs";

const [command, ...args] = process.argv.slice(2), opt = {}, rest = [];
for (let i = 0; i < args.length; i++) args[i] === "--ask" ? (opt[args[i].slice(2)] = true) : args[i].startsWith("--") ? (opt[args[i].slice(2)] = args[++i]) : rest.push(args[i]);
process.stdout.on("error", () => {});                     // (the output was cut off, by "head" for example: go on)
const say = (s = "") => console.log(s);
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const hz = (n) => { const m = /^([a-g])(#|b)?(\d)$/i.exec(n); return m ? 440 * 2 ** ((NOTE[m[1].toLowerCase()] + (m[2] === "#" ? 1 : m[2] ? -1 : 0) + 12 * (Number(m[3]) + 1) - 69) / 12) : undefined; };

function firmware(p) {
  if (!p) throw new Error("Which firmware? Give the .fwsc file.");
  if (statSync(p).isDirectory() && existsSync(path.join(p, "twin.json"))) p = buildTwin(p);
  if (p.endsWith(".twin")) { const bytes = readFileSync(p); usePanel(panelIn(bytes).controls); return { file: p, bytes, twin: true }; }
  if (statSync(p).isDirectory()) {
    const found = ["build", "firmware/build", "release", "."].flatMap((d) => existsSync(path.join(p, d)) ? readdirSync(path.join(p, d)).filter((f) => f.endsWith(".fwsc")).map((f) => path.join(p, d, f)) : []);
    if (!found.length) throw new Error(`No .fwsc in ${p}. Build it first.`);
    p = found.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  }
  const src = path.join(path.dirname(p), "../firmware/src");                      // built from older sources? then the last build failed or was forgotten
  if (existsSync(src)) {
    const built = statSync(p).mtimeMs, newer = readdirSync(src).filter((f) => /\.[ch]$/.test(f) && statSync(path.join(src, f)).mtimeMs > built + 1500);
    if (newer.length) say(`CAREFUL: ${newer.slice(0, 3).join(", ")} changed after ${path.basename(p)} was built. You are testing the old one: run ./build.sh and read what it says.`);
  }
  return { file: p, bytes: readFileSync(p) };
}
const save = async (dir, name, data) => { await mkdir(dir, { recursive: true }); const f = path.join(dir, name); await writeFile(f, data); return f; };
const steps = () => parse(opt.script ? readFileSync(opt.script, "utf8") : rest.slice(1).join("\n"));

async function doPlay() {
  const fw = firmware(rest[0]), todo = steps(), dir = opt.out ?? "preview";
  if (!todo.length) throw new Error('Nothing to play. Example: fm1.mjs play x.fwsc "keys C4 E4 G4 for 800; tap PLAY; wait 4000"');
  const m = await Machine.boot(fw.bytes, { chip: opt.chip });
  m.run(Number(opt.boot ?? 2500));
  const start = m.screen(), { sound, log } = play(m, todo), r = measure(sound);
  say(`${path.basename(fw.file)}: ${words(r)}`);
  const loud = log.filter((l) => ["keys", "play", "tap", "midi"].includes(l.v));
  for (const l of log) {
    const next = loud.find((x) => x.from > l.from), to = Math.min(sound.length / 2, next ? next.from : sound.length / 2, l.off + 4 * RATE);
    const before = sound.subarray(2 * Math.max(0, l.from - 4410), 2 * l.from), busy = l.from > 4410 && measure(before).loudness > -34 && log.some((x) => x.from < l.from && x.v === "tap");    // over a running beat a single note cannot be told apart
    const about = busy ? "" : l.v === "keys" ? describe(sound, l.from, l.off, to, l.names.length === 1 ? hz(l.names[0]) : undefined) : l.v === "tap" && l.names.some((n) => /^([a-g]|[wb]\d)/i.test(n) && !/^edit$|^env$/i.test(n)) ? describe(sound, l.from, l.off, to) : "";
    say(`  ${seconds(l.from).padStart(6)}s  ${l.line}${about ? `\n           ${about}` : ""}`);
  }
  if (m.halted) say("THE FIRMWARE CRASHED at the last step.");
  if (m.starved) say(`THE SOUND HAD GAPS (${m.starved} blocks missed): too much work for the processor.`);
  for (const f of faults(sound)) say(`  Hear: ${f}.`);
  const shots = log.some((l) => l.v === "shot") ? log.filter((l) => l.v === "shot") : log;
  const items = [{ fb: start, label: "switched on" }, ...shots.map((l) => ({ fb: l.screen, label: l.name || l.line, note: `${seconds(l.to)}s` }))].slice(0, 24);
  say(`Screens:  ${await save(dir, "sheet.png", sheet(items, { columns: items.length < 4 ? items.length : 4 }).png())}`);
  say(`Sound:    ${await save(dir, "sound.png", soundPicture(sound, log.filter((l) => l.v !== "wait").map((l) => ({ at: l.from, label: l.line })), words(r)).png())}`);
  say(`Listen:   ${await save(dir, "sound.wav", wav(sound))}`);
  if (m.halted) process.exitCode = 1;
}

async function doKnobs() {
  const fw = firmware(rest[0]), ids = (opt.turn ?? "KNOB1 KNOB2 KNOB3 KNOB4").split(/[\s,]+/).map((n) => control(n)?.id ?? n.toLowerCase()), dir = opt.out ?? "preview", own = steps();
  let m; const wake = async (todo) => { m = await Machine.boot(fw.bytes, { chip: opt.chip }); m.run(2500); play(m, todo); const s = m.save(), l = measure(m.run(1500)).loudness; m.restore(s); return l; };
  if (own.length) { if (await wake(own) < -50) say("Nothing sounds after these steps, so there is nothing to turn. Hold a key (hold C3) or start the music."); }
  else if (await wake(parse("tap PLAY; wait 2500")) < -50) { say("PLAY starts nothing here, so a chord is held instead."); await wake(parse("hold C4 E4 G4; wait 300")); }
  const { rows, picture } = knobs(m, m.save(), ids); say("From left to right, 16 clicks each: how different it is from the same music with the knob left alone (1 = nothing, 3 = noticed, 10 = another world)");
  for (const r of rows) say(`  ${knobWords(r)}`);
  say("Loved beat machines have one or two that go beyond 10, and none that does nothing. Ends that are silent, and ways on which nothing happens, are for you to judge."); say(`Picture:  ${await save(dir, "knobs.png", picture.png())}`);
}
async function doArc() {
  const fw = firmware(rest[0]), dir = opt.out ?? "preview", todo = steps(); if (!todo.length) throw new Error('What should happen? Example: fm1.mjs arc . "tap PLAY; wait 8000; hold FX; wait 6000; release FX; wait 8000" --tempo 124');
  const m = await Machine.boot(fw.bytes, { chip: opt.chip }); m.run(2500); const { sound, log } = play(m, todo), bar = opt.tempo ? 240 / Number(opt.tempo) : 2;
  const { rows, picture } = arc(sound, { bar, marks: log.filter((l) => l.v !== "wait").map((l) => ({ at: l.from, label: l.line })), title: `each column is ${opt.tempo ? "a bar" : "two seconds"}. floor = everything under 120 Hz, busy = hits` });
  for (const x of rows) say(`  ${x.at.toFixed(1).padStart(6)}s ${x.r.loudness.toFixed(0).padStart(4)} dB   floor ${x.floor.toFixed(0).padStart(4)}   bright ${(x.r.brightness / 1000).toFixed(1).padStart(4)}k   wide ${x.r.width.toFixed(2)}   ${String(x.hits).padStart(2)} hits${opt.tempo && x.same >= 0 ? `   like ${rows[x.same].at.toFixed(1)}s` : ""}`);
  for (const w of arcWords(rows, bar, !!opt.tempo)) say(`  Hear: ${w}.`); for (const f of faults(sound)) say(`  Hear: ${f}.`);
  say(`Picture:  ${await save(dir, "arc.png", picture.png())}`); say(`Listen:   ${await save(dir, "arc.wav", wav(sound))}`);
}

function report(r) {
  say(`First picture after ${(r.boot / 1000).toFixed(1)} s. A key sounds ${r.latency?.toFixed(0) ?? "?"} ms after the touch. ${r.selfPlaying ? "It plays by itself after switching on. " : ""}${r.playStarts ? "PLAY starts something." : "PLAY starts nothing you can hear."}`);
  say(); say("What answers when touched      idle               notes held         playing            in the sound");
  for (const x of r.rows) say(`  ${LABEL(x.id).padEnd(28)} ${["idle", "notes", "playing"].map((k) => (x.does[k] === undefined ? "" : x.does[k].join("+") || "-").padEnd(18)).join(" ")} ${x.dead ? "DEAD" : x.how ?? ""}`);
  const pages = r.pages.filter((p) => p.knobs);
  if (pages.length) { say(); say("Pages (buttons that change the picture), and what the knobs do there"); for (const p of pages) say(`  ${LABEL(p.id).padEnd(6)} lit: ${p.lit.map(LABEL).join(" ") || "none"}; ${Object.entries(p.knobs).map(([k, v]) => `${LABEL(k)} ${v.join("+") || "nothing"}`).join(", ")}`); }
}
async function doProbe(fwPath = rest[0], dir = opt.out ?? "preview", full = false) {
  const fw = firmware(fwPath), r = await probe(fw.bytes, { full, busy: opt.busy });
  if (r.rows.length) {
    report(r);
    const items = [{ fb: r.first, label: "switched on" }, ...r.pages.map((p) => ({ fb: p.screen, label: `after ${LABEL(p.id)}`, note: `lit: ${p.lit.map(LABEL).join(" ") || "none"}` })), ...r.wild.map((fb) => ({ fb, label: "after wild playing" }))];
    say(); say(`Screens:  ${await save(dir, "pages.png", sheet(items).png())}`);
    say(`          ${await save(dir, "start.png", sheet([items[0]], { scale: 3 }).png())}`);
  }
  return { ...r, fw };
}

/** The same steps on a slower and slower processor: how much of it the sound needs. */
async function doLoad() {
  const fw = firmware(rest[0]); if (fw.twin) throw new Error("A twin runs on this computer: how much of the real processor it takes, only the real one or its maker's simulator tells. Count it: see devices/other.md"); const todo = rest.length > 1 || opt.script ? steps() : parse("tap PLAY; keys F3 A3 C4 E4 G4 B4 D5 G5 for 1500"); let lo = 40, hi = 260;      // hi has gaps or was never tried
  const clean = async (mhz) => { const m = await Machine.boot(fw.bytes, { mhz, chip: opt.chip }); m.run(2500); const was = m.starved; play(m, todo); return m.starved === was && !m.halted; };
  if (!(await clean(240))) hi = 260; else { hi = 240; while (hi - lo > 5) { const mid = Math.round((lo + hi) / 10) * 5; if (await clean(mid)) hi = mid; else lo = mid; } }
  say(hi > 240 ? "The sound has gaps even at 240 MHz: too much work for the processor." : `These steps need ${hi} of 240 MHz (${Math.round(hi / 2.4)} %). ${hi > 160 ? "Too much: what the sound takes is missing for the picture and the knobs. Stay under 160." : "Good: up to 160 the picture stays quick."}`);
  if (hi > 160) {      // where it is too much: the same steps on a clock of 160
    const m = await Machine.boot(fw.bytes, { mhz: 160, chip: opt.chip }); m.run(2500); let was = m.starved, t = 0; const gaps = [];
    play(m, todo, { slice: 100, onSlice: (_, keys, a) => { const at = t; t += a.length / 2 / RATE; if (m.starved > was) { const g = gaps.at(-1); if (g && at - g.to < 0.25) g.to = t; else gaps.push({ from: at, to: t, keys: keys.join(" ") }); was = m.starved; } } });
    if (gaps.length) say(`Over 160 in these moments: ${gaps.slice(0, 8).map((g) => `${g.from.toFixed(1)} to ${g.to.toFixed(1)} s${g.keys ? ` (${g.keys} down)` : ""}`).join(", ")}${gaps.length > 8 ? ` and ${gaps.length - 8} more` : ""}.`);
  }
}

async function doTour() {
  const fw = firmware(rest[0]), dir = opt.out ?? "preview", by = parse(opt.by ?? "turn PRESETS 1"), phrase = parse(opt.phrase ?? "keys C4 E4 G4 for 900; wait 500"), n = Number(opt.count ?? 8);
  const m = await Machine.boot(fw.bytes, { chip: opt.chip }); m.run(2500);
  const items = [], rows = [], parts = [];
  for (let i = 0; i < n; i++) {
    const here = m.save(), { sound, log } = play(m, phrase), r = measure(sound);
    rows.push(r); parts.push(sound);
    items.push({ fb: log[0].screen, label: `${i + 1}`, note: r.sounding ? `${r.loudness.toFixed(0)} dB, ${Math.round(r.brightness)} Hz` : "SILENT" });
    say(`${String(i + 1).padStart(3)}  ${words(r)}`);
    m.restore(here); play(m, by);
  }
  const l = rows.filter((r) => r.sounding).map((r) => r.loudness).sort((a, b) => a - b), mid = l[l.length >> 1];
  rows.forEach((r, i) => { if (!r.sounding) say(`  ${i + 1} is silent.`); else if (Math.abs(r.loudness - mid) > 5) say(`  ${i + 1} is ${Math.abs(r.loudness - mid).toFixed(0)} dB ${r.loudness > mid ? "louder" : "quieter"} than the middle one.`); });
  const all = new Float32Array(parts.reduce((a, p) => a + p.length, 0)), marks = []; let at = 0;
  parts.forEach((p, i) => { marks.push({ at: at / 2, label: `${i + 1}` }); all.set(p, at); at += p.length; });
  say(`Screens:  ${await save(dir, "tour.png", sheet(items).png())}`);
  say(`Sound:    ${await save(dir, "tour-sound.png", soundPicture(all, marks, opt.phrase ?? "the same phrase each time").png())}`);
  say(`Listen:   ${await save(dir, "tour.wav", wav(all))}`);
}

async function doFilm() {
  const fw = firmware(rest[0]), todo = steps(), out = opt.out ?? "preview/film.mp4", fps = 30;
  await mkdir(path.dirname(out), { recursive: true });
  const m = await Machine.boot(fw.bytes, { chip: opt.chip }); m.run(2500);
  const first = m.panel(), video = out + ".video.mp4", sound = out + ".wav";
  const ff = (a, stdin) => new Promise((ok, no) => { const p = spawn("ffmpeg", ["-y", "-loglevel", "error", ...a], { stdio: [stdin ? "pipe" : "ignore", "inherit", "inherit"] }); p.on("error", () => no(new Error("ffmpeg is not installed"))); p.on("close", (c) => (c ? no(new Error(`ffmpeg failed (${c})`)) : ok())); stdin?.(p.stdin); });
  let pipe; const done = ff(["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${first.w}x${first.h}`, "-r", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", video], (s) => { pipe = s; });
  let frames = 0, time = 0;
  const r = play(m, todo, { slice: 1000 / fps, onSlice: (x, held, a) => { time += a.length / 2 / RATE; while (frames / fps < time) { pipe.write(Buffer.from(x.panel(held).data)); frames++; } } });
  pipe.end(); await done;
  await writeFile(sound, wav(r.sound));
  await ff(["-i", video, "-i", sound, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out]);
  const { rm } = await import("node:fs/promises"); await rm(video); await rm(sound);
  say(`Film: ${out} (${time.toFixed(1)} s)`);
}

async function doSongs() {
  const f = rest[0]; if (!f) throw new Error("Which file? For example firmware/src/songs.h");
  if (/\.(mid|midi|kar)$/i.test(f)) {
    const r = fromMidi(readFileSync(f), { part: +opt.part || 0, name: opt.name ?? path.basename(f).replace(/\.\w+$/, "").replace(/[_-]+/g, " "), bars: +opt.bars || 64 }), to = opt.out ?? path.join("preview", "song-from-midi.h");
    mkdirSync(path.dirname(to), { recursive: true }); writeFileSync(to, r.text + "\n"); r.parts.forEach((p) => say(`  part ${p.nr}  ${(p.name || "no name").padEnd(24)} ${String(p.notes).padStart(5)} notes, ${p.range}${p.used ? "   <- taken as the tune (another one: --part N)" : ""}`));
    say(`\n${r.move ? `Moved by ${r.move} semitones so that every note has a key. ` : ""}${r.folded ? "The tune is wider than the keyboard: some notes jumped by an octave, look at them. " : ""}${r.cut ? "Cut at the length limit (--bars N). " : ""}\nWritten to ${to}. Copy the entry into firmware/src/songs.h, clean it by hand (repeats, slips, the chords are a guess), then: fm1.mjs songs firmware/src/songs.h`); return;
  }
  const list = readSongs(readFileSync(f, "utf8")), dir = opt.out ?? "preview"; let bad = 0;
  if (!list.length) throw new Error(`No song in ${f}. A song: {"NAME", "who, when", 100, 16, 4, "C4:4 D E F | G:16 |", "C G7"}`);
  for (const s of list) {
    say(`${s.name}: ${s.notes.length} notes, ${Math.round(s.length * 15 / s.bpm)} s, from ${noteName(Math.min(...s.notes.map((n) => n.note)))} to ${noteName(Math.max(...s.notes.map((n) => n.note)))}`);
    say(`  ${s.notes.slice(0, 40).map((n) => noteName(n.note)).join(" ")}${s.notes.length > 40 ? " ..." : ""}`);
    for (const p of s.problems) { bad++; say(`  FIX:     ${p}`); }
    for (const h of s.hints) say(`  Look at: ${h}`);
    if (!s.problems.length) say(`  Listen:  ${await save(dir, `song-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.wav`, wav(sing(s)))}`);
  }
  if (bad) process.exitCode = 1; else say("\nEvery bar is full. Now sing each tune in your head, note by note, against the names above: that a bar is full does not make it the right tune.");
}
async function doLook() {
  const dir = rest[0] ?? ".", fw = firmware(dir); keep(fw, opt.out ?? path.join(dir, "preview"));
  await look(dir, fw, { note: opt.note, chip: opt.chip, say });
}

/** Opens a page in the person's browser, if there is a screen here. */
function openPage(url) {
  const wsl = process.platform === "linux" && /microsoft/i.test(existsSync("/proc/version") ? readFileSync("/proc/version", "utf8") : ""), how = process.platform === "darwin" ? ["open", [url]] : process.platform === "win32" || wsl ? ["cmd.exe", ["/c", "start", url]] : process.env.DISPLAY || process.env.WAYLAND_DISPLAY ? ["xdg-open", [url]] : null;
  if (how && !("quiet" in opt)) spawn(how[0], how[1], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}
/** The machine in the browser while it is being made: every new build is there by itself, and what the person says about a moment comes back here. */
async function doLive() {
  const dir = rest[0] ?? ".", out = opt.out ?? path.join(dir, "preview"), at = Number(opt.port ?? 4173), said = path.join(out, "said"); let last, html = "", bytes = Buffer.alloc(0);
  const now = async () => { const fw = firmware(dir); if (fw.twin) throw new Error("A twin has its own page: fm1.mjs page"); const b = build(fw.bytes); if (b !== last) { bytes = fw.bytes; last = b; html = ""; keep(fw, out); say(`${new Date().toTimeString().slice(0, 8)}  build ${b}`); } return about(fw.bytes, dir, "firmware.fwsc"); };
  await now(); const here = [`localhost:${at}`, `127.0.0.1:${at}`];
  const server = createServer(async (q, r) => {
    const from = q.headers.origin, mine = !from || here.some((h) => from === `http://${h}`), give = (code, type, body) => { r.writeHead(code, { "content-type": type, "cache-control": "no-store" }); r.end(body); };
    if (!here.includes(q.headers.host) || !mine) return give(403, "text/plain", "no");                          // only this computer, only this page
    try {
      if (q.method === "POST" && q.url === "/note") { const parts = []; let n = 0; for await (const c of q) { n += c.length; if (n > 2e6) return give(413, "text/plain", "too long"); parts.push(c); } mkdirSync(said, { recursive: true }); const name = `${String(readdirSync(said).filter((f) => /^\d+\.txt$/.test(f)).length + 1).padStart(2, "0")}.txt`, t = Buffer.concat(parts).toString("utf8"); writeFileSync(path.join(said, name), t); say(`SAID:     ${t.split("\n")[0]}   (fm1.mjs heard ${path.join(said, name)})`); return give(200, "text/plain", "ok"); }
      if (q.url === "/about.json") return give(200, "application/json", JSON.stringify(await now()));
      if (q.url === "/firmware.fwsc") return give(200, "application/octet-stream", bytes);
      if (q.url === "/") { await now(); html ||= await page([{ dir, bytes }], { lang: opt.lang, ask: true, live: "./" }); return give(200, "text/html; charset=utf-8", html); }
      give(404, "text/plain", "not here");
    } catch (e) { give(500, "text/plain", e.message); }
  });
  server.on("error", (e) => { say(e.code === "EADDRINUSE" ? `Port ${at} is taken: --port ${at + 1}` : e.message); process.exit(1); });
  server.listen(at, "127.0.0.1", () => { openPage(`http://localhost:${at}/`); say(`Open:     http://localhost:${at}/\nIt stays open while you build: each new build appears there by itself. What the person says about a moment is written into ${said}/ .`); });
}
/** What the person said on the page, and the moment they meant: the same touches, played again up to there. */
async function doHeard() {
  const dir = opt.out ?? "preview", folder = path.join(dir, "said"); let t = rest.join(" ");
  if (t && existsSync(t)) t = readFileSync(t, "utf8"); else if (!t) { const all = existsSync(folder) ? readdirSync(folder).filter((f) => /^\d+\.txt$/.test(f)).sort() : []; if (!all.length) { say("Nothing has been said yet."); return; } for (const f of all.slice(-10)) say(`${f}  ${readFileSync(path.join(folder, f), "utf8").split("\n")[0]}`); t = readFileSync(path.join(folder, all.at(-1)), "utf8"); say("\nThe last one:"); }
  const code = /fm1-note:([A-Za-z0-9+/=]+)/.exec(t); if (!code) throw new Error("There is no fm1-note in it. The person copies it on the page, with \"Tell the AI\"");
  const n = JSON.parse(gunzipSync(Buffer.from(code[1], "base64"), { maxOutputLength: 4e6 }).toString()), at = path.join(dir, "builds"), old = existsSync(at) ? readdirSync(at).filter((f) => f.endsWith(".fwsc")).map((f) => path.join(at, f)).find((f) => build(readFileSync(f)) === n.b) : null, fw = old ? { file: old, bytes: readFileSync(old) } : firmware(opt.fw ?? ".");
  if (build(fw.bytes) !== n.b) say("CAREFUL: this was said about a build that is no longer here. What follows is the present one with the same touches.");
  const m = await Machine.boot(fw.bytes, { chip: opt.chip }), from = Math.max(0, n.t - 10000), names = [...BUTTONS, ...KEYS.slice().sort((a, b) => a.k - b.k).map((k) => k.id)], dials = Object.fromEntries(Object.entries(ENCODERS).map(([k, v]) => [v, k])), parts = [], shots = [], did = []; let now = 0;
  const to = (ms) => { while (now < ms - 0.5) { const d = Math.min(ms - now, now < from ? from - now : 50), a = m.run(d); if (now >= from) { parts.push(a); if (now - from >= shots.length * (n.t - from) / 8) shots.push({ fb: m.screen(), label: `${((now - n.t) / 1000).toFixed(1)} s` }); } now += d; } };
  for (const [ms, kind, id, v] of n.e) { if (![0, 1, 2].includes(kind) || !Number.isFinite(ms + id + v)) continue; to(Math.min(ms, n.t)); if (kind === 0 && names[id]) v ? m.press(names[id]) : m.release(names[id]); else if (kind === 1 && dials[id]) m.turn(dials[id], v); else if (kind === 2) m.turn("master", id); if (ms >= from && (kind || v)) did.push(`${((ms - n.t) / 1000).toFixed(1)} s ${kind === 0 ? LABEL(names[id]) : kind === 1 ? `${LABEL(dials[id])} ${v > 0 ? "+" : ""}${v}` : `MASTER ${id}`}`); }
  to(n.t); shots.push({ fb: m.screen(), label: "then" }); const sound = new Float32Array(parts.reduce((a, p) => a + p.length, 0)); let p = 0; for (const a of parts) { sound.set(a, p); p += a.length; }
  say(`They said: ${n.g > 0 ? "GOOD" : n.g < 0 ? "NOT GOOD" : "a note"}${n.w ? `: "${String(n.w).slice(0, 400)}"` : ""}, ${(n.t / 1000).toFixed(0)} s after switching on.`); say(`Before that, in the last ten seconds: ${did.slice(-40).join(", ") || "nothing touched"}`);
  say(`Seen:     ${await save(dir, "heard.png", sheet(shots).png())}`); const r = measure(sound); say(`Sound:    ${words(r)}`); if (r.sounding) { for (const f of faults(sound)) say(`  Hear: ${f}.`); say(`          ${await save(dir, "heard-sound.png", soundPicture(sound, [], "the ten seconds before").png())}`); await save(dir, "heard.wav", wav(sound)); }
}
async function doPage() {
  if (!rest.length) rest.push(".");
  const list = opt.list ? JSON.parse(readFileSync(opt.list, "utf8")) : rest.map((dir) => ({ dir, line: opt.line }));
  const synths = list.map((s) => ({ ...s, dir: statSync(s.dir).isDirectory() ? s.dir : undefined, bytes: firmware(s.firmware ?? s.dir).bytes }));
  const tw = firmware(list[0].firmware ?? list[0].dir), html = tw.twin ? twinPage(tw.bytes, synths[0].dir, { title: opt.title, line: opt.line }) : await page(synths, { title: opt.title, lang: opt.lang, ask: "ask" in opt, more: opt.more ? readFileSync(opt.more, "utf8") : "" });
  const out = opt.out ?? "preview/play.html"; await save(path.dirname(out), path.basename(out), html);
  say(`Page: ${out} (${(html.length / 1e6).toFixed(1)} MB). Open it in a browser and play.`);
}

/** A twin of another synth: does every control answer, does it survive wild hands, does it keep what it should. */
async function checkTwin(fw, dir) {
  const m = await Machine.boot(fw.bytes), bad = [], hint = [], mute = [], phrase = LIT.filter((id) => KEYS.some((k) => k.id === id)).slice(0, 3); m.run(1500); const wake = m.run(1500), same = (a, b, eps) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= eps);
  say(`Awake: ${measure(wake).sounding ? "it plays by itself" : "silent"}. ${ALL_CONTROLS.length} controls.`);
  for (const id of ALL_CONTROLS) {
    const c = control(id), idle = m.save(), turn = c.enc !== undefined, see = [];
    for (const busy of [false, true]) {
      m.restore(idle); if (busy) { phrase.filter((k) => k !== id).forEach((k) => m.press(k)); m.run(60); } const from = m.save(), look = () => { const s = m.run(500); return { s, fb: m.screen(), l: m.lights() }; }, a = look();
      m.restore(from); if (turn) for (let i = 0; i < 12; i++) { m.turn(id, m.at?.[c.enc] > 900 ? -4 : 4); m.run(0.1); } else m.press(id); const b = look();
      if (!same(a.fb, b.fb, 0)) see.push("screen"); if (!same(a.l, b.l, 0.002)) see.push("light"); if (!same(a.s, b.s, 0.002)) see.push("sound");
    }
    m.restore(idle); if (!see.length) mute.push(id); say(`  ${id.padEnd(14)} ${[...new Set(see)].join(", ") || "nothing"}`); if (m.halted) break;
  }
  if (mute.length) hint.push(`No answer after half a second, idle and with keys held: ${mute.join(", ")}. Right for a stopped recorder, wrong for most others.`);
  const [wild] = await all(["masher"], { bytes: fw.bytes, options: { seconds: 20, count: 6 } }), w = measure(wild.sound); say(`Everything at once: ${words(w)}`); if (wild.halted || m.halted) bad.push("It crashes."); if (w.clipped > 1) bad.push(`It clips when played hard (${w.clipped.toFixed(0)} ms).`);
  for (const f of w.sounding ? faults(wild.sound) : []) if (!/clips/.test(f)) hint.push(`Everything at once: ${f}.`);
  m.power(); m.run(1500); if (m.halted) bad.push("It crashes when it is switched off and on again."); if (!existsSync(path.join(dir, "controls.json"))) hint.push("There is no controls.json: page has nothing to explain.");
  say(); for (const h of hint) say(`Measured: ${h}`); for (const b of bad) say(`FIX:      ${b}`); say(`\n${bad.length ? `Not ready: ${bad.length} to fix.` : "Nothing is broken here."} What only the real one can tell: whether its processor and memory are enough, how fast its screen is, how its knobs feel.`); if (bad.length) process.exitCode = 1;
}
async function doCheck() {
  { const fw = firmware(rest[0] ?? "."); if (fw.twin) return checkTwin(fw, rest[0] ?? "."); }
  const dir = rest[0] ?? ".", has = (...f) => f.map((x) => path.join(dir, x)).find(existsSync);
  const r = await doProbe(dir, opt.out ?? path.join(dir, "preview"), true), bad = [...r.problems], hint = [...r.notes];
  if (r.rows.length) {
    if (r.mhz <= 240) say(`Processor: the busiest moment (${opt.busy ? "your steps" : "PLAY running, 8 keys held"}) still plays without gaps at ${r.mhz} of 240 MHz.`);
    const m = await Machine.boot(r.fw.bytes); m.run(2500);
    const st = play(m, parse("tap PLAY; wait 1500; keys C4 E4 G4 for 1500; keys F3 A3 C4 E4 G4 B4 D5 for 1500; wait 500")).sound, s = measure(st);
    say(`Played hard: ${words(s)}`);
    if (s.clipped > 1) bad.push(`It clips when played hard (${s.clipped.toFixed(0)} ms). Lower the voices or limit the mix.`);
    for (const f of s.sounding ? faults(st) : []) if (!/clips|quiet/.test(f)) hint.push(`Played hard: ${f}.`);
    if (s.sounding && s.loudness < -32) hint.push(`It is very quiet even when played hard (${s.loudness.toFixed(0)} dBFS). Around -18 to -12 is normal.`);
  }
  const c = has("controls.json");
  if (!c) bad.push("controls.json is missing.");
  else try { bad.push(...compareControls(JSON.parse(readFileSync(c, "utf8")), r)); } catch (e) { bad.push(`controls.json cannot be read: ${e.message}`); }
  const readme = has("README.md", "readme.md");
  if (!readme) bad.push("README.md is missing."); else if (!/licen[cs]e/i.test(readFileSync(readme, "utf8"))) bad.push("The README names no license.");
  if (!has("LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING")) bad.push("There is no LICENSE file.");
  const own = has("firmware/src/songs.h"); if (own && /song\.h"/.test(readFileSync(path.join(dir, "firmware/src/app.c"), "utf8"))) for (const s of readSongs(readFileSync(own, "utf8"))) bad.push(...s.problems.map((p) => `songs.h, ${s.name}: ${p}`));
  say();
  for (const h of hint) say(`Measured: ${h}`);
  for (const b of bad) say(`FIX:      ${b}`);
  say(bad.length ? `\nNot ready: ${bad.length} to fix.` : "\nNothing is broken. Whether it is good, only playing it tells.");
  if (bad.length) process.exitCode = 1;
}

const sha = (b) => createHash("sha256").update(b).digest("hex");
/** Every build that was played is kept, so that an older one can be compared or taken back. */
function keep(fw, dir) {
  const to = path.join(dir, "builds"); mkdirSync(to, { recursive: true });
  const all = readdirSync(to).filter((f) => /^\d+\.fwsc$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b)), last = all.at(-1);
  if (last && sha(readFileSync(path.join(to, last))) === sha(fw.bytes)) return all.map((f) => path.join(to, f));
  const name = `${String(last ? parseInt(last) + 1 : 1).padStart(2, "0")}.fwsc`; writeFileSync(path.join(to, name), fw.bytes); return [...all, name].map((f) => path.join(to, f));
}

/** The synth in the hand. After every call it is frozen as it is; the next one goes on from there, or from one of the moments before. */
async function doHand() {
  const fw = firmware(rest[0]), dir = opt.out ?? "preview", file = path.join(dir, "hand.json"), build = sha(fw.bytes), ice = (n) => path.join(dir, "hand", `${n}.state`), now = rest.slice(1).join("\n").trim(), back = /^back(?:\s+(\d+))?$/i.exec(now);
  if (/^off$/i.test(now)) { rmSync(file, { force: true }); rmSync(path.join(dir, "hand"), { recursive: true, force: true }); say("Switched off."); return; }
  const todo = back ? [] : parse(now); keep(fw, dir);
  let was = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  if (was && was.build !== build) { say("Another build: switched off and on again."); was = null; }
  if (back) {
    const to = (was?.steps.length ?? 0) - Number(back[1] ?? 1); if (!was || to < 0 || !existsSync(ice(to))) throw new Error(`There are ${was?.steps.length ?? 0} moves to go back, and the last 40 are kept.`);
    say(`Taken back: ${was.steps.slice(to).join("  |  ").replace(/\n/g, "; ")}`); was.steps.length = to;
  }
  const n = was?.steps.length ?? 0, frozen = was && existsSync(ice(n)), m = frozen ? await Machine.thaw(fw.bytes, readFileSync(ice(n)), { chip: opt.chip }) : await Machine.boot(fw.bytes, { chip: opt.chip }), held = new Set(), hold = (steps) => steps.forEach((s) => s.v === "hold" ? s.names.forEach((n) => held.add(n)) : s.v === "release" ? s.names.forEach((n) => held.delete(n)) : s.v === "power" ? held.clear() : 0);
  if (!frozen) { m.run(2500); mkdirSync(path.join(dir, "hand"), { recursive: true }); writeFileSync(ice(0), m.freeze()); }
  if (was) { const old = parse(was.steps.join("\n")); if (!frozen) play(m, old); hold(old); }
  const gaps = m.starved, before = m.screen(), frames = [], length = todo.reduce((a, s) => a + (s.v === "play" ? s.ms * s.names.length : s.v === "tap" ? 340 * s.times : s.v === "turn" ? Math.abs(s.n) * 14 + 160 : (s.ms ?? 120) + (s.v === "keys" ? 150 : 0)), 0), every = Math.max(80, length / 8); let t = 0, next = every, down = [];
  let alone; const could = todo.length && length < 30000 && !todo.some((x) => x.v === "power" || x.v === "master");      // was it already sounding? then play the same moment without hands first, to know what the hands did
  if (could) { const state = m.save(), first = m.run(300); if (measure(first).loudness > -50) { const more = m.run(length + 400); alone = new Float32Array(first.length + more.length); alone.set(first); alone.set(more, first.length); } m.restore(state); }
  const { sound, log } = play(m, todo, { slice: 20, onSlice: (x, keys, a) => { t += a.length / 2 / RATE * 1000; if (t >= next - 10) { frames.push({ t, fb: x.screen(), label: `${(t / 1000).toFixed(1)} s`, note: keys.join(" "), bad: crowded(x.said()) }); next += every; } down = keys; } });
  for (const l of log) if (l.v === "shot") frames.push({ t: l.from / RATE * 1000, fb: l.screen, label: l.name ?? "shot" }); frames.sort((a, b) => a.t - b.t);
  hold(todo); const here = m.save(); m.lights(); m.run(40); const lights = m.lights(), p = m.panel([...held], lights); m.restore(here);
  mkdirSync(dir, { recursive: true }); const steps = [...(was?.steps ?? []), ...(todo.length ? [now] : [])]; writeFileSync(file, JSON.stringify({ build, steps }));
  if (todo.length && !m.halted) { writeFileSync(ice(steps.length), m.freeze()); rmSync(ice(steps.length - 40), { force: true }); }
  say(`Now:      ${await save(dir, "hand.png", png(p.w, p.h, p.data, 4))}${held.size ? `  (still held: ${[...held].join(" ")})` : ""}`);
  const on = lit(lights); say(`Lights:   ${on.map((x) => `${LABEL(x.id)}${x.v < 0.5 ? ` ${Math.round(x.v * 100)} %` : ""}`).join(", ") || (lit(lights, 0.02).length ? `only a glimmer: ${lit(lights, 0.02).map((x) => LABEL(x.id)).join(", ")}` : "all off")}`);
  if (todo.length) {
    say(`On the way: ${await save(dir, "hand-moments.png", sheet([{ fb: before, label: "before" }, ...frames]).png())}`);
    const bad = [...frames.map((f) => f.bad ?? []), crowded(m.said())], seen = [...new Set(bad.flat())].filter((b) => bad.filter((l) => l.includes(b)).length > 1 || bad.at(-1).includes(b));
    for (const b of seen.slice(0, 8)) say(`  See: ${b}.`);
    const r = measure(sound); say(`Sound:    ${words(r)}`);
    if (r.sounding) { for (const f of faults(sound)) say(`  Hear: ${f}.`); say(`          ${await save(dir, "hand-sound.png", soundPicture(sound, [], now.replace(/\n/g, "; ")).png())}`); }
  }
  if (alone) {
    const at = log.flatMap((l) => l.v === "play" ? l.names.map((_, i) => l.from + Math.round(i * todo[log.indexOf(l)].ms * RATE / 1000)) : ["keys", "tap", "hold", "turn"].includes(l.v) ? [l.from] : []), d = added(alone, sound, at);
    if (d.nothing) say("Your part: it was already sounding, and what you did changed nothing in it.");
    else {
      say(`Your part: compared with the same moment without your hands, ${d.level > 3 ? "louder than" : d.level < -12 ? "faint against" : d.level < -4 ? "quieter than" : "about as strong as"} what was running (${d.level.toFixed(0)} dB). Notes that stand out, drums and overtones included: running ${d.running.join(" ") || "none"}; yours ${d.yours.join(" ") || "none"}.`);
      for (const h of d.heard.slice(0, 12)) say(`          touched at ${h.at} ms: ${h.after === undefined ? "no new beginning to be heard" : `${h.after > 150 ? "stands out" : "heard"} ${h.after} ms later${h.after > 150 ? " (it waits for the beat, or what is running covers its beginning)" : ""}${h.off === undefined ? "" : `, ${Math.abs(h.off)} ms ${h.off < 0 ? "before" : "after"} the nearest hit of what was running`}`}`);
    }
  }
  if (m.starved > gaps) say("The sound had gaps: too much work for the processor.");
  if (m.halted) { say("IT CRASHED."); process.exitCode = 1; }
}

/** Lets somebody play in real time, from the moment `hand` left it in or from waking up. */
/** WAV files measured and drawn like everything else, side by side: a sound of yours next to one you like. */
async function doHear() {
  const dir = opt.out ?? "preview"; if (!rest.length) throw new Error("Which? fm1.mjs hear sounds/KICK.wav ...");
  for (const f of rest) {
    const b = readFileSync(f), at = b.indexOf("data") + 8, ch = b.readUInt16LE(22), hz = b.readUInt32LE(24), bits = b.readUInt16LE(34); if (bits !== 16) throw new Error(`${f}: 16 bits a sample, please`);
    const n = Math.floor((b.length - at) / 2 / ch), out = new Float32Array(2 * Math.floor(n * RATE / hz)), v = (i, c) => (i < n ? b.readInt16LE(at + 2 * (i * ch + Math.min(c, ch - 1))) / 32768 : 0);
    for (let i = 0; i < out.length / 2; i++) { const p = i * hz / RATE, k = Math.floor(p), t = p - k; for (const c of [0, 1]) out[2 * i + c] = v(k, c) * (1 - t) + v(k + 1, c) * t; }
    const name = path.basename(f, ".wav"); say(`${name}: ${words(measure(out))}\n  ${await save(dir, `hear-${name}.png`, soundPicture(out, [], name).png())}`);
  }
}
async function doLet() {
  const fw = firmware(rest[0]), dir = opt.out ?? "preview", names = rest.slice(1); if (!names.length) names.push("nobody", "masher");
  const file = path.join(dir, "hand.json"), was = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null, at = was?.build === sha(fw.bytes) && path.join(dir, "hand", `${was.steps.length}.state`), ice = at && existsSync(at) ? readFileSync(at) : null;
  const done = await all(names, { bytes: fw.bytes, ice, chip: opt.chip, options: { seconds: Number(opt.seconds ?? 40), late: Number(opt.late ?? 200), seed: Number(opt.seed ?? 1), count: 6 } }), rows = done.flatMap((d) => d.shots.map((x) => ({ ...x, note: d.title })));
  for (const { title, ...d } of done) {
    say(`${title.padEnd(10)} ${d.seconds.toFixed(0)} s, ${d.presses.length} touches; ${words(measure(d.sound))}`); for (const f of faults(d.sound)) say(`  Hear: ${f}.`);
    await save(dir, `let-${title}.wav`, wav(d.sound)); if (measure(d.sound).sounding) await save(dir, `let-${title}.png`, soundPicture(d.sound, [], title).png());
    if (d.gaps) say("  The sound had gaps: too much work for the processor."); if (d.halted) { say("  IT CRASHED."); process.exitCode = 1; }
  }
  say(`Seen:      ${await save(dir, "let.png", sheet(rows, { columns: 7 }).png())}\nSound:     ${path.join(dir, "let-NAME.png")} and .wav`);
}

/** Two firmwares, the same hands. Which is which is not said: judge first, then ask. */
async function doVersus() {
  const dir = opt.out ?? "preview", key = path.join(dir, "versus.json");
  if (/^who$/i.test(rest[0] ?? "")) { const k = JSON.parse(readFileSync(key, "utf8")); say(`ONE was ${k[0]}\nTWO was ${k[1]}`); return; }
  const a = firmware(rest[0]), given = rest[1] && existsSync(rest[1]), was = keep(a, dir).filter((f) => sha(readFileSync(f)) !== sha(a.bytes)).at(-1), text = rest.slice(given ? 2 : 1).join("\n").trim() || "keys C4 for 900; wait 500; tap PLAY; wait 6000; keys C4 E4 G4 for 900; wait 900";
  if (!given && !was) throw new Error("There is no older build yet. Every build you play with hand is kept; or name a second .fwsc.");
  const b = given ? firmware(rest[1]) : { file: was, bytes: readFileSync(was) }, two = Math.random() < 0.5 ? [a, b] : [b, a], todo = parse(text), done = [];
  for (const fw of two) {
    const m = await Machine.boot(fw.bytes, { chip: opt.chip }); m.run(2500); const start = m.screen(), { sound, log } = play(m, todo); done.push({ sound, log, start, halted: m.halted });
  }
  const pick = (d) => { const all = [{ fb: d.start, label: "before" }, ...d.log.map((l) => ({ fb: l.screen, label: l.line }))]; return all.length <= 8 ? all : Array.from({ length: 8 }, (_, i) => all[Math.round((i * (all.length - 1)) / 7)]); };
  const rows = done.map(pick); say(`Seen:  ${await save(dir, "versus.png", sheet(rows.flatMap((r, i) => r.map((x) => ({ ...x, note: i ? "TWO" : "ONE" }))), { columns: rows[0].length }).png())}`);
  for (const [i, d] of done.entries()) {
    const r = measure(d.sound), name = i ? "TWO" : "ONE"; say(`${name}:   ${words(r)}${d.halted ? "  IT CRASHED" : ""}`); if (!r.sounding) continue;
    for (const f of faults(d.sound)) say(`  Hear: ${f}.`); say(`       ${await save(dir, `versus-${name.toLowerCase()}.png`, soundPicture(d.sound, d.log.map((l) => ({ at: l.from, label: l.line })), name).png())}`); await save(dir, `versus-${name.toLowerCase()}.wav`, wav(d.sound));
  }
  await save(dir, "versus.json", JSON.stringify(two.map((f) => f.file))); say("\nWhich one would you rather have, and why? Decide, then: fm1.mjs versus who");
}

/** Well-loved firmwares of different kinds, and how to play them so that one sees why. */
const loved = () => JSON.parse(readFileSync(new URL("./lib/loved.json", import.meta.url), "utf8"));

/** Somebody else decides: yours and a loved one, without saying which is which. */
async function doJudge() {
  const dir = path.join(opt.out ?? "preview", "judge"), key = path.join(dir, "..", "judge.json");
  if (/^who$/i.test(rest[0] ?? "")) { const k = JSON.parse(readFileSync([key, "../judge.json", "judge.json"].find(existsSync) ?? key, "utf8")); say(`ONE was ${k[0]}\nTWO was ${k[1]}`); return; }
  const at = rest[0] ?? ".", mine = firmware(at), slug = rest[1], known = loved()[slug], file = slug && (existsSync(slug) ? slug : path.join(homedir(), ".cache", "synth-firmware", "others", `${slug}.fwsc`));
  if (slug && !existsSync(file)) throw new Error(`Fetch it first: fm1.mjs others ${slug}`);
  if (!opt.wish) throw new Error('What was the wish? --wish "the words of the person"');
  const sheet = path.join(at, "controls.json"), row = (ids) => ids.length < 4 ? ids.join(" ") : `${ids[0]} to ${ids.at(-1)}`, line = (x) => `${row(x.ids)}: ${x.does.replace(/\.$/, "")}`;
  const how = (c) => [c.start, ...(c.pages ?? []).map((p, i) => (i ? `${p.name}: ` : "") + p.controls.map(line).join("; ") + ".")].filter(Boolean).join("\n");      // both told in the same way, or the judge knows whose is whose
  const ours = { bytes: mine.bytes, name: `yours (${mine.file})`, how: existsSync(sheet) ? how(JSON.parse(readFileSync(sheet, "utf8"))) : "Nothing is known. Find out." };
  const it = mine.twin ? panelIn(mine.bytes) : null, ends = (l) => l.length < 4 ? l.map((c) => c.id).join(", ") : `${l[0].id} to ${l.at(-1).id}`, kinds = it ? [...new Set(it.controls.map((c) => c.kind))].map((k) => it.controls.filter((c) => c.kind === k)) : [];
  const body = it ? `${it.device} (${kinds.map((l) => `${l.length} ${l[0].kind}${l.length > 1 ? "s" : ""}: ${ends(l)}`).join("; ")}; ${it.screen ? `a screen of ${it.screen.w} x ${it.screen.h}` : "no screen"})` : "small synth (27 keys, 14 buttons, 7 knobs, a screen of 240 x 240, a small speaker)";
  const push = it?.controls.find((c) => c.kind === "key" || c.kind === "pad") ?? it?.controls.find((c) => c.kind === "button"), first = it ? (push ? `tap ${push.id}` : `turn ${it.controls[0].id} 1`) : "keys C4 for 800", its = it ? "it.twin" : "it.fwsc", an = /^[aeiou]/i.test(body) ? "an" : "a";
  if (slug && it) throw new Error("A twin is judged alone: leave out the second name");
  if (!slug) {                                           // somebody alone with it, who has never seen it
    await save(dir, its, mine.bytes); await save(dir, "task.md", `Somebody wrote: "${opt.wish}"

They got ${its} in this folder, a firmware for ${an} ${body}. Nobody explained anything to them. You are that person.

  FM1=${fileURLToPath(import.meta.url)}
  node $FM1 hand ${its} "${first}" --out it     the synth in front of you; it stays on between two calls. Look at it/hand.png, it/hand-moments.png and it/hand-sound.png
                                                   every time, then press what you feel like pressing next. node $FM1 explains the steps
  node $FM1 let ${its} masher --out it            somebody hits everything without looking

Play at least fifteen moves, first without a plan, then trying to get something good out of it. Do not be kind and do not be polite. Answer:
1. Before touching it: what do you think it is? After three presses: what is it? Were you right?
2. What did you want to do again, and why? What did you press that told you nothing?
3. Eye: which part of the picture did somebody really think about, which one looks like any app? Ear: which sound is good on its own, which one is cheap, what is missing on the small speaker?
4. After ten minutes: is there still something to find, and did it get better the more you put in? What do you do with it in a month?
5. The one change that would matter most, and the one thing to throw out.
`); say(`${path.join(dir, "task.md")}: give another agent this file and nothing else.`); return;
  }
  const theirs = { bytes: readFileSync(file), name: slug, how: known ? [...known.scenes.map((x) => `${x.is} (${x.do})`), known.hands].join("\n") : "Nothing is known. Find out." };
  const two = Math.random() < 0.5 ? [ours, theirs] : [theirs, ours]; await save(dir, "one.fwsc", two[0].bytes); await save(dir, "two.fwsc", two[1].bytes); await save(path.dirname(key), "judge.json", JSON.stringify(two.map((x) => x.name)));
  const tool = fileURLToPath(import.meta.url), text = `Somebody wrote: "${opt.wish}"

Two firmwares for a small synth (27 keys, 14 buttons, 7 knobs, a screen of 240 x 240, a small speaker) are in this folder, one.fwsc and two.fwsc. Play both for a while, as the
person who wrote that would, and find out which of the two that person would keep, and why. Names, logos and version numbers do not count.

  FM1=${tool}
  node $FM1 hand one.fwsc "keys C4 for 800" --out one   the synth in front of you; it stays on between two calls. Look at one/hand.png, one/hand-moments.png and
                                                     one/hand-sound.png every time, then press the next thing. node $FM1 explains the steps
  node $FM1 let one.fwsc masher --out one            somebody hits everything without looking

How ONE is played:
${two[0].how}

How TWO is played:
${two[1].how}

Do not guess from the descriptions and do not be kind. Answer:
1. For each one: what you pressed, what you saw and measured, the best moment, and where you got stuck or bored.
2. Which one that person keeps, and which one they still use in a month. Ear, eye and hand separately, if they differ.
3. What the better one has in it that the other lacks. Be exact: which sound, which movement, which answer to which finger.
4. For the weaker one: the one change that would matter most, and what should be thrown out.
`;
  await save(dir, "task.md", text); say(`${path.join(dir, "task.md")}: give another agent this file and nothing else. Then: fm1.mjs judge who`);
}

/** What others have made for this synth, from the open catalog of synthcoders.com: to play, not to copy. */
const CACHE = path.join(homedir(), ".cache", "synth-firmware"), get = async (u) => { const x = await fetch(u); if (!x.ok) throw new Error(`${u}: HTTP ${x.status}`); return x; }, site = "https://synthcoders.com";
async function catalog() {
  const list = path.join(CACHE, "catalog.json"); if (!existsSync(list) || Date.now() - statSync(list).mtimeMs > 864e5) await save(CACHE, "catalog.json", await (await get(`${site}/api/catalog`)).text());
  return JSON.parse(readFileSync(list, "utf8")).firmwares.filter((f) => opt.device && opt.device !== "fm-1" ? opt.device.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).every((w) => `${f.brand}/${f.device}`.includes(w)) : f.device === "fm-1" && f.install);
}
async function fetchOne(one) {
  const file = path.join(CACHE, "others", `${one.slug}.fwsc`), sum = (b) => createHash("sha256").update(b).digest("hex");
  if (!existsSync(file) || sum(readFileSync(file)) !== one.install.sha256) {
    const bytes = Buffer.from(await (await get(`${site}/api/package/${one.id}`)).arrayBuffer());
    if (sum(bytes) !== one.install.sha256) throw new Error("The package is not the one in the catalog (another checksum). Take a different one.");
    await save(path.dirname(file), path.basename(file), bytes);
  }
  return file;
}
/** Yours among the loved ones, as if they all lay on one table. What nobody would pick up shows at once. */
/** A PNG (240 x 240, 8 bits, as Pillow writes it) as the screen would show it. */
function sketch(f) {
  const b = readFileSync(f), w = b.readUInt32BE(16), h = b.readUInt32BE(20), ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[b[25]], parts = []; if (w !== 240 || h !== 240 || b[24] !== 8 || !ch || b[28]) throw new Error(`${f}: a sketch is a PNG of 240 x 240 in full colour`);
  for (let i = 8; i < b.length; i += 12 + b.readUInt32BE(i)) if (b.toString("latin1", i + 4, i + 8) === "IDAT") parts.push(b.subarray(i + 8, i + 8 + b.readUInt32BE(i)));
  const d = inflateSync(Buffer.concat(parts)), n = w * ch, px = new Uint8Array(n * h), out = new Uint16Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0, t = d[y * (n + 1)]; x < n; x++) {
    const a = x >= ch ? px[y * n + x - ch] : 0, u = y ? px[(y - 1) * n + x] : 0, c = x >= ch && y ? px[(y - 1) * n + x - ch] : 0, p = a + u - c, pa = Math.abs(p - a), pu = Math.abs(p - u), pc = Math.abs(p - c);
    px[y * n + x] = d[y * (n + 1) + 1 + x] + (t === 1 ? a : t === 2 ? u : t === 3 ? (a + u) >> 1 : t === 4 ? (pa <= pu && pa <= pc ? a : pu <= pc ? u : c) : 0);
  }
  for (let i = 0; i < w * h; i++) { const [r, g, bl] = ch < 3 ? [px[i * ch], px[i * ch], px[i * ch]] : px.subarray(i * ch, i * ch + 3), k = ch === 4 ? px[i * 4 + 3] / 255 : ch === 2 ? px[i * 2 + 1] / 255 : 1; out[i] = ((r * k) >> 3) << 11 | ((g * k) >> 2) << 5 | ((bl * k) >> 3); }
  return out;
}
async function doShelf() {
  const dir = opt.out ?? "preview", drawn = rest.filter((f) => /\.png$/i.test(f)), mine = drawn.length ? null : firmware(rest[0]), own = rest.slice(1).join(" ") || "tap PLAY; wait 2000; keys C4 E4 G4 for 1200", all = await catalog(), store = path.join(CACHE, "shelf"), items = [];
  const show = async (bytes, steps) => { const m = await Machine.boot(bytes); m.run(2500); const { sound, log } = play(m, parse(steps)), held = log.filter((l) => ["keys", "hold", "shot"].includes(l.v)).at(-1), r = measure(sound); return { fb: held?.screen ?? m.screen(), r }; };
  for (const [slug, x] of Object.entries(loved())) {
    const one = all.find((f) => f.slug === slug); if (!one) continue;
    const pic = path.join(store, `${slug}-${one.install.sha256.slice(0, 8)}.json`); let got;
    if (existsSync(pic)) { const j = JSON.parse(readFileSync(pic, "utf8")), b = Buffer.from(j.fb, "base64"); got = { fb: new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), r: j.r }; }
    else { say(`(first time: playing ${slug})`); got = await show(readFileSync(await fetchOne(one)), x.scenes[0].do); await save(store, path.basename(pic), JSON.stringify({ fb: Buffer.from(got.fb.buffer, got.fb.byteOffset, got.fb.byteLength).toString("base64"), r: got.r })); }
    items.push({ slug, ...got });
  }
  for (const me of mine ? [{ slug: "yours", ...(await show(mine.bytes, own)) }] : drawn.map((f) => ({ slug: `yours (${f})`, fb: sketch(f), r: {} }))) items.splice(Math.floor(Math.random() * (items.length + 1)), 0, me);
  say(`Shelf: ${await save(dir, "shelf.png", sheet(items.map((x, i) => ({ fb: x.fb, label: String.fromCharCode(65 + i) }))).png())}`);
  say(`\nLook first, as somebody who has a minute: which one do you want to press? Which look like somebody's evening project? Then find yours.\n\n   as loud as   on the small speaker   bass/low/mid/high %   bright   wide`);
  for (const [i, x] of items.entries()) if (!x.r.sounding) say(`${String.fromCharCode(65 + i)}  ${x.slug}`); else say(`${String.fromCharCode(65 + i)}  ${x.r.loudness.toFixed(1).padStart(6)} dB   ${(x.r.loudness + x.r.small).toFixed(1).padStart(8)} dB            ${x.r.bands.join("/").padEnd(18)} ${String(Math.round(x.r.brightness)).padStart(6)} Hz  ${x.r.width.toFixed(2)}   ${x.slug}`);
}
/** Is everything here that is needed? If not: exactly what, and what the person has to do for it. */
async function doReady() {
  const run = (c, a) => spawnSync(c, a, { encoding: "utf8" }), miss = [], good = [], py = run("python3", ["-c", "import PIL, numpy; print(PIL.__version__, numpy.__version__)"]);
  Number(process.versions.node.split(".")[0]) >= 20 ? good.push(`Node ${process.versions.node}`) : miss.push("Node 20 or newer");
  py.status === 0 ? good.push(`Python with Pillow and numpy`) : miss.push(run("python3", ["--version"]).status === 0 ? "pip3 install Pillow numpy" : "Python 3, then: pip3 install Pillow numpy");
  const tool = process.env.JIELI_TOOLCHAIN ?? path.join(homedir(), ".jieli"), emu = process.env.FM1_EMU_WASM ?? path.join(CACHE, "fm1_web.wasm"), need = [];
  if (existsSync(tool)) good.push("the chip's compiler"); else need.push(["pkgman.jieliapp.com", "https://pkgman.jieliapp.com/s/linux-toolchain", "the chip's compiler, 80 MB"], ["codeload.github.com", "https://codeload.github.com/zvenson/dinghy/tar.gz/refs/tags/v0.6.1", "the base every firmware stands on"], ["gitee.com", "https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK", "three small files of the maker's SDK"]);
  if (existsSync(emu)) good.push("the emulated FM-1"); else need.push(["synthcoders.com", "https://synthcoders.com/emu/fm1_web.wasm", "the emulated FM-1, 4 MB, and what others made"]);
  need.push(["pypi.org", "https://pypi.org/simple/ziglang/", "only for other synths: the compiler for a twin"]);
  const closed = (await Promise.all(need.map(async (n) => { try { const r = await fetch(n[1], { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(15000) }); return r.status === 403 || r.status === 407 ? n : null; } catch { return n; } }))).filter(Boolean);
  if (process.platform === "win32") miss.push("Windows: work inside WSL (wsl --install)"); if (process.platform === "darwin" && !existsSync(tool)) miss.push("Mac: Docker has to be running, the compiler is a Linux program");
  for (const g of good) say(`Here:     ${g}`); for (const m of miss) say(`MISSING:  ${m}`); for (const c of closed) say(`CLOSED:   ${c[0]} cannot be reached from here (${c[2]})`);
  if (closed.length) say(`\nIn a cloud session the person opens the environment's settings, network access, and allows: ${closed.map((c) => c[0]).join(", ")}. If you have a tool that proposes this change, use it: then they only have to say yes. On a computer: a firewall or no network.`);
  say(miss.length || closed.length ? "" : "\nEverything is here."); if (miss.length || closed.some((c) => c[0] !== "pypi.org")) process.exitCode = 1;
}
/** One package with everything others need: the firmware, its source, pictures, what to press. Nothing leaves this computer. */
async function doShare() {
  const dir = rest[0] ?? ".", fw = firmware(dir), out = opt.out ?? path.join(dir, "share"), bad = [], read = (f) => existsSync(path.join(dir, f)) ? readFileSync(path.join(dir, f), "utf8") : "", c = read("controls.json") ? JSON.parse(read("controls.json")) : {}, name = c.name ?? "";
  const line = opt.line ?? "", by = opt.by ?? "", lic = ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING"].map(read).find(Boolean) ?? "";
  if (!name) bad.push("controls.json needs a name."); if (!c.start) bad.push("controls.json needs \"start\": what to press first."); if (!line) bad.push("--line \"what it is, in one sentence\" is missing."); if (!by) bad.push("--by \"name\" is missing: ask the person which name others should see. It need not be the real one."); if (!lic) bad.push("There is no LICENSE file.");
  if (bad.length) { for (const b of bad) say(`FIX:      ${b}`); process.exitCode = 1; return; }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), at = path.join(out, slug); rmSync(at, { recursive: true, force: true }); mkdirSync(path.join(at, "source"), { recursive: true });
  const m = await Machine.boot(fw.bytes); m.run(2500); const wake = m.screen(), { sound, log } = play(m, parse(rest.slice(1).join("\n") || (fw.twin ? "wait 1500" : "tap PLAY; wait 2000; keys C4 E4 G4 for 1200"))); if (m.halted) throw new Error("It crashes. Nothing to share yet.");
  const pics = [wake, ...log.filter((l) => l.v !== "wait").map((l) => l.screen)].slice(0, 5); for (const [i, fb] of pics.entries()) { const w = fb.w ?? 240, h = fb.h ?? 240, rgb = new Uint8Array(w * h * 3); for (let k = 0; k < w * h; k++) { rgb[3 * k] = (fb[k] >> 11) * 255 / 31; rgb[3 * k + 1] = (fb[k] >> 5 & 63) * 255 / 63; rgb[3 * k + 2] = (fb[k] & 31) * 255 / 31; } writeFileSync(path.join(at, `screen-${i + 1}.png`), png(w, h, rgb, 3)); }
  const p = m.panel([]); writeFileSync(path.join(at, "synth.png"), png(p.w, p.h, p.data, 4)); writeFileSync(path.join(at, "sound.wav"), wav(sound)); writeFileSync(path.join(at, `${slug}${path.extname(fw.file)}`), fw.bytes); writeFileSync(path.join(at, "controls.json"), JSON.stringify(c, null, 1));
  const skip = /(^|\/)(\.git|build|preview|share|node_modules|__pycache__|\.env[^/]*|sketches)(\/|$)|\.(fwsc|twin|pem|key)$|\.DS_Store$/, files = []; const walk = (d) => { for (const f of readdirSync(path.join(dir, d), { withFileTypes: true })) { const q = d ? `${d}/${f.name}` : f.name; if (skip.test(q)) continue; if (f.isDirectory()) walk(q); else if (f.isFile()) { files.push(q); mkdirSync(path.dirname(path.join(at, "source", q)), { recursive: true }); writeFileSync(path.join(at, "source", q), readFileSync(path.join(dir, q))); } } }; walk("");
  const secret = files.filter((f) => !/^(firmware\/(hal|src\/screen_mirror)|tools|assets)\/|^LICEN/.test(f)).filter((f) => statSync(path.join(dir, f)).size < 400000).flatMap((f) => { const t = readFileSync(path.join(dir, f), "utf8"), hit = /(ghp_|github_pat_|sk-[A-Za-z0-9]{16}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY)/.exec(t) ?? /\/(?:Users|home)\/(?!user\b|runner\b)[A-Za-z][\w.-]+/.exec(t) ?? /[\w.+-]+@(?:gmail|outlook|hotmail|icloud|gmx|web|yahoo|proton)[\w.]*/.exec(t); return hit ? [`${f}: ${hit[0].slice(0, 28)}`] : []; });
  writeFileSync(path.join(at, "share.json"), JSON.stringify({ format: "synthcoders-share/1", name, slug, device: fw.twin ? panelIn(fw.bytes).device : "m-vave/fm-1", line, start: c.start, by, license: /GNU GENERAL PUBLIC LICENSE\s+Version 3/.test(lic) ? "GPL-3.0" : lic.split("\n").find((l) => l.trim())?.trim().slice(0, 60), remixOf: opt.of, firmware: `${slug}${path.extname(fw.file)}`, sha256: createHash("sha256").update(fw.bytes).digest("hex"), screens: pics.map((_, i) => `screen-${i + 1}.png`) }, null, 1));
  const zip = path.join(out, `${slug}.zip`); rmSync(zip, { force: true }); const z = spawnSync("python3", ["-m", "zipfile", "-c", path.resolve(zip), slug], { cwd: out, encoding: "utf8" }); if (z.status) throw new Error(z.stderr);
  say(`Package:  ${zip} (${(statSync(zip).size / 1024).toFixed(0)} KB): the firmware, ${files.length} source files, ${pics.length} pictures, sound, controls.json, share.json`); say(`Public would be: "${name}" by ${by}. ${line} License ${JSON.parse(readFileSync(path.join(at, "share.json"), "utf8")).license}.`);
  for (const x of secret) say(`LOOK:     this would become public, and looks private: ${x}`); say("Nothing has been uploaded. Show the person the picture and these lines, and ask."); if (secret.length) process.exitCode = 1;
}
async function doOthers() {
  const all = await catalog(), stars = (f) => f.github?.stars ?? 0, words = rest.map((w) => w.toLowerCase());
  const one = words.length === 1 && (all.find((f) => f.slug === words[0]) ?? JSON.parse(readFileSync(path.join(CACHE, "catalog.json"), "utf8")).firmwares.find((f) => f.slug === words[0]));
  if (one && !one.install) { say(`${one.name}: ${one.description}\n${one.url}  license ${one.github?.license ?? "not stated"}${one.links?.manual ? `\nManual: ${one.links.manual}` : ""}\nIt cannot be played from here. Read how it gets onto the device and how it is built: the way in is what you need from it.`); return; }
  if (one) {
    const file = await fetchOne(one);
    say(`${one.name}: ${one.description}\n${one.url}  license ${one.github?.license ?? "not stated"}${one.links?.manual ? `\nManual: ${one.links.manual}` : ""}`);
    const known = loved()[one.slug], go = (steps) => `node ${path.relative(".", fileURLToPath(import.meta.url))} hand ${file} "${steps}" --out preview/${one.slug}`;
    if (known) { say(`\nPlay these one after the other, they show it at its best:`); for (const x of known.scenes) say(`\n${x.is}\n  ${go(x.do)}`); say(`\nThen go on by yourself. ${known.hands}`); }
    else say(`\nLook up how it is played${one.links?.manual ? " (manual)" : " (its page)"} before you judge it: silence often only means that nothing has been written into it yet.\n  ${go("wait 1500; tap PLAY; wait 4000; keys C4 for 900")}`);
    return;
  }
  const other = opt.device && opt.device !== "fm-1"; if (other && !all.length) { const every = JSON.parse(readFileSync(path.join(CACHE, "catalog.json"), "utf8")).firmwares, n = {}; for (const f of every) n[`${f.brand}/${f.device}`] = (n[`${f.brand}/${f.device}`] ?? 0) + 1; say(`Nothing known for "${opt.device}". These machines have something:\n${Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(", ")}`); return; }
  if (!words.length && !other) { say("Loved ones, with scenes that show how they are played:"); for (const [slug, x] of Object.entries(loved())) { const f = all.find((y) => y.slug === slug); if (f) say(`  ${slug.padEnd(16)} ${x.kind.padEnd(44)} ${f.description}`); } say("\nEverything, the best known first:"); }
  const hit = all.filter((f) => words.every((w) => `${f.name} ${f.category} ${f.description}`.toLowerCase().includes(w))).sort((a, b) => stars(b) - stars(a));
  if (!hit.length) { say(`Nothing with "${rest.join(" ")}". Kinds: ${[...new Set(all.map((f) => f.category))].join(", ")}`); return; }
  for (const f of hit.slice(0, Number(opt.count ?? 25))) say(`${String(stars(f)).padStart(5)}  ${f.slug.padEnd(20)} ${f.category.padEnd(12)} ${f.description}`);
  say(`\n${hit.length} of ${all.length}. Stars say how known something is, not how good. One of them: fm1.mjs others SLUG`);
}

const run = { hand: doHand, hear: doHear, shelf: doShelf, ready: doReady, share: doShare, live: doLive, heard: doHeard, let: doLet, versus: doVersus, others: doOthers, judge: doJudge, look: doLook, songs: doSongs, knobs: doKnobs, arc: doArc, load: doLoad, play: doPlay, tour: doTour, film: doFilm, page: doPage, check: doCheck, probe: async () => { const r = await doProbe(); say(); r.notes.forEach((n) => say(`Measured: ${n}`)); r.problems.forEach((n) => say(`FIX:      ${n}`)); } }[command];
if (!run) { say(HELP); process.exit(command && command !== "help" && command !== "--help" ? 1 : 0); }
try { await run(); } catch (e) { console.error(`fm1: ${e.message}`); if (process.env.DEBUG) console.error(e); process.exit(1); }
