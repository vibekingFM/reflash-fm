/* perform.h: what makes an instrument fun to play live. Public domain (CC0-1.0). Include after synth.h and music.h.
 * Take the two or three that belong to your idea and finish them. All of them together are a feature list, not an instrument.
 *
 *   later_t      a change that waits for the bar and says how long it still takes
 *   latch_t      a button to hold or to tap: held it works until you let go, tapped it stays
 *   punch_t      stutter, backwards, tape stop, gate, falling and rising filter while a key is down; back in time by itself
 *   rise_t       a build-up the hand holds for as long as it likes, and the drop that lands on the one
 *   ride_t       one knob for the whole mix: down to the floor on the left, up to the air on the right
 *   motion_t     the turns of a knob, going round with the music
 *   snap_...     a handful of settings kept, brought back, or blended into another handful
 *   catch_t      it was listening all along: keeps what was just played, and finds its tempo
 *   rule(), fill_vel(), roll_t      steps with a will of their own, fills, one hit that breaks into several
 *
 * Ticks are the clock's: 6 a sixteenth, 24 a quarter, 96 a bar. "Interrupt" means app_audio and what it calls. */
#ifndef PERFORM_H
#define PERFORM_H
#include "music.h"

/* ---- a change that lands on the bar. The main loop asks, the interrupt lets it happen, the picture shows both.
 *   static later_t next = LATER(0, 96);                                     value 0, lands on the bar (24 = on the beat)
 *   later_ask(&next, 3);                                                    from anywhere. The same again: on the next sixteenth. The old one again: never mind
 *   in app_tick, before the step plays:   if (later(&next, tick)) scene_in(next.is);
 *   in app_audio:                         if (!clk_run && later(&next, LATER_NOW)) scene_in(next.is);
 *   in the picture:                       if (later_waits(&next)) ... next.want, next.left (ticks), later_part(&next) (0..255, 255 = there) */
typedef struct { volatile int16_t want, is; volatile uint16_t left; uint16_t every; volatile uint8_t soon; } later_t;
#define LATER(first, ticks) {(first), (first), 0, (ticks), 0}
#define LATER_NOW 0u                                    /* (any tick that begins a bar) */
SKI int later_waits(const later_t *q) { return q->want != q->is; }
SKI int32_t later_part(const later_t *q) { return later_waits(q) && q->left ? 255 - (int32_t)(q->left * 255u / q->every) : 0; }
SKI int32_t later_beats(const later_t *q) { return (q->left + 23) / 24; }                 /* 4, 3, 2, 1 */
SK void later_ask(later_t *q, int32_t v) { if (v == q->want && later_waits(q)) q->soon = 1; else { q->soon = 0; q->want = (int16_t)v; } }
SK int later(later_t *q, uint32_t tick)                 /* 1: it happens now, q->is is the new one */
{
    uint32_t e = q->soon ? 6u : q->every;
    if (!later_waits(q)) { q->left = 0; q->soon = 0; return 0; }
    if (tick % e) { q->left = (uint16_t)(e - tick % e); return 0; }
    q->is = q->want; q->left = 0; q->soon = 0; return 1;
}

/* ---- to hold or to tap. Every pass of the main loop:  latch(&fill, hold_ms(BTN_FX) > 0);   and fill.on is what counts */
typedef struct { volatile uint8_t on; uint8_t down, was; uint32_t t; } latch_t;
SK int latch(latch_t *h, int down)
{
    if (down && !h->down) { h->was = h->on; h->on = 1; h->t = fm1_ms; }
    if (!down && h->down && (h->was || fm1_ms - h->t > 250u)) h->on = 0;
    h->down = down != 0; return h->on;
}

/* ---- effects under a finger, on the whole mix. The music runs on underneath, so letting go is always in time.
 *   static punch_t punch;
 *   punch_key(&punch, PUNCH_ROLL, 4, down);              from KEY_SPECIAL or a button: 4 = sixteenths, 2 = eighths, 3 = triplets, 8 ...
 *   punch_clock(&punch, tick, beat_len(clock_bpm10()));  first thing in app_tick
 *   punch_tick(&punch, &l, &r);                          every sample, last before out[]
 * A loop, a filter and the gate may be held together. 59 KB of the pool; about 70 cycles asleep, 90 to 125 with a loop, 200 with a filter, 250 with everything. */
