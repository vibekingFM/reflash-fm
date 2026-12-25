// For music that runs: what each knob does to it from one end to the other, and where a stretch of it is going.
import { RATE } from "./machine.mjs";
import { Picture } from "./picture.mjs";
import { apart, colour, measure, mono, rms, spectrum } from "./sound.mjs";

const db = (v) => (v > 1e-7 ? 20 * Math.log10(v) : -140), GREY = [150, 156, 164], YELLOW = [255, 214, 90];
const heat = (t) => [255 * Math.min(1, t * 1.7), 255 * Math.min(1, Math.max(0, t * 1.7 - 0.55)), 255 * Math.min(1, t < 0.4 ? t * 1.3 : Math.max(0.52 - (t - 0.4) * 1.6, (t - 0.8) * 4, 0))];
function map(p, m, x0, y0, w, h, lo = 30, hi = 16000, N = 2048) {
  for (let i = 0; i < w; i++) {
    const s = spectrum(m, Math.max(0, Math.floor((i / w) * m.length) - N / 2), N);
    for (let j = 0; j < h; j++) { const f = (k) => (lo * (hi / lo) ** (1 - k / h) * N) / RATE, a = Math.floor(f(j + 1)), b = Math.max(a + 1, Math.ceil(f(j))); let v = 0; for (let k = a; k < b; k++) v = Math.max(v, s[k] ?? 0); p.set(x0 + i, y0 + j, heat(Math.max(0, Math.min(1, (db(v) + 84) / 78)))); }
  }
}
/** Level of everything under 120 Hz, in dB: the floor. */
const floor = (r) => r.loudness + 10 * Math.log10(Math.max(r.bands[0], 0.05) / 100);

/** The music as it is, and then again with one knob turned slowly from one end to the other, the way somebody would. start: a snapshot with music running. */
export function knobs(m, start, ids, { ms = 6400, clicks = 128, slots = 8 } = {}) {
  const cut = (st) => Array.from({ length: slots }, (_, i) => { const n = st.length / 2 / slots, q = st.subarray(2 * Math.floor(i * n), 2 * Math.floor((i + 1) * n)); return { r: measure(q), c: colour(mono(q)) }; });
  m.restore(start); m.run(420); const plain = m.run(ms), base = cut(plain);
  const rows = ids.map((id) => {
    m.restore(start); for (let i = 0; i < clicks + 32; i += 8) { m.turn(id, -8); m.run(20); } m.run(420 - (clicks + 32) / 8 * 20);
    const parts = []; for (let i = 0; i < clicks; i++) { m.turn(id, 1); parts.push(m.run(ms / clicks)); }
    const sound = new Float32Array(parts.reduce((n, a) => n + a.length, 0)); let at = 0; for (const a of parts) { sound.set(a, at); at += a.length; }
    const took = cut(sound), off = took.map((t, i) => (t.r.sounding || base[i].r.sounding ? apart(t.c, base[i].c) + Math.abs(Math.max(-60, t.r.loudness) - Math.max(-60, base[i].r.loudness)) / 2 : 0));
    // how far it goes: from the place that is furthest from the plain music on the left to the one on the right
    const change = took.slice(1).map((t, i) => Math.abs(off[i + 1] - off[i]));
    return { id, sound, took, off, far: Math.max(...off), change, clicks };
  });
  const L = 70, w = 1000, h = 84, p = new Picture(L + w + 10, 30 + (rows.length + 1) * (h + 20));
  p.text(L, 8, "turned slowly from all the way left to all the way right while the music goes on"); [{ id: "as it is", sound: plain }, ...rows].forEach((row, j) => { const y = 30 + j * (h + 20); p.text(4, y + 34, row.id.toUpperCase()); map(p, mono(row.sound), L, y, w, h);
    row.took?.forEach((t, i) => p.text(L + i * w / slots + 2, y + h + 3, `${t.r.loudness.toFixed(0)} dB ${(t.r.brightness / 1000).toFixed(1)}k`, GREY)); });
  return { rows, base, picture: p };
}
export function knobWords({ id, took, off, far }) {
  const out = [far < 2 ? "hardly to be heard in this music" : far < 4.5 ? "gentle" : far < 9 ? "clear" : "goes far"], n = off.length, loud = Math.max(...took.map((t) => t.r.loudness));
  if (far >= 2) {
    const l = off[0], r = off[n - 1]; if (l < 1.2 || r < 1.2) out.push(`all of it on the way ${l < r ? "right" : "left"}`);
    const gone = took.findIndex((t) => t.r.loudness < loud - 16); if (gone >= 0) out.push(`nearly silent at the ${gone < n / 2 ? "left" : "right"} end`);
  }
  return `${id.toUpperCase().padEnd(9)} ${off.map((x) => x.toFixed(1).padStart(5)).join("")}   ${out.join("; ")}`;
}

