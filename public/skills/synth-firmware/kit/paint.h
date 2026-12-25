/* paint.h: draw the whole picture again whenever you like; only what changed goes to the screen.
 * Public domain (CC0-1.0). Needs, before #include "platform.c":   #define CV_MAX (240u * 240u)
 *
 *   if (paint_due(33)) { paint_begin(bg);  ... draw everything ...  paint_show(); }
 *
 * Why it matters: the screen takes 77 ms for a full picture. paint_show() finds the 16 x 16 squares that differ from
 * what is on the screen and sends those. A meter, a needle and a few numbers cost 5 to 10 ms (smooth). A background
 * that moves everywhere costs 77 (13 pictures a second): let things move on a still ground. Something big and fast can be
 * seen half drawn for a moment: move small things, and big ones slowly.
 *
 * Shapes have soft edges and take sixteenths of a pixel, so slow movement glides: P(120) is pixel 120.
 * Colours: RGB(r, g, b). Angles: 0..65535 is a full turn, 0 points up, clockwise. a = opacity 0..255. */
#ifndef PAINT_H
#define PAINT_H
#include <stdint.h>
#define P(x) ((int32_t)((x) * 16))
#define PT static __attribute__((unused))
#define PTI static inline __attribute__((always_inline, unused))

/* ---- colour */
PTI uint16_t mixc(uint32_t a, uint32_t b, uint32_t t)   /* a .. b, t 0..255 */
{
    uint32_t x = (a | a << 16) & 0x07E0F81Fu, y = (b | b << 16) & 0x07E0F81Fu, r;
    t = (t + 4u) >> 3; r = (x + (((y - x) * t) >> 5)) & 0x07E0F81Fu; return (uint16_t)(r | r >> 16);
}
PT uint16_t hsv(uint32_t h, uint32_t s, uint32_t v)     /* h 0..1535 (red, yellow 256, green 512, cyan, blue 1024, pink), s and v 0..255 */
{
    uint32_t f = h & 255u, k = (h >> 8) % 6u, lo = v * (255u - s) / 255u, d = v - lo, up = lo + d * f / 255u, dn = lo + d * (255u - f) / 255u;
    uint32_t r = k == 0 || k == 5 ? v : k == 1 ? dn : k == 4 ? up : lo, g = k == 1 || k == 2 ? v : k == 3 ? dn : k == 0 ? up : lo, b = k == 3 || k == 4 ? v : k == 5 ? dn : k == 2 ? up : lo;
    return RGB(r, g, b);
}
PTI int32_t clip_px(int32_t v) { return v < 0 ? 0 : v > 240 ? 240 : v; }
PTI void dot(int32_t x, int32_t y, uint32_t c, uint32_t a)
{
    uint16_t *p; if ((uint32_t)x >= 240u || (uint32_t)y >= 240u || !a) return;
    p = &cv_px[y * 240 + x]; *p = a >= 252u ? swap16(c) : swap16(mixc(swap16(*p), c, a));
}

/* ---- the picture */
static uint32_t pt_pictures, pt_seen[225]; static uint16_t pt_strip[2][240 * 16]; static uint8_t pt_side;
PT void paint_begin(uint16_t bg) { cv_oy = 0; cv_begin(240, 240, bg); }
PT void paint_all(void) { uint32_t i; for (i = 0; i < 225u; i++) pt_seen[i] = 0; }      /* the next show sends everything */
/* 1 when it is time for the next picture (every `ms`). Between pictures the loop has nothing to do, which saves the battery. */
PT int paint_due(uint32_t ms) { static uint32_t t; if (fm1_ms - t < ms) return 0; t = fm1_ms; return 1; }
PT uint32_t paint_show(void)                            /* returns how many squares went out (225 = the whole screen) */
{
    uint32_t ty, tx, y, x, n, sent = 0; pt_pictures++;
    for (ty = 0; ty < 15u; ty++)
        for (tx = 0; tx < 15u; tx += n + 1u) {
            for (n = 0; tx + n < 15u; n++) {
                uint32_t h = 2166136261u;
                for (y = 0; y < 16u; y++) { const uint32_t *p = (const uint32_t *)(const void *)&cv_px[((ty * 16u + y) * 15u + tx + n) * 16u]; for (x = 0; x < 8u; x++) h = ((h << 5 | h >> 27) ^ p[x]) * 16777619u; }
                h |= 1u; if (h == pt_seen[ty * 15u + tx + n]) break; pt_seen[ty * 15u + tx + n] = h;
            }
            if (n) {
                uint16_t *o = pt_strip[pt_side ^= 1u];
                for (y = 0; y < 16u; y++) { const uint16_t *p = &cv_px[(ty * 16u + y) * 240u + tx * 16u]; for (x = 0; x < n * 16u; x++) *o++ = p[x]; }
                lcd_blit(tx * 16u, ty * 16u, n * 16u, 16u, pt_strip[pt_side]); sent += n;
            }
        }
    return sent;
}

