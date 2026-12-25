/* synth.h: sound building blocks for a chip without an FPU. Public domain (CC0-1.0): take it, change it, no credit needed.
 *
 * Integers only, no 64-bit division, no libc. Everything here runs in the audio interrupt, one sample at a time:
 * there are about 5400 processor cycles for each sample, a saw takes 10 of them, a sine 24, the ladder filter 85,
 * the clean one 25, an envelope 15, a plucked string 55, seven saws 140, a drum 50 to 200, the hall 400, the echo 110.
 *   samples     int32_t, one voice at full level = +-32767 (leave room when you add them up; bus_glue catches the rest)
 *   knobs       0..1023
 *   pitch       "note8": MIDI note * 256 (middle C = 60 << 8), so 256 = a semitone, 13 = 5 cents
 *   cutoff      a note8 too: envelope, key and knob simply add up. knob_cut() makes one from a knob
 *   times       milliseconds, until the sound has practically gone (-40 dB)
 * Set coefficients (env_set, svf_set, lad_set, ...) once per block or every 16 samples, never per sample. */
#ifndef SYNTH_H
#define SYNTH_H
#include <stdint.h>
#define POOL __attribute__((section(".pool")))          /* big buffers: 336 KB, zero at power-on */
#define SK static __attribute__((unused))
#define SKI static inline __attribute__((always_inline, unused))

/* ---- numbers */
SKI int32_t q15(int32_t a, int32_t b) { return (int32_t)(((int64_t)a * b) >> 15); }
SKI int32_t clip(int32_t x, int32_t lo, int32_t hi) { return x < lo ? lo : x > hi ? hi : x; }
SKI int32_t mixq(int32_t a, int32_t b, int32_t t) { return a + (int32_t)(((int64_t)(b - a) * t) >> 10); }   /* t 0..1023 */
static uint32_t rnd_s = 0x1D872B41u;
SKI uint32_t rnd(void) { rnd_s ^= rnd_s << 13; rnd_s ^= rnd_s >> 17; return rnd_s ^= rnd_s << 5; }
SKI int32_t noise(void) { return (int32_t)rnd() >> 16; }
SK uint32_t exp2q16(int32_t x)                          /* 2^x, both 16.16, x -16..14 */
{
    int64_t f = x & 0xFFFF; int32_t i = x >> 16;        /* within 0.01 cent */
    uint32_t m = 65536u + (uint32_t)((f * (45418 + ((f * (15821 + ((f * (3410 + ((f * 887) >> 16))) >> 16))) >> 16))) >> 16);
    return i >= 0 ? m << i : i > -17 ? m >> -i : 0;
}
SKI uint32_t clz32(uint32_t v) { uint32_t n = 0; if (!v) return 32; while (!(v & 0x80000000u)) { v <<= 1; n++; } return n; }

/* ---- pitch and oscillators. One full turn of a phase = 2^32. */
SK uint32_t note_inc(int32_t note8)                     /* phase step per sample */
{
    int32_t o = (note8 - (69 << 8)) * 64 / 3;           /* octaves from A4, 16.16 */
    int32_t f = o & 0xFFFF, i = o >> 16;
    uint64_t v = (uint64_t)42852282u * exp2q16(f) >> 16;
    return i >= 0 ? (uint32_t)v << i : (uint32_t)v >> -i;
}
SKI uint32_t hz_inc(uint32_t hz) { return hz * 97391u + hz * 549u / 1000u; }
SKI int32_t sine(uint32_t ph)                           /* clean: harmonics under -80 dB */
{
    int32_t p = (int32_t)ph >> 15, x, x2;
    if (p > 32768) p = 65536 - p; else if (p < -32768) p = -65536 - p;
    x = p; x2 = (x * (x >> 2)) >> 13;                   /* (p up to 32768: x * x would leave 32 bits) */
    x = (int32_t)(((int64_t)x * (51456 - ((x2 * (21041 - ((2355 * x2) >> 15))) >> 15))) >> 15);
    return x > 32767 ? 32767 : x < -32767 ? -32767 : x;
}
SKI int32_t tri(uint32_t ph) { int32_t p = (int32_t)(ph + 0x40000000u) >> 15; return clip((p < 0 ? -p : p) - 32768, -32767, 32767); }

