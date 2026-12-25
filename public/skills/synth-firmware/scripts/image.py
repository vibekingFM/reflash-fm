#!/usr/bin/env python3
"""A picture for the screen, as a C header for paint.h's image().

  image.py art/room.png ROOM -o firmware/src/art.h                 background or sprite (transparent stays see-through)
  image.py art/room.svg ROOM --size 240x240 ...                    needs cairosvg; or draw with Pillow and save a PNG
  image.py art/cat-sheet.png CAT --colours 16 --soft -o ...        16 colours = half the flash; --soft: edges and shadows melt into whatever is behind

A full 240 x 240 picture costs 57 KB with up to 255 colours, 29 KB with 16; there are about 400 KB. Draw at 4 x the
size and let --size shrink it: that is what makes edges and textures look good. Only use pictures you made or may use.
The name becomes a name in C: a picture and a sound (sound.py) cannot both be FROG."""
import argparse, re, sys
from pathlib import Path


def match(rgb, pal, dither, reach):
    """Nearest colour for each pixel; what is off goes on to the neighbours (Floyd-Steinberg), but only shades close to the
    original are ever used: flat areas stay clean instead of getting specks in a foreign colour."""
    w, h = rgb.size; src = rgb.tobytes(); out = bytearray(w * h); known = {}
    def near(r, g, b):
        k = (int(r) >> 1, int(g) >> 1, int(b) >> 1)
        if k not in known: known[k] = min(range(len(pal)), key=lambda i: 3 * (pal[i][0] - r) ** 2 + 5 * (pal[i][1] - g) ** 2 + 2 * (pal[i][2] - b) ** 2)
        return known[k]
    row = [[0.0] * 3 for _ in range(w + 2)]
    for y in range(h):
        nxt = [[0.0] * 3 for _ in range(w + 2)]
        for x in range(w):
            o = src[3 * (y * w + x):3 * (y * w + x) + 3]; e = row[x + 1]
            i = near(*(min(255, max(0, o[c] + e[c])) for c in range(3))) if dither else near(*o)
            if dither and max(abs(pal[i][c] - o[c]) for c in range(3)) > reach: i = near(*o); e = (0, 0, 0)
            out[y * w + x] = i
            if dither:
                for c in range(3):
                    d = min(reach, max(-reach, o[c] + e[c] - pal[i][c])) / 16
                    row[x + 2][c] += d * 7; nxt[x][c] += d * 3; nxt[x + 1][c] += d * 5; nxt[x + 2][c] += d
        row = nxt
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("picture"); ap.add_argument("name"); ap.add_argument("--size", help="WxH; default: as it is")
    ap.add_argument("--colours", type=int, default=255); ap.add_argument("--no-dither", action="store_true"); ap.add_argument("--soft", action="store_true", help="keep half see-through edges and shadows (half a byte more for each pixel): for sprites on a changing ground"); ap.add_argument("-o", "--out", required=True)
    a = ap.parse_args()
    from PIL import Image
    if a.picture.endswith(".svg"):
        try: import cairosvg
        except ImportError: sys.exit("image.py: SVG needs cairosvg (pip3 install cairosvg). Or draw with Pillow and save a PNG.")
        import io
        im = Image.open(io.BytesIO(cairosvg.svg2png(url=a.picture, scale=4)))
    else: im = Image.open(a.picture)
    im = im.convert("RGBA")
    if a.size: im = im.resize(tuple(map(int, a.size.split("x"))), Image.LANCZOS)
    if im.width * im.height > 460800 or max(im.size) > 8000: sys.exit(f"image.py: {im.width} x {im.height} is too big. Use --size (a sheet may be long, 1920x60 is fine).")
    soft = bytes((v + 8) // 17 for v in im.getchannel("A").tobytes()) if a.soft else None
    see = im.getchannel("A").point(lambda v: 255 if v < (9 if a.soft else 128) else 0); clear = see.getextrema()[1] > 0
    n = max(2, min(a.colours, 255)) - (1 if clear and a.colours <= 16 else 0)
    # Quantise in the screen's own colours (5, 6, 5 bits), so that dithering hides its steps and not others.
    rgb = im.convert("RGB")
    pal = rgb.quantize(n, method=Image.Quantize.MEDIANCUT if n > 40 else Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE)
    p = pal.getpalette()[:n * 3]; p += [0] * (n * 3 - len(p))
    p = [(v >> 3) * 255 // 31 if i % 3 != 1 else (v >> 2) * 255 // 63 for i, v in enumerate(p)]
    key = 255
    px = match(rgb, [tuple(p[3 * i:3 * i + 3]) for i in range(n)], not a.no_dither, 14 if n > 40 else 44)
    if clear:
        key = 15 if a.colours <= 16 else 255
        for i, s in enumerate(see.tobytes()):
            if s: px[i] = key
    bits = 4 if a.colours <= 16 else 8
    if bits == 4:
        rows = [px[y * im.width:(y + 1) * im.width] + b"\0" for y in range(im.height)]
        data = bytes(r[i] << 4 | r[i + 1] for r in rows for i in range(0, im.width, 2))
    else: data = bytes(px)
    c565 = [((p[3 * i] >> 3) << 11) | ((p[3 * i + 1] >> 2) << 5) | (p[3 * i + 2] >> 3) for i in range(n)]
    edge = ""
    if soft:
        rows = [soft[y * im.width:(y + 1) * im.width] + b"\0" for y in range(im.height)]; sd = bytes(r[i] << 4 | r[i + 1] for r in rows for i in range(0, im.width, 2))
        edge = f"static const uint8_t {a.name}_SOFT[] = {{\n" + "\n".join("    " + "".join(f"{b}," for b in sd[i:i + 40]) for i in range(0, len(sd), 40)) + "\n};\n"
    N = a.name; body = "\n".join("    " + "".join(f"{b}," for b in data[i:i + 40]) for i in range(0, len(data), 40))
    block = (f"/* image {N}: {Path(a.picture).name}, {im.width} x {im.height}, {n} colours, {len(data)} bytes */\nstatic const uint8_t {N}_DATA[] = {{\n{body}\n}};\n"
             f"static const uint16_t {N}_PAL[] = {{{', '.join(map(str, c565))}}};\n{edge}static const image_t {N} __attribute__((unused)) = {{{im.width}, {im.height}, {bits}, {key}, {N}_PAL, {N}_DATA, {N + '_SOFT' if soft else 0}}};\n/* end image {N} */\n")
    out = Path(a.out); old = out.read_text(encoding="utf-8") if out.exists() else "/* made by scripts/image.py; include after paint.h */\n#pragma once\n"
    out.write_text(re.sub(rf"/\* image {re.escape(N)}: .*?/\* end image {re.escape(N)} \*/\n", "", old, flags=re.S) + block, encoding="utf-8")
    print(f"{N}: {im.width} x {im.height}, {n} colours, {(len(data) + (len(sd) if soft else 0)) / 1024:.0f} KB -> {out}")


if __name__ == "__main__": main()
