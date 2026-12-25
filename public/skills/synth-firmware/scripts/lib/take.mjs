// A take: a few lines that play the synth the way hands do, one step after the other.
//
//   tap PLAY                 press and let go (add "x3" to do it three times)
//   keys C4 E4 G4 for 800    hold these keys for 800 ms, then 150 ms nothing (tap: 80 down, 260 nothing). Exact: hold C4; wait 100; release C4
//   play C4 D4 G4 every 250  one key after the other
//   turn KNOB1 +12           twelve clicks to the right, as fast as a hand does it
//   hold FX / release FX     for combinations; keys too, several at once: hold C4 E4. In time: hold C3; wait 1500; shot held; release C3
//   set CUTOFF 700           a knob or fader with an end, 0 to 1023 (only on a twin of another synth)
//   wait 500 · master 600 (0..1023) · midi 90 3C 64
//   tempo 120                from here on lengths may be in beats: keys C3 for 2b, play C4 E4 every 0.5b, wait 4b
//   beat 16                  wait until the 16th beat after the last tap on PLAY: what follows lands in time
//   power                    off and on again: only what the firmware has saved is still there (give it 5 s to save before)
//   shot name                keep the screen as it is now, or as it was while the keys of the step before were down.
//                            Every step keeps one anyway; as soon as there is a shot, the sheet shows only those
//
// Lines end with a new line or ";". Everything after # is a note.
import { ALL_CONTROLS, RATE, control } from "./machine.mjs";

export function parse(text) {
  const steps = []; let tempo = 120;
  for (const raw of text.split(/[\n;]/)) {
    const line = raw.replace(/(^|\s)#\s.*$/, "").replace(/^\s*#.*$/, "").trim();
    if (!line) continue;
    const [verb, ...rest] = line.split(/\s+/), v = verb.toLowerCase(), number = (s, what) => {
      const n = /^[\d.]+b$/i.test(s) ? parseFloat(s) * 60000 / tempo : Number(s); if (s === undefined || !Number.isFinite(n)) throw new Error(`"${line}": ${what} is missing or no number`); return n;
    };
    const until = (word) => { const i = rest.findIndex((x) => x.toLowerCase() === word); return i < 0 ? [rest, undefined] : [rest.slice(0, i), number(rest[i + 1], `the time after "${word}"`)]; };
    const s = { v, line };
    if (v === "tap") { s.times = /^x\d+$/i.test(rest.at(-1)) ? Number(rest.pop().slice(1)) : 1; s.names = rest; }
    else if (v === "keys") [s.names, s.ms = 600] = until("for");
    else if (v === "play") [s.names, s.ms = 250] = until("every");
    else if (v === "hold" || v === "release") s.names = rest;
    else if (v === "turn") { s.names = rest.slice(0, 1); s.n = number(rest[1], "the number of clicks"); }
    else if (v === "set") { s.names = rest.slice(0, 1); s.n = number(rest[1], "the position (0..1023)"); }
    else if (v === "wait") s.ms = number(rest[0], "the time in ms");
    else if (v === "tempo") tempo = number(rest[0], "the beats per minute");
    else if (v === "beat") s.at = number(rest[0], "the beat") * 60000 / tempo;
    else if (v === "master") s.n = number(rest[0], "the position (0..1023)");
    else if (v === "midi") s.bytes = rest.map((h) => parseInt(h, 16));
    else if (v === "power") ;
    else if (v === "shot") s.name = rest.join(" ");
    else throw new Error(`"${line}": unknown step. Use tap, keys, play, turn, hold, release, wait, tempo, beat, master, midi, power or shot.`);
    if (s.names && !s.names.length) throw new Error(`"${line}": which control? ${ALL_CONTROLS.join(" ")}`);
    s.names?.forEach(control);
    steps.push(s);
  }
  return steps;
}

/** Plays the steps. Returns the sound, and per step its start, release and end in samples with the screen and lights. */
export function play(machine, steps, { slice = Infinity, onSlice } = {}) {
  const parts = [], log = [], held = new Set(); let at = 0, started = 0;
  const run = (ms) => {
    while (ms > 0.01) { const d = Math.min(ms, slice), a = machine.run(d); parts.push(a); at += a.length / 2; ms -= d; onSlice?.(machine, [...held], a); }
  };
  const down = (n) => { machine.press(n); held.add(n); }, up = (n) => { machine.release(n); held.delete(n); };
  for (const s of steps) {
    const from = at; let off, screen;
    if (s.v === "tap" && s.names.some((n) => /^play$/i.test(n))) started = at;
    if (s.v === "tap") for (let i = 0; i < s.times; i++) { s.names.forEach(down); run(80); off ??= at; s.names.forEach(up); run(s.times > 1 ? 120 : 260); }
    else if (s.v === "keys") { s.names.forEach(down); run(s.ms); off = at; screen = machine.screen(); s.names.forEach(up); run(150); }
    else if (s.v === "play") for (const n of s.names) { down(n); run(s.ms * 0.7); off ??= at; up(n); run(s.ms * 0.3); }
    else if (s.v === "hold") { s.names.forEach(down); run(120); }
    else if (s.v === "release") { s.names.forEach(up); run(120); }
    else if (s.v === "turn") { for (let i = 0; i < Math.abs(s.n); i++) { machine.turn(s.names[0], Math.sign(s.n)); run(14); } run(160); }
    else if (s.v === "set") { if (!machine.set) throw new Error(`"${s.line}": the knobs of the FM-1 have no end, use turn`); machine.set(s.names[0], s.n); run(60); }
    else if (s.v === "master") { machine.turn("master", s.n); run(60); }
    else if (s.v === "midi") { machine.midi(s.bytes); run(5); }
    else if (s.v === "wait") run(s.ms);
    else if (s.v === "power") { held.clear(); machine.power(); run(2500); }
    else if (s.v === "beat") run(Math.max(0, s.at - (at - started) * 1000 / RATE));
    log.push({ line: s.line, v: s.v, name: s.name, names: s.names, from, off: off ?? at, to: at, screen: screen ?? (s.v === "shot" && log.at(-1)?.v === "keys" ? log.at(-1).screen : machine.screen()), lights: machine.lights() });
    if (machine.halted) break;
  }
  const sound = new Float32Array(at * 2); let p = 0;
  for (const a of parts) { sound.set(a, p); p += a.length; }
  return { sound, log };
}
export const seconds = (s) => (s / RATE).toFixed(2);