typedef struct { uint32_t ph, inc, r; } osc_t;          /* no aliasing to speak of (PolyBLEP) */
SKI void osc_pitch(osc_t *o, uint32_t inc) { if (inc > 0x3FFFFFFFu) inc = 0x3FFFFFFFu; if (inc < 65536u) inc = 65536u; o->inc = inc; o->r = 0xFFFFFFFFu / (inc >> 15); }
SKI int32_t blep(const osc_t *o, uint32_t ph)           /* what rounds the jump at ph = 0, Q15 */
{
    if (ph < o->inc) { int32_t t = 32768 - (int32_t)(((uint64_t)ph * o->r) >> 32); return t > 0 ? -((t * (t >> 1)) >> 14) : 0; }
    ph = 0u - ph;
    if (ph < o->inc) { int32_t t = 32768 - (int32_t)(((uint64_t)ph * o->r) >> 32); return t > 0 ? (t * (t >> 1)) >> 14 : 0; }
    return 0;
}
SKI int32_t osc_saw(osc_t *o) { o->ph += o->inc; return ((int32_t)(o->ph ^ 0x80000000u) >> 16) - blep(o, o->ph); }
SKI int32_t osc_pulse(osc_t *o, uint32_t width)         /* width: 0x80000000 = square */
{
    o->ph += o->inc;
    return (o->ph < width ? 32767 : -32767) + blep(o, o->ph) - blep(o, o->ph - width);
}
/* phase modulation: the carrier's sine, bent by m (a sine, Q15). depth: 256 = 1 radian (soft), 1500 = bright metal */
SKI int32_t sine_fm(uint32_t ph, int32_t m, int32_t depth) { return sine(ph + (uint32_t)m * (uint32_t)((20861 * depth) >> 8)); }

/* a wide wall of seven saws: ws[] keeps the phases. detune 0..1023. Adds to l and r. */
typedef struct { osc_t o[7]; } wall_t;
SK void wall_set(wall_t *w, int32_t note8, int32_t detune)
{
    static const int8_t D[7] = {0, -11, 13, -37, 41, -64, 60};
    uint32_t i;
    for (i = 0; i < 7u; i++) { osc_pitch(&w->o[i], note_inc(note8 + ((D[i] * detune) >> 10))); if (!w->o[i].ph) w->o[i].ph = rnd(); }
}
SKI void wall_tick(wall_t *w, int32_t *l, int32_t *r)
{
    int32_t c = osc_saw(&w->o[0]) >> 2, a = 0, b = 0;
    a = osc_saw(&w->o[1]) + osc_saw(&w->o[3]) + osc_saw(&w->o[5]);
    b = osc_saw(&w->o[2]) + osc_saw(&w->o[4]) + osc_saw(&w->o[6]);
    *l += c + (a >> 2) + (b >> 4); *r += c + (b >> 2) + (a >> 4);
}

/* ---- shaping */
SKI int32_t soft(int32_t x)                             /* warm limit: straight when small, +-32767 at the most */
{
    x = clip(x, -49151, 49151);
    return x - (int32_t)((((((int64_t)x * x) >> 15) * x >> 15) * 4855) >> 15);
}
SKI int32_t fold(int32_t x) { return sine((uint32_t)x << 14); }   /* wave folder: feed it 1..6 times full level */
SK int32_t glide(int32_t *v, int32_t to, uint32_t shift)          /* a value that never jumps (no zipper): call once a sample */
{
    int32_t d = to - *v;
    *v += d >> shift; if (d && !(d >> shift)) *v = to;
    return *v;
}

