#!/usr/bin/env python3
"""Sounds made of code with everything a studio has, worked out beforehand and put into the flash. samples.h plays them. Import it in a script of your own:

  # sounds/kit.py          run it with: PYTHONPATH=tools/fm1 python3 sounds/kit.py    (needs numpy)
  from sound import *
  thump = sine(sweep(190, 48, .035, .5)) * fall(.5, .16)            # a pitch that drops, a level that falls
  knock = band(noise(.02), 2600, 1.2) * fall(.02, .004)
  kick  = squash(drive(mix(thump, knock * .5), 2.2), 8)
  save("KICK", trim(kick), "firmware/src/kit_sounds.h", rate=32000) # also writes sounds/KICK.wav: fm1.mjs hear sounds/*.wav measures and draws them

Everything is an array at 44100 a second, about -1..1; two columns = stereo until it is saved.
  time(s)  sweep(from, to, how_fast, s)  sine(hz)  saw(hz)  square(hz, width)  noise(s)  hz: a number with s=.., or an array      note(60) -> 261.6
  fall(s, t)  t = until it is down to a third   env(s, attack, hold, release)   fm(hz, ratio, depth, s)  pluck(hz, s, bright)  vowel(x, "a", 1)  a e i o u
  low(x, hz, q)  high  band  notch    hz may be an array: a filter that moves      shelf(x, hz, db)
  mix(a, b, ...) also of different length, where a + b fails   later(x, s)  drive(x, 2)  fold(x, 2)  squash(x, db)  crush(x, bits, every)  room(x, s, bright, amount)  many(f, n, cents)  tape(x)  trim(x)  loud(x, .9)
  round_and_round(x, start, end): one stretch goes on seamlessly for as long as a key is held (pads, choirs, organs, rain) -> save(..., loop=...)
Space: 4 bits a sample. A second at 44100 is 22 KB, at 22050 11 KB (nothing above 11 kHz: fine for kicks, basses, pads, voices)."""
import re, wave
from pathlib import Path
import numpy as np

SR = 44100; _rng = np.random.default_rng(5)
def note(n): return 440 * 2 ** ((n - 69) / 12)
def time(s): return np.arange(int(s * SR)) / SR
def _hz(f, s): return np.full(int((s or 1) * SR), float(f)) if np.isscalar(f) else np.asarray(f, float)
def sweep(a, b, fast, s): return b + (a - b) * np.exp(-time(s) / fast)
def _turn(f): return np.cumsum(f) / SR
def sine(f, s=None, start=0): return np.sin(2 * np.pi * (_turn(_hz(f, s)) + start))
def _blep(p, d): d = np.maximum(d, 1e-9); a, b = p / d, (p - 1) / d; return np.where(p < d, 2 * a - a * a - 1, np.where(p > 1 - d, b * b + 2 * b + 1, 0))
def saw(f, s=None, start=0): f = _hz(f, s); p = (_turn(f) + start) % 1; return 2 * p - 1 - _blep(p, f / SR)
def square(f, s=None, width=.5): f = _hz(f, s); p = _turn(f) % 1; q = (p + 1 - width) % 1; return np.where(p < width, 1., -1.) + _blep(p, f / SR) - _blep(q, f / SR)
def noise(s): return _rng.uniform(-1, 1, int(s * SR))
def fall(s, t, attack=.0008): x = time(s); return np.exp(-x / t) * np.minimum(x / attack, 1)
def env(s, attack=.01, hold=0, release=.2): x = time(s); return np.minimum(x / max(attack, 1e-4), 1) * np.where(x < attack + hold, 1, np.exp(-(x - attack - hold) / release * 2))
def fm(f, ratio, depth, s): """depth: a number or an array (an envelope of brightness)"""; f = _hz(f, s); return np.sin(2 * np.pi * _turn(f) + depth * np.sin(2 * np.pi * _turn(f * ratio)))
def _svf(x, hz, q, kind):
    if x.ndim == 2: return np.stack([_svf(x[:, i], hz, q, kind) for i in (0, 1)], 1)
    g = np.tan(np.pi * np.clip(np.broadcast_to(np.asarray(hz, float), x.shape), 8, SR * .47) / SR); k = 1 / q; a1 = 1 / (1 + g * (g + k)); out = np.empty(len(x)); s1 = s2 = 0.
    for i, (v0, G, A) in enumerate(zip(x.tolist(), g.tolist(), a1.tolist())):
        v3 = v0 - s2; v1 = A * s1 + A * G * v3; v2 = s2 + G * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; out[i] = v2 if kind == 0 else v1 * k if kind == 1 else v0 - k * v1 - v2 if kind == 2 else v0 - k * v1
    return out
