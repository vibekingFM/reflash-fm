/* drums.h: nine drums made of nothing but arithmetic, balanced against each other. Public domain (CC0-1.0).
 * Include after synth.h.
 *
 *   static kit_t kit;                        kit_load(&kit, KIT_ROUND);           (once: it also resets every drum's settings)
 *   kit.kind = KIT_HARD;                     another kit, the settings stay
 *   drum_hit(&kit, DR_KICK, 110);            velocity 1..127 (squared: 90 is half as loud, 64 a quarter, ghost notes 35 to 50); from the sequencer or a key, inside the audio interrupt
 *   kit_tick(&kit, &l, &r);                  every sample: adds the drums to l and r
 *   kit.d[DR_SNARE].tune / .decay / .tone / .level / .pan   0..1023 each, 512 = as designed (pan: middle); change them any time.
 *                                            level goes up steeply: 724 is twice as loud, 1023 four times. Loud hats push the whole mix down in the bus: 600 is a lot
 *   kit.kick                                 the kick's share of the last sample: take it off before you send the drums into a room
 *   kit.duck                                 0..32767: how hard the kick is hitting now; multiply the rest of the music
 *                                            with (32767 - kit.duck * amount) and it breathes with the kick */
#ifndef DRUMS_H
#define DRUMS_H
enum { DR_KICK, DR_SNARE, DR_CLAP, DR_HAT, DR_OPEN, DR_TOM, DR_RIM, DR_BELL, DR_SHAKER, DR_N };
#ifndef KIT_KINDS
#define KIT_KINDS
enum { KIT_ROUND, KIT_TIGHT, KIT_DUSTY, KIT_HARD, KIT_TINY, KIT_N };   /* 808-like, 909-like, old sampler, industrial, toy */
#endif
static const char *const DRUM_NAME[DR_N] = {"KICK", "SNARE", "CLAP", "HAT", "OPEN", "TOM", "RIM", "BELL", "SHAKER"};
static const char *const KIT_NAME[KIT_N] = {"ROUND", "TIGHT", "DUSTY", "HARD", "TINY"};

typedef struct { int16_t tune, decay, tone, level, pan; dec_t amp, fast, slow; uint32_t p1, p2, p3; int32_t vel, age; } drum_t;
typedef struct { drum_t d[DR_N]; svf_t sn, cl, hh, hh2, be, sh; lofi_t lo[2]; int32_t duck, kick; uint32_t metal[6], wp; int16_t wide[512]; pole_t low; uint8_t kind, pend; } kit_t;