/* ---- envelopes. The times are right only if the tick runs once for every sample: in a loop over 16 samples they get 16 times as long */
SKI int32_t ms_rate(int32_t ms) { int32_t n = ms * 48 / 5; return n < 2 ? 0x3FFFFFFF : 0x7FFFFFFF / n; }   /* -40 dB after ms */
typedef struct { int32_t v, a, d, s, r; uint8_t on, st; } env_t;
SK void env_set(env_t *e, int32_t a, int32_t d, int32_t s, int32_t r)   /* ms, ms, 0..1023, ms */
{
    e->a = a < 1 ? 0x3FFFFFFF : 0x7FFFFFFF / (a * 27 + 1); e->d = ms_rate(d); e->s = s << 20; e->r = ms_rate(r);
}
SKI void env_on(env_t *e) { e->on = 1; e->st = 0; }     /* starts from where it is: no click */
SKI void env_off(env_t *e) { e->on = 0; }
SKI int32_t env_tick(env_t *e)                          /* 0..32767 */
{
    if (e->on) {
        if (!e->st) { e->v += (int32_t)(((int64_t)(0x50000000 - e->v) * e->a) >> 31); if (e->v >= 0x3FFFFFFF) { e->v = 0x3FFFFFFF; e->st = 1; } }
        else { e->v += (int32_t)(((int64_t)(e->s - e->v) * e->d) >> 31); if (e->s < 262144 && e->v < 262144) { e->v = 0; e->on = 0; } }   /* held level 0: it ends by itself */
    } else if (e->v) { e->v += (int32_t)(((int64_t)(-4096 - e->v) * e->r) >> 31); if (e->v < 8192) e->v = 0; }
    return e->v >> 15;
}
SKI int env_done(const env_t *e) { return !e->on && !e->v; }
typedef struct { int32_t v, k; } dec_t;                 /* just a decay: hits, plucks, sweeps */
SKI void dec_hit(dec_t *d, int32_t level, int32_t ms) { d->v = level << 15; d->k = ms_rate(ms); }
SKI int32_t dec_tick(dec_t *d) { d->v -= (int32_t)(((int64_t)d->v * d->k) >> 31); if (d->v < 16384) d->v = 0; return d->v >> 15; }

/* ---- filters */
static const int32_t TAN_Q24[121] = {                   /* tan(pi f / 44100), notes 12..132 */
    19543, 20705, 21936, 23241, 24623, 26087, 27638, 29281, 31023, 32867, 34822,
    36892, 39086, 41410, 43873, 46481, 49245, 52174, 55276, 58563, 62045, 65735,
    69644, 73785, 78173, 82821, 87746, 92964, 98492, 104348, 110554, 117128, 124093,
    131472, 139290, 147573, 156349, 165646, 175497, 185933, 196990, 208705, 221117, 234267,
    248199, 262960, 278599, 295169, 312724, 331325, 351032, 371912, 394035, 417475, 442310,
    468625, 496506, 526049, 557352, 590520, 625666, 662908, 702371, 744189, 788504, 835467,
    885236, 937981, 993883, 1053133, 1115935, 1182505, 1253075, 1327888, 1407208, 1491313, 1580500,
    1675087, 1775414, 1881844, 1994766, 2114598, 2241788, 2376818, 2520208, 2672519, 2834357, 3006380,
    3189304, 3383907, 3591043, 3811644, 4046740, 4297467, 4565084, 4850998, 5156779, 5484198, 5835258,
    6212239, 6617753, 7054815, 7526926, 8038188, 8593443, 9198466, 9860204, 10587110, 11389590, 12280615,
    13276595, 14398614, 15674264, 17140396, 18847416, 20866204, 23299773, 26303930, 30126243, 35185554, 42251566};