def low(x, hz, q=.707): return _svf(x, hz, q, 0)
def band(x, hz, q=1): return _svf(x, hz, q, 1)
def high(x, hz, q=.707): return _svf(x, hz, q, 2)
def notch(x, hz, q=1): return _svf(x, hz, q, 3)
def shelf(x, hz, db): """everything above hz louder or quieter"""; return x + (10 ** (db / 20) - 1) * high(x, hz, .5)
def mix(*a):
    n = max(len(x) for x in a); wide = any(x.ndim == 2 for x in a); out = np.zeros((n, 2) if wide else n)
    for x in a: out[:len(x)] += x[:, None] if wide and x.ndim == 1 else x
    return out
def later(x, s): return np.concatenate([np.zeros((int(s * SR),) + x.shape[1:]), x])
def pan(x, p): """-1 left .. 1 right"""; a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
def loud(x, peak=.95): return x * peak / max(np.abs(x).max(), 1e-9)
def drive(x, a=2): """warm, then dirty"""; x = loud(x, 1); return np.tanh(x * a + .12 * a * x * x) / np.tanh(a)
def fold(x, a=2): return np.sin(loud(x, 1) * a * np.pi / 2)
def crush(x, bits=8, every=1): q = 2 ** (bits - 1); return np.round(np.repeat(x[::every], every, 0)[:len(x)] * q) / q
def squash(x, db=6, attack=.004, release=.09):
    """a compressor: the quiet parts come up by db, the first milliseconds stay sharp"""
    m = np.abs(x if x.ndim == 1 else x.max(1)); a, r = np.exp(-1 / attack / SR), np.exp(-1 / release / SR); e = 0.; g = np.empty(len(m)); top = m.max() + 1e-9; k = 10 ** (-db / 20)
    for i, v in enumerate((m / top).tolist()): c = a if v > e else r; e = c * e + (1 - c) * v; g[i] = e
    g = (np.maximum(g, k) / 1) ** -.7; return loud(x * (g if x.ndim == 1 else g[:, None]), 1)
def room(x, s=.4, bright=.5, amount=.25, wide=True, pre=.008):
    """a room, a hall, a spring: s = until it is quiet"""
    n = int((s * 1.3 + pre) * SR); t = np.arange(n) / SR; r = np.random.default_rng(11); m = len(x) + n; N = 1 << (m - 1).bit_length(); dry = x if x.ndim == 1 else x.mean(1); out = []
    for ch in range(2 if wide else 1):
        h = np.zeros(n)
        for f, w in ((300, 1.15), (1200, 1), (4000, .55 + .4 * bright), (12000, .25 + .6 * bright)):          # the high end dies first
            a = np.fft.rfft(r.normal(0, 1, N)); q = np.fft.rfftfreq(N, 1 / SR); a *= np.exp(-(np.log2(np.maximum(q, 1) / f) / 1.1) ** 2) * (bright + .3 if f > 2500 else 1); h += np.fft.irfft(a, N)[:n] * np.exp(-t * 6.9 / (s * w))
        h[:int(pre * SR)] = 0; h /= np.sqrt((h * h).sum()) + 1e-9; out.append(np.fft.irfft(np.fft.rfft(dry, N) * np.fft.rfft(h, N), N)[:m])
    w = np.stack(out, 1) if wide else out[0]; return mix(x, w * amount * 2)
def many(f, n=5, cents=12, wide=.8):
    """f(factor) made n times slightly out of tune, side by side: many(lambda k: saw(220 * k, 2))"""
    out = 0
    for i in range(n): u = 2 * i / max(n - 1, 1) - 1; x = f(2 ** (u * cents / 1200)); out = out + pan(np.roll(x, int(i * 377)), u * wide)
    return out / n ** .5
def pluck(f, s, bright=.5, pos=.13):
    n = int(s * SR); per = SR / f - .5; N = int(per); fr = per - N; b = _rng.uniform(-1, 1, N); k = max(1, int(N * pos)); b = b - np.roll(b, k)
    for _ in range(int((1 - bright) * 6)): b = (b + np.roll(b, 1)) / 2
    b = (b / (np.abs(b).max() + 1e-9)).tolist(); out = np.empty(n); last = 0.; g = .9985 ** (110 / f)
    for i in range(n): j = i % N; v = b[j]; w = b[(j + 1) % N]; out[i] = v; y = (v * (1 - fr) + w * fr); b[j] = g * (y + last) / 2; last = y
    return out
VOWEL = {"a": (800, 1150, 2900), "e": (400, 1700, 2600), "i": (300, 2100, 3000), "o": (450, 800, 2830), "u": (325, 700, 2700)}
def vowel(x, v="a", size=1): """a throat around a saw; size .8 man .. 1.25 child"""; return sum(band(x, h * size, q) * g for h, q, g in zip(VOWEL[v], (8, 9, 11), (1, .55, .22))) * 2 + low(x, 300 * size) * .15
def tape(x, wow=.0009, hiss=.002): n = len(x); t = np.arange(n); at = np.clip(t + SR * wow * (np.sin(2 * np.pi * .7 * t / SR) + .3 * np.sin(2 * np.pi * 6.3 * t / SR)), 0, n - 1); f = (lambda c: np.interp(at, t, c)); y = f(x) if x.ndim == 1 else np.stack([f(x[:, 0]), f(x[:, 1])], 1); return low(np.tanh(y * 1.3) / 1.2, 11000) + hiss * _rng.normal(0, 1, y.shape)
def trim(x, db=-52, fade=.01):
    m = np.abs(x if x.ndim == 1 else x.max(1)); k = np.flatnonzero(m > m.max() * 10 ** (db / 20)); x = x[:k[-1] + 1].copy(); n = min(int(fade * SR), len(x)); f = np.linspace(1, 0, n); x[-n:] *= f if x.ndim == 1 else f[:, None]; return x
