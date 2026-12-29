// Prüft kit/perform.h auf dem Rechner: cc -O1 -I public/skills/synth-firmware/kit scripts/skill-tests/perform.c -lm -o /tmp/perform && /tmp/perform
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static volatile uint32_t fm1_ms;
#include "synth.h"
#include "voices.h"
#include "drums.h"
#include "music.h"
#include "perform.h"
static int bad; 
#define OK(c, ...) do { if (!(c)) { bad++; printf("FAIL %s: ", #c); printf(__VA_ARGS__); puts(""); } } while (0)
static catch_t c; static punch_t p;
static int32_t in(uint32_t t, uint32_t beat) { uint32_t s = t % (beat / 4), k = t / (beat / 4); int32_t e = 28000 - (int32_t)(s * 28000u / (beat / 4)); return sine((t) * (k % 4 == 0 ? 6000000u : 60000000u + (k % 4) * 9000000u)) * (e >> 5) >> 10; }
int main(void)
{
    uint32_t i, t;
    { later_t q = LATER(0, 96); int hits = 0; later_ask(&q, 3); for (t = 40; t < 200; t++) if (later(&q, t)) { hits++; OK(t == 96 && q.is == 3, "%u", t); } else if (t == 72) OK(q.left == 24 && later_beats(&q) == 1 && later_part(&q) == 192, "%u %d %d", q.left, later_beats(&q), later_part(&q)); OK(hits == 1, "%d", hits);
      later_ask(&q, 1); later(&q, 200); later_ask(&q, 1); hits = 0; for (t = 201; t < 300; t++) if (later(&q, t)) { hits++; OK(t == 204, "%u", t); } OK(hits == 1, "%d", hits);
      later_ask(&q, 2); later_ask(&q, 1); for (t = 301; t < 500; t++) OK(!later(&q, t), "never mind"); later_ask(&q, 5); OK(later(&q, LATER_NOW), "now"); }
    { latch_t h = {0}; fm1_ms = 1000; latch(&h, 1); OK(h.on, "."); fm1_ms += 100; latch(&h, 0); OK(h.on, "tap stays"); fm1_ms += 900; latch(&h, 1); fm1_ms += 80; latch(&h, 0); OK(!h.on, "tap again: off"); latch(&h, 1); fm1_ms += 600; latch(&h, 0); OK(!h.on, "held: gone"); }
    for (int bpm = 72; bpm < 148; bpm += 5) for (int kind = 0; kind < 4; kind++) {
        static const uint8_t R[4][8] = {{4,4,4,4,4,4,4,4}, {2,2,4,2,2,4,4,2}, {3,3,2,4,4,3,3,2}, {4,2,2,4,1,1,2,4}}; int hit = 0;
        for (int seed = 0; seed < 20; seed++) { uint32_t s = 661500 / bpm, pos = 0, at0 = c.now = 1000000 + 400000 * seed; c.seen = c.w; srand(seed * 77 + bpm);
            for (int k = 0; k <= 8; k++) { uint32_t want = at0 + pos * s + rand() % (s / 5 + 1); if (want > c.now) c.now = want; catch_on(&c, 60 + k, 100); c.now += s / 2; catch_off(&c, 60 + k); if (k < 8) pos += R[kind][k]; }
            int b = catch_keep(&c, 0); if (abs(b - bpm) <= bpm / 25) hit++; }
        printf("%d/%d:%2d ", bpm, kind, hit); if (kind == 3) puts(""); }
    { memset(&c, 0, sizeof c); c.now = 500000; uint32_t T[] = {96*5+0, 96*5+25, 96*5+47, 96*6+10, 96*7-1}; for (i = 0; i < 5; i++) { c.now += 20000; c.tick = T[i]; catch_on(&c, 60 + i, 100); c.now += 5000; catch_off(&c, 60 + i); } catch_keep(&c, 1); printf("kept %d ticks %u:", c.n, c.ticks); for (i = 0; i < c.n; i++) printf(" %u@%u", c.out[i].note, c.out[i].at); puts(""); OK(c.ticks == 192 && c.out[0].at == 96, "."); i = 0; int got = 0; for (t = 960; t < 960 + 192; t++) { i = 0; while (catch_due(&c, t, &i)) got++; } OK(got == 5, "%d", got); }
    { motion_t m = {.bars = 1, .knob = 500}; int32_t k = 500, v = 0; for (t = 0; t < 96 * 4; t++) for (i = 0; i < 4; i++) { m.rec = t >= 96 && t < 192; if (m.rec && t % 4 == 0 && !i) k = 500 + (int32_t)(t - 96) * 4; v = motion(&m, k, t, 1); if (t > 210 && t < 280 && i == 3) OK(abs(v - (500 + (int32_t)(t % 96) * 4)) < 40, "t %u: %d", t, v); } OK(m.used, "."); k += 12; v = motion(&m, k, t, 1); OK(!m.used && v == k, "yours again"); }
    { uint32_t n = 0; for (i = 0; i < 1000; i++) n += rule(50, i, 0); OK(n > 420 && n < 580, "%u", n); for (n = i = 0; i < 16; i++) n += (uint32_t)rule(RULE_NTH(4, 4), i, 0) << i; OK(n == 0x8888, "%x", n); OK(rule(0, 1, 0) && rule(RULE_FILL, 0, 1) && !rule(RULE_NOFILL, 0, 1), "."); }
    { roll_t q; int hits = 0; roll_on(&q, 3, 6000, 60, 110); for (t = 0; t < 9000; t++) { int32_t v = roll_tick(&q); if (v) { hits++; OK(t % 2000 == 0, "%u", t); } } OK(hits == 3, "%d", hits); }
    { static volatile int16_t a = 10, b = 20; static dial_t D[] = {&a, &b}; int16_t s0[2], s1[2] = {1023, 0}; snap_take(s0, D, 2); snap_blend(s0, s1, 1023, D, 2); OK(a == 1023 && b == 0, "%d %d", a, b); snap_put(s0, D, 2); OK(a == 10 && b == 20, "."); }
    for (int kind = 1; kind <= 6; kind++) for (int div = 2; div <= 8; div *= 2) for (int press = 60000; press < 61000 + 22050; press += 3777) {
        memset(&p, 0, sizeof p); uint32_t beat = 22050, tick = 0; int32_t worst = 0, was = 0, own = 0, wasi = 0, diff = 0; static int32_t o[200000]; 
        for (t = 0; t < 190000; t++) { int32_t x = in(t, beat), y = x, l; if (t >= tick * beat / 24) { punch_clock(&p, tick, beat); tick++; } if (t == (uint32_t)press) punch_key(&p, kind, div, 1); if (t == (uint32_t)press + 80000) punch_key(&p, kind, div, 0);
            l = x; punch_tick(&p, &l, &y); o[t] = l; if (t) { if (abs(l - was) > worst) worst = abs(l - was); if (abs(x - wasi) > own) own = abs(x - wasi); } was = l; wasi = x; if (t < (uint32_t)press || t > (uint32_t)press + 80000 + 9000) if (abs(l - x) > diff) diff = abs(l - x); }
        OK(diff <= 260, "kind %d div %d press %d: live differs by %d", kind, div, press, diff); OK(worst <= own * 21 / 20 + 900, "kind %d div %d press %d: step %d (music %d)", kind, div, press, worst, own);
        if (kind == PUNCH_ROLL) { uint32_t len = beat / div; for (t = press + len * 2 + 400, diff = 0; t < (uint32_t)press + 60000; t++) if (abs(o[t] - o[t + len]) > diff) diff = abs(o[t] - o[t + len]); OK(diff < 40, "roll %d %d: %d", div, press, diff); }
    }
    printf("size: catch %zu motion %zu punch %zu bytes\n", sizeof(catch_t), sizeof(motion_t), sizeof(punch_t));
    puts(bad ? "BAD" : "all fine"); return bad != 0;
}