SKI int32_t knob_cut(int32_t k) { return (24 << 8) + k * 27; }   /* 0..1023 -> 33 Hz .. 16.7 kHz */
SK int32_t tan_note(int32_t note8)
{
    int32_t n = clip(note8, 12 << 8, (132 << 8) - 1) - (12 << 8), i = n >> 8;
    return TAN_Q24[i] + (int32_t)(((int64_t)(TAN_Q24[i + 1] - TAN_Q24[i]) * (n & 255)) >> 8);
}
SKI int32_t mul24(int32_t a, int32_t b) { return (int32_t)(((int64_t)a * b) >> 24); }
SKI int32_t mul28(int32_t a, int32_t b) { return (int32_t)(((int64_t)a * b) >> 28); }
SK int32_t inv24(int32_t d)                             /* 1 / d: d 8.24 (1..100), result 4.28 */
{
    int32_t q = (int32_t)((0x7FFFFFFFu / ((uint32_t)d >> 10)) << 11);   /* 2^52 / d, refined once */
    return q + mul28(q, (1 << 28) - (int32_t)(((int64_t)d * q) >> 24));
}
/* clean 2-pole, all outputs at once: lp, bp, hp. For everything that should be shaped, not coloured. */
typedef struct { int32_t s1, s2, a1, a2, a3, k, in, lp, bp, hp; } svf_t;
SK void svf_set(svf_t *f, int32_t cut8, int32_t reso)   /* reso 0..1023: 1000 rings for long */
{
    int32_t g = tan_note(cut8);
    f->k = (2 << 24) - (int32_t)(((int64_t)reso * 32200000) >> 10);
    f->a1 = inv24((1 << 24) + mul24(g, g + f->k)); f->a2 = mul24(g, f->a1); f->a3 = mul24(g, f->a2);
    f->in = 256 - ((reso * 150) >> 10);                 /* (the peak grows: the level goes back) */
}
SKI int32_t svf_tick(svf_t *f, int32_t x)
{
    int32_t v3, v1, v2;
    x *= f->in; v3 = x - f->s2;
    v1 = mul28(f->a1, f->s1) + mul28(f->a2, v3);
    v2 = f->s2 + mul28(f->a2, f->s1) + mul28(f->a3, v3);
    f->s1 = 2 * v1 - f->s1; f->s2 = 2 * v2 - f->s2;
    f->lp = v2 >> 8; f->bp = v1 >> 8; f->hp = (x - mul24(f->k, v1) - v2) >> 8;
    return f->lp;
}
/* fat 4-pole ladder that saturates: basses, acid, leads. Squelch comes from a moving cutoff and reso over 700. */
typedef struct { int32_t s[4], g, i1, inv, k, in; } lad_t;
SK void lad_set(lad_t *f, int32_t cut8, int32_t reso, int32_t drive)   /* reso 0..1023 (over 950 sings alone), drive 0..1023 */
{
    int32_t t = tan_note(cut8), g2;
    f->i1 = inv24((1 << 24) + t); f->g = mul24(t, f->i1);   /* 4.28 */
    f->k = reso * 68000;                                 /* 0..4.15, 8.24 */
    g2 = mul28(f->g, f->g);
    f->inv = inv24((1 << 24) + (int32_t)(((int64_t)f->k * mul28(g2, g2)) >> 28));
    f->in = 200 + ((reso * 180) >> 10) + ((drive * drive) >> 10);
}
SKI int32_t lad_tick(lad_t *f, int32_t x)
{
    int32_t G = f->g, a = mul28(f->i1, f->s[0]), b = mul28(f->i1, f->s[1]), c = mul28(f->i1, f->s[2]), d = mul28(f->i1, f->s[3]), S, u, v, y;
    S = d + mul28(G, c + mul28(G, b + mul28(G, a)));
    u = mul28(f->inv, x * f->in - mul24(f->k, S));
    u = clip(u, -(49151 << 8), 49151 << 8); v = u >> 8;
    u -= (int32_t)((((((int64_t)v * v) >> 15) * v >> 15) * 4855) >> 15) * 256;
    v = mul28(G, u - f->s[0]); y = v + f->s[0]; f->s[0] = y + v;
    v = mul28(G, y - f->s[1]); y = v + f->s[1]; f->s[1] = y + v;
    v = mul28(G, y - f->s[2]); y = v + f->s[2]; f->s[2] = y + v;
    v = mul28(G, y - f->s[3]); y = v + f->s[3]; f->s[3] = y + v;
    return y >> 8;
}
typedef struct { int32_t s; } pole_t;                   /* the cheapest: k 0..32767, 1000 = dark, 20000 = open */
SKI int32_t pole_lp(pole_t *p, int32_t x, int32_t k) { p->s += (int32_t)(((int64_t)((x << 8) - p->s) * k) >> 15); return p->s >> 8; }
SKI int32_t dc_block(pole_t *p, int32_t x) { int32_t l = p->s >> 8; p->s += (x << 8 >> 10) - (p->s >> 10); return x - l; }

