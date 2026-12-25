// Reads the tunes of kit/songs.h (or a project's own) the way kit/song.h does, counts every bar and looks for wrong notes.
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, NAME = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const pc = (s) => (LETTER[s[0]] + (s[1] === "#" ? 1 : s[1] === "b" ? 11 : 0)) % 12;
export const noteName = (n) => NAME[n % 12] + (Math.floor(n / 12) - 1);

function chord(word) {
  if (word === "-") return null;
  const m = /^([A-G][#b]?)(m|o|4|5)?(7|M)?(?:\/([A-G][#b]?))?$/.exec(word);
  if (!m) throw new Error(`chord "${word}" is not understood`);
  const third = { m: 3, o: 3, 4: 5 }[m[2]] ?? 4, tones = m[2] === "5" ? [0, 7] : [0, third, m[2] === "o" ? 6 : 7]; if (m[3]) tones.push(m[3] === "7" ? 10 : 11);
  return { word, root: pc(m[1]), bass: pc(m[4] ?? m[1]), tones: tones.map((t) => (pc(m[1]) + t) % 12) };
}
/** All songs in the text of a C file. Lengths and places in sixteenths. */
export function readSongs(source) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, ""), out = [], row = /\{\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,((?:\s*"[^"]*")+)\s*,((?:\s*"[^"]*")+)\s*\}/g;
  const join = (s) => [...s.matchAll(/"([^"]*)"/g)].map((m) => m[1]).join("");
  for (const m of text.matchAll(row)) {
    const song = { name: m[1], by: m[2], bpm: +m[3], bar: +m[4], beat: +m[5], notes: [], chords: [], problems: [], hints: [] }, bad = (s) => song.problems.push(s);
    let at = 0, len = 4, oct = 4; const bars = join(m[6]).split("|").map((s) => s.trim()); if (!bars.at(-1)) bars.pop();
    const sizes = bars.map((bar, i) => { let sum = 0; for (const w of bar.replace(/([A-G-][#b]?\d?(?::\d+)?)(?=[A-G-])/g, "$1 ").split(/\s+/).filter(Boolean)) {
      const t = /^(-|[A-G][#b]?)(\d)?(?::(\d+))?$/.exec(w); if (!t) { bad(`bar ${i + 1}: "${w}" is not understood`); continue; }
      if (t[2]) oct = +t[2]; if (t[3]) len = +t[3];
      if (t[1] !== "-") song.notes.push({ at, len, note: pc(t[1]) + 12 * (oct + 1), bar: i + 1 }); at += len; sum += len; } return sum; });
    song.pickup = sizes[0] < song.bar ? sizes[0] : 0; song.length = at;
    sizes.forEach((n, i) => { if (n !== song.bar && !(i === 0 && n < song.bar) && !(i === sizes.length - 1 && n === song.bar - song.pickup)) bad(`bar ${i + 1} has ${n} sixteenths instead of ${song.bar}: ${bars[i]}`); });
    const shift = song.pickup ? song.bar - song.pickup : 0; for (const n of song.notes) n.at += shift;
    const words = join(m[7]).trim().split(/\s+/), full = sizes.length - (song.pickup ? 1 : 0); let from = song.pickup ? song.bar : 0;
    if (words.length !== full) bad(`${words.length} bars of chords for ${full} full bars of tune`);
    for (const w of words) { const parts = w.split(","); parts.forEach((c, i) => { try { song.chords.push({ at: from + Math.floor(song.bar * i / parts.length), chord: chord(c) }); } catch (e) { bad(e.message); } }); from += song.bar; }
    for (const n of song.notes) {
      if (n.note < 53 || n.note > 79) bad(`bar ${n.bar}: ${noteName(n.note)} has no key (F3 to G5): move the whole song`);
      const c = song.chords.findLast((x) => x.at <= n.at)?.chord; n.chord = c?.word;
      if (c && n.at % song.beat === 0 && n.len >= song.beat && c.tones.some((t) => [1, 11].includes((n.note - t + 12) % 12)) && !c.tones.includes(n.note % 12)) song.hints.push(`bar ${n.bar}: ${noteName(n.note)} is long and rubs against ${c.word}`);
    }
    out.push(song);
  }
  return out;
}
/** The tune with its chords as a plain, quiet sound: only to compare it with the one in your head (or to give it to the person). */
export function sing(song, RATE = 44100) {
  const six = 15 / song.bpm, last = song.notes.at(-1), all = new Float32Array(2 * Math.ceil(RATE * ((last.at + last.len) * six + 1)));
  const tone = (note, from, sec, level) => { const f = 440 * 2 ** ((note - 69) / 12), a = Math.floor(from * RATE), n = Math.floor((sec + 0.15) * RATE); for (let i = 0; i < n && 2 * (a + i) < all.length; i++) { const t = i / RATE, e = Math.min(1, t * 200) * Math.exp(-t * 2) * Math.min(1, Math.max(0, (sec + 0.15 - t) * 12)), v = level * e * (Math.sin(6.2832 * f * t) + 0.3 * Math.sin(12.566 * f * t)); all[2 * (a + i)] += v; all[2 * (a + i) + 1] += v; } };
  for (const n of song.notes) tone(n.note, n.at * six, n.len * six * 0.95, 0.3);
  song.chords.forEach((c, i) => { const to = song.chords[i + 1]?.at ?? last.at + last.len; for (let t = c.at; c.chord && t < to; t += song.beat * 2) for (const x of [36 + c.chord.bass, ...c.chord.tones.map((k) => 52 + (k + 8) % 12)]) tone(x, t * six, Math.min(to - t, song.beat * 2) * six, 0.07); });
  return all;
}