def round_and_round(x, start, end, cross=None):
    """seconds. The end is blended into what stands before the start. Returns (sound, (start, end)): save(name, *round_and_round(x, .8, 2.8), file) """
    a, b = int(start * SR), int(end * SR); c = min(int((cross or min(.25, start, (end - start) / 2)) * SR), a); y = x[:b].copy(); t = np.linspace(0, 1, c); t = t if x.ndim == 1 else t[:, None]
    y[b - c:b] = x[b - c:b] * np.cos(t * np.pi / 2) + x[a - c:a] * np.sin(t * np.pi / 2); return y, (a / SR, b / SR)

# ---- into the flash: 4 bits a sample (IMA ADPCM), the way samples.h reads them
STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963,
        1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]
def pack(x, mark=None):
    p = 0; i = 0; out = bytearray(); half = None; state = (0, 0); back = np.empty(len(x))
    for n, v in enumerate(x):
        if n == mark: state = (p, i)
        s = STEP[i]; d = v - p; c = 8 if d < 0 else 0; d = abs(d)
        if d >= s: c |= 4; d -= s
        if d >= s >> 1: c |= 2; d -= s >> 1
        if d >= s >> 2: c |= 1
        e = (s >> 3) + (s if c & 4 else 0) + (s >> 1 if c & 2 else 0) + (s >> 2 if c & 1 else 0); p = max(-32768, min(32767, p - e if c & 8 else p + e)); i = max(0, min(88, i + (-1, -1, -1, -1, 2, 4, 6, 8)[c & 7])); back[n] = p
        if half is None: half = c
        else: out.append(half | c << 4); half = None
    if half is not None: out.append(half)
    return bytes(out), state, back
def save(name, x, *rest, file=None, rate=32000, root=60, peak=.95, loop=None):
    """save("KICK", x, "firmware/src/sounds.h", rate=22050, root=36)    root = the MIDI note it was made at. Stereo is stored as two sounds, NAME_L and NAME_R"""
    for r in rest: file, loop = (r, loop) if isinstance(r, (str, Path)) else (file, r)
    if x.ndim == 2:
        k = peak / np.abs(x).max(); return [save(f"{name}_{s}", x[:, i] * k, file=file, rate=rate, root=root, peak=None, loop=loop) for i, s in enumerate("LR")]
    y = x if peak is None else loud(x, peak); n = int(round(len(y) * rate / SR))
    if rate < SR: q = np.fft.rfft(np.concatenate([y, np.zeros(2048)])); hz = np.fft.rfftfreq(len(y) + 2048, 1 / SR); q *= np.clip((rate * .5 - hz) / (rate * .04), 0, 1); y = np.fft.irfft(q, len(y) + 2048)[:len(y)]
    y = np.interp(np.arange(n) * SR / rate, np.arange(len(y)), y); start = round(loop[0] * rate) if loop else 0; v = np.clip(np.round(y * 32767), -32767, 32767).astype(int).tolist(); data, (p, i), back = pack(v, start if loop else None)
    body = "\n".join("    " + "".join(f"{b}," for b in data[k:k + 48]) for k in range(0, len(data), 48)); N = name
    block = (f"/* sound {N}: {n / rate:.2f} s at {rate}, {len(data)} bytes */\nstatic const uint8_t {N}_DATA[] = {{\n{body}\n}};\nstatic const sample_t {N} __attribute__((unused)) = {{{N}_DATA, {n}, {start if loop else n}, {rate}, {root}, {p}, {i}}};\n/* end sound {N} */\n")
    out = Path(file); out.parent.mkdir(parents=True, exist_ok=True); old = out.read_text() if out.exists() else "/* made by sound.py; include after samples.h */\n#pragma once\n"
    out.write_text(re.sub(rf"/\* sound {re.escape(N)}: .*?/\* end sound {re.escape(N)} \*/\n", "", old, flags=re.S) + block); Path("sounds").mkdir(exist_ok=True)
    long = np.concatenate([back] + [back[start:]] * max(0, int(np.ceil((3 * rate - n) / max(n - start, 1))))) if loop else back                       # as it comes out of the machine
    with wave.open(f"sounds/{N}.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(long.astype("<i2").tobytes())
    print(f"{N}: {n / rate:.2f} s, {len(data) / 1024:.1f} KB{', goes round from ' + format(loop[0], '.2f') + ' s' if loop else ''} -> {out}"); return x


if __name__ == "__main__": print(__doc__)