#ifndef PUNCH_LEN
#define PUNCH_LEN 14700u                                /* samples: a third of a second, an eighth down to 90 BPM. What is longer is halved */
#endif
enum { PUNCH_ROLL = 1, PUNCH_BACK, PUNCH_STOP, PUNCH_GATE, PUNCH_FALL, PUNCH_LIFT };     /* repeat, backwards, tape stop, chop | the top goes, the bottom goes */
typedef struct {
    volatile uint8_t loop, div, gate, tone;             /* what is held: loop and its division, the gate's division, the filter */
    uint8_t on, has, ran, kind; uint32_t beat, t, m8, m16, back, w, from, k, ph, len, pos; int32_t speed, wl, wr, dl, dr, g, f; svf_t a, b;
} punch_t;
SK void punch_key(punch_t *p, uint32_t kind, uint32_t div, int down)
{
    if (kind == PUNCH_GATE) p->gate = (uint8_t)(down ? div : p->gate == div ? 0 : p->gate);
    else if (kind >= PUNCH_FALL) p->tone = (uint8_t)(down ? kind : p->tone == kind ? 0 : p->tone);
    else if (down) { p->div = (uint8_t)div; p->loop = (uint8_t)kind; }
    else if (p->loop == kind && p->div == div) p->loop = 0;                               /* (another one was pressed since: that one stays) */
}
SKI void punch_clock(punch_t *p, uint32_t tick, uint32_t beat) { p->beat = beat; if (tick % 12u == 0) p->m8 = p->t; if (tick % 6u == 0) p->m16 = p->t; }
SKI uint32_t punch_slice(const punch_t *p, uint32_t div) { uint32_t n = (p->beat ? p->beat : 22050u) / (div ? div : 4u); while (n > PUNCH_LEN) n >>= 1; return n; }
SK void punch_tick(punch_t *p, int32_t *l, int32_t *r)
{
    static int16_t b[PUNCH_LEN][2] POOL;                /* (half level, so that a loud mix fits) */
    int32_t x = *l, y = *r, k; uint32_t i, jump = 0; uint8_t want = p->loop;
    p->t++;
    if (want != p->on || (want && p->ran != p->div)) {
        uint32_t len = punch_slice(p, p->div), since = p->t - 1u - (p->div <= 2u ? p->m8 : p->m16), free = since > 48000u;      /* free: no clock, so at once */
        if (want == PUNCH_ROLL && p->on == want) { while (len > p->k) len >>= 1; p->len = len; p->ph %= len; p->ran = p->div; }          /* another division of the same moment */
        else if (want == PUNCH_ROLL && p->on) { p->on = 0; p->back = p->t; jump = 1; }
        else if (want == PUNCH_ROLL && free) { p->from = p->w + PUNCH_LEN - len; p->k = len; p->ph = 0; p->has = 1; p->len = len; p->on = want; p->ran = p->div; jump = 1; }
        else if (want == PUNCH_ROLL) {
            since %= len;
            if (since * 5u <= len * 4u && p->t - p->back > since) { p->from = p->w + PUNCH_LEN - since; p->k = p->ph = since; p->has = 0; p->len = len; p->on = want; p->ran = p->div; }    /* pressed a little early: it waits for the next one */
        } else {
            if (want) { p->from = p->w + PUNCH_LEN - (want == PUNCH_STOP); p->pos = 0; p->speed = 1 << 24; p->k = 0; p->len = len; p->ph = free ? 0 : since % len; }
            else p->back = p->t;
            p->on = want; p->ran = p->div; jump = 1;
        }
    }
    if (!p->on || (p->on != PUNCH_BACK && p->k < PUNCH_LEN - 1u)) { b[p->w][0] = (int16_t)clip(x >> 1, -32767, 32767); b[p->w][1] = (int16_t)clip(y >> 1, -32767, 32767); if (++p->w >= PUNCH_LEN) p->w = 0; if (p->on) p->k++; }
    if (p->on == PUNCH_ROLL) {
        if (p->ph >= p->len) { p->ph = 0; p->has = 1; jump = 1; }
        if (p->has) { i = (p->from + p->ph) % PUNCH_LEN; x = b[i][0] * 2; y = b[i][1] * 2; }
        p->ph++;
    } else if (p->on == PUNCH_BACK) {
        if (p->ph >= p->len) { p->ph = 0; p->pos = 0; jump = 1; }
        i = (p->from + PUNCH_LEN - 1u - p->pos % PUNCH_LEN) % PUNCH_LEN; x = b[i][0] * 2; y = b[i][1] * 2; p->ph++; p->pos++;
    } else if (p->on == PUNCH_STOP) {                   /* over one beat, then silence until the finger is gone */
        uint32_t j, f = p->pos & 0xFFFFu; i = (p->from + (p->pos >> 16)) % PUNCH_LEN; j = i + 1u < PUNCH_LEN ? i + 1u : 0;
        k = clip(p->speed >> 7, 0, 32767);
        x = q15(b[i][0] + (((b[j][0] - b[i][0]) * (int32_t)(f >> 2)) >> 14), k) * 2; y = q15(b[i][1] + (((b[j][1] - b[i][1]) * (int32_t)(f >> 2)) >> 14), k) * 2;
        p->pos += (uint32_t)p->speed >> 8; p->speed -= (1 << 24) / (int32_t)clip((int32_t)p->beat, 6000, (int32_t)PUNCH_LEN * 2 - 400); if (p->speed < 0) p->speed = 0;
    }
    if (jump) { p->dl = p->wl - x; p->dr = p->wr - y; }                                  /* no click: the step to the new place melts away in 3 ms */
    x += p->dl; y += p->dr; p->dl = p->dl * 63 / 64; p->dr = p->dr * 63 / 64; p->wl = x; p->wr = y;
    if (p->gate || p->g) {                              /* p->g: how far shut */
        uint32_t n = punch_slice(p, p->gate ? p->gate : 4u);
        k = p->gate && (p->t - (p->gate <= 2u ? p->m8 : p->m16)) % n > n * 5u / 9u ? 32767 : 0;
        p->g += (k - p->g) / 64; if (!k && p->g < 64) p->g = 0;
        x = q15(x, 32767 - p->g); y = q15(y, 32767 - p->g);
    }
    if (p->tone || p->f) {                              /* p->f: how far the filter has gone, 0..1 << 20. Two beats there, a tenth of a second back */
        if (p->tone) { if (p->kind != p->tone) { if (!p->f) { p->a.s1 = p->a.s2 = p->b.s1 = p->b.s2 = 0; } p->kind = p->tone; } p->f += (1 << 19) / (int32_t)clip((int32_t)p->beat, 6000, 60000) + 1; if (p->f > 1 << 20) p->f = 1 << 20; }
        else { p->f -= 238; if (p->f <= 0) { p->f = 0; p->kind = 0; } }
        if (!(p->t & 15u)) { k = p->f >> 10; svf_set(&p->a, p->kind == PUNCH_FALL ? (124 << 8) - k * 18 : (28 << 8) + k * 15, 380); p->b.a1 = p->a.a1; p->b.a2 = p->a.a2; p->b.a3 = p->a.a3; p->b.k = p->a.k; p->b.in = p->a.in; }
        svf_tick(&p->a, x); svf_tick(&p->b, y); k = clip(p->f >> 2, 0, 32767);
        if (p->kind == PUNCH_FALL) { x += q15(p->a.lp - x, k); y += q15(p->b.lp - y, k); } else { x += q15(p->a.hp - x, k); y += q15(p->b.hp - y, k); }
    }
    *l = x; *r = y;
}

