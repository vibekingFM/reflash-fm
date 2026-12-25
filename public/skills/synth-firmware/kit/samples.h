/* samples.h: sounds that were worked out beforehand (tools/fm1/sound.py), played at any pitch. Public domain (CC0-1.0). Include after synth.h, then the file with your sounds.
 *
 *   static shots_t kit;                                  eight sounds at once out of one pool; the oldest gives way
 *   shot(&kit, &KICK, 110);                              as it was made; velocity 1..127. From the sequencer or a key, inside the audio interrupt
 *   shot_at(&kit, &TOM, 43 << 8, 100, 300, 0);           note * 256 (or a few 256ths off: no two hits alike), velocity, place 0 left .. 512 .. 1023 right,
 *                                                        group: a sound with the same number above 0 cuts this one off (closed hat and open hat)
 *   n = shot_at(...); shot_stop(&kit, n, 200);           let a held one go: it fades within so many ms. n becomes invalid by itself when another sound took its place
 *   shots_tick(&kit, &l, &r);                            every sample: adds them to l and r. Costs about 1.5 MHz for each one that sounds
 * The same with a filter, an envelope or an effect of your own: sample_start(&v, &S, note8), x = sample_tick(&v). A sound that goes round never ends by itself. */
#ifndef SAMPLES_H
#define SAMPLES_H
typedef struct { const uint8_t *data; uint32_t n, loop, rate; int32_t root, p, i; } sample_t;
typedef struct { const sample_t *s; uint32_t at, frac, inc; int32_t p, i, a, b; } sample_v;
static const int16_t SMP_STEP[89] = {7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796,
    876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767};
SKI int32_t smp_next(sample_v *v)
{
    static const int8_t GO[8] = {-1, -1, -1, -1, 2, 4, 6, 8}; const sample_t *s = v->s; int32_t c, st, e;
    if (v->at >= s->n) { if (s->loop >= s->n) { v->s = 0; return 0; } v->at = s->loop; v->p = s->p; v->i = s->i; }
    c = s->data[v->at >> 1]; c = v->at & 1u ? c >> 4 : c & 15; v->at++;
    st = SMP_STEP[v->i]; e = (st >> 3) + (c & 4 ? st : 0) + (c & 2 ? st >> 1 : 0) + (c & 1 ? st >> 2 : 0);
    v->p = clip(c & 8 ? v->p - e : v->p + e, -32768, 32767); v->i = clip(v->i + GO[c & 7], 0, 88); return v->p;
}
SK uint32_t smp_inc(const sample_t *s, int32_t note8) { return (uint32_t)(((uint64_t)exp2q16((note8 - s->root * 256) * 64 / 3) * (s->rate * 1521u >> 10)) >> 16); }      /* 65536 = one stored sample for each that is heard */
SK void sample_pitch(sample_v *v, int32_t note8) { if (v->s) v->inc = smp_inc(v->s, note8); }
SK void sample_start(sample_v *v, const sample_t *s, int32_t note8) { v->s = s; v->at = v->frac = 0; v->p = v->i = v->a = 0; v->inc = smp_inc(s, note8); v->b = smp_next(v); }
SKI int32_t sample_tick(sample_v *v)                    /* +-32767, 0 when it is over */
{
    int32_t x; if (!v->s) return 0;
    x = v->a + (int32_t)(((int64_t)(v->b - v->a) * v->frac) >> 16);
    for (v->frac += v->inc; v->frac >= 65536u && v->s; v->frac -= 65536u) { v->a = v->b; v->b = smp_next(v); }
    return x;
}
#ifndef SHOTS
#define SHOTS 8u                                        /* before the #include: #define SHOTS 12u */
#endif
typedef struct { sample_v v[SHOTS]; struct { int32_t gain, l, r, k; uint32_t id; uint8_t group; } o[SHOTS]; uint32_t ids; } shots_t;
SK uint32_t shot_at(shots_t *k, const sample_t *s, int32_t note8, uint32_t vel, int32_t place, uint32_t group)
{
    uint32_t i, n = 0, old = 0xFFFFFFFFu; int32_t g = (int32_t)(vel * vel) * 2;
    for (i = 0; i < SHOTS; i++) { if (group && k->v[i].s && k->o[i].group == group) k->o[i].k = 32768 - 400; if (!k->v[i].s) { n = i; old = 0; } else if (k->o[i].id < old) { n = i; old = k->o[i].id; } }
    sample_start(&k->v[n], s, note8); k->o[n].gain = 32767 << 8; k->o[n].k = 32768; k->o[n].group = (uint8_t)group; k->o[n].id = ++k->ids;
    k->o[n].l = g * clip(1023 - place, 0, 512) >> 9; k->o[n].r = g * clip(place, 0, 512) >> 9; return k->ids;
}
SK uint32_t shot(shots_t *k, const sample_t *s, uint32_t vel) { return shot_at(k, s, s->root * 256, vel, 512, 0); }
SK void shot_stop(shots_t *k, uint32_t id, uint32_t ms) { uint32_t i; for (i = 0; i < SHOTS; i++) if (k->v[i].s && k->o[i].id == id) k->o[i].k = 32768 - (int32_t)clip((int32_t)(5130u / (ms ? ms : 1u)), 1, 6000); }
SK void shots_tick(shots_t *k, int32_t *l, int32_t *r)
{
    uint32_t i;
    for (i = 0; i < SHOTS; i++) if (k->v[i].s) {
        int32_t x = sample_tick(&k->v[i]);
        if (k->o[i].k < 32768) { k->o[i].gain = (int32_t)(((int64_t)k->o[i].gain * k->o[i].k) >> 15); if (k->o[i].gain < 6000) k->v[i].s = 0; x = (int32_t)(((int64_t)x * k->o[i].gain) >> 23); }
        *l += x * k->o[i].l >> 15; *r += x * k->o[i].r >> 15;
    }
}
#endif
