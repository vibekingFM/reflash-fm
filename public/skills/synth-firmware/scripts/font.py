#!/usr/bin/env python3
"""A typeface for the 240 x 240 screen, as a C header for paint.h's text() and the base's cv_text().

  font.py "Archivo Black" 34 NAME_BIG --chars "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -" -o firmware/src/fonts.h
  font.py ~/my.ttf 15 NAME_SMALL -o firmware/src/fonts.h        (the same file again: the font is added or replaced)
  font.py --list                                                 faces that read well this small, by mood

Family names are looked up on Google Fonts (all free to embed; the license goes into the header). Size = height of a
capital letter in pixels: 7 is the smallest that reads, 9 to 11 for labels, 24 to 90 for the one thing that matters.
A weight: "Space Grotesk:700". Needs Pillow. Umlauts and accents work (write them as they are: "Größe"), arrows and symbols do
not: draw those as shapes."""
import argparse, hashlib, re, sys, urllib.parse, urllib.request
from pathlib import Path

MOODS = """
soft, friendly      Fredoka:600  Baloo 2:700  Nunito:800  Comfortaa:700  Varela Round  Quicksand:700
loud, club, poster  Archivo Black  Anton  Bebas Neue  Bowlby One  Dela Gothic One  Rubik Mono One  Big Shoulders Display:900
technical, precise  Space Mono:700  JetBrains Mono:700  Share Tech Mono  Chakra Petch:600  Saira Condensed:700  B612 Mono
elegant, calm       Cormorant Garamond:600  Playfair Display:700  Marcellus  Josefin Sans:600  Poiret One  Italiana
old machines        VT323  DotGothic16  Silkscreen  Press Start 2P  Pixelify Sans:600  Major Mono Display  Nova Mono
science, space      Orbitron:800  Michroma  Audiowide  Syncopate:700  Zen Dots  Exo 2:800  Oxanium:700
hand, story         Caveat:700  Patrick Hand  Gochi Hand  Amatic SC:700  Special Elite  Cabin Sketch:700
strange, artistic   Monoton  Rubik Glitch  Bungee  Bungee Shade  Fascinate  Londrina Solid:900  Climate Crisis  Syne:800
seventies, funk     Shrikhand  Chango  Righteous  Titan One  Lobster  Pacifico  Gasoek One  Modak
small labels        Barlow Semi Condensed:600  IBM Plex Sans Condensed:600  Archivo Narrow:700  Inter Tight:700  Rajdhani:700"""


def fetch(family):
    p = Path(family).expanduser()
    if p.suffix.lower() in (".ttf", ".otf"):
        return p, f"{p.name} (your own file: check its license)"
    name, _, weight = family.partition(":")
    cache = Path.home() / ".cache" / "synth-firmware" / "fonts"
    f = cache / (re.sub(r"\W+", "-", family) + ".ttf")
    if not f.exists():
        q = "https://fonts.googleapis.com/css2?family=" + urllib.parse.quote_plus(name) + (f":wght@{weight}" if weight else "")
        try:
            css = urllib.request.urlopen(urllib.request.Request(q, headers={"User-Agent": "Python-urllib/3"}), timeout=30).read().decode()
            url = re.search(r"url\((https://[^)]+\.(?:ttf|otf))\)", css).group(1)
            data = urllib.request.urlopen(url, timeout=60).read()
        except Exception as e:
            sys.exit(f"font.py: Google Fonts has no '{family}' or cannot be reached ({e}). --list shows names that work; a .ttf path works too.")
        cache.mkdir(parents=True, exist_ok=True)
        f.write_bytes(data)
    return f, f"{name}, from Google Fonts (SIL Open Font License or Apache 2.0)"