/* ---- areas (whole pixels) */
PT void box(int32_t x, int32_t y, int32_t w, int32_t h, uint32_t c, uint32_t a)
{
    int32_t i, j; if (a >= 252u) { cv_rect(x, y, w, h, (uint16_t)c); return; }
    for (j = y; j < y + h; j++) for (i = x; i < x + w; i++) dot(i, j, c, a);
}
/* from colour c0 (top) to c1 (bottom), dithered so that dark skies show no stripes */
PT void fade(int32_t x, int32_t y, int32_t w, int32_t h, uint32_t c0, uint32_t c1)
{
    static const uint8_t B[16] = {0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5};
    int32_t i, j, r0 = (int32_t)(c0 >> 11), g0 = (int32_t)(c0 >> 5 & 63u), b0 = (int32_t)(c0 & 31u), r1 = (int32_t)(c1 >> 11), g1 = (int32_t)(c1 >> 5 & 63u), b1 = (int32_t)(c1 & 31u);
    for (j = 0; j < h; j++) {
        int32_t r = r0 * 256 + (r1 - r0) * 256 * j / (h > 1 ? h - 1 : 1), g = g0 * 256 + (g1 - g0) * 256 * j / (h > 1 ? h - 1 : 1), b = b0 * 256 + (b1 - b0) * 256 * j / (h > 1 ? h - 1 : 1);
        if ((uint32_t)(y + j) < 240u) for (i = 0; i < w; i++) if ((uint32_t)(x + i) < 240u) { int32_t d = B[((y + j) & 3) * 4 + ((x + i) & 3)] * 16; cv_px[(y + j) * 240 + x + i] = swap16((uint32_t)(((r + d) >> 8) << 11 | ((g + d) >> 8) << 5 | ((b + d) >> 8))); }
    }
}
PT void veil(int32_t x, int32_t y, int32_t w, int32_t h, uint32_t c, uint32_t a) { box(x, y, w, h, c, a > 251u ? 251u : a); }   /* tint what is there */