/* ---- a plucked string: guitar, harp, koto, kalimba (with a short decay). One buffer per voice, in the pool. */
#define STR_LEN 1400u                                   /* down to 32 Hz */
typedef struct { int16_t *b; uint32_t w, d; int32_t last, loop, damp; pole_t lp; int32_t burst, bright; dec_t kill; uint8_t live; } str_t;
SK void str_on(str_t *s, int16_t *buf, int32_t note8, int32_t bright, int32_t ms)   /* bright 0..1023; ms: how long it rings */
{
    uint32_t inc = note_inc(note8), period8;            /* the period in samples, 24.8 */
    int32_t e;
    period8 = (0xFFFFFFFFu / (inc >> 4)) << 4; s->b = buf;
    s->damp = 16000 - bright * 14;                      /* the share of the last sample in the loop's average */
    s->d = clip((int32_t)period8 - (s->damp >> 7), 512, (int32_t)((STR_LEN - 2u) << 8));
    e = (int32_t)(period8 * 39u) / clip(ms, 30, 20000);  /* octaves lost per turn, 16.16 */
    s->loop = (int32_t)(exp2q16(-e) >> 1);
    s->burst = (int32_t)(s->d >> 8); s->bright = 2500 + bright * 28; s->lp.s = 0; s->kill.v = 0; s->live = 1; s->last = 0;
}
SKI void str_off(str_t *s, int32_t ms) { if (!s->kill.v) dec_hit(&s->kill, 32767, ms); }   /* the hand on the string */
SKI int32_t str_tick(str_t *s)
{
    uint32_t r = s->w + STR_LEN - (s->d >> 8), f = s->d & 255u;
    int32_t a, y, x;
    if (!s->live) return 0;
    if (r >= STR_LEN) r -= STR_LEN;
    a = s->b[r]; y = s->b[r ? r - 1u : STR_LEN - 1u];
    a += ((y - a) * (int32_t)f) >> 8;
    y = a + (((s->last - a) * s->damp) >> 15); s->last = a;
    x = (int32_t)(((int64_t)y * s->loop + 16384) >> 15);
    if (s->burst > 0) { s->burst--; x = pole_lp(&s->lp, noise(), s->bright); }
    if (s->kill.v) { x = q15(x, 32440); if (!dec_tick(&s->kill)) s->live = 0; }
    s->b[s->w] = (int16_t)clip(x, -32767, 32767);
    if (++s->w >= STR_LEN) s->w = 0;
    return s->kill.v ? q15(a, s->kill.v >> 15) : a;
}

/* ---- space. Each effect keeps its memory in the pool: only what you call is linked. There is ONE echo and ONE hall: call each
 * once per sample and send everything into it, each sound as much as it needs (x = clap / 2 + acid / 4 + ...). Twice a sample is a mess. */