/** Where a stretch of music is going: per bar (or per second) how loud, how much floor, how bright, how wide, how busy. */
export function arc(st, { bar = 2, marks = [], title = "" } = {}) {
  const m = mono(st), n = Math.round(bar * RATE), rows = [];
  for (let i = 0; i + n * 0.6 < m.length; i += n) {
    const part = st.subarray(2 * i, Math.min(st.length, 2 * (i + n))), r = measure(part), q = m.subarray(i, i + n); let hits = 0, was = 0;
    for (let k = 0; k + 441 < q.length; k += 441) { const e = rms(q, k, k + 441); if (e > 0.01 && e > was * 1.5) hits++; was = was * 0.6 + e * 0.4; }
    rows.push({ at: i / RATE, r, floor: floor(r), hits, c: r.sounding ? colour(q) : null, q });
  }
  // the same as an earlier bar? compared in time, so that two bars with other notes or other hits count as different
  const shape = (q) => { const v = []; for (let k = 0; k + 1102 <= q.length; k += 1102) v.push(db(rms(q, k, k + 1102))); return v.map((x) => Math.max(-50, x)); };
  rows.forEach((x, i) => { x.s = shape(x.q); x.same = rows.slice(0, i).findIndex((y) => x.c && y.c && apart(x.c, y.c) < 0.9 && apart(x.s.slice(0, y.s.length), y.s.slice(0, x.s.length)) < 0.9); });
  const W = 1200, L = 60, plot = W - L - 10, p = new Picture(W, 470), X = (s) => L + Math.floor((s / m.length) * plot);
  p.text(L, 6, title.slice(0, 180)); map(p, m, L, 40, plot, 170);
  const line = (y0, h, name, f, lo, hi, c) => { p.rect(L, y0, plot, h, [14, 15, 18]); p.text(4, y0 + h / 2 - 6, name, c); rows.forEach((x, i) => { const v = Math.max(0, Math.min(1, (f(x) - lo) / (hi - lo))), a = X(x.at * RATE), b = X(Math.min(m.length, (x.at + bar) * RATE)); p.rect(a, y0 + h - Math.round(v * h), Math.max(1, b - a - 1), Math.max(1, Math.round(v * h)), c); }); };
  line(222, 50, "loud", (x) => x.r.loudness, -40, -10, [120, 200, 255]); line(278, 50, "floor", (x) => x.floor, -46, -14, [255, 120, 90]); line(334, 50, "bright", (x) => Math.log2(Math.max(100, x.r.brightness)), 8, 14, YELLOW); line(390, 50, "busy", (x) => x.hits, 0, 14 * bar, [140, 220, 140]);
  let free = -99; for (const k of marks) { const a = X(k.at); for (let y = 40; y < 440; y += 3) p.set(a, y, YELLOW); if (a > free) { const s = k.label.slice(0, 22); p.text(a + 2, 24, s, YELLOW); free = a + s.length * 6 + 8; } }
  rows.forEach((x) => p.text(X(x.at * RATE), 446, `${+x.at.toFixed(1)}`, GREY));
  return { rows, picture: p };
}
/** What the picture shows, in sentences. */
export function arcWords(rows, bar, exact) {
  const out = [], live = rows.filter((x) => x.r.sounding), t = (x) => `${x.at.toFixed(1)} s`; if (!live.length) return ["silent"];
  const mid = (f) => live.map(f).sort((a, b) => a - b)[live.length >> 1], fl = mid((x) => x.floor);
  for (let i = 0; i < rows.length; i++) if (rows[i].floor < fl - 9 && fl > -34) {
    let j = i; while (j + 1 < rows.length && rows[j + 1].floor < fl - 9) j++;
    const back = rows[j + 1], first = rows[i], last = rows[j];
    if (i || back) out.push(`the floor is gone from ${t(first)}${back ? ` to ${t(back)}; when it comes back: ${(back.r.loudness - last.r.loudness).toFixed(0)} dB louder than just before, ${(back.floor - last.floor).toFixed(0)} dB more floor` : " to the end"}${j > i ? `; meanwhile brightness ${(first.r.brightness / 1000).toFixed(1)}k to ${(last.r.brightness / 1000).toFixed(1)}k, hits a bar ${first.hits} to ${last.hits}` : ""}`);
    i = j;
  }
  const L = live.map((x) => x.r.loudness), span = Math.max(...L) - Math.min(...L); if (live.length > 5) out.push(`between the quietest and the loudest ${exact ? "bar" : "stretch"}: ${span.toFixed(0)} dB${span < 2.5 && !out.length && Math.max(...live.map((x) => x.hits)) - Math.min(...live.map((x) => x.hits)) < 7 ? ", so it stays on one level from start to end" : ""}`);
  if (exact && live.length > 3) { const other = live.filter((x) => x.same < 0).length; out.push(`${live.length} bars, ${other} different ones${other <= live.length / 4 ? ": after that it only goes round" : ""}`); }
  return out;
}