/* ---- shapes (sixteenths) */
PT int32_t root32(uint32_t v) { uint32_t r = 0, b = 1u << 30; while (b > v) b >>= 2; while (b) { if (v >= r + b) { v -= r + b; r = (r >> 1) + b; } else r >>= 1; b >>= 2; } return (int32_t)r; }
PT int32_t sin16(uint32_t a)                            /* a 0..65535 -> -32767..32767 */
{
    int32_t p = (int16_t)a, x, x2; p *= 2; if (p > 32768) p = 65536 - p; else if (p < -32768) p = -65536 - p;
    x = p; x2 = (x * (x >> 2)) >> 13; x = (int32_t)(((int64_t)x * (51456 - ((x2 * (21041 - ((2355 * x2) >> 15))) >> 15))) >> 15);
    return x > 32767 ? 32767 : x < -32767 ? -32767 : x;
}
/* the point at angle a, distance r from (cx, cy) */
#define AT_X(cx, r, a) ((cx) + (((r) * sin16(a)) >> 15))
#define AT_Y(cy, r, a) ((cy) - (((r) * sin16((a) + 16384u)) >> 15))
PT void ring(int32_t cx, int32_t cy, int32_t r, int32_t w, uint32_t c, uint32_t a)       /* w wide, going inwards from r; w >= r: a disc */
{
    int32_t x, y, ri = r - w, o1 = (r + 8) * (r + 8), i1 = r > 8 ? (r - 8) * (r - 8) : 0, o2 = ri > 8 ? (ri - 8) * (ri - 8) : -1, i2 = ri > 0 ? (ri + 8) * (ri + 8) : -1;
    for (y = (cy - r - 16) >> 4; y <= (cy + r + 16) >> 4; y++) {
        int32_t dy = y * 16 + 8 - cy, in, hole = 0;
        if ((uint32_t)y >= 240u || dy * dy >= o1) continue;
        in = root32((uint32_t)(o1 - dy * dy)); if (dy * dy < o2) hole = root32((uint32_t)(o2 - dy * dy));
        for (x = (cx - in) >> 4; x <= (cx + in) >> 4; x++) {
            int32_t dx = x * 16 + 8 - cx, d = dx * dx + dy * dy, k = 256, s;
            if (d <= o2) { x = (cx + hole) >> 4; continue; }     /* over the hole in one step */
            if (d >= o1) continue;
            if (d > i1 || d < i2) { s = root32((uint32_t)d); if (d > i1) k = (r + 8 - s) * 16; if (d < i2) k = k * clip(s - ri + 8, 0, 16) >> 4; }
            dot(x, y, c, (uint32_t)(clip(k, 0, 256) * (int32_t)a) >> 8);
        }
    }
}
PT void disc(int32_t cx, int32_t cy, int32_t r, uint32_t c, uint32_t a) { ring(cx, cy, r, r + 16, c, a); }
/* an ellipse, rx and ry at least P(3): a ball that squashes when it lands, a shadow, an eye */
PT void oval(int32_t cx, int32_t cy, int32_t rx, int32_t ry, uint32_t c, uint32_t a)
{
    int32_t x, y, su, u, v, edge; rx = clip(rx, 48, 4000); ry = clip(ry, 48, 4000); su = (16 << 16) / rx; edge = 25165824 / (rx < ry ? rx : ry);
    for (y = (cy - ry - 8) >> 4; y <= (cy + ry + 8) >> 4; y++) {
        if ((uint32_t)y >= 240u) continue;
        v = (y * 16 + 8 - cy) * 1024 / ry; x = (cx - rx - 8) >> 4; u = (x * 16 + 8 - cx) * 4096 / rx * 16;                       /* the edge is where (u, v) is 1024 long */
        for (; x <= (cx + rx + 8) >> 4; x++, u += su) {
            int32_t p = u >> 6, f = p * p + v * v - 1048576, k = 256;
            if (f > edge) continue;
            if (f > -edge) { int32_t gu = p * 1024 / rx, gv = v * 1024 / ry; k = clip(8 - f / (int32_t)(root32((uint32_t)(gu * gu) + (uint32_t)(gv * gv)) * 2u + 1u), 0, 16) * 16; }
            dot(x, y, c, (uint32_t)(k * (int32_t)a) >> 8);
        }
    }
}
/* light around a point, fading out at r */
PT void glow(int32_t cx, int32_t cy, int32_t r, uint32_t c, uint32_t a)
{
    int32_t x, y, rr = r >> 4, r2 = rr * rr, X = cx >> 4, Y = cy >> 4; if (r2 < 1) return;
    for (y = -rr; y <= rr; y++) for (x = -rr; x <= rr; x++) { int32_t d = x * x + y * y; if (d < r2) { d = 255 - d * 255 / r2; dot(X + x, Y + y, c, (uint32_t)(d * d >> 8) * a >> 8); } }
}
/* a line with round ends, w wide */
PT void line(int32_t x0, int32_t y0, int32_t x1, int32_t y1, int32_t w, uint32_t c, uint32_t a)
{
    int32_t dx = x1 - x0, dy = y1 - y0, len = root32((uint32_t)(dx * dx + dy * dy)), h = w * 8 / 16, i, j, steep = (dy < 0 ? -dy : dy) > (dx < 0 ? -dx : dx);
    int32_t m0 = steep ? y0 : x0, m1 = steep ? y1 : x1, n0 = steep ? x0 : y0, dm = steep ? dy : dx, dn = steep ? dx : dy, lo = m0 < m1 ? m0 : m1, hi = m0 < m1 ? m1 : m0, reach = h + (h >> 1) + 24;
    if (len < 4) { disc(x0, y0, h, c, a); return; }
    for (i = (lo - h - 8) >> 4; i <= (hi + h + 8) >> 4; i++) {
        int32_t m = i * 16 + 8, mid;
        if ((uint32_t)i >= 240u) continue;
        mid = n0 + (int32_t)((int64_t)(clip(m, lo, hi) - m0) * ((dn << 12) / dm) >> 12);
        for (j = (mid - reach) >> 4; j <= (mid + reach) >> 4; j++) {
            int32_t px = (steep ? j : i) * 16 + 8 - x0, py = (steep ? i : j) * 16 + 8 - y0, t = (px * dx + py * dy) / len, d;
            if (t < 0) d = root32((uint32_t)(px * px + py * py)); else if (t > len) { px -= dx; py -= dy; d = root32((uint32_t)(px * px + py * py)); } else { d = (px * dy - py * dx) / len; if (d < 0) d = -d; }
            d = h + 8 - d; if (d > 0) dot(steep ? j : i, steep ? i : j, c, (uint32_t)(d > 16 ? 16 : d) * a >> 4);
        }
    }
}
/* part of a ring from angle a0 clockwise to a1, round ends: dials, progress, rainbows */
PT void arc(int32_t cx, int32_t cy, int32_t r, int32_t w, uint32_t a0, uint32_t a1, uint32_t c, uint32_t a)
{
    int32_t x, y, ri = r - w, mid = r - w / 2, sx = sin16(a0), sy = -sin16(a0 + 16384u), ex = sin16(a1), ey = -sin16(a1 + 16384u); uint32_t span = (a1 - a0) & 65535u;
    if (!span) return;
    for (y = (cy - r - 8) >> 4; y <= (cy + r + 8) >> 4; y++) for (x = (cx - r - 8) >> 4; x <= (cx + r + 8) >> 4; x++) {
        int32_t dx = x * 16 + 8 - cx, dy = y * 16 + 8 - cy, d = dx * dx + dy * dy, s, k, in0, in1;
        if (d >= (r + 8) * (r + 8) || (ri > 8 && d <= (ri - 8) * (ri - 8))) continue;
        in0 = sx * (dy >> 1) - sy * (dx >> 1) >= 0; in1 = ex * (dy >> 1) - ey * (dx >> 1) <= 0;    /* right of the start, left of the end */
        if (span <= 32768u ? !(in0 && in1) : !(in0 || in1)) {                                      /* outside: the round ends */
            int32_t qx = dx - ((mid * sx) >> 15), qy = dy - ((mid * sy) >> 15), e = root32((uint32_t)(qx * qx + qy * qy)), f;
            qx = dx - ((mid * ex) >> 15); qy = dy - ((mid * ey) >> 15); f = root32((uint32_t)(qx * qx + qy * qy)); k = w / 2 + 8 - (e < f ? e : f);
        } else { s = root32((uint32_t)d); k = r + 8 - s; if (s - ri + 8 < k) k = s - ri + 8; }
        if (k > 0) dot(x, y, c, (uint32_t)(k > 16 ? 16 : k) * a >> 4);
    }
}
/* a rectangle with round corners */
PT void card(int32_t x, int32_t y, int32_t w, int32_t h, int32_t r, uint32_t c, uint32_t a)
{
    int32_t i, j;
    for (j = y >> 4; j <= (y + h) >> 4; j++) for (i = x >> 4; i <= (x + w) >> 4; i++) {
        int32_t px = i * 16 + 8, py = j * 16 + 8, qx = px < x + r ? x + r - px : px > x + w - r ? px - x - w + r : 0, qy = py < y + r ? y + r - py : py > y + h - r ? py - y - h + r : 0, k;
        if (qx && qy) k = r + 8 - root32((uint32_t)(qx * qx + qy * qy)); else k = r + 8 - (qx > qy ? qx : qy);
        if (k > 0) dot(i, j, c, (uint32_t)(k > 16 ? 16 : k) * a >> 4);
    }
}
/* any filled shape: xy = {x0, y0, x1, y1, ...} in sixteenths, up to 64 corners. Hills, faces, letters, ships. */
PT void poly(const int16_t *xy, uint32_t n, int32_t ox, int32_t oy, uint32_t c, uint32_t a)
{
    static uint16_t cov[242]; int32_t ymin = 32767, ymax = -32768, y, s; uint32_t i;
    if (n > 64u) n = 64;
    for (i = 0; i < n; i++) { int32_t v = xy[2u * i + 1u] + oy; if (v < ymin) ymin = v; if (v > ymax) ymax = v; }
    if (ymin < 0) ymin = 0;
    if (ymax > 239 * 16 + 15) ymax = 239 * 16 + 15;
    for (y = ymin >> 4; y <= ymax >> 4; y++) {
        int32_t lo = 240, hi = -1;
        for (s = 2; s < 16; s += 4) {                   /* four thin rows per pixel row */
            int32_t q = y * 16 + s, X[16], k = 0, u, v;
            for (i = 0; i < n && k < 16; i++) {
                uint32_t j = i + 1u < n ? i + 1u : 0; int32_t ax = xy[2u * i] + ox, ay = xy[2u * i + 1u] + oy, bx = xy[2u * j] + ox, by = xy[2u * j + 1u] + oy;
                if ((ay <= q) == (by <= q)) continue;
                v = ax + (bx - ax) * (q - ay) / (by - ay); for (u = k++; u > 0 && X[u - 1] > v; u--) X[u] = X[u - 1]; X[u] = v;
            }
            for (u = 0; u + 1 < k; u += 2) {
                int32_t l = clip(X[u], 0, 3840), r = clip(X[u + 1], 0, 3840), p0 = l >> 4, p1 = r >> 4; if (r <= l) continue;
                if (p0 < lo) lo = p0;
                if (p1 > hi) hi = p1;
                if (p0 == p1) cov[p0] = (uint16_t)(cov[p0] + (r - l)); else { cov[p0] = (uint16_t)(cov[p0] + 16 - (l & 15)); for (v = p0 + 1; v < p1; v++) cov[v] = (uint16_t)(cov[v] + 16); cov[p1] = (uint16_t)(cov[p1] + (r & 15)); }
            }
        }
        for (; lo <= hi; lo++) { dot(lo, y, c, (cov[lo] > 63u ? 64u : cov[lo]) * a >> 6); cov[lo] = 0; }
    }
}
/* a curve through n points v[] (-32768..32767) over the area: waveforms, envelopes. w in sixteenths */
PT void curve(int32_t x, int32_t y, int32_t W, int32_t H, const int16_t *v, uint32_t n, int32_t w, uint32_t c, uint32_t a)   /* area in pixels */
{
    uint32_t i; int32_t px = 0, py = 0;
    for (i = 0; i < n; i++) { int32_t qx = P(x) + (int32_t)(i * (uint32_t)(W * 16) / (n > 1u ? n - 1u : 1u)), qy = P(y) + H * 8 - ((v[i] * H) >> 12); if (i) line(px, py, qx, qy, w, c, a); px = qx; py = qy; }
}