/* ---- a build-up that the hand holds, and the drop. Held, it climbs for so many bars and then stays up there; let go, and it lands on the next bar
 * with a breath of nothing just before. Tapped, it is a short break. It says where it is; what that sounds and looks like is yours, and that is where the work is.
 *   static rise_t rise = RISE(4, 96, 24);                climbs for 4 bars, lands on the bar (24: on the beat), the last 24 ticks before are the breath
 *   rise.held = hold_ms(BTN_FX) > 0;                     main loop, or a key
 *   in app_tick, first:      if (rise_tick(&rise, tick)) { the one: the floor is back, and something that was not there before }
 *   rise.part                0 = nothing going on, 1..1023 = how high. While it is above 0 the kick and the bass are silent, and what is left gets thinner, closer, wider, brighter
 *   rise.breath              1 = play nothing now, let the rooms ring out
 *   rise.after               1023 at the drop, 0 two bars later: a little more of everything
 *   if ((v = rise_roll(&rise, tick)) != 0) drum_hit(&kit, DR_SNARE, v);       a roll that gets closer: quarters, eighths, sixteenths, thirty-seconds */
typedef struct { volatile uint8_t held; uint8_t bars, on, breath; uint16_t every, gap; volatile int16_t part, after; uint32_t from, land; } rise_t;
#define RISE(bars, every, breath) {0, (bars), 0, 0, (every), (breath), 0, 0, 0, 0}
SK int rise_tick(rise_t *r, uint32_t tick)              /* 1: this tick is the drop */
{
    if (r->after > 0) r->after = (int16_t)(r->after > 6 ? r->after - 6 : 0);
    if (r->held && (!r->on || r->land)) { if (!r->on) r->from = tick; r->on = 1; r->land = 0; r->breath = 0; }             /* (held again on the way down: up it goes) */
    if (!r->on) return 0;
    if (!r->held && !r->land) r->land = (tick / r->every + 1u) * r->every;
    if (r->land && tick >= r->land) { r->on = r->breath = 0; r->part = 0; r->after = 1023; return 1; }
    r->breath = r->land && r->land - tick <= r->gap;
    r->part = (int16_t)clip((int32_t)((tick - r->from) * 1023u / (r->bars * 96u)), 1, 1023); return 0;
}
SK int32_t rise_roll(const rise_t *r, uint32_t tick)
{
    uint32_t e = r->part < 300 ? 24u : r->part < 600 ? 12u : r->part < 880 ? 6u : 3u;
    return !r->on || r->breath || tick % e ? 0 : 45 + r->part * 70 / 1023 + (tick % 24u ? 0 : 10);
}