#ifndef ECHO_LEN
#define ECHO_LEN 24000u                                 /* per side: 544 ms, three sixteenths down to 83 BPM; longer times are halved. 2 x 2 bytes each: 96 KB */
#endif
/* an echo that wanders from side to side, each turn a little darker. time in samples (beat_len() / 4 * 3 is the classic) */
SK void echo(int32_t *l, int32_t *r, int32_t send, uint32_t time, int32_t feedback, int32_t dark)   /* send, feedback, dark 0..1023 */
{
    static int16_t bl[ECHO_LEN] POOL, br[ECHO_LEN] POOL;
    static uint32_t w; static int32_t t8; static pole_t pl, pr;
    int32_t a, b, f, x = q15((*l + *r) >> 1, send << 5), k = 30000 - dark * 24;
    uint32_t i, j;
    while (time > ECHO_LEN - 2u) time >>= 1;             /* (still in time) */
    t8 += (((int32_t)time << 8) - t8) >> 12; if (!t8) t8 = (int32_t)time << 8;   /* (a new time glides, like tape) */
    i = w + ECHO_LEN - ((uint32_t)t8 >> 8); if (i >= ECHO_LEN) i -= ECHO_LEN; j = i ? i - 1u : ECHO_LEN - 1u; f = t8 & 255;
    a = bl[i] + (((bl[j] - bl[i]) * f) >> 8); b = br[i] + (((br[j] - br[i]) * f) >> 8);
    bl[w] = (int16_t)soft(x + pole_lp(&pr, q15(b, feedback << 5), k)); br[w] = (int16_t)soft(pole_lp(&pl, a, k));
    if (++w >= ECHO_LEN) w = 0;
    *l += a; *r += b;
}
/* a room to a cathedral: 8 crossed delay lines, two of them breathing, at half the sample rate (it is dark back there
 * anyway). 40 KB. Returns only the reverb (wet). size 0..1023 = how long, dark 0..1023 */
static volatile uint8_t hall_hold;                      /* 1: the room stands still. What rings in it goes on, nothing new comes in, and you can play over it dry. 0: it lives and fades again */
SK void hall(int32_t in, int32_t *l, int32_t *r, int32_t size, int32_t dark)
{
    static const uint16_t L[8] = {863, 1021, 1193, 1361, 1549, 1733, 1913, 2111}, A[4] = {113, 173, 263, 389};
    static int16_t m[8][2112] POOL; static int16_t ap[4][400] POOL;
    static uint32_t w[8], aw[4], lfo, odd; static int32_t lp[8], was, l0, r0, l1, r1; static pole_t pre;
    int32_t y[8], s, i, d, g, k;
    if ((odd ^= 1u)) { was = in; *l = (l0 + l1) >> 1; *r = (r0 + r1) >> 1; return; }     /* in between: the middle of two */
    in = pole_lp(&pre, (in + was) >> 1, 26000) * (1500 - size) >> 11;                    /* (a long hall gathers more) */
    g = (2560 + ((size * 1400) >> 10)) * 1448 >> 12; k = 250 - (dark * 200 >> 10);       /* loss per turn times 1 / sqrt(8), 20.12 */
    for (i = 0; i < 4; i++) { int16_t *q = &ap[i][aw[i]]; d = *q; s = clip(in - d * 5 / 8, -32767, 32767); *q = (int16_t)s; in = d + s * 5 / 8; if (++aw[i] >= A[i]) aw[i] = 0; }
    if (hall_hold) { in = 0; g = 1448; k = 256; }       /* (rounded below, or it would creep away) */
    lfo += 120000u;
    for (i = 0; i < 8; i++) {
        d = m[i][w[i]];                                 /* the oldest sample: written over below */
        if (i == 3 || i == 6) { uint32_t o = (uint32_t)(sine(lfo + (uint32_t)i * 0x30000000u) + 32768) >> 5, q = w[i] + (o >> 8), e; if (q >= L[i]) q -= L[i]; e = q + 1u; if (e >= L[i]) e = 0; d = m[i][q] + (((m[i][e] - m[i][q]) * (int32_t)(o & 255u) + 128) >> 8); }
        lp[i] += ((d * 16 - lp[i]) * k) >> 8; y[i] = lp[i] / 16;
    }
    for (d = 4; d; d >>= 1) for (i = 0; i < 8; i++) if (!(i & d)) { int32_t p = y[i], q = y[i + d]; y[i] = p + q; y[i + d] = p - q; }
    l1 = l0; r1 = r0;
    l0 = lp[0] + lp[2] - lp[5] + lp[7]; r0 = lp[1] - lp[3] + lp[4] + lp[6]; l0 >>= 4; r0 >>= 4;
    for (i = 0; i < 8; i++) { s = hall_hold ? (y[i] * 1448 + (y[i] < 0 ? -2047 : 2047)) / 4096 : in + (y[i] >> 2) * g / 1024; m[i][w[i]] = (int16_t)clip(s, -32767, 32767); if (++w[i] >= L[i]) w[i] = 0; }
    *l = (l0 + l1) >> 1; *r = (r0 + r1) >> 1;
}
/* wide and slightly moving: pads, strings, organs. depth 0..1023. 8 KB */
typedef struct { int16_t *b; uint32_t w, lfo; } chorus_t;               /* one more: static int16_t mine[2048] POOL; static chorus_t c = {mine}; chorus_in(&c, &l, &r, 400); */
SK void chorus_in(chorus_t *c, int32_t *l, int32_t *r, int32_t depth)
{
    int32_t i, y[2]; int16_t *b = c->b; uint32_t w = c->w++;
    b[w & 2047u] = (int16_t)clip((*l + *r) >> 1, -32767, 32767); c->lfo += 62000u;   /* 0.64 Hz */
    for (i = 0; i < 2; i++) { uint32_t t = 90000u + (uint32_t)(((sine(c->lfo + (uint32_t)i * 0x60000000u) + 32768) * (depth + 100)) >> 9), p = w - (t >> 8), f = t & 255u;
        y[i] = b[p & 2047u] + (((b[(p - 1u) & 2047u] - b[p & 2047u]) * (int32_t)f) >> 8); }
    *l = ((*l * 3) >> 2) + ((y[0] * 5) >> 3); *r = ((*r * 3) >> 2) + ((y[1] * 5) >> 3);
}
SK void chorus(int32_t *l, int32_t *r, int32_t depth) { static int16_t b[2048] POOL; static chorus_t c = {b}; chorus_in(&c, l, r, depth); }
/* old and worn: fewer steps, fewer samples. crush 0..1023 */
typedef struct { int32_t h, c; } lofi_t;
SKI int32_t lofi(lofi_t *q, int32_t x, int32_t crush) { q->c += 1024 - ((crush * 15) >> 4); if (q->c >= 1024) { q->c -= 1024; q->h = x & -(1 << (crush >> 7)); } return q->h; }