/* ---- words. Make fonts with scripts/font.py; FONT_S and FONT_L are the base's own (everybody's: pick yours) */
PT uint32_t letter(const char **s) { uint32_t c = (uint8_t)*(*s)++; if ((c & 0xFEu) == 0xC2u && **s) c = (c & 3u) << 6 | ((uint8_t)*(*s)++ & 63u); return c; }     /* umlauts and accents: the font needs them, see font.py */
PT int32_t glyph_of(const felucca_font_t *f, uint32_t c)              /* -1: the font has no such letter. It shows as an empty box: name it in font.py --chars */
{
    if (c >= 'a' && c <= 'z' && f->last < 'a') c -= 32u;
    return c < f->first || c > f->last || (c != ' ' && !f->bw[c - f->first]) ? -1 : (int32_t)(c - f->first);
}
PT int32_t text_wide(const felucca_font_t *f, const char *s) { int32_t w = 0, g; while (*s) { g = glyph_of(f, (uint8_t)letter(&s)); w += g < 0 ? f->h / 2 : f->adv[g]; } return w; }
#define text_w text_wide
/* What was written where in the last pictures. Only the tools read it: they tell when words run out of the picture or into each other. */
__attribute__((used)) static struct { uint32_t mark[2], n, picture; struct { uint32_t picture; int16_t x0, x1, y0, y1; char s[16]; } t[64]; } pt_said;
PT void pt_say(int32_t x0, int32_t x1, int32_t y0, int32_t y1, const char *s)
{
    uint32_t i, k = pt_said.n++ % 64u; for (i = 0; i < 15u && s[i]; i++) pt_said.t[k].s[i] = s[i];
    pt_said.t[k].s[i] = 0; pt_said.t[k].picture = pt_pictures; pt_said.picture = pt_pictures; pt_said.mark[0] = 0x57A1D5EEu; pt_said.mark[1] = ~0x57A1D5EEu;
    pt_said.t[k].x0 = (int16_t)x0; pt_said.t[k].x1 = (int16_t)x1; pt_said.t[k].y0 = (int16_t)y0; pt_said.t[k].y1 = (int16_t)y1;
}
PT int32_t text(int32_t x, int32_t y, const felucca_font_t *f, const char *s, uint32_t c, uint32_t align, uint32_t a)   /* align 0 left, 1 middle, 2 right of x. Returns the end */
{
    int32_t from, top = 999, end = -999; const char *all = s;
    if (align) x -= align == 1u ? text_w(f, s) / 2 : text_w(f, s);
    from = x;
    while (*s) {
        int32_t g = glyph_of(f, (uint8_t)letter(&s)); uint32_t w, row, i, j; const uint8_t *d;
        if (g < 0) { int32_t q = f->h / 2 - 2, k; for (k = 0; k < q; k++) { dot(x + k, y + q / 2, c, a); dot(x + k, y + q / 2 + q - 1, c, a); dot(x, y + q / 2 + k, c, a); dot(x + q - 1, y + q / 2 + k, c, a); } x += f->h / 2; continue; }
        w = f->bw[g]; row = (w + 1u) / 2u; d = f->data + f->off[g];
        for (j = 0; j < f->h; j++) { uint32_t ink = 0; for (i = 0; i < w; i++) { uint32_t v = d[j * row + i / 2u]; v = i & 1u ? v & 15u : v >> 4; if (v) { ink |= v; dot(x - f->pad + (int32_t)i, y + (int32_t)j, c, v * 17u * a >> 8); } }
            if (ink > 7u) { if ((int32_t)j < top) top = (int32_t)j; if ((int32_t)j > end) end = (int32_t)j; } }
        x += f->adv[g];
    }
    if (a > 40u && end >= top) pt_say(from, x, y + top, y + end, all);
    return x;
}
/* For fonts from font.py: y is the top of the capitals, whatever else is in the font (with umlauts a line starts higher up). F_BIG_CAP is their height.
 * In the middle of a box: caps(x, y + (h - F_BIG_CAP) / 2, F_BIG, "PLAY", c, 1, 255); */
