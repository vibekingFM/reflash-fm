// Sound for someone who cannot hear it: measurements in plain numbers, a picture of it, and a WAV for the owner.
import { RATE } from "./machine.mjs";
import { Picture, CHAR } from "./picture.mjs";

const db = (v) => (v > 1e-7 ? 20 * Math.log10(v) : -140);

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}
/** Magnitudes 0..n/2 of n samples of `mono` from `at` (zeros past the end), Hann window; a full-scale sine reads 1. */
export function spectrum(mono, at, n) {
  const re = new Float64Array(n), im = new Float64Array(n), out = new Float64Array(n / 2);
  for (let i = 0; i < n; i++) re[i] = (mono[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  fft(re, im);
  for (let i = 0; i < n / 2; i++) out[i] = (Math.hypot(re[i], im[i]) * 4) / n;
  return out;
}
export function mono(st) {
  const m = new Float32Array(st.length / 2);
  for (let i = 0; i < m.length; i++) m[i] = (st[2 * i] + st[2 * i + 1]) / 2;
  return m;
}
export function peak(a) { let p = 0; for (const v of a) if (Math.abs(v) > p) p = Math.abs(v); return p; }
export function rms(a, from = 0, to = a.length) { let s = 0; for (let i = from; i < to; i++) s += a[i] * a[i]; return Math.sqrt(s / Math.max(1, to - from)); }
/** How different two takes are: 0 = the same, 1 = as big a difference as the sound itself. */
export function difference(a, b) {
  const n = Math.min(a.length, b.length); let d = 0, s = 0;
  for (let i = 0; i < n; i++) { d += (a[i] - b[i]) ** 2; s += Math.max(a[i] * a[i], b[i] * b[i]); }
  return Math.sqrt(d / n) < 2e-4 ? 0 : Math.sqrt(d / Math.max(s, 1e-12));
}

const EDGES = Array.from({ length: 21 }, (_, i) => 40 * (14000 / 40) ** (i / 20));
/** The colour of a stretch: 20 bands in dB under the strongest one, down to -50. */
export function colour(m, at = 0, to = m.length, n = 4096) {
  const e = new Float64Array(20);
  for (let i = at; i === at || i + n <= to; i += n / 2) {
    const s = spectrum(m, i, n);
    for (let b = 0; b < 20; b++) { const k0 = Math.floor((EDGES[b] * n) / RATE), k1 = Math.max(k0 + 1, Math.floor((EDGES[b + 1] * n) / RATE)); for (let k = k0; k < k1; k++) e[b] += s[k] * s[k]; }
  }
  const top = Math.max(...e, 1e-12);
  return [...e].map((v) => Math.max(-50, 10 * Math.log10(Math.max(v, 1e-15) / top)));
}
/** How far apart two colours are, in dB per band: under 1.5 nobody notices, over 4 it is another sound. */
export const apart = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
/** Does it only go round in a circle? The length of the loop in seconds and how much each round differs (0 = not at all). */
export function loop(m) {
  const step = 2205, f = []; for (let i = 0; i + 2048 <= m.length; i += step) { const r = rms(m, i, i + step), c = colour(m, i, i + 2048, 2048); f.push(c.map((v) => Math.max(-60, v + db(r) + 20))); }
  let best = { seconds: 0, change: Infinity };
  for (let lag = 16; lag <= f.length / 2; lag++) { let d = 0, n = 0; for (let i = 0; i + lag < f.length; i++) { d += Math.min(apart(f[i], f[i + lag]), apart(f[i], f[i + lag + 1] ?? f[i + lag]), apart(f[i], f[i + lag - 1])); n++; } if (d / n < best.change - 0.15) best = { seconds: (lag * step) / RATE, change: d / n }; }
  return best;
}

/** The whole take in numbers. */
export function measure(st) {
  const m = mono(st), win = 4410, loud = [];
  for (let i = 0; i === 0 || i + win <= m.length; i += win) { const r = rms(m, i, Math.min(m.length, i + win)); if (r > 0.001) loud.push(r * r); }
  let dc = 0, clipped = 0, side = 0, mid = 0;
  for (let i = 0; i < m.length; i++) {
    dc += m[i];
    if (Math.abs(st[2 * i]) > 0.985 || Math.abs(st[2 * i + 1]) > 0.985) clipped++;
    side += ((st[2 * i] - st[2 * i + 1]) / 2) ** 2; mid += m[i] ** 2;
  }
  const band = [0, 0, 0, 0], n = 4096; let num = 0, den = 0, air = 0, small = 0;
  for (let i = 0; i + n <= m.length; i += n) {
    const s = spectrum(m, i, n);
    for (let k = 1; k < s.length; k++) {
      const f = (k * RATE) / n, e = s[k] * s[k];
      band[f < 120 ? 0 : f < 600 ? 1 : f < 4000 ? 2 : 3] += e; if (f > 2000) air += e; if (f > 250) small += e; num += f * s[k]; den += s[k];
    }
  }
  const all = band.reduce((a, b) => a + b, 0) || 1;
  return {
    seconds: m.length / RATE, peak: db(peak(st)), loudness: loud.length ? db(Math.sqrt(loud.reduce((a, b) => a + b, 0) / loud.length)) : -140,
    sounding: loud.length / Math.max(1, Math.floor(m.length / win)), clipped: clipped / RATE * 1000, dc: Math.abs(dc / m.length),
    bands: band.map((b) => Math.round((100 * b) / all)), air: (100 * air) / all, small: 10 * Math.log10(small / all + 1e-9), brightness: den ? num / den : 0, width: Math.sqrt(side / Math.max(mid, 1e-12)),
  };
}
export const words = (r) => r.sounding === 0 ? "silent the whole time" :
  `peak ${r.peak.toFixed(1)} dBFS, loudness ${r.loudness.toFixed(1)} dBFS, sounding ${Math.round(r.sounding * 100)} % of the time, ` +
  `on a small speaker ${(r.loudness + r.small).toFixed(1)}, bass/low/mid/high ${r.bands.join("/")} %, brightness ${Math.round(r.brightness)} Hz, stereo ${r.width < 0.02 ? "none (mono)" : r.width.toFixed(2)}` +
  (r.clipped > 0.5 ? `, CLIPPING for ${r.clipped.toFixed(1)} ms` : "") + (r.dc > 0.02 ? `, DC OFFSET ${r.dc.toFixed(3)}` : "");

const pitch = (f) => { const n = Math.round(69 + 12 * Math.log2(f / 440)); return ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1); };
/** One note or hit: how it starts, moves and ends. `hz` is the pitch asked for, if one note was played. */
export function describe(st, from, off, to, hz) {
  const m = mono(st), step = 220, env = [];
  for (let i = from; i + step <= to; i += step) env.push(rms(m, i, i + step));
  const top = Math.max(...env, 0);
  if (top < 0.0008) return "no sound";
  const first = env.findIndex((v) => v > top * 0.05), at = env.findIndex((v) => v > top * 0.9);
  const offAt = Math.round((off - from) / step), held = env[Math.max(0, Math.min(offAt - 2, env.length - 1))];
  let end = env.length; while (end > 0 && env[end - 1] < top * 0.05) end--;
  const ms = (k) => Math.round((k * step * 1000) / RATE);
  const bright = (p) => { const s = spectrum(m, p, 4096); let a = 0, b = 0; for (let k = 2; k < s.length; k++) { a += (k * RATE / 4096) * s[k]; b += s[k]; } return b ? Math.round(a / b) : 0; };
  const s0 = from + first * step, b0 = bright(s0), b1 = bright(Math.max(s0, off - 4096));
  const n = 16384, sp = spectrum(m, Math.min(s0 + 1500, Math.max(s0, off - n)), n);
  let k = 2; for (let i = 3; i < sp.length - 1; i++) if (sp[i] > sp[k]) k = i;
  const [a, b, c] = [sp[k - 1], sp[k], sp[k + 1]], f = ((k + (0.5 * (a - c)) / (a - 2 * b + c || 1)) * RATE) / n;
  const parts = [`starts ${ms(first)} ms after the press`, `attack ${ms(Math.max(0, at - first))} ms`, `peak level ${db(top).toFixed(0)} dB`];
  parts.push(held < top * 0.05 ? "gone before the release" : `${(db(held) - db(top)).toFixed(0)} dB when released`);
  parts.push(end >= env.length ? "still sounding at the end of this step" : `gone ${ms(Math.max(0, end - offAt))} ms after the release`);
  parts.push(`strongest at ${f.toFixed(f < 200 ? 1 : 0)} Hz (${pitch(f)})`, `brightness ${b0} -> ${b1} Hz`);
  if (hz) {
    // Everything that is no harmonic of the note, or of the octave under it: noise, wide detune, FM, or aliasing.
    let on = 0, all = 0;
    for (let i = 8; i < sp.length; i++) { const q = (i * RATE) / n, r = q / (hz / 2), e = sp[i] ** 2, near = Math.abs(r - Math.round(r)) * (hz / 2); all += e; if (near < 6 + q * 0.004) on += e; }
    const off = Math.round(100 * (1 - on / (all || 1)));
    parts.push(off < 40 ? `${off} % of it outside the note's harmonics` : "not the key's own pitch: right for a mapped key, a chord or a drum");
  }
  const lo = Math.round(300 * n / RATE), hi = Math.round(12000 * n / RATE); let g = 0, e = 0;
  for (let i = lo; i < hi; i++) { g += Math.log(sp[i] ** 2 + 1e-20); e += sp[i] ** 2; }
  // A click: one jump all by itself, long after the start (a saw jumps too, but again and again; a drum brings noise with it).
  let click = 0, where = 0; const jump = (i) => Math.abs(m[i + 1] - 2 * m[i] + m[i - 1]);
  for (let i = s0 + 2600; i < to - 1; i++) if (jump(i) > click) { click = jump(i); where = i; }
  if (click > 0.012 && click > top * 0.04) { let near = 0; for (let i = Math.max(s0 + 1, where - 2400); i < Math.min(to - 1, where + 2400); i++) if (Math.abs(i - where) > 40) near = Math.max(near, jump(i)); if (near < click * 0.25) parts.push(`CLICK ${ms((where - from) / step)} ms after the press`); }
  if (Math.exp(g / (hi - lo)) / (e / (hi - lo) + 1e-20) > 0.2) parts.push("HISS: mostly noise, no note");      // (0.56 = pure noise, a tone is far under 0.01)
  return parts.join(", ");
}

/** What an ear would complain about, in plain sentences. Empty = nothing found, which is not the same as beautiful. */
export function faults(st) {
  const r = measure(st), m = mono(st), out = [], at = (i) => `${(i / RATE).toFixed(2)} s`;
  if (!r.sounding) return out;
  if (r.clipped > 0.5) out.push(`it clips for ${r.clipped.toFixed(0)} ms: lower the voices before bus_glue`);
  if (r.dc > 0.02) out.push(`DC offset ${r.dc.toFixed(3)}: dc_block, or a lopsided shaper`);
  // a jump all by itself, with nothing like it for 50 ms around: a click. (Drums bring noise with them, a saw jumps all the time.)
  const jump = (i) => Math.abs(m[i + 1] - 2 * m[i] + m[i - 1]), W = 512, tops = []; for (let i = 1; i + 1 < m.length; i += W) { let t = 0, w = i; for (let k = i; k < Math.min(i + W, m.length - 1); k++) if (jump(k) > t) { t = jump(k); w = k; } tops.push([t, w]); }
  const clicks = []; for (let i = 5; i < tops.length - 5; i++) { const [t, w] = tops[i]; if (t < 0.03) continue; let near = 0; for (let k = w - 2200; k < w + 2200; k++) if (Math.abs(k - w) > 60 && k > 0 && k + 1 < m.length) near = Math.max(near, jump(k)); if (near < t * 0.15) clicks.push(w); }
  if (clicks.length) out.push(`${clicks.length === 1 ? "a click" : `${clicks.length} clicks`} at ${clicks.slice(0, 4).map(at).join(", ")} (the beater of a kick is one too)`);
  // a sound that is cut off: loud, and 6 ms later nothing at all
  const step = 256, e = []; for (let i = 0; i + step <= m.length; i += step) e.push(rms(m, i, i + step));
  const cut = []; for (let i = 20; i + 20 < e.length; i++) if (e[i] > 0.03 && e[i + 2] < 0.0006 && e[i + 10] < 0.0006) cut.push(i * step);
  if (cut.length) out.push(`the sound is cut off at ${cut.slice(0, 3).map(at).join(", ")}: a release, or a room, lets it end`);
  let hard = 0, mud = 0, all = 0, n = 0, wall = 0; for (let i = 0; i + 4096 <= m.length; i += 4096) { const s = spectrum(m, i, 4096); let h = 0, u = 0, a = 0; for (let k = 2; k < s.length; k++) { const f = k * RATE / 4096, p = s[k] * s[k]; a += p; if (f > 2800 && f < 9000) h += p; if (f > 180 && f < 480) u += p; } if (a > 1e-4) { hard += h; mud += u; all += a; n++; if (h > a * 0.3) wall++; } }
  if (n && wall > n * 0.5 && n > 8) out.push(`harsh: more than half of the time a third of it lies between 3 and 9 kHz. Fine for a moment, tiring for a minute`);
  if (all && mud / all > 0.72 && n > 8) out.push(`${Math.round(100 * mud / all)} % between 180 and 480 Hz: normal for a single note, mud when much is playing`);
  if (r.bands[0] > 72 && n > 30) out.push(`${r.bands[0]} % under 120 Hz: nothing of that comes out of a small speaker`);
  else if (r.small < -5.5) out.push(`${Math.round(-r.small)} dB quieter on the small speaker: what carries it lies under 250 Hz. A knock or overtones between 300 and 1500 Hz are heard there`);
  if (r.width > 1.3) out.push("left and right work against each other: on one speaker much of it disappears");
  if (r.loudness < -30) out.push(`very quiet (${r.loudness.toFixed(0)} dBFS)`);
  if (r.peak - r.loudness < 5.5) out.push("pressed flat: no peaks left. Less drive in bus_glue, or fewer things at once");
  return out;
}

/** Waveform over spectrogram, with the steps of the take marked. marks: [{ at (samples), label }] */
export function soundPicture(st, marks, title) {
  const m = mono(st), W = 1200, L = 46, plot = W - L - 10, wave = 110, spec = 330, top = 40, p = new Picture(W, top + wave + spec + 34);
  const x = (s) => L + Math.floor((s / m.length) * plot);
  p.text(L, 6, title.slice(0, 185));
  p.rect(L, top, plot, wave, [14, 15, 18]);
  for (let i = 0; i < plot; i++) {
    let lo = 0, hi = 0;
    for (let s = Math.floor((i / plot) * m.length); s < ((i + 1) / plot) * m.length; s++) { if (m[s] < lo) lo = m[s]; if (m[s] > hi) hi = m[s]; }
    const y0 = top + wave / 2 - Math.min(1, hi) * (wave / 2), y1 = top + wave / 2 - Math.max(-1, lo) * (wave / 2);
    p.rect(L + i, Math.floor(y0), 1, Math.max(1, Math.ceil(y1 - y0)), hi > 0.985 || lo < -0.985 ? [255, 90, 80] : [120, 200, 255]);
  }
  const N = 2048, y0 = top + wave + 6, lo = 30, hi = 18000;
  for (let i = 0; i < plot; i++) {
    const s = spectrum(m, Math.max(0, Math.floor((i / plot) * m.length) - N / 2), N);
    for (let j = 0; j < spec; j++) {
      const f = (h) => (lo * (hi / lo) ** (1 - h / spec) * N) / RATE, a = Math.floor(f(j + 1)), b = Math.max(a + 1, Math.ceil(f(j)));
      let v = 0; for (let k = a; k < b; k++) v = Math.max(v, s[k] ?? 0);
      const t = Math.max(0, Math.min(1, (db(v) + 84) / 78));
      p.set(L + i, y0 + j, [255 * Math.min(1, t * 1.7), 255 * Math.min(1, Math.max(0, t * 1.7 - 0.55)), 255 * Math.min(1, t < 0.4 ? t * 1.3 : Math.max(0.52 - (t - 0.4) * 1.6, (t - 0.8) * 4, 0))]);
    }
  }
  for (const f of [50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
    const y = y0 + Math.round(spec * (1 - Math.log(f / lo) / Math.log(hi / lo)));
    p.text(4, y - 6, (f >= 1000 ? f / 1000 + "k" : String(f)).padStart(5), [150, 156, 164]);
    p.rect(L - 4, y, 4, 1, [150, 156, 164]);
  }
  let free = -99;
  for (const k of marks) {
    const at = x(k.at);
    for (let y = top; y < y0 + spec; y += 3) p.set(at, y, [255, 214, 90]);
    if (at > free) { const s = k.label.slice(0, 24); p.text(at + 2, 24, s, [255, 214, 90]); free = at + s.length * CHAR + 8; }
  }
  const tick = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20].find((t) => (t * RATE * plot) / m.length > 60) ?? 60;
  for (let t = 0; t * RATE < m.length; t += tick) p.text(x(t * RATE), y0 + spec + 6, `${+t.toFixed(2)}s`, [150, 156, 164]);
  return p;
}

export function wav(st) {
  const b = Buffer.alloc(44 + st.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + st.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(st.length * 2, 40);
  st.forEach((v, i) => b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + 2 * i));
  return b;
}

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
/** The note names that stand out, strongest first. Roughly: a strong overtone can look like a note. */
export function notesIn(m) {
  const n = 16384, c = new Float64Array(12);
  for (let at = 0; at === 0 || at + n <= m.length; at += n) {
    const s = spectrum(m, at, n);
    for (let k = 30; k < 750; k++) if (s[k] > s[k - 1] && s[k] >= s[k + 1]) { const f = 69 + 12 * Math.log2((k * RATE) / n / 440), i = Math.round(f); if (Math.abs(f - i) < 0.35) c[((i % 12) + 12) % 12] += s[k]; }
  }
  const top = Math.max(...c); return top < 1e-4 ? [] : [...c.keys()].filter((i) => c[i] > top * 0.3).sort((a, b) => c[b] - c[a]).slice(0, 6).map((i) => NAMES[i]);
}
/** Where something new begins, in samples: the level of a short stretch jumps against the one before. */
function hits(m) {
  const w = 220, e = []; for (let i = 0; i + w <= m.length; i += w) e.push(rms(m, i, i + w));
  const top = Math.max(...e, 0), out = [];
  for (let i = 0; i < e.length; i++) { const was = Math.max(e[i - 1] ?? 0, e[i - 2] ?? 0, e[i - 3] ?? 0); if (e[i] > top * 0.08 && e[i] > was * 1.6 && (!out.length || i * w - out.at(-1) > 2200)) out.push(i * w); }
  return out;
}
/** Do these beginnings follow a beat? Six or more that all fall into one grid between 90 and 700 ms. */
function beats(h) {
  if (h.length < 6) return false; const t = h.map((x) => (x / RATE) * 1000);
  for (let p = 90; p < 700; p += p / 200) { let c = 0, s = 0; for (const x of t) { c += Math.cos((2 * Math.PI * x) / p); s += Math.sin((2 * Math.PI * x) / p); } if (Math.hypot(c, s) > 0.93 * t.length) return true; }
  return false;
}
/** Something was already sounding: `without` is how it would have gone on, `with_` what the hands made of it, `presses` when (samples). */
export function added(without, with_, presses) {
  const a = mono(without), b = mono(with_), d = new Float32Array(Math.min(a.length, b.length)); for (let i = 0; i < d.length; i++) d[i] = b[i] - a[i];
  if (rms(d) < 3e-4) return { nothing: true };
  const mine = hits(d), all = hits(a), beat = beats(all) ? all : [], ms = (s) => Math.round((s / RATE) * 1000);
  const heard = presses.map((p) => { const h = mine.find((x) => x >= p - 220 && x < p + 2 * RATE); if (h === undefined) return { at: ms(p) }; const near = beat.reduce((q, x) => (Math.abs(x - h) < Math.abs(q - h) ? x : q), Infinity); return { at: ms(p), after: Math.max(0, ms(h - p)), off: Number.isFinite(near) ? ms(h - near) : undefined }; });
  return { level: db(rms(d)) - db(rms(a)), heard, running: notesIn(a), yours: notesIn(d) };
}
