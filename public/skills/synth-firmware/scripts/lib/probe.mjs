// The curious stranger: presses and turns everything, from exactly the same moment each time, once with and once
// without the touch. What differs is what the control does. What never differs is a dead control.
// The work is cut into independent parts, which run side by side in worker threads.
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { ALL_CONTROLS, BUTTONS, ENCODERS, KEYS, Machine, RATE, crowded } from "./machine.mjs";
import { parse, play } from "./take.mjs";
import { apart, colour, difference, loop, measure, mono, rms } from "./sound.mjs";

const KNOBS = Object.keys(ENCODERS), CHORD = ["c4", "e4", "g4"], WAKE = 2600;
export const LABEL = (id) => ({ oct_down: "OCT-", oct_up: "OCT+" })[id] ?? id.toUpperCase();
const pixels = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
// (a light that is fully on reads about 0.09: the rows take turns; a glowing one 0.004)
const lights = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 0.006);
const heard = (st) => rms(mono(st)) > 0.002;
const join = (parts) => { const all = new Float32Array(parts.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; } return all; };

// Every way to act takes exactly the same steps of time, so that the two takes can be laid over each other.
const act = (each) => (m) => { for (let i = 0; i < 6; i++) { each(m, i); m.run(2); } };
const nothing = act(() => {});
const touch = (id) => (m) => { act((x, i) => i || x.press(id))(m); return () => m.release(id); };
const turn = (id, n) => act((m) => { for (let k = 0; k < Math.abs(n) / 6; k++) m.turn(id, Math.sign(n)); });
const master = act((m, i) => i || m.turn("master", 250));
function tapAll(m, ...ids) { for (const id of ids) { m.press(id); m.run(80); m.release(id); m.run(450); } }

/** Plays the moment `state` again with that touch, looking at the screen several times. */
function moment(m, state, doing = nothing, ms = 600) {
  m.restore(state);
  const release = doing(m), screens = [], lit = [], parts = [];
  for (const d of [80, 100, 170, ms - 350]) {
    parts.push(m.run(d)); screens.push(m.screen()); lit.push(m.lights());
    if (screens.length === 1) release?.();
  }
  return { sound: join(parts), screens, lit };
}
/** What of `b` is an answer to the touch. A moving picture may drift by a frame when more is going on; that is none. */
function answer(a, b) {
  const moved = a.screens.map((s, i) => pixels(s, b.screens[i])), restless = Math.max(...a.screens.slice(1).map((s, i) => pixels(s, a.screens[i])));
  const screen = Math.max(...moved) > Math.max(14, restless * 0.6) || (restless < 40 && moved.filter((n) => n > 5).length >= 3);
  const sound = difference(a.sound, b.sound);
  return [screen && "screen", a.lit.some((l, i) => lights(l, b.lit[i])) && "lights", sound > 0.02 && "sound"].filter(Boolean);
}
function direction(before, after) {
  const a = measure(before), b = measure(after), out = [];
  if (!a.sounding) return b.sounding ? "makes a sound" : "changes";
  if (!b.sounding) return "silent";
  const l = b.loudness - a.loudness, r = b.brightness / Math.max(1, a.brightness);
  if (Math.abs(l) > 1.5) out.push(`${l > 0 ? "+" : ""}${l.toFixed(0)} dB`);
  if (r > 1.12 || r < 0.89) out.push(`${r > 1 ? "brighter" : "darker"} ${Math.round(a.brightness)}->${Math.round(b.brightness)} Hz`);
  if (Math.abs(b.width - a.width) > 0.12) out.push(b.width > a.width ? "wider" : "narrower");
  return out.join(", ") || "changes";
}

async function wake(pkg, options) { const m = await Machine.boot(pkg, options); m.run(WAKE); return m; }
/** The moments everything is tried in: untouched, with a chord held, and after PLAY if that starts something. */
function moments(m) {
  const idle = m.save(), all = { idle };
  for (const n of CHORD) m.press(n); m.run(350); all.notes = m.save();
  m.restore(idle); tapAll(m, "play"); const after = m.save(), on = heard(moment(m, after).sound) || heard(m.run(900));
  if (on && !heard(moment(m, idle).sound)) all.playing = after;
  return all;
}