#define caps(x, y, F, s, c, align, a) text(x, (y) - (F##_TOP), &F, s, c, align, a)
/* Words that change (messages, song and sound names, lyrics) never run out of the picture: broken between words into lines of at most w pixels,
 * all of them centred on x, the block centred on y. Returns the lines. words(120, 200, 224, &F_BIG, message, c, 255); */
PT int32_t words(int32_t x, int32_t y, int32_t w, const felucca_font_t *f, const char *s, uint32_t c, uint32_t a)
{
    char b[64]; int32_t pass, n = 0, k, i; const char *p, *q, *e;
    while (*s == ' ') s++;
    for (pass = 0; pass < 2; pass++, n = k) for (p = s, k = 0; *p; k++) {
        for (e = q = p; *q; ) {                         /* one more word, as long as the line holds it */
            while (*q && *q != ' ') q++;
            for (i = 0; p + i < q && i < 63; i++) b[i] = p[i];
            b[i] = 0; if (e != p && text_wide(f, b) > w) break;
            e = q; while (*q == ' ') q++;
        }
        for (i = 0; p + i < e && i < 63; i++) b[i] = p[i];
        b[i] = 0; if (pass) text(x, y - n * f->h / 2 + k * f->h, f, b, c, 1, a);
        for (p = e; *p == ' '; ) p++;
    }
    return n;
}
PT char *put_s(char *p, const char *s) { while (*s) *p++ = *s++; *p = 0; return p; }     /* p = put_s(buf, "BPM "); p = put_i(p, 120); */
PT char *put_i(char *p, int32_t v)
{
    char b[12]; uint32_t n = 0, u = v < 0 ? 0u - (uint32_t)v : (uint32_t)v; if (v < 0) *p++ = '-';
    do { b[n++] = (char)('0' + u % 10u); u /= 10u; } while (u);
    while (n) *p++ = b[--n];
    *p = 0; return p;
}