/* ---- one knob for everything. In the middle nothing happens; to the left the top closes until only the floor is left, to the right the floor goes until only air is left.
 *   static ride_t ride;   static int32_t s;   ride_set(&ride, smooth(&s, knob), 500);          once per app_audio; knob 0..1023, 512 = middle, bite 0..900: how much it sings on the way
 *   ride_tick(&ride, &l, &r);                            every sample, on the whole mix */
typedef struct { svf_t a, b; int32_t wet, to; uint8_t up; } ride_t;
SK void ride_set(ride_t *q, int32_t knob, int32_t bite)
{
    int32_t k = knob - 512, w = k < 0 ? -k : k; uint8_t up = k > 0;
    q->to = w < 12 ? 0 : clip((w - 12) * 512, 0, 32767); if (up != q->up) { if (q->wet > 200) { q->to = 0; return; } q->up = up; }          /* through the middle first */
    svf_set(&q->a, up ? (24 << 8) + w * 40 : (126 << 8) - w * 41, bite * clip(w * 3, 0, 512) >> 9); q->b.a1 = q->a.a1; q->b.a2 = q->a.a2; q->b.a3 = q->a.a3; q->b.k = q->a.k; q->b.in = q->a.in;
}
SKI void ride_tick(ride_t *q, int32_t *l, int32_t *r)
{
    q->wet += (q->to - q->wet) >> 7; if (!q->to && q->wet < 128) { q->wet = 0; return; }
    svf_tick(&q->a, *l); svf_tick(&q->b, *r); *l += q15((q->up ? q->a.hp : q->a.lp) - *l, q->wet); *r += q15((q->up ? q->b.hp : q->b.lp) - *r, q->wet);
}

/* ---- the turns of a knob go round. Hold REC and turn: that movement comes back every bar(s). Turn it without REC: it is yours again.
 *   static motion_t tone_goes = {.bars = 2, .knob = 512};                   knob: what the setting is at the start. 1, 2 or 4 bars
 *   tone_goes.rec = hold_ms(BTN_REC) > 0;                                   main loop, before knobs_poll
 *   band.tone = smooth(&s, motion(&tone_goes, tone, clk_tick, clk_run)) - 512;                            app_audio, once; .now is what it plays: let the picture show it moving */
typedef struct { int16_t v[128]; uint8_t bars; volatile uint8_t rec, used; volatile int16_t now; int16_t knob; uint8_t hot; } motion_t;
SK int32_t motion(motion_t *m, int32_t knob, uint32_t tick, uint32_t run)
{
    uint32_t n = 32u * (m->bars > 2u ? 4u : m->bars > 1u ? 2u : 1u), i = tick / 3u % n; int32_t a = knob;
    if (knob != m->knob) {
        if (m->rec && run) { if (!m->used) { uint32_t q; for (q = 0; q < n; q++) m->v[q] = m->knob; m->used = 1; } m->hot = 45; } else m->used = m->hot = 0;
        m->knob = (int16_t)knob;
    }
    if (m->hot) { m->hot--; m->v[i] = (int16_t)knob; }   /* a quarter of a second after the last click the old movement goes on */
    else if (m->used && run) { a = m->v[(i + 1u) % n]; a = m->v[i] + (a - m->v[i]) * (int32_t)(tick % 3u) / 3; }
    m->now = (int16_t)a; return a;
}

