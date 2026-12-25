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

/** A MIDI file somebody brings along -> an entry for songs.h. The tune is the part that looks most like one, or the one asked for. */
export function fromMidi(b, { part, name = "MY SONG", bars: max = 64 } = {}) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), id = (p) => String.fromCharCode(...b.subarray(p, p + 4));
  if (id(0) !== "MThd") throw new Error("This is not a MIDI file");
  const div = v.getUint16(12); if (div & 0x8000) throw new Error("This MIDI file counts in film frames, not in beats");
  const parts = new Map(), all = []; let p = 8 + v.getUint32(4), bpm = 0, sig = null, track = -1;
  while (p + 8 <= b.length) {
    const end = Math.min(b.length, p + 8 + v.getUint32(p + 4)); if (id(p) !== "MTrk") { p = end; continue; } p += 8; track++;
    const num = () => { let n = 0, c; do { c = b[p++]; n = n * 128 + (c & 127); } while (c & 128 && p < end); return n; }; let t = 0, run = 0, title = "";
    while (p < end) {
      t += num(); let s = b[p]; if (s & 128) p++; else s = run;
      if (s === 255) { const k = b[p++], n = num(); if (k === 3) title = Buffer.from(b.subarray(p, p + n)).toString("latin1").replace(/[^\x20-\x7e]/g, "").trim(); if (k === 81 && !bpm) bpm = Math.round(6e7 / (b[p] << 16 | b[p + 1] << 8 | b[p + 2])); if (k === 88 && !sig) sig = [b[p], 2 ** b[p + 1]]; p += n; continue; }
      if (s === 240 || s === 247) { p += num(); continue; }
      run = s; const kind = s >> 4, ch = s & 15, x = b[p++], y = kind === 12 || kind === 13 ? 0 : b[p++]; if ((kind !== 9 && kind !== 8) || ch === 9) continue;
      const key = `${track}/${ch}`, q = parts.get(key) ?? { key, get name() { return title; }, notes: [], open: new Map() }; parts.set(key, q);
      const was = q.open.get(x); if (was) { was.end = Math.max(t, was.on + 1); q.open.delete(x); }
      if (kind === 9 && y) { const n = { on: t, end: t + div / 4, note: x }; q.open.set(x, n); q.notes.push(n); all.push(n); }
    }
    p = end;
  }
  const list = [...parts.values()].filter((q) => q.notes.length > 7); if (!list.length) throw new Error("No part with a tune in this file");
  const top = (notes) => { const m = new Map(); for (const n of notes) { const at = Math.round(n.on * 4 / div); if ((m.get(at)?.note ?? 0) < n.note) m.set(at, { at, note: n.note, end: Math.max(at + 1, Math.round(n.end * 4 / div)) }); } return [...m.values()].sort((a, c) => a.at - c.at); };
  list.forEach((q, i) => { const l = q.line = top(q.notes), avg = l.reduce((a, n) => a + n.note, 0) / l.length; q.nr = i + 1; q.low = Math.min(...l.map((n) => n.note)); q.high = Math.max(...l.map((n) => n.note));
    q.score = (/melod|vocal|voice|lead|sing|gesang/i.test(q.name) ? 60 : 0) + 40 * l.length / q.notes.length + Math.min(avg, 74) - Math.max(0, q.high - q.low - 24) - (l.length < 24 ? 20 : 0) - Math.abs(Math.log2(l.length / Math.max(1, l.at(-1).at) * 5)) * 6; });
  const pick = part ? list[part - 1] : [...list].sort((a, c) => c.score - a.score)[0]; if (!pick) throw new Error(`There are ${list.length} parts`);
  const [top4, unit] = sig ?? [4, 4], bar = Math.round(top4 * 16 / unit), beat = unit === 8 && top4 % 3 === 0 ? 6 : 16 / unit, first = Math.floor(pick.line[0].at / bar) * bar;
  const line = pick.line.filter((n) => n.at < first + max * bar), used = line.map((n) => n.note), lo = Math.min(...used), hi = Math.max(...used); let move = 0; const notes = [];
  if (lo < 53 || hi > 79) move = [0, 12, -12, 24, -24, ...Array.from({ length: 40 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil((i + 1) / 2))].find((m) => lo + m >= 53 && hi + m <= 79) ?? 12 * Math.round((66 - (lo + hi) / 2) / 12);
  const fold = (n) => { n += move; while (n < 53) n += 12; while (n > 79) n -= 12; return n; };
  const total = Math.ceil((line.at(-1).at + 1 - first) / bar) * bar; let at = 0;
  line.forEach((n, i) => { const on = n.at - first, next = i + 1 < line.length ? line[i + 1].at - first : total, off = next - (n.end - first) >= 2 && i + 1 < line.length ? Math.max(on + 1, n.end - first) : next; if (on > at) notes.push([null, at, on]); notes.push([fold(n.note), on, off]); if (off < next) notes.push([null, off, next]); at = next; });
  const out = Array.from({ length: total / bar }, () => []); let oct = -1, len = -1;
  // a note over the bar line stops there and the rest is a pause: so the next touch is the next note, as in the original
  for (const [n, a, e] of notes) for (let x = a, one = true; x < e; one = false) { const k = Math.floor(x / bar), z = Math.min(e, (k + 1) * bar), g = one ? n : null; out[k].push((g === null ? "-" : NAME[g % 12] + (Math.floor(g / 12) - 1 !== oct ? (oct = Math.floor(g / 12) - 1) : "")) + (z - x !== len ? ":" + (len = z - x) : "")); x = z; }
  const chordAt = (a, z) => { const w = new Float64Array(12); let low = null; for (const n of all) { const s = Math.max(a, n.on * 4 / div - first), e = Math.min(z, n.end * 4 / div - first); if (e - s < 0.5) continue; w[(n.note + move + 120) % 12] += e - s; if (!low || n.note < low.note) low = n; }
    let best = ["-", 0]; const sum = w.reduce((q, r) => q + r, 0); if (!sum) return best; for (let r = 0; r < 12; r++) for (const [s, t] of [["", [0, 4, 7]], ["m", [0, 3, 7]], ["7", [0, 4, 7, 10]], ["o", [0, 3, 6]]]) { const inside = t.reduce((q, k) => q + w[(r + k) % 12], 0), v = (2 * inside - sum) / sum - (s === "7" ? 0.12 : s === "o" ? 0.15 : 0) - (w[r] ? 0 : 0.3) + ((low.note + move + 120) % 12 === r ? 0.25 : 0); if (v > best[1]) best = [NAME[r] + s, v]; } return best; };
  const chords = out.map((_, i) => { const a = i * bar, one = chordAt(a, a + bar); if (bar % (2 * beat)) return one[0]; const l = chordAt(a, a + bar / 2), r = chordAt(a + bar / 2, a + bar); return l[0] !== r[0] && (l[1] + r[1]) / 2 > one[1] + 0.25 ? `${l[0]},${r[0]}` : one[0]; });
  const rows = []; for (let i = 0; i < out.length; i += 8) rows.push(`     "${out.slice(i, i + 8).map((q) => q.join(" ") + " |").join(" ")}"`);
  return { text: `    {"${name.toUpperCase().replace(/["\\]/g, "").slice(0, 20)}", "from your own file", ${bpm || 100}, ${bar}, ${beat},\n${rows.join("\n")},\n     "${chords.join(" ")}"},`,
    parts: list.map((q) => ({ nr: q.nr, name: q.name, notes: q.notes.length, range: `${noteName(q.low)} to ${noteName(q.high)}`, used: q === pick })), move, folded: hi - lo > 26, cut: pick.line.at(-1).at >= first + max * bar };
}