def main():
    if "--list" in sys.argv:
        return print(MOODS.strip())
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("family"); ap.add_argument("cap", type=int, help="height of a capital letter in pixels")
    ap.add_argument("name", help="C name, e.g. F_BIG"); ap.add_argument("--chars", help="only these (saves flash); default ASCII and the German umlauts")
    ap.add_argument("--spacing", type=int, default=0, help="extra pixels between letters"); ap.add_argument("--crisp", action="store_true", help="no soft edges (pixel fonts)")
    ap.add_argument("-o", "--out", required=True)
    a = ap.parse_args()
    if not re.fullmatch(r"[A-Za-z_]\w*", a.name): sys.exit("font.py: the name has to be a C name, e.g. F_BIG")
    from PIL import Image, ImageDraw, ImageFont
    path, origin = fetch(a.family)
    chars = sorted(set(a.chars)) if a.chars else sorted([chr(c) for c in range(32, 127)] + list("ÄÖÜäöüß"))
    if a.chars and not all(d in chars for d in "0123456789"): print(f"  {a.name} has not all digits: a number written in it shows empty boxes. Add 0123456789 to --chars if it will ever show one.")
    if any(not (32 <= ord(c) <= 126 or 161 <= ord(c) <= 255) for c in chars): sys.exit("font.py: only plain ASCII and the accented letters of western Europe work")
    size = next(s for s in range(4, 400) if -ImageFont.truetype(str(path), s).getbbox("H", anchor="ls")[1] >= a.cap)
    font = ImageFont.truetype(str(path), size)
    boxes = {c: font.getbbox(c, anchor="ls") for c in chars}
    ink = [b for c, b in boxes.items() if c != " "]
    top, bottom = min(b[1] for b in ink), max(b[3] for b in ink)
    pad, h = max(0, max(-b[0] for b in ink)), bottom - top
    if h > 255: sys.exit("font.py: too big")
    first, last = ord(chars[0]), ord(chars[-1]); adv, bw, off, data = [], [], [], bytearray()
    for code in range(first, last + 1):
        c = chr(code); off.append(len(data))
        if c not in boxes: adv.append(0); bw.append(0); continue
        w = max(0, boxes[c][2] + pad) if c != " " else 0
        adv.append(min(255, round(font.getlength(c)) + a.spacing)); bw.append(w)
        if not w: continue
        im = Image.new("L", (w, h)); ImageDraw.Draw(im).text((pad, -top), c, font=font, fill=255, anchor="ls")
        px = [min(15, (v + 8) // 17) if not a.crisp else (15 if v > 110 else 0) for v in im.tobytes()]
        for y in range(h):
            row = px[y * w:(y + 1) * w] + [0]
            data += bytes(row[i] << 4 | row[i + 1] for i in range(0, w, 2))
    if len(data) > 65535: sys.exit(f"font.py: {len(data)} bytes, more than 65535. Take fewer --chars or a smaller size.")
    n, lst = a.name, lambda v: ", ".join(map(str, v))
    body = "\n".join("    " + "".join(f"{b}," for b in data[i:i + 32]) for i in range(0, len(data), 32))
    block = (f"/* font {n}: {origin}; capitals {a.cap} px, line {h} px, {len(data)} bytes. font.py {hashlib.sha1(bytes(data)).hexdigest()[:8]} */\n"
             f"static const uint8_t {n}_DATA[] = {{\n{body}\n}};\nstatic const uint8_t {n}_ADV[] = {{{lst(adv)}}}, {n}_BW[] = {{{lst(bw)}}};\n"
             f"static const uint16_t {n}_OFF[] = {{{lst(off)}}};\n"
             f"enum {{ {n}_TOP = {-top - a.cap}, {n}_CAP = {a.cap} }};   /* caps(x, y, {n}, ...) puts the top of the capitals at y */\n"
             f"static const felucca_font_t {n} __attribute__((unused)) = {{{h}, {pad}, {first}, {last}, {n}_ADV, {n}_BW, {n}_OFF, {n}_DATA}};\n/* end {n} */\n")
    out = Path(a.out); old = out.read_text(encoding="utf-8") if out.exists() else "/* made by scripts/font.py; include after platform.c */\n#pragma once\n"
    old = re.sub(rf"/\* font {re.escape(n)}: .*?/\* end {re.escape(n)} \*/\n", "", old, flags=re.S)
    out.write_text(old + block, encoding="utf-8")
    print(f"{n}: {origin}. Capitals {a.cap} px, a line is {h} px high, {len(data) / 1024:.1f} KB -> {out}")
    print(f"  caps(x, y, {n}, \"PLAY\", colour, 1, 255) puts the top of the capitals at y; a word: " + ", ".join(f"{t} = {round(font.getlength(t)) + a.spacing * len(t)} px" for t in ("PLAY", "120") if all(c in boxes for c in t)))


if __name__ == "__main__": main()