/* ---- a handful of settings: KEEP-like lists of pointers. Go wild and come home (take on the press, put back on the bar with a
 * later_t), or two scenes with a knob between them. Knobs of 0..1023 already count in ratios, so a straight blend sounds even. */
typedef volatile int16_t *const dial_t;
SK void snap_take(int16_t *s, dial_t *d, uint32_t n) { while (n--) s[n] = *d[n]; }
SK void snap_put(const int16_t *s, dial_t *d, uint32_t n) { while (n--) *d[n] = s[n]; }
SK void snap_blend(const int16_t *a, const int16_t *b, int32_t t, dial_t *d, uint32_t n) { while (n--) *d[n] = (int16_t)mixq(a[n], b[n], t >= 1023 ? 1024 : t); }     /* t 0..1023: a .. b */

/* ---- it was listening. Play around; if something good happened, one press keeps it as a loop. With the music running it falls where
 * it was played; in silence it finds the tempo from the playing, and the first note is the one.
 *   static catch_t caught;
 *   note_on:   catch_on(&caught, note, vel);      note_off:  catch_off(&caught, note);      app_audio:  catch_time(&caught, n, clk_tick);
 *   the button (main loop):   if ((t = catch_keep(&caught, clk_run)) != 0 && !clk_run) { tempo = t; clock_start(); }      t = 0: nothing new was played
 *   app_tick:                 const caught_t *e; uint32_t i = 0; while ((e = catch_due(&caught, tick, &i)) != 0) band_hit(&band, e->note, e->vel, e->len);
 *   caught.n = 0 forgets the loop; .ticks is its length, .out[] what is in it (at: ticks), for the picture */
#define CATCH 64u
typedef struct { uint32_t at, tick; int32_t len; uint8_t note, vel; } caught_t;      /* in[]: samples; out[]: ticks, and ms for len */
typedef struct { caught_t in[CATCH], out[CATCH]; volatile uint32_t w, now, tick, seen; volatile uint32_t ticks; volatile uint8_t n; } catch_t;
SK void catch_on(catch_t *c, uint32_t note, uint32_t vel) { caught_t *e = &c->in[c->w % CATCH]; e->at = c->now; e->tick = c->tick; e->len = 0; e->note = (uint8_t)note; e->vel = (uint8_t)vel; c->w++; }
SK void catch_off(catch_t *c, uint32_t note) { uint32_t i; for (i = 0; i < CATCH && i < c->w; i++) { caught_t *e = &c->in[(c->w - 1u - i) % CATCH]; if (e->note == note && !e->len) { e->len = (int32_t)(c->now - e->at) + 1; return; } } }
SKI void catch_time(catch_t *c, uint32_t n, uint32_t tick) { c->now += n; c->tick = tick; }
/* the tempo (70..149) in whose sixteenths these pauses fit best; quarters are likelier than eighths, eighths than sixteenths */
SK uint32_t tempo_of(const uint32_t *gap, uint32_t n)
{
    uint32_t b, i, best = 0xFFFFFFFFu, got = 120;
    for (b = 70; b < 150u; b++) {
        uint32_t s = 661500u / b, e = n * 3u * (b > 106u ? b - 106u : 106u - b);
        for (i = 0; i < n; i++) { uint32_t k = (gap[i] + s / 2u) / s, d; if (!k) k = 1; d = gap[i] > k * s ? gap[i] - k * s : k * s - gap[i]; d = (d > s ? s : d) * 256u / s; e += d * d + (k & 1u ? 900u : k & 2u ? 250u : 0); }
        if (e < best) { best = e; got = b; }
    }
    return got;
}
SK uint32_t catch_keep(catch_t *c, uint32_t run)
{
    uint32_t gap[CATCH], g = 0, w = c->w, n = 0, i, first, bpm = 120, last = 0, six; int32_t t, q;
    while (n < CATCH && n < w - c->seen) {               /* back to the last long pause */
        const caught_t *e = &c->in[(w - 1u - n) % CATCH], *f = &c->in[(w - n) % CATCH];
        if (n && (run ? f->tick - e->tick > 96u || c->tick - e->tick > 383u : f->at - e->at > 88200u)) break;
        n++;
    }
    if (!n) return 0;
    first = w - n;
    for (i = first + 1u; i < w; i++) { uint32_t d = c->in[i % CATCH].at - c->in[(i - 1u) % CATCH].at; if (d > 2200u) gap[g++] = d; }
    if (!run && g) bpm = tempo_of(gap, g);
    six = 661500u / bpm; c->n = 0;
    for (i = 0; i < n; i++) {
        const caught_t *e = &c->in[(first + i) % CATCH]; caught_t *o = &c->out[i];
        t = run ? (int32_t)(e->tick - c->in[first % CATCH].tick / 96u * 96u) : (int32_t)(((e->at - c->in[first % CATCH].at) * 6u + six / 2u) / six);
        if ((uint32_t)t > last) last = (uint32_t)t;
        q = (t + 3) / 6 * 6; t = q + (t - q) / 4;        /* pulled towards the sixteenth, not nailed to it */
        *o = *e; o->at = (uint32_t)t; o->len = e->len ? clip(e->len / 44, 60, 8000) : 400;
    }
    for (c->ticks = 96; c->ticks <= last; c->ticks *= 2u) {}                             /* 1, 2, 4 ... bars */
    for (i = 0; i < n; i++) c->out[i].at = (c->out[i].at + (run ? c->in[first % CATCH].tick / 96u * 96u : 0)) % c->ticks;    /* where it was heard */
    c->seen = w; c->n = (uint8_t)n; return bpm;
}
SK const caught_t *catch_due(const catch_t *c, uint32_t tick, uint32_t *i) { while (*i < c->n) { const caught_t *e = &c->out[(*i)++]; if (e->at == tick % c->ticks) return e; } return 0; }