// ---- the parts. Each boots its own synth and returns plain data.
const PARTS = {
  async start(pkg) {
    const m = await Machine.boot(pkg); let picture = 0;
    while (!picture && m.ms < 5000 && !m.halted) { m.run(50); const s = m.screen(); if (pixels(s, new Uint16Array(s.length).fill(s[0])) > 200) picture = m.ms; }
    if (m.halted) return { fatal: "The firmware crashes while it starts." };
    if (!picture) return { fatal: "No picture within 5 seconds of switching it on." };
    m.run(Math.max(200, WAKE - m.ms));
    const first = m.screen(), all = moments(m);
    return { boot: picture, first, playStarts: "playing" in all, selfPlaying: heard(moment(m, all.idle).sound) };
  },
  /** Everything set differently, switched off and on: does it still start, does anything stay? */
  async again(pkg) {
    const m = await wake(pkg); for (const k of ["presets", "knob1", "knob2", "knob3", "knob4"]) { m.turn(k, k === "presets" ? 1 : 9); m.run(150); }
    tapAll(m, "save"); m.run(4500); for (let i = 0; i < 2; i++) { tapAll(m, "play"); m.run(3500); }       // (some save only when PLAY stops)
    const kept = m.power(); m.run(2500); if (m.halted) return { halted: true, kept };
    const calm = m.save(); let sounds = false; for (const n of ["c4", "w1", "w5", "b1", "play"]) { m.restore(calm); m.press(n); sounds ||= heard(m.run(700)); }
    return { kept, sounds };
  },
  async otherChip(pkg) { return (await wake(pkg, { chip: "uc25hq80" })).halted; },
  async keys(pkg, ids) {
    const m = await wake(pkg), idle = m.save(), calm = moment(m, idle, nothing, 450);
    return ids.map((id) => {
      const s = moment(m, idle, touch(id), 450).sound; let i = 0;
      while (i < s.length && Math.abs(s[i] - (calm.sound[i] ?? 0)) < 0.002) i++;
      return { id, silent: i >= s.length, ms: 12 + (i / 2 / RATE) * 1000 };
    });
  },
  async controls(pkg, ids) {
    const m = await wake(pkg), all = moments(m), calm = {};
    for (const [k, s] of Object.entries(all)) calm[k] = moment(m, s);
    return ids.map((id) => {
      const row = { id, does: {} }, knob = KNOBS.includes(id), acts = id === "master" ? [master] : knob ? [turn(id, 6), turn(id, -6)] : [touch(id)];
      for (const [name, state] of Object.entries(all)) {
        let best = [];
        acts.forEach((doing, i) => {
          const r = moment(m, state, doing), d = answer(calm[name], r);
          if (d.includes("sound") && !row.how) row.how = (knob ? (i ? "left: " : "right: ") : "") + direction(calm[name].sound, r.sound);
          if (d.length > best.length) best = d;
        });
        row.does[name] = best;
      }
      row.dead = Object.values(row.does).every((d) => !d.length);
      if (row.dead && BUTTONS.includes(id)) for (const [name, state] of Object.entries(all)) {      // perhaps it wants to be held, alone or together with keys
        const hold = (keys) => (x) => { x.press(id); x.run(250); for (const k of keys) x.press(k); }, wait = (keys) => (x) => { x.run(250); for (const k of keys) x.press(k); };
        for (const keys of [[], ["w1"], ["w5", "b2"]]) { const d = answer(moment(m, state, wait(keys), 900), moment(m, state, hold(keys), 900)); if (d.length) { row.dead = false; row.does[name] = d; row.how = "while it is held"; break; } }
        if (!row.dead) break;
      }
      return row;
    });
  },
  /** How far a knob can be turned before the music is lost. */
  async extremes(pkg, ids) {
    const m = await wake(pkg), all = moments(m), out = [];
    const base = heard(moment(m, all.notes).sound) ? all.notes : all.playing;
    if (!base) return out;
    const a = measure(moment(m, base, nothing, 900).sound);
    const alike = (x, y, d) => x.sounding && y.sounding && d < 1.5 && Math.abs(x.loudness - y.loudness) < 2 && Math.abs(x.width - y.width) < 0.1;
    for (const id of ids) { const ends = []; for (const n of [60, -60]) {
      const take = moment(m, base, turn(id, n), 900).sound, b = measure(take), where = `${LABEL(id)} all the way ${n > 0 ? "right" : "left"}`;
      if (!b.sounding) out.push({ note: `${where} leaves silence.` });
      else if (b.loudness - a.loudness > 9) out.push({ note: `${where} is ${(b.loudness - a.loudness).toFixed(0)} dB louder.` });
      if (b.clipped > 1) out.push({ problem: `${where} makes the sound clip.` });
      ends.push({ ...b, colour: colour(mono(take)) });
    }
      const [hi, lo] = ends, d = apart(hi.colour, lo.colour);
      if (/^knob/.test(id) && alike(hi, lo, d)) {                      // (drums are over at once: with a beat running it may well be heard)
        const [r, l] = base === all.notes && all.playing ? [60, -60].map((n) => { const st = moment(m, all.playing, turn(id, n), 4200).sound; return { ...measure(st), colour: colour(mono(st)) }; }) : [];
        if (!r || alike(r, l, apart(r.colour, l.colour))) out.push({ weak: id });
      }
    }
    return out;
  },
  /** Is it music? Sixteen seconds after PLAY: does anything ever change, and does the picture take part? */
  async music(pkg) {
    const m = await wake(pkg), first = m.screen(); let black = 0;
    for (const p of first) if ((p >> 11) * 2 + ((p >> 5) & 63) * 2.3 + (p & 31) < 16) black++;
    const out = { black: black / first.length }; tapAll(m, "play"); m.run(1000);
    const parts = []; let last = m.screen(), moved = 0;
    for (let i = 0; i < 16; i++) { parts.push(m.run(1000)); const s = m.screen(); moved += pixels(s, last); last = s; }
    const sound = join(parts); if (!heard(sound)) return out;
    const { small, air, width, loudness, bands } = measure(sound);
    return { ...out, moved: moved / 16, bass: bands[0], small, air, width, loudness, ...loop(mono(sound)) };
  },
  /** The first eight sounds of PRESETS with the same chord. */
  async presets(pkg) {
    const m = await wake(pkg), list = [];
    for (let i = 0; i < 8; i++) {
      const here = m.save(); for (const n of CHORD) m.press(n); const st = join([m.run(900), (CHORD.forEach((n) => m.release(n)), m.run(500))]), r = measure(st);
      list.push({ loudness: r.loudness, sounding: r.sounding, colour: colour(mono(st)), sound: st }); m.restore(here); m.turn("presets", 1); m.run(700);
    }
    return list.map((p, i) => ({ loudness: p.loudness, sounding: p.sounding, step: i && p.sounding && list[i - 1].sounding ? { apart: apart(p.colour, list[i - 1].colour), level: Math.abs(p.loudness - list[i - 1].loudness), same: difference(p.sound, list[i - 1].sound) < 0.02 } : null }));
  },
  /** The page behind a button, its knobs, and the way back. */
  async pages(pkg, ids) {
    const m = await wake(pkg), idle = m.save(), before = moment(m, idle), home = before.screens.at(-1), sounds = heard(before.sound); m.restore(idle); tapAll(m, "home");
    const homes = [home, m.screen()]; for (let i = 0; i < 6; i++) { m.run(450); homes.push(m.screen()); }                 // (a hint like "press PLAY" may be gone after the first touch)
    const near = (s, list) => Math.min(...list.map((h) => pixels(s, h))), lives = Math.max(...homes.slice(1).map((h, i) => near(h, homes.filter((_, k) => k !== i + 1))));
    const away = (s) => near(s, homes) > Math.max(2500, lives * 1.4);                                                // (a picture that is always moving is no other page)
    return ids.map((id) => {
      m.restore(idle); tapAll(m, id); m.lights(); const st = m.run(90);        // (lights are the average since they were last read)
      const screen = m.screen(), lamps = m.lights(), lit = BUTTONS.filter((_, i) => lamps[i] > 0.045); let weak = BUTTONS.filter((_, i) => lamps[i] > 0.007 && lamps[i] <= 0.045);
      for (let i = 0; i < 4 && weak.length; i++) { m.run(60); const l = m.lights(); weak = weak.filter((b) => { const v = l[BUTTONS.indexOf(b)]; return v > 0.007 && v <= 0.045; }); }     // (a light that blinks with the beat is on or off for longer than that)
      const page = { id, screen, lit, weak, bad: crowded(m.said()) };
      if (!away(screen) || id === "play" || id === "home" || (!sounds && (heard(st) || heard(m.run(600))))) return page;    // what starts the music is no page
      const here = m.save(); m.run(2600); if (!away(m.screen())) return page;                    // a note on the screen that goes away again is no page either
      m.restore(here);
      for (const n of CHORD) m.press(n); m.run(300);
      const held = m.save(), calm = moment(m, held, nothing, 420);
      page.knobs = Object.fromEntries(KNOBS.map((k) => [k, [...new Set([6, -6].flatMap((n) => answer(calm, moment(m, held, turn(k, n), 420))))]]));
      m.restore(here); tapAll(m, "home"); page.home = !away(m.screen());
      m.restore(here); tapAll(m, id); const twice = m.screen(); page.again = !away(twice); page.next = !page.again && pixels(twice, screen) > 1500;
      return page;
    });
  },
  /** Hands of a child: anything, fast. It has to survive, answer afterwards, and fall silent again. */
  async wild(pkg, seed) {
    const m = await wake(pkg), all = [...BUTTONS, ...KEYS.map((k) => k.id)], down = new Set();
    const rnd = (n) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
    for (let i = 0; i < 260 && !m.halted; i++) {
      if (rnd(4) === 0) { const k = KNOBS[rnd(KNOBS.length)], n = rnd(2) ? 1 : -1; for (let j = rnd(12); j >= 0; j--) m.turn(k, n); }
      else { const b = all[rnd(all.length)]; if (down.has(b)) { m.release(b); down.delete(b); } else if (down.size < 7) { m.press(b); down.add(b); } }
      m.run(20 + rnd(90));
    }
    for (const b of down) m.release(b);
    if (m.halted) return { problem: "It crashes when everything is pressed wildly." };
    const loud = measure(m.run(1200)), screen = m.screen(), s = m.save(), calm = moment(m, s);
    if (loud.clipped > 2) return { screen, problem: `After wild playing the sound clips (${loud.clipped.toFixed(0)} ms in a second).` };
    if (!["c4", "f4", "a4", "home", "play"].some((k) => answer(calm, moment(m, s, touch(k))).length)) return { screen, problem: "After wild playing it no longer answers." };
    m.restore(s); m.run(8000);
    if (!heard(m.run(400))) return { screen };
    const later = m.save();                                    // it may play on purpose: then PLAY has to end it
    for (const b of [["play"], ["play", "play"], ["home", "play"], ["rec", "play"]]) { m.restore(later); tapAll(m, ...b); m.run(7000); if (!heard(m.run(400))) return { screen }; }
    return { screen, problem: "After wild playing and letting go of everything the sound never ends, not even with PLAY. Hanging notes?" };
  },
  /** Does the busiest moment play without gaps at this clock? */
  async clean(pkg, { mhz, busy }) {
    const m = await wake(pkg, { mhz });
    if (busy) { const was = m.starved; play(m, parse(busy)); return m.starved === was; }
    tapAll(m, "play"); for (const n of ["f3", "a3", "c4", "e4", "g4", "b4", "d5", "g5"]) m.press(n);
    m.run(300); const before = m.starved; m.run(1200);
    return m.starved === before;
  },
};

