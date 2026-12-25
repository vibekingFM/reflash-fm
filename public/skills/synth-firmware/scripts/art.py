#!/usr/bin/env python3
"""Pictures made of code, with light, volume and material. Import it from a script of your own, look at the PNG, change it, look again:

  # art/lamp.py            run it with: PYTHONPATH=tools/fm1 python3 art/lamp.py     (needs numpy and Pillow)
  from art import *
  p = Picture(240, 240, "#1b1a2e")                                  # no colour: see-through, for sprites
  hill = p.curve([(-20,190),(60,150),(150,175),(260,140),(260,260),(-20,260)])
  p.fill(hill, p.ramp("#3c2a55", "#120d20", 140, 240))              # a colour, or an array of colours like this ramp from y 140 to y 240
  moon = p.disc(170, 60, 26)
  p.glow(moon, "#ffd9a0", 60); p.body(moon, "#ffe9c4", 26)          # body: as if it were round and that thick, lit by p.sun
  p.paper(.05); p.save("art/lamp.png")

Shapes are distances: arrays that say for every pixel how far it is to the edge, negative inside. So they can be calculated with: minimum(a, b) both,
maximum(a, -b) a without b, melt(a, b, 12) run together like drops, a - 4 fatter, abs(a) - 2 only the outline, a + 3 * p.noise(9) a torn edge.
  p.disc(x, y, r)  p.oval(x, y, rx, ry, turn)  p.box(x, y, w, h, corner, turn)  p.stroke([(x, y), ...], width, end_width)  p.poly(points)  p.curve(points)
Paint: p.fill(shape, colour, alpha)  p.body(shape, colour, thick, gloss, rim)  p.shadow(shape, dx, dy, soft, alpha)  p.glow(shape, colour, reach, alpha)
Whole picture: p.paper(amount)  p.dark_corners(amount)  p.pixels(60, 12) = as pixel art, 60 pixels wide with 12 colours

Real space: solid(world, 240, 240, eye=(0, 1.5, 5), at=(0, 0, 0), zoom=1.7, sun=(-.6, 1, .5)) returns a Picture. world(q) gets points (n x 3; x right, y up,
z towards you) and returns distance and colour, put together with put(part, part, ...): the nearest one shows; melted(k, part, part) flows together.
  def world(q): return put((ball(q, (0, .8, 0), .8), "#f3b13c", .6), (floor(q, 0), "#30415c"))      # a part: distance, colour[, gloss 0..1]
  ball(q, at, r)  block(q, at, (x, y, z), corner)  tube(q, from, to, r)  donut(q, at, r, thick)  floor(q, y)
Movement: draw the same thing for several moments and save them side by side with sheet([p1, p2, ...], "walk.png"), for image_part. Then tools/fm1/image.py."""
import numpy as np
from numpy import minimum, maximum