/* ---- steps with a will of their own. A rule per step: 0 always, 1..99 its chance in %, or one of these. round: counts the bars.
 *   if (vel && rule(r[d][s], tick / 96u, fill.on)) drum_hit(&kit, d, vel); */
#define RULE_FILL 100u                                  /* only while the fill is held */
#define RULE_NOFILL 101u                                /* only while it is not */
#define RULE_NTH(a, of) (128u | ((of) - 1u) << 3 | ((a) - 1u))      /* the a-th of every `of` rounds (2..8): RULE_NTH(4, 4) = the last of four */
SK int rule(uint32_t r, uint32_t round, int fill)
{
    if (r & 128u) return round % ((r >> 3 & 7u) + 1u) == (r & 7u);
    return !r || (r == RULE_FILL ? fill != 0 : r == RULE_NOFILL ? !fill : rnd() % 100u < r);
}
/* fills that work from any step on, because they grow towards the end of the bar. vel = what the groove has there; returns what to play. */
#define FILLS 4u
SK int32_t fill_vel(uint32_t kind, uint32_t drum, uint32_t step, int32_t vel)            /* drum in the order of drums.h */
{
    static const char *const F[FILLS][6] = {            /* kick, snare, clap, hat, open hat, tom. 0 = silent, empty = as it is */
        {"", "50504070608A9CEF", "0", "", "0", "0"},                                          /* the snare rolls in */
        {"F00F00F0F0000000", "00000C0000C00000", "0", "8080808080808080", "0", "00C0C00BC00BCBDE"},      /* down the toms */
        {"0", "0000F00000F0F0FF", "0000F0000000F00F", "0", "0", "0"},                           /* the floor drops out */
        {"F0F00F00F0F00FF0", "0020F0202F0204F4", "0", "A6A6A6A6A6A6AAAA", "0", "0"}};           /* everybody at once */
    const char *q; if (drum > 5u) return vel;
    q = F[kind % FILLS][drum]; return !q[0] ? vel : !q[1] ? 0 : (int32_t)(hexd(q[step & 15u]) * 127u / 15u);
}
/* one hit becomes several within its step: roll_on(&roll, 3, step_samples, 60, 110), then every sample: if ((v = roll_tick(&roll)) != 0) drum_hit(&kit, DR_SNARE, v); */
typedef struct { uint32_t wait, gap; int32_t vel, add; uint8_t left; } roll_t;
SK void roll_on(roll_t *q, uint32_t hits, uint32_t samples, int32_t from, int32_t to) { hits = hits ? hits : 1u; q->gap = samples / hits; q->wait = 0; q->vel = from; q->add = hits > 1u ? (to - from) / (int32_t)(hits - 1u) : 0; q->left = (uint8_t)hits; }
SKI int32_t roll_tick(roll_t *q) { int32_t v; if (!q->left) return 0; if (q->wait) { q->wait--; return 0; } q->left--; q->wait = q->gap - 1u; v = clip(q->vel, 1, 127); q->vel += q->add; return v; }
#endif