/* per kit: kick note, kick ms, kick sweep (semitones), kick drive, snare note, snare ms, noise ms, hat ms, open ms, crush */
static const int16_t KIT_DEF[KIT_N][10] = {
    {31, 900, 30, 0, 54, 190, 210, 70, 520, 0},
    {33, 420, 40, 420, 56, 150, 260, 55, 380, 0},
    {34, 330, 28, 260, 55, 170, 180, 60, 260, 470},
    {30, 480, 48, 1023, 52, 220, 330, 45, 300, 180},
    {45, 160, 24, 0, 66, 90, 100, 30, 140, 640},
};
SK void kit_load(kit_t *k, uint32_t kind)
{
    static const int16_t PAN[DR_N] = {512, 512, 470, 660, 400, 360, 300, 700, 740};
    uint32_t i;
    k->kind = (uint8_t)(kind % KIT_N);
    for (i = 0; i < DR_N; i++) { k->d[i].tune = k->d[i].decay = k->d[i].tone = k->d[i].level = 512; k->d[i].pan = PAN[i]; }
}
SKI int32_t dr_ms(const drum_t *d, int32_t ms) { return clip((int32_t)((uint32_t)(ms * 8) * exp2q16((d->decay - 512) * 320) >> 19), 8, 8000); }   /* x 1/5.6 .. x 5.6 */
SKI int32_t dr_note(const drum_t *d, int32_t note) { return (note << 8) + (d->tune - 512) * 6; }                             /* +-12 semitones */
SK void drum_hit(kit_t *k, uint32_t n, int32_t vel)     /* only from the audio interrupt */
{
    drum_t *d = &k->d[n % DR_N]; const int16_t *K = KIT_DEF[k->kind]; int32_t v = clip(vel, 1, 127), t = d->tone - 512;
    d->vel = (v * v * 2 + v * 4) * 32767 / (127 * 127 * 2 + 127 * 4); d->age = 0;
    switch (n % DR_N) {
    case DR_KICK: d->p1 = 0; dec_hit(&d->amp, 32767, dr_ms(d, K[1])); dec_hit(&d->fast, 32767, 14); dec_hit(&d->slow, 32767, 110); break;
    case DR_SNARE: d->p1 = d->p3 = 0; dec_hit(&d->amp, 32767, dr_ms(d, K[5])); dec_hit(&d->fast, 32767, 30); dec_hit(&d->slow, 32767, dr_ms(d, K[6]));
        svf_set(&k->sn, (103 << 8) + t * 7, 260); break;
    case DR_CLAP: dec_hit(&d->amp, 32767, dr_ms(d, 260)); dec_hit(&d->fast, 32767, 22); svf_set(&k->cl, dr_note(d, 85) + t * 4, 560); break;
    case DR_HAT: k->d[DR_OPEN].amp.v = 0; dec_hit(&d->amp, 32767, dr_ms(d, K[7])); break;
    case DR_OPEN: k->d[DR_HAT].amp.v = 0; dec_hit(&d->amp, 32767, dr_ms(d, K[8])); break;
    case DR_TOM: d->p1 = 0; dec_hit(&d->amp, 32767, dr_ms(d, 380)); dec_hit(&d->fast, 32767, 90); break;
    case DR_RIM: d->p1 = d->p3 = 0; dec_hit(&d->amp, 32767, dr_ms(d, 45)); break;
    case DR_BELL: dec_hit(&d->amp, 32767, dr_ms(d, 420)); dec_hit(&d->fast, 32767, 40); svf_set(&k->be, dr_note(d, 88) + t * 4, 420); break;
    default: dec_hit(&d->amp, 32767, dr_ms(d, 110)); svf_set(&k->sh, dr_note(d, 117) + t * 3, 300); break;
    }
}
SKI void dr_out(const drum_t *d, int32_t x, int32_t *l, int32_t *r)
{
    x = q15(x, q15(d->vel, d->level * d->level >> 3));  /* 512 = 1 */
    *l += (x * (1023 - (d->pan > 512 ? (d->pan - 512) * 2 : 0))) >> 10; *r += (x * (1023 - (d->pan < 512 ? (512 - d->pan) * 2 : 0))) >> 10;
}
SKI int32_t dr_metal(kit_t *k, int32_t tune)            /* six squares that do not fit together: cymbals */
{
    static const uint32_t F[6] = {31980000u, 45100000u, 52300000u, 66900000u, 77700000u, 101300000u};
    uint32_t i; int32_t s = 0;
    for (i = 0; i < 6u; i++) { k->metal[i] += F[i] + (F[i] >> 10) * (uint32_t)(tune >> 1); s += (int32_t)k->metal[i] < 0 ? -5000 : 5000; }
    return s;
}
SK void kit_tick(kit_t *k, int32_t *l, int32_t *r)
{
    const int16_t *K = KIT_DEF[k->kind]; int32_t L = 0, R = 0, l0, r0, x, a, n; drum_t *d;
    d = &k->d[DR_KICK];
    if (d->amp.v) {
        a = dec_tick(&d->amp); x = dec_tick(&d->fast); n = dec_tick(&d->slow);
        if (!(d->age++ & 7)) d->p2 = note_inc(dr_note(d, K[0]) + ((x * K[2]) >> 7) + ((n * 14) >> 7));   /* a click, then a fall */
        d->p1 += d->p2;
        x = q15(sine(d->p1), a) + (q15(sine(d->p1 * 2u), n) >> 2) + ((q15(noise(), x) * d->tone) >> 11);   /* an octave above at the start: that is the part small speakers can play */
        x = soft((int32_t)(((int64_t)x * (1100 + K[3] * 2 + (d->tone > 512 ? (d->tone - 512) * 3 : 0))) >> 10));
        k->duck = a > n ? n + ((a - n) >> 2) : a;
        dr_out(d, x * (640 - (K[3] >> 3)) >> 10, &L, &R);
    } else k->duck = 0;
    l0 = L; r0 = R; k->kick = L;
    d = &k->d[DR_SNARE];
    if (d->amp.v || d->slow.v) {
        a = dec_tick(&d->amp); n = dec_tick(&d->slow); x = dec_tick(&d->fast);
        if (!(d->age++ & 7)) d->p2 = note_inc(dr_note(d, K[4]) + (x >> 4));
        d->p1 += d->p2; d->p3 += (d->p2 >> 2) * 7u;      /* two tones of the skin */
        x = (q15(sine(d->p1) + (sine(d->p3) >> 1), a) * 9) >> 5;
        svf_tick(&k->sn, q15(noise(), n)); x += (k->sn.bp * 3 + k->sn.hp) >> 2;
        dr_out(d, soft((x * 9) >> 3), &L, &R);
    }
    d = &k->d[DR_CLAP];
    if (d->amp.v) {
        a = dec_tick(&d->amp); x = dec_tick(&d->fast);
        if (++d->age == 440 || d->age == 900 || d->age == 1420) dec_hit(&d->fast, 32767, d->age == 1420 ? 60 : 22);   /* several hands */
        svf_tick(&k->cl, noise()); dr_out(d, q15((k->cl.bp * 5) >> 2, x > (a >> 2) ? x : a >> 2) * 9 >> 2, &L, &R);
    }
    if (k->d[DR_HAT].amp.v || k->d[DR_OPEN].amp.v) {
        d = k->d[DR_HAT].amp.v ? &k->d[DR_HAT] : &k->d[DR_OPEN];
        if (!(d->age++ & 63)) { svf_set(&k->hh, (116 << 8) + (d->tone - 512) * 4, 300); svf_set(&k->hh2, (112 << 8) + (d->tone - 512) * 4, 0); }
        a = dec_tick(&d->amp); x = dr_metal(k, d->tune - 512) + (noise() >> 2);
        svf_tick(&k->hh, x); svf_tick(&k->hh2, k->hh.hp); dr_out(d, q15(k->hh2.hp * 4, a), &L, &R);
    }
    d = &k->d[DR_TOM];
    if (d->amp.v) { a = dec_tick(&d->amp); x = dec_tick(&d->fast); if (!(d->age++ & 7)) d->p2 = note_inc(dr_note(d, 47) + ((x * 7) >> 7)); d->p1 += d->p2; dr_out(d, soft(q15(sine(d->p1), a) + ((q15(noise(), x) * d->tone) >> 13)) * 3 >> 2, &L, &R); }
    d = &k->d[DR_RIM];
    if (d->amp.v) { a = dec_tick(&d->amp); if (!d->age++) d->p2 = note_inc(dr_note(d, 93)); d->p1 += d->p2; d->p3 += d->p2 / 13u * 4u; dr_out(d, q15(tri(d->p1) + tri(d->p3), a) >> 1, &L, &R); }
    d = &k->d[DR_BELL];
    if (d->amp.v) { a = dec_tick(&d->amp); x = dec_tick(&d->fast); d->p1 += 52600000u + (uint32_t)((d->tune - 512) * 60000); d->p2 += 77900000u + (uint32_t)((d->tune - 512) * 89000); svf_tick(&k->be, ((int32_t)d->p1 < 0 ? -12000 : 12000) + ((int32_t)d->p2 < 0 ? -12000 : 12000)); dr_out(d, q15(k->be.bp, (a >> 1) + (x >> 1)), &L, &R); }
    d = &k->d[DR_SHAKER];
    if (d->amp.v) { a = dec_tick(&d->amp); d->age++; if (d->age < 500) a = a * d->age / 500; svf_tick(&k->sh, noise()); dr_out(d, q15(k->sh.bp * 5 >> 1, a), &L, &R); }
    a = (L - l0 + R - r0) >> 1; x = k->wide[(k->wp - 331u) & 511u] * 13 >> 5; k->wide[k->wp++ & 511u] = (int16_t)clip(a - pole_lp(&k->low, a, 1800), -32767, 32767);
    L += x; R -= x;                                      /* everything but the kick gets a width that vanishes again in mono */
    if (K[9]) { L = lofi(&k->lo[0], L, K[9]); R = lofi(&k->lo[1], R, K[9]); }
    *l += L; *r += R;
}
#endif