/* ---- pictures made with scripts/image.py. key: palette index that stays see-through (255 = none) */
typedef struct { uint16_t w, h; uint8_t bits, key; const uint16_t *pal; const uint8_t *data, *soft; } image_t;      /* soft: how solid each pixel is, 4 bits (image.py --soft): edges melt into any ground */
PTI uint32_t image_at(const image_t *m, int32_t x, int32_t y, uint32_t *a)          /* the colour there, and how solid, 0..255 */
{
    uint32_t i = (uint32_t)y * (m->bits == 4u ? (m->w + 1u) / 2u : m->w), v = m->bits == 4u ? (x & 1 ? m->data[i + ((uint32_t)x >> 1)] & 15u : m->data[i + ((uint32_t)x >> 1)] >> 4) : m->data[i + (uint32_t)x];
    if (m->soft) { uint8_t b = m->soft[(uint32_t)y * ((m->w + 1u) / 2u) + ((uint32_t)x >> 1)]; *a = (x & 1 ? b & 15u : b >> 4) * 17u; } else *a = v == m->key ? 0 : 255;
    return m->pal[v == m->key ? 0 : v];
}
PT void image_part(int32_t x, int32_t y, const image_t *m, int32_t sx, int32_t sy, int32_t w, int32_t h, uint32_t a)      /* a frame out of a sheet */
{
    int32_t i, j; uint32_t row = m->bits == 4u ? (m->w + 1u) / 2u : m->w;
    if (m->soft) { for (j = 0; j < h; j++) if ((uint32_t)(y + j) < 240u) for (i = 0; i < w; i++) { uint32_t k, c = image_at(m, sx + i, sy + j, &k); if (k) dot(x + i, y + j, c, k * a / 255u); } return; }
    for (j = 0; j < h; j++) { const uint8_t *d = m->data + (uint32_t)(sy + j) * row; if ((uint32_t)(y + j) >= 240u) continue;
        for (i = 0; i < w; i++) { uint32_t v = m->bits == 4u ? ((sx + i) & 1 ? d[(sx + i) >> 1] & 15u : d[(sx + i) >> 1] >> 4) : d[sx + i]; if (v != m->key) dot(x + i, y + j, m->pal[v], a); } }
}
/* the same turned and sized around its middle (cx, cy whole pixels; or around px, py inside the frame, the pin of a needle, a shoulder): angle 65536 = a full turn,
 * size 256 = as it is; wide and high apart, for squash and stretch. Soft at every angle. 80 x 80 pixels take about 6 ms */
