// Hin und zurück: jedes Lied aus kit/songs.h als MIDI-Datei mit Begleitspur schreiben, wieder einlesen, Noten vergleichen.
import { readFileSync } from "node:fs";
const kit = new URL("../../public/skills/synth-firmware/", import.meta.url), { readSongs, fromMidi } = await import(new URL("scripts/lib/songs.mjs", kit));
const songs = readSongs(readFileSync(new URL("kit/songs.h", kit), "utf8")); let bad = 0, same = 0, all = 0;
const vlq = (n) => { const o = [n & 127]; while ((n >>= 7)) o.unshift((n & 127) | 128); return o; }, u32 = (n) => [n >>> 24, n >> 16 & 255, n >> 8 & 255, n & 255];
const chunk = (id, d) => [...Buffer.from(id), ...u32(d.length), ...d], track = (ev) => { let at = 0; const o = []; for (const [t, ...b] of ev.sort((a, c) => a[0] - c[0] || (a[1] & 0x10) - (c[1] & 0x10))) { o.push(...vlq(t - at), ...b); at = t; } return chunk("MTrk", [...o, 0, 255, 47, 0]); };
for (const s of songs) {
  const T = 120, tune = [], band = [], us = Math.round(6e7 / s.bpm);
  tune.push([0, 255, 81, 3, us >> 16, us >> 8 & 255, us & 255], [0, 255, 88, 4, s.bar * (s.beat === 4 ? 1 : 2) / (s.beat === 4 ? 4 : 4), s.beat === 4 ? 2 : 3, 24, 8]);
  for (const n of s.notes) tune.push([n.at * T, 0x90, n.note, 90], [(n.at + n.len) * T - 10, 0x80, n.note, 0]);
  s.chords.forEach((c, i) => { const e = s.chords[i + 1]?.at ?? s.notes.at(-1).at + s.notes.at(-1).len; if (c.chord) for (const x of [36 + c.chord.bass, ...c.chord.tones.map((k) => 48 + k)]) band.push([c.at * T, 0x91, x, 60], [e * T - 10, 0x81, x, 0]); });
  const r = fromMidi(Uint8Array.from([...chunk("MThd", [0, 1, 0, 2, 480 >> 8, 480 & 255]), ...track(band), ...track(tune)]), { name: s.name }), back = readSongs(r.text)[0];
  const key = (q) => q.notes.map((n) => `${n.at}:${n.note}`).join(" "), ok = back && !back.problems.length && key(back) === key(s); if (!ok) { bad++; console.log("FAIL", s.name, back?.problems, r.text); }
  const word = (q, at) => q.chords.findLast((c) => c.at <= at)?.chord?.word?.replace(/\/.*/, ""); for (let at = 0; at < s.length; at += s.bar) { all++; if (word(s, at) === word(back, at)) same++; }
}
console.log(bad ? `${bad} falsch` : "alle Melodien gleich", `${same} von ${all} Takten mit demselben Akkord`);
process.exitCode = bad ? 1 : 0;