if (!isMainThread && workerData?.probe) parentPort.on("message", async ({ n, part, arg }) => {
  try { parentPort.postMessage({ n, value: await PARTS[part](workerData.pkg, arg) }); } catch (e) { parentPort.postMessage({ n, error: e.message }); }
});
/** Runs [part, arg] jobs side by side and returns their results in order. */
async function together(pkg, jobs) {
  const count = Math.max(1, Math.min(jobs.length, Math.floor(os.availableParallelism?.() ?? os.cpus().length) - 1 || 1, 8)), out = []; let next = 0;
  await Promise.all(Array.from({ length: count }, () => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { probe: true, pkg } });
    const more = () => { if (next >= jobs.length) { w.terminate(); ok(); return; } const n = next++; w.postMessage({ n, part: jobs[n][0], arg: jobs[n][1] }); };
    w.on("message", ({ n, value, error }) => { if (error) { w.terminate(); no(new Error(error)); } else { out[n] = value; more(); } });
    w.on("error", no); more();
  })));
  return out;
}
const split = (list, n) => Array.from({ length: n }, (_, i) => list.filter((_, k) => k % n === i)).filter((l) => l.length);

/** full: also the processor's room and the other flash chip (for `check`). */
export async function probe(pkg, { full = false, busy } = {}) {
  const speeds = full ? [80, 120, 160, 200, 240] : [], ids = [...BUTTONS, ...KNOBS, "master"];
  const jobs = [["start"], ["wild", 7], ["wild", 99], ...split(KEYS.map((k) => k.id), 2).map((l) => ["keys", l]), ...split(ids, 4).map((l) => ["controls", l]),
    ...split(KNOBS, 2).map((l) => ["extremes", l]), ...split(BUTTONS, 5).map((l) => ["pages", l]), ...speeds.map((s) => ["clean", { mhz: s, busy }]), ...(full ? [["otherChip"], ["again"], ["music"], ["presets"]] : [])];
  const done = await together(pkg, jobs), get = (part) => done.filter((_, i) => jobs[i][0] === part), start = get("start")[0];
  const out = { ...start, problems: [], notes: [], rows: [], pages: [] }, problem = (s) => out.problems.push(s), note = (s) => out.notes.push(s);
  if (start.fatal) { problem(start.fatal); return out; }
  if (start.boot > 1500) note(`The first picture takes ${(start.boot / 1000).toFixed(1)} s.`);

  const keys = get("keys").flat(), silent = keys.filter((k) => k.silent), quick = keys.filter((k) => !k.silent).map((k) => k.ms).sort((a, b) => a - b);
  out.latency = quick[quick.length >> 1];
  if (silent.length === 27) note("Right after switching it on, no key makes a sound.");
  else if (silent.length) note(`Right after switching it on these keys are silent: ${silent.map((k) => k.id).join(" ")}.`);
  if (out.latency > 35) note(`A key needs ${out.latency.toFixed(0)} ms to sound.`);

  const rows = get("controls").flat(); out.rows = ids.map((id) => rows.find((r) => r.id === id));
  const pages = get("pages").flat(), leads = pages.some((p) => p.home);            // HOME on the first screen may do nothing, if it leads back there
  if (leads) for (const r of out.rows) if (r.id === "home" && r.dead) { r.dead = false; r.how = "leads back to the first screen"; }
  const dead = out.rows.filter((r) => r.dead && r.id !== "master").map((r) => LABEL(r.id));
  if (dead.length) note(`Without an answer: ${dead.join(", ")}.`);
  if (out.rows.at(-1).dead) problem("The MASTER volume knob does nothing.");
  const extremes = get("extremes").flat(), faint = extremes.filter((e) => e.weak && !out.rows.find((r) => r.id === e.weak)?.dead).map((e) => LABEL(e.weak));
  for (const e of extremes) if (e.problem) problem(e.problem); else if (e.note) note(e.note);
  if (faint.length) note(`${faint.join(", ")}: from one end to the other hardly any difference in the sound, neither with a held chord nor after PLAY. Right for one that changes time, or what comes later: try it with hand.`);

  out.pages = BUTTONS.map((id) => pages.find((p) => p.id === id));
  for (const p of out.pages.filter((x) => x.knobs)) {
    const idle = ["knob1", "knob2", "knob3", "knob4"].filter((k) => !p.knobs[k].length);
    if (idle.length && p.id !== "glo") note(`On the page of ${LABEL(p.id)}, ${idle.map(LABEL).join(", ")} ${idle.length > 1 ? "do" : "does"} nothing.`);
    if (!p.home && p.next) note(`${LABEL(p.id)} brings a new picture with every press.`);
    else if (!p.home && !p.again) note(`After ${LABEL(p.id)}, neither HOME nor ${LABEL(p.id)} again leads back to the first screen.`);
    else if (!p.home) note(`HOME does not lead back from the page of ${LABEL(p.id)}.`);
  }
  for (const b of new Set(out.pages.flatMap((p) => p.bad))) note(`On the screen, ${b}.`);
  const weak = [...new Set(out.pages.flatMap((p) => p.weak))];
  if (weak.length) note(`The lights of ${weak.map(LABEL).join(", ")} are on only part of the time, so they look dim or flicker. (Set each light once per loop.)`);
  const wild = get("wild"); out.wild = wild.map((w) => w.screen).filter(Boolean);
  for (const w of new Set(wild.map((x) => x.problem).filter(Boolean))) problem(w);
  if (full) {
    const clean = get("clean"), ok = speeds.filter((_, i) => clean.slice(i).every(Boolean));
    out.mhz = ok[0] ?? Infinity;
    const [music] = get("music"), [sounds] = get("presets"), levels = sounds.filter((p) => p.sounding).map((p) => p.loudness).sort((a, b) => a - b);
    if (music.change < 1.45) note(`After PLAY the same ${music.seconds.toFixed(1)} seconds go round and round; in sixteen seconds nothing new happens.`);
    if (music.small < -10) note(`On a small speaker (the FM-1's own, a phone) the music loses ${Math.round(-music.small)} dB and sounds thin: ${music.bass} % of its energy lies under 120 Hz.`);
    if (music.air < 1.2 && music.bass > 30) note(`Only ${music.air.toFixed(1)} % of the music's energy lies above 2 kHz.`);
    if (music.width < 0.12) note("The music sits almost entirely in the middle.");
    if (music.loudness < -27) note(`The music is quiet (${music.loudness.toFixed(0)} dB). -20 to -14 is what other instruments do.`);
    if (music.moved !== undefined && music.moved < 60) note("The picture hardly moves while the music plays.");
    if (music.black > 0.7) note(`${Math.round(music.black * 100)} % of the first picture is black.`);
    const twins = out.rows.find((r) => r.id === "presets")?.dead ? [] : sounds.flatMap((p, i) => (p.step && !p.step.same && p.step.apart < 1.5 && p.step.level < 3 ? [`${i} and ${i + 1}`] : []));
    if (twins.length > 1) note(`Neighbouring PRESETS that sound almost alike with a held chord: ${twins.join(", ")}.`);
    if (levels.length > 2 && levels.at(-1) - levels[0] > 7) note(`PRESETS differ by ${(levels.at(-1) - levels[0]).toFixed(0)} dB in loudness.`);
    out.music = music; out.sounds = sounds;
    const [again] = get("again");
    if (again.halted) problem("With other settings saved, switched off and on again, it crashes. Check every saved value before using it.");
    else if (!again.sounds) problem("With other settings saved, switched off and on again, it stays silent.");
    else if (!again.kept && out.rows.some((r) => /knob|select|presets|algorithm/.test(r.id) && !r.dead)) note("After switching off and on everything is as on the first day: sound, tempo and knobs are not kept (fm1_flash_write, a few seconds after the last change).");
    if (get("otherChip")[0]) problem("It crashes on FM-1s with the other flash chip (UC25HQ80).");
    if (out.mhz > 200) problem(`The sound breaks up in the busiest moment (${busy ? "your steps" : "PLAY running, 8 keys held"}): too much work for the processor. Fewer voices or cheaper effects.`);
    else if (out.mhz > 160) note("Little room: in the busiest moment more than two thirds of the processor are in use.");
  }
  return out;
}