F = np.float32
def rgb(c):
    """'#rrggbb', (r, g, b) or an array of colours -> light, 0..1"""
    if isinstance(c, str): c = [int(c.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    a = np.asarray(c, F)
    return (a / 255) ** 2.2 if a.ndim == 1 else a
def melt(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def _unit(v): v = np.asarray(v, F); return v / np.sqrt((v * v).sum(-1, keepdims=True) + 1e-9)
def _blur(a, r):
    """soft edges: three box blurs, r in pixels of the array"""
    n = max(1, int(r * .6)); k = 2 * n + 1
    for ax in (0, 1) * 3:
        c = np.cumsum(np.pad(a, [(n + 1, n) if i == ax else (0, 0) for i in range(a.ndim)], mode="edge"), ax, dtype=np.float64)
        a = ((np.take(c, range(k, c.shape[ax]), ax) - np.take(c, range(0, c.shape[ax] - k), ax)) / k).astype(F)
    return a


class Picture:
    def __init__(p, w, h, colour=None, fine=4):
        p.w, p.h, p.fine = w, h, fine; H, W = h * fine, w * fine
        p.y, p.x = [((g + .5) / fine).astype(F) for g in np.mgrid[0:H, 0:W]]
        p.c = np.zeros((H, W, 3), F); p.a = np.zeros((H, W), F); p.sun = (-.5, -.75, .7); p.seed = 1
        if colour is not None: p.c[:] = rgb(colour); p.a[:] = 1
    # ---- shapes
    def _turned(p, x, y, turn): t = np.radians(turn); u, v = p.x - x, p.y - y; return u * np.cos(t) + v * np.sin(t), v * np.cos(t) - u * np.sin(t)
    def disc(p, x, y, r): return np.hypot(p.x - x, p.y - y) - r
    def oval(p, x, y, rx, ry, turn=0): u, v = p._turned(x, y, turn); k = np.hypot(u / rx, v / ry); return (k - 1) * np.hypot(u, v) / maximum(k, .05)
    def box(p, x, y, w, h, corner=0, turn=0):
        """x, y is the middle"""
        u, v = p._turned(x, y, turn); u, v = abs(u) - w / 2 + corner, abs(v) - h / 2 + corner
        return np.hypot(maximum(u, 0), maximum(v, 0)) + minimum(maximum(u, v), 0) - corner
    def stroke(p, pts, width=2, end_width=None):
        """a line through the points, round ends, thinner or thicker towards the end"""
        end = width if end_width is None else end_width; n = len(pts) - 1; d = np.full(p.x.shape, 1e9, F)
        for i, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
            ux, uy = bx - ax, by - ay; t = np.clip(((p.x - ax) * ux + (p.y - ay) * uy) / (ux * ux + uy * uy + 1e-9), 0, 1)
            d = minimum(d, np.hypot(p.x - ax - t * ux, p.y - ay - t * uy) - (width + (end - width) * (i + t) / n) / 2)
        return d
    def poly(p, pts):
        d = np.full(p.x.shape, 1e9, F); inside = np.zeros(p.x.shape, bool)
        for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
            ux, uy = bx - ax, by - ay; t = np.clip(((p.x - ax) * ux + (p.y - ay) * uy) / (ux * ux + uy * uy + 1e-9), 0, 1)
            d = minimum(d, np.hypot(p.x - ax - t * ux, p.y - ay - t * uy))
            if uy: inside ^= ((ay > p.y) != (by > p.y)) & (p.x < (p.y - ay) * ux / uy + ax)
        return np.where(inside, -d, d)
    def smooth(p, pts, closed=True, steps=8):
        """points -> more points on a soft curve through them (also good for stroke)"""
        q = np.asarray(pts, F); n = len(q); at = (lambda i: q[i % n]) if closed else (lambda i: q[min(max(i, 0), n - 1)]); out = []
        for i in range(n if closed else n - 1):
            a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
            for t in np.arange(steps) / steps: out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
        return out if closed else out + [tuple(q[-1])]
    def curve(p, pts): return p.poly(p.smooth(pts))
    # ---- material
    def noise(p, size, rough=.5, stretch=(1, 1)):
        """clouds from -1 to 1, the biggest `size` pixels wide; stretch=(8, 1) makes fibres: wood, brushed metal, water"""
        p.seed += 1; r = np.random.default_rng(p.seed); out = np.zeros(p.x.shape, F); amp, total = 1., 0.
        for _ in range(5):
            u, v = p.x / size / stretch[0], p.y / size / stretch[1]; g = r.uniform(-1, 1, (int(v.max()) + 3, int(u.max()) + 3)).astype(F); i, j = v.astype(int), u.astype(int); s, t = v - i, u - j
            s, t = s * s * (3 - 2 * s), t * t * (3 - 2 * t); out += amp * ((g[i, j] * (1 - t) + g[i, j + 1] * t) * (1 - s) + (g[i + 1, j] * (1 - t) + g[i + 1, j + 1] * t) * s); total += amp; amp *= rough; size = max(size / 2, .5)
        return out / total * 1.6
    def ramp(p, top, bottom, y0=0, y1=None): t = np.clip((p.y - y0) / ((p.h if y1 is None else y1) - y0), 0, 1)[..., None]; return rgb(top) * (1 - t) + rgb(bottom) * t
    def tint(p, colour, by): """colour, lighter and darker by an array (a noise)"""; return rgb(colour) * maximum(1 + by[..., None], 0)
    # ---- paint
    def _lay(p, col, a): a = np.clip(a, 0, 1).astype(F); n = a + p.a * (1 - a); p.c = (rgb(col) * a[..., None] + p.c * (p.a * (1 - a))[..., None]) / maximum(n, 1e-6)[..., None]; p.a = n
    def inside(p, d): return np.clip(.5 - d * p.fine, 0, 1)
    def fill(p, d, colour, alpha=1): p._lay(colour, p.inside(d) * alpha)
    def shadow(p, d, dx=3, dy=5, soft=6, alpha=.5):
        a = _blur(p.inside(d), soft * p.fine); f = p.fine; a = np.roll(a, (int(dy * f), int(dx * f)), (0, 1)); p._lay("#000000", a * alpha * (p.a if p.a.min() < 1 else 1))
    def glow(p, d, colour, reach=20, alpha=.8): g = np.exp(-maximum(d, 0) / reach * 2.5) * alpha; p.c = p.c + rgb(colour) * g[..., None]; p.a = maximum(p.a, np.clip(g, 0, 1))
    def body(p, d, colour, thick=12, gloss=.35, rim=.15, alpha=1):
        """the shape as a thing with volume. thick: how far from the edge until it is flat; small = a pressed sheet, as big as the shape = a ball"""
        t = np.clip(-d / thick, 0, 1); z = np.sqrt(maximum(1 - (1 - t) ** 2, 0)) * thick; z = _blur(z.astype(F), max(1, thick * p.fine * .06)); gy, gx = np.gradient(z * p.fine)
        n = _unit(np.stack([-gx, -gy, np.ones_like(gx)], -1)); l = _unit(p.sun); lit = np.clip((n * l).sum(-1), 0, 1); up = .5 - .5 * n[..., 1]; h = _unit(l + np.array([0, 0, 1], F)); s = np.clip((n * h).sum(-1), 0, 1)
        col = rgb(colour) * (.18 + .22 * up + .85 * lit)[..., None] + (gloss * s ** 40 + gloss * .25 * s ** 8 + rim * (1 - n[..., 2]) ** 3 * up)[..., None]; p._lay(col, p.inside(d) * alpha)
    # ---- the whole
    def paper(p, amount=.05): r = np.random.default_rng(7); g = np.kron(r.normal(0, 1, (p.h, p.w)), np.ones((p.fine, p.fine))).astype(F); p.c = p.c * maximum(1 + amount * (g + p.noise(14)), 0)[..., None]
    def dark_corners(p, amount=.4): p.c = p.c * (1 - amount * np.clip(np.hypot(p.x / p.w - .5, p.y / p.h - .5) * 1.5, 0, 1) ** 2)[..., None]
    def image(p):
        from PIL import Image
        f = p.fine; box = lambda a: a.reshape(p.h, f, p.w, f, -1).mean((1, 3)); a = box(p.a[..., None]); c = box(p.c * p.a[..., None]) / maximum(a, 1e-6); c = c / (1 + maximum(c.max(-1, keepdims=True) - 1, 0))      # too bright stays its colour
        return Image.fromarray((np.concatenate([np.clip(c, 0, 1) ** (1 / 2.2), a], -1) * 255 + .5).astype(np.uint8), "RGBA")
    def pixels(p, wide=60, colours=12):
        """as pixel art: an Image, small and big again, few colours, hard edges. Shapes need thick lines to survive it"""
        from PIL import Image
        im = p.image(); small = im.resize((wide, round(p.h * wide / p.w)), Image.BOX); a = small.getchannel("A").point(lambda v: 255 * (v > 127)); q = small.convert("RGB").quantize(colours, dither=Image.Dither.NONE).convert("RGBA"); q.putalpha(a); return q.resize(im.size, Image.NEAREST)
    def save(p, name): p.image().save(name); print(f"{name}: {p.w} x {p.h}"); return p


def sheet(pictures, name):
    from PIL import Image
    ims = [q.image() if isinstance(q, Picture) else q for q in pictures]; w, h = ims[0].size; s = Image.new("RGBA", (w * len(ims), h))
    for i, im in enumerate(ims): s.paste(im, (i * w, 0))
    s.save(name); print(f"{name}: {len(ims)} pictures of {w} x {h} side by side")


# ---- things in space
def _len(v): return np.sqrt((v * v).sum(-1))
def ball(q, at, r): return _len(q - np.array(at, F)) - r
def block(q, at, size, corner=.05): v = abs(q - np.array(at, F)) - np.array(size, F) / 2 + corner; return _len(maximum(v, 0)) + minimum(v.max(-1), 0) - corner
def tube(q, a, b, r): a, u = np.array(a, F), np.array(b, F) - np.array(a, F); t = np.clip(((q - a) @ u) / (u @ u), 0, 1); return _len(q - a - t[:, None] * u) - r
def donut(q, at, r, thick): v = q - np.array(at, F); return np.hypot(np.hypot(v[:, 0], v[:, 2]) - r, v[:, 1]) - thick          # lies flat; swap columns of q to stand it up
def floor(q, y=0): return q[:, 1] - y
def _part(t): d = t[0]; c = rgb(t[1]); return d, np.broadcast_to(c, (len(d), 3)), np.broadcast_to(np.asarray(t[2] if len(t) > 2 else .2, F), d.shape)
def put(*parts):
    d, c, g = _part(parts[0])
    for t in parts[1:]: e, k, s = _part(t); m = e < d; d, c, g = np.where(m, e, d), np.where(m[:, None], k, c), np.where(m, s, g)
    return d, c, g
def melted(k, *parts):
    d, c, g = _part(parts[0])
    for t in parts[1:]: e, f, s = _part(t); h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h); c = f + (c - f) * h[:, None]; g = s + (g - s) * h
    return d, c, g
def solid(world, w=240, h=240, eye=(0, 1.5, 5), at=(0, 0, 0), zoom=1.7, sun=(-.6, 1, .5), sky=("#8fb4e0", "#e9dcc8"), back=None, fine=2, sun_colour="#fff1da", far=30):
    """back: colour behind everything (None: see-through). sky: light from above and from below, it colours the shadows"""
    p = Picture(w, h, None, fine); eye = np.array(eye, F); f = _unit(np.array(at, F) - eye); r = _unit(np.cross(f, [0, 1, 0])); u = np.cross(r, f)
    X, Y = (p.x.ravel() / w - .5) * 2 * w / h, (.5 - p.y.ravel() / h) * 2; ray = _unit(f * zoom + X[:, None] * r + Y[:, None] * u).astype(F); n = len(ray); dist = lambda q: world(q)[0].astype(F)
    def march(o, d, start, end, steps, soft=0):
        t = np.full(len(o), start, F); live = np.arange(len(o)); hit = np.zeros(len(o), bool); light = np.ones(len(o), F)
        for _ in range(steps):
            if not len(live): break
            e = dist(o[live] + d[live] * t[live, None]); hit[live] = e < .0015 * (1 + t[live] * .3)
            if soft: light[live] = minimum(light[live], np.clip(soft * e / t[live], 0, 1))
            t[live] += maximum(e, .004) * .9; live = live[~hit[live] & (t[live] < end)]
        return t, hit, np.where(hit, 0, light)
    t, hit, _ = march(np.broadcast_to(eye, (n, 3)), ray, .05, far, 110); i = np.flatnonzero(hit); q = eye + ray[i] * t[i, None]; _, col, gloss = world(q); e = .002
    N = _unit(np.stack([dist(q + np.eye(3, dtype=F)[k] * e) - dist(q - np.eye(3, dtype=F)[k] * e) for k in range(3)], -1)); L = _unit(sun); _, _, sh = march(q + N * .012, np.broadcast_to(L, q.shape), .02, 9, 45, 9)
    occ = sum((.12 * k - dist(q + N * .12 * k)) / 1.6 ** k for k in range(1, 5)); occ = np.clip(1 - 1.5 * occ, .1, 1); lit = np.clip(N @ L, 0, 1) * sh; H = _unit(L - ray[i]); s = np.clip((N * H).sum(-1), 0, 1); up = (.5 + .5 * N[:, 1])[:, None]
    amb = rgb(sky[0]) * up + rgb(sky[1]) * .45 * (1 - up); fres = (1 - np.clip(-(N * ray[i]).sum(-1), 0, 1)) ** 4
    out = col * (rgb(sun_colour) * 1.25 * lit[:, None] + amb * .55 * occ[:, None]) + (gloss * (s ** 60 * sh * 1.2 + fres * .45 * occ))[:, None] * (.4 + .6 * rgb(sky[0]))
    c = np.zeros((n, 3), F); a = np.zeros(n, F)
    if back is not None: c[:] = rgb(back); a[:] = 1; m = np.clip((t[i] - far * .4) / (far * .5), 0, 1)[:, None]; out = out * (1 - m) + rgb(back) * m
    c[i] = out; a[i] = 1; p.c, p.a = c.reshape(p.c.shape), a.reshape(p.a.shape); return p


if __name__ == "__main__": print(__doc__)