/* the last thing in app_audio: evens the whole mix out and keeps it under the ceiling. drive 0..1023: 0 = only safety,
 * 500 = pressed together like a record. Call it once a block, after everything is in out. */
SK void bus_glue(int32_t *out, uint32_t n, int32_t drive)
{
    static int32_t env, gain = 32767; static pole_t dl, dr;
    int32_t pre = 1024 + drive * 2, want, pk = 0, step; uint32_t i, k;
    for (i = 0; i < n; i += 16u) {
        for (k = i, pk = 0; k < i + 16u && k < n; k++) {
            int32_t a, b;
            out[2u * k] = (int32_t)(((int64_t)dc_block(&dl, out[2u * k]) * pre) >> 10); out[2u * k + 1u] = (int32_t)(((int64_t)dc_block(&dr, out[2u * k + 1u]) * pre) >> 10);
            a = out[2u * k]; b = out[2u * k + 1u]; if (a < 0) a = -a; if (b < 0) b = -b; if (b > a) a = b; if (a > pk) pk = a;
        }
        env = pk > env ? env + ((pk - env) >> 1) : env - ((env - pk) >> 9);
        want = env > 21000 ? 21000 * 32 / ((env >> 10) + 1) : 32767;   /* 21000 / env, Q15 */
        if (want > 32767) want = 32767;
        step = (want - gain) / 16;
        for (k = i; k < i + 16u && k < n; k++) {
            gain += step;
            out[2u * k] = (soft(q15(out[2u * k], gain) * 5 / 4) * 15) >> 4; out[2u * k + 1u] = (soft(q15(out[2u * k + 1u], gain) * 5 / 4) * 15) >> 4;
        }
    }
}
#endif