/** What controls.json says against what the synth does. */
export function compareControls(json, result) {
  const bad = [], listed = new Set();
  if (json.format !== "synthcoders-controls/1") bad.push('controls.json: "format" has to be "synthcoders-controls/1".');
  if (!json.start) bad.push('controls.json: "start" is missing, one sentence on what to press first.');
  if (!Array.isArray(json.pages) || !json.pages.length) return [...bad, 'controls.json: "pages" is missing.'];
  for (const p of json.pages) for (const c of p.controls ?? []) {
    const where = `controls.json, page ${p.id}, ${(c.ids ?? []).join(" ")}`;
    for (const i of c.ids ?? []) { if (!ALL_CONTROLS.includes(i)) bad.push(`${where}: unknown control "${i}".`); listed.add(i); }
    if (!c.label || c.label.length > 10) bad.push(`${where}: the label needs 1 to 10 characters (it is "${c.label ?? ""}").`);
    if (!c.does) bad.push(`${where}: "does" is missing.`);
  }
  if (!result?.rows.length) return bad;
  const missing = result.rows.filter((r) => !r.dead && r.id !== "master" && !listed.has(r.id)).map((r) => r.id);
  if (missing.length) bad.push(`These do something but are not in controls.json: ${missing.join(" ")}.`);
  const first = new Set((json.pages[0].controls ?? []).flatMap((c) => c.ids)), untrue = result.rows.filter((r) => r.dead && first.has(r.id)).map((r) => r.id);
  if (untrue.length) bad.push(`controls.json promises these on the first page, but nothing happens: ${untrue.join(" ")}.`);
  return bad;
}