PT void image_turn_at(int32_t cx, int32_t cy, const image_t *m, int32_t sx, int32_t sy, int32_t w, int32_t h, int32_t px, int32_t py, uint32_t angle, int32_t wide, int32_t high, uint32_t a)
{
    static uint32_t wide_pal[256]; static const uint16_t *was; uint32_t four = m->bits == 4u, row = four ? (m->w + 1u) / 2u : m->w, half = (m->w + 1u) / 2u, full = 0;
    int32_t s = sin16(angle & 65535u), c = sin16((angle + 16384u) & 65535u), x, y, R = 0, k; if (wide < 8 || high < 8) return;
    if (was != m->pal) { was = m->pal; for (k = 0; k < (four ? 16 : 256); k++) { uint32_t p = (uint32_t)k == m->key ? 0 : m->pal[k]; wide_pal[k] = (p | p << 16) & 0x07E0F81Fu; } }
    for (k = 0; k < 4; k++) { int32_t u = ((k & 1 ? w - px : px) * wide) >> 8, v = ((k & 2 ? h - py : py) * high) >> 8, q = root32((uint32_t)(u * u + v * v)) + 2; if (q > R) R = q; }
    int32_t ux = (c * (65536 / wide)) >> 7, uy = (s * (65536 / wide)) >> 7, vx = -((s * (65536 / high)) >> 7), vy = (c * (65536 / high)) >> 7;      /* a step on the screen, in 65536ths of a pixel of the picture */
    for (y = clip_px(cy - R); y < clip_px(cy + R + 1); y++) for (x = clip_px(cx - R); x < clip_px(cx + R + 1); x++) {
        int32_t dx = x - cx, dy = y - cy, u = ((dx * ux + dy * uy) >> 8) + px * 256 - 128, v = ((dx * vx + dy * vy) >> 8) + py * 256 - 128; uint32_t q[4], z[4], al, ar, ag, ab, i, fu, fv, wt[4], sum;
        if (u < -256 || v < -256 || u >= w * 256 || v >= h * 256) continue;
        fu = (uint32_t)u & 255u; fv = (uint32_t)v & 255u; u >>= 8; v >>= 8;
        if (u >= 0 && v >= 0 && u < w - 1 && v < h - 1) {                               /* the inside, where nothing is see-through: four neighbours at once */
            uint32_t i0 = (uint32_t)(sy + v) * row, i1 = i0 + row, X = (uint32_t)(sx + u), n0, n1, n2, n3, e, g;
            if (four) { n0 = X & 1u ? m->data[i0 + (X >> 1)] & 15u : m->data[i0 + (X >> 1)] >> 4; n2 = X & 1u ? m->data[i1 + (X >> 1)] & 15u : m->data[i1 + (X >> 1)] >> 4; X++; n1 = X & 1u ? m->data[i0 + (X >> 1)] & 15u : m->data[i0 + (X >> 1)] >> 4; n3 = X & 1u ? m->data[i1 + (X >> 1)] & 15u : m->data[i1 + (X >> 1)] >> 4; X--; }
            else { n0 = m->data[i0 + X]; n1 = m->data[i0 + X + 1u]; n2 = m->data[i1 + X]; n3 = m->data[i1 + X + 1u]; }
            if (n0 == m->key && n1 == m->key && n2 == m->key && n3 == m->key) continue;
            if (m->soft) { const uint8_t *z0 = m->soft + (uint32_t)(sy + v) * half, *z1 = z0 + half; full = X & 1u ? (z0[X >> 1] & 15u) == 15u && z0[(X >> 1) + 1u] >> 4 == 15u && (z1[X >> 1] & 15u) == 15u && z1[(X >> 1) + 1u] >> 4 == 15u : z0[X >> 1] == 255u && z1[X >> 1] == 255u; }
            else full = n0 != m->key && n1 != m->key && n2 != m->key && n3 != m->key;
            if (full) {
                fu >>= 3; fv >>= 3; e = (((wide_pal[n0] * (32u - fu) + wide_pal[n1] * fu) >> 5) & 0x07E0F81Fu); g = (((wide_pal[n2] * (32u - fu) + wide_pal[n3] * fu) >> 5) & 0x07E0F81Fu);
                e = ((e * (32u - fv) + g * fv) >> 5) & 0x07E0F81Fu; e = (e | e >> 16) & 0xFFFFu;
                if (a >= 252u) cv_px[y * 240 + x] = swap16(e); else dot(x, y, e, a);
                continue;
            }
        }
        for (i = 0; i < 4u; i++) { int32_t iu = u + (int32_t)(i & 1u), iv = v + (int32_t)(i >> 1); if (iu < 0 || iv < 0 || iu >= w || iv >= h) { z[i] = 0; q[i] = 0; } else q[i] = image_at(m, sx + iu, sy + iv, &z[i]); }
        wt[0] = (256u - fu) * (256u - fv) >> 8; wt[1] = fu * (256u - fv) >> 8; wt[2] = (256u - fu) * fv >> 8; wt[3] = fu * fv >> 8; sum = ar = ag = ab = 0;
        for (i = 0; i < 4u; i++) { uint32_t t = wt[i] * z[i]; sum += t; ar += (q[i] >> 11) * (t >> 4); ag += (q[i] >> 5 & 63u) * (t >> 4); ab += (q[i] & 31u) * (t >> 4); }
        al = sum >> 8; if (al < 6u) continue; sum >>= 4; if (!sum) continue;
        dot(x, y, (ar / sum) << 11 | (ag / sum) << 5 | (ab / sum), (al > 255u ? 255u : al) * a / 255u);
    }
}
PT void image_turn(int32_t cx, int32_t cy, const image_t *m, int32_t sx, int32_t sy, int32_t w, int32_t h, uint32_t angle, int32_t size, uint32_t a) { image_turn_at(cx, cy, m, sx, sy, w, h, w / 2, h / 2, angle, size, size, a); }
/* a painted ground, instead of paint_begin: the whole picture at once (2 ms). light 0..256: dims it, for night, sleep, a flash that fades */
PT void backdrop(const image_t *m, uint32_t light)
{
    static uint16_t pal[256]; static const image_t *was; static uint32_t lit; uint32_t i, n = m->bits == 4u ? 16u : 256u; const uint8_t *d = m->data;
    if (was != m || lit != light) { was = m; lit = light; for (i = 0; i < n; i++) pal[i] = swap16(light >= 256u ? m->pal[i] : mixc(0, m->pal[i], light)); }
    lcd_sync(); cv_oy = 0; cv_w = 240; cv_h = 240;
    if (n == 256u) for (i = 0; i < 240u * 240u; i++) cv_px[i] = pal[d[i]]; else for (i = 0; i < 240u * 240u; i += 2u) { cv_px[i] = pal[d[i >> 1] >> 4]; cv_px[i + 1u] = pal[d[i >> 1] & 15u]; }
}
PT void image(int32_t x, int32_t y, const image_t *m) { image_part(x, y, m, 0, 0, m->w, m->h, 255); }
#endif
