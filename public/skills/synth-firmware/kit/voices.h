/* voices.h: sixteen finished instruments, one line each. Public domain (CC0-1.0). Include after synth.h.
 * Each note is a body (one or two tones, one can bend the other), a top (what makes the start: tine, mallet, pick), breath
 * (noise), a filter that follows key, touch and time, and a place in the room. All are about equally loud.
 *   static band_t band;                       eight notes, the oldest gives way
 *   band_play(&band, note, vel);  band_stop(&band, note);              from note_on / note_off
 *   band_hit(&band, note, vel, ms);           the same for a sequencer: lets go by itself after ms
 *   band_tick(&band, &l, &r);                 every sample, then band_room(&band, &l, &r) for chorus, echo and hall
 *   band_pair(&melody, &chords, &l, &r);     two instruments in one room, instead of the two lines above (there is only one echo and one hall)
 *   Three or more: band_tick them all into the same l and r, then band_room ONCE, with the one whose room it is. Never band_room twice a sample.
 *   band.p = &PATCH[P_PIANO];                 the instrument; what still sounds keeps the old one. band.tone / .touch / .length / .space: -512..511, 0 = as made (a knob of 0..1023 minus 512)
 * Start from the nearest line, copy it into your own table, change it until it belongs to your world, give it your own name.
 * Or change a few numbers of a copy: static patch_t MINE; and once at the start of app_main: MINE = PATCH[P_BELL]; MINE.hall = 900; MINE.cut = N8(90,0); band.p = &MINE;
 * A line used as it is sounds like everybody's. A voice takes 10 (piano) to 15 (pad) of the 160 MHz there are, the room 35, an empty project 35, the drum kit up to 45:
 * with a beat beside it that leaves three or four voices in all. Set band.max accordingly. */
#ifndef VOICES_H
#define VOICES_H
enum { W_SINE, W_TRI, W_SAW, W_PULSE };
typedef struct {
    const char *name;
    uint8_t wave; int16_t detune, sub;                 /* body: the wave; how far its two halves are apart (note8, 0 = only one); a sine an octave below, 0..1023 */
    int16_t bend, depth, bend_ms;                      /* a sine that bends the body (W_SINE only): its distance in note8, depth (256 = soft, 1000 = metal), how fast that dies */
    int16_t top, top_lv, top_ms;                       /* the start: a sine at this distance (note8), level 0..1023, how long */
    int16_t air, air_at, air_ms;                       /* breath: noise level 0..1023, its colour as distance from the key (note8), how long (0 = stays with the note) */
    int16_t cut, follow, reso, sweep, sweep_ms;        /* filter: cutoff at middle C (note8), how much it follows the key (256 = fully), resonance, how far touch opens it (note8), for how long */
    int16_t a, d, s, r;                                /* loudness: attack ms, decay ms, level held 0..1023, release ms */
    int16_t vib, vib_at;                               /* vibrato: depth in note8, after how many ms */
    int16_t chorus, echo, hall, level;                 /* room, 0..1023; level: evens the instruments out */
} patch_t;
#define N8(semi, cents) ((semi) * 256 + (cents) * 256 / 100)
enum { P_PIANO, P_BELL, P_BOX, P_KALIMBA, P_MARIMBA, P_PLUCK, P_PAD, P_STRINGS, P_CHOIR, P_ORGAN, P_FLUTE, P_BRASS, P_LEAD, P_BASS, P_PICK, P_TOY, P_N };
static const patch_t PATCH[P_N] = {
/*   name        body              bend                  top                air                filter                               a    d     s    r     vib      chorus echo hall level */
    {"PIANO",    W_SINE, 5, 0,     0, 400, 2400,         N8(45,69), 200, 190, 0, 0, 0,           N8(118,0), 90, 0, 0, 0,            2, 5200, 0, 300,       0, 0,     380, 0, 260, 775},
    {"BELL",     W_SINE, 7, 0,     N8(21,69), 460, 3400, N8(24,0), 170, 2000, 0, 0, 0,           N8(124,0), 90, 0, 0, 0,            2, 6800, 0, 2400,      0, 0,     250, 260, 620, 654},
    {"MUSICBOX", W_SINE, 3, 0,     N8(36,0), 150, 300,   N8(31,15), 230, 620, 160, N8(30,0), 14, N8(122,0), 90, 0, 0, 0,            2, 3200, 0, 1200,      0, 0,     150, 200, 460, 689},
    {"KALIMBA",  W_SINE, 4, 0,     0, 160, 260,          N8(29,45), 260, 240, 420, N8(12,0), 18, N8(114,0), 90, 0, 0, 0,            2, 2300, 0, 700,       0, 0,     160, 120, 300, 997},
    {"MARIMBA",  W_SINE, 0, 0,     0, 200, 160,          N8(24,0), 420, 260, 500, N8(7,0), 12,   N8(110,0), 90, 0, 0, 0,            2, 1150, 0, 420,       0, 0,     100, 60, 280, 2600},
    {"PLUCK",    W_SAW, 16, 160,   0, 0, 0,              N8(12,0), 160, 160, 0, 0, 0,            N8(66,0), 150, 220, N8(44,0), 900,  2, 2300, 0, 600,      0, 0,     300, 260, 280, 2600},
    {"PAD",      W_SAW, 24, 260,   0, 0, 0,              N8(12,0), 220, 1800, 60, N8(24,0), 0,  N8(68,0), 110, 90, N8(20,0), 7000,  260, 6000, 780, 2200, 5, 600,   700, 160, 620, 1345},
    {"STRINGS",  W_SAW, 18, 0,     0, 0, 0,              N8(12,0), 90, 700, 90, N8(28,0), 0,     N8(82,0), 130, 60, N8(12,0), 2600,  90, 3000, 840, 1000,   14, 420, 820, 60, 480, 1182},
    {"CHOIR",    W_PULSE, 14, 0,   0, 0, 0,              N8(12,0), 60, 900, 130, N8(24,0), 0,    N8(74,0), 60, 420, N8(8,0), 2400,   140, 3000, 820, 1100,  16, 500, 760, 100, 620, 827},
    {"ORGAN",    W_SINE, 6, 420,   N8(12,0), 340, 0,     N8(31,0), 280, 110, 0, 0, 0,            N8(116,0), 60, 0, 0, 0,             5, 100, 1000, 90,      7, 0,     620, 0, 220, 535},
    {"FLUTE",    W_TRI, 0, 0,      0, 0, 0,              N8(12,0), 130, 220, 170, N8(19,0), 0,   N8(84,0), 200, 60, N8(14,0), 700,   55, 1200, 800, 260,    16, 350, 120, 160, 420, 787},
    {"BRASS",    W_SAW, 12, 0,     0, 0, 0,              0, 0, 0, 40, N8(20,0), 120,             N8(66,0), 170, 120, N8(40,0), 3600, 24, 2200, 760, 240,    9, 450,  260, 90, 260, 1114},
    {"LEAD",     W_PULSE, 10, 180, 0, 0, 0,              N8(12,0), 120, 160, 0, 0, 0,            N8(84,0), 160, 260, N8(26,0), 1300, 3, 1800, 760, 240,     12, 300, 220, 320, 180, 803},
    {"BASS",     W_TRI, 0, 620,    0, 0, 0,              N8(24,0), 130, 70, 0, 0, 0,             N8(70,0), 90, 120, N8(30,0), 700,   3, 2600, 480, 130,     0, 0,    0, 0, 0, 1573},
    {"PICKBASS", W_SAW, 6, 420,    0, 0, 0,              N8(24,0), 200, 60, 260, N8(36,0), 22,   N8(56,0), 120, 330, N8(46,0), 640,  2, 2600, 160, 110,     0, 0,    0, 0, 0, 2600},
    {"TOY",      W_PULSE, 0, 0,    0, 0, 0,              N8(12,0), 200, 130, 0, 0, 0,            N8(98,0), 100, 0, N8(12,0), 300,    2, 1100, 420, 120,     10, 240, 120, 200, 160, 545},
};

typedef struct { osc_t a, b; uint32_t mod, top, sub, i_mod, i_top, i_sub, age, live, left; env_t amp; dec_t dep, tp, air, sw; svf_t f, g, n; int32_t base, hot, fm, off; const patch_t *p; uint8_t note, open; } note_t;      /* p: a note keeps the instrument it began with, whatever PRESETS does meanwhile */
#ifndef BAND
#define BAND 8u                                                        /* notes at once; before the #include: #define BAND 6u saves time */
#endif
typedef struct { const patch_t *p; int16_t tone, touch, length, space; uint32_t beat; note_t v[BAND]; uint32_t ages, lfo, k; uint8_t max; int16_t drift; int32_t s_echo, s_hall, s_wide; uint32_t tail; } band_t;      /* max: how many notes this one may play at once, 0 = BAND. beat: the echo's time in samples, 0 = 370 ms. drift 0..1023: every voice wanders a little by itself in pitch, tone and length, as in an old machine; 250 is alive, 1000 is ill */

SKI int32_t band_knob(int32_t v) { return clip(v, -512, 511) + 512; }
SKI int32_t band_time(const band_t *b, int32_t ms) { int32_t q = band_knob(b->length); return clip(ms * (q < 512 ? 256 + q * 3 / 2 : q * 6 - 2048) >> 10, 1, 20000); }   /* a quarter .. four times */
SK void band_play(band_t *b, uint32_t note, uint32_t vel)
{
    const patch_t *p = b->p ? b->p : PATCH; uint32_t i, pick = 0, best = 0xFFFFFFFFu; note_t *v; int32_t t;
    for (i = 0; i < (b->max ? b->max : BAND); i++) { note_t *o = &b->v[i]; uint32_t s = env_done(&o->amp) ? 1u : o->note == note ? 0u : (o->amp.on ? 0x80000000u : 0x40000000u) + o->age; if (s < best) { best = s; pick = i; } }
    v = &b->v[pick]; v->p = p; v->note = (uint8_t)note; v->age = ++b->ages; v->hot = 320 + (int32_t)vel * 7;                 /* 1020 at vel 100 */
    v->base = ((int32_t)note << 8) + (int32_t)(rnd() % 7u) - 3 + (((int32_t)(rnd() & 63u) - 32) * b->drift >> 10);                                                /* no two notes are quite alike */
    t = clip(1024 - ((int32_t)note - 60) * 16, 340, 1700);                                                             /* high notes are shorter */
    if (b->drift) t += t * (((int32_t)(rnd() & 255u) - 128) * b->drift >> 10) >> 9;
    if (env_done(&v->amp)) { v->a.ph = v->b.ph = v->mod = v->sub = 0; if (p->wave > W_TRI) v->b.ph = rnd(); v->f.s1 = v->f.s2 = v->g.s1 = v->g.s2 = 0; }
    if (!v->tp.v) v->top = 0;
    v->live = v->left = 0; env_set(&v->amp, p->a, band_time(b, p->d) * t >> 10, p->s, clip(band_time(b, p->r), 12, 8000)); env_on(&v->amp);
    dec_hit(&v->dep, 32767, (p->bend_ms ? p->bend_ms : 9999) * t >> 10); dec_hit(&v->tp, 32767, (p->top_ms * t >> 10) + 5);
    dec_hit(&v->air, 32767, p->air_ms + 5); dec_hit(&v->sw, 32767, band_time(b, p->sweep_ms) + 5);
}
SK void band_stop(band_t *b, uint32_t note) { uint32_t i; for (i = 0; i < BAND; i++) if (b->v[i].note == note) env_off(&b->v[i].amp); }
/* a note that lets go by itself after ms: for sequences, chords from one key, everything nobody holds. (An instrument with s = 0 ends by itself anyway) */
SK void band_hit(band_t *b, uint32_t note, uint32_t vel, int32_t ms) { uint32_t i; band_play(b, note, vel); for (i = 0; i < BAND; i++) if (b->v[i].age == b->ages) b->v[i].left = (uint32_t)ms * 441u / 10u + 1u; }
SK int band_quiet(const band_t *b) { uint32_t i; for (i = 0; i < BAND; i++) if (!env_done(&b->v[i].amp)) return 0; return 1; }
SK void band_slow(const band_t *b, note_t *v, uint32_t i)   /* everything that may move slowly */
{
    const patch_t *p = v->p; int32_t tone = band_knob(b->tone) - 512, touch = band_knob(b->touch), n8 = v->base, cut, w = 0;
    if (b->drift) { n8 += ((sine(b->k * (9000u + i * 3700u) + i * 0x35000000u) >> 5) * b->drift >> 10) / 28; w = ((sine(b->k * (14000u - i * 900u) + i * 0x51000000u) >> 5) * b->drift >> 10) / 2; }      /* +-14 cents, +-2 semitones of the filter, each voice at its own pace */
    if (p->vib && v->live > 44u * (uint32_t)p->vib_at) n8 += (sine(b->lfo + i * 0x11000000u) * p->vib) >> 15;
    osc_pitch(&v->a, note_inc(n8 - p->detune / 2)); if (p->detune) osc_pitch(&v->b, note_inc(n8 + p->detune - p->detune / 2));
    if (p->wave == W_SINE) v->i_mod = note_inc(n8 + p->bend);
    if (v->tp.v) v->i_top = note_inc(n8 + p->top);
    if (p->sub) v->i_sub = note_inc(n8 - 3072);
    cut = p->cut + ((v->base - (60 << 8)) * p->follow >> 8) + tone * 14 + w; v->open = cut > (112 << 8);                    /* wide open: no filter, saves time */
    if (!v->open) svf_set(&v->f, clip(cut + (int32_t)(((int64_t)(v->sw.v >> 15) * p->sweep >> 15) * touch >> 9), 24 << 8, 128 << 8), p->reso);
    v->g.a1 = v->f.a1; v->g.a2 = v->f.a2; v->g.a3 = v->f.a3; v->g.k = v->f.k; v->g.in = v->f.in;
    if (p->air) svf_set(&v->n, clip(v->base + p->air_at + tone * 5, 40 << 8, 126 << 8), 400);
}
SK void band_tick(band_t *b, int32_t *l, int32_t *r)                 /* adds to l and r */
{
    uint32_t i; int32_t tone = band_knob(b->tone), touch = band_knob(b->touch);
    b->k++; b->lfo += 535000u;                                       /* 5.5 Hz */
    for (i = 0; i < BAND; i++) {
        note_t *v = &b->v[i]; const patch_t *p = v->p; int32_t x, y, e, c = 0, w;
        if (env_done(&v->amp)) continue;
        if (!((b->k + i * 5u) & 31u) || !v->live) band_slow(b, v, i);
        v->live++; if (v->left && !--v->left) env_off(&v->amp);
        e = env_tick(&v->amp); if (p->sweep) dec_tick(&v->sw); v->a.ph += p->wave <= W_TRI ? v->a.inc : 0; v->b.ph += p->wave <= W_TRI ? v->b.inc : 0;
        switch (p->wave) {
        case W_SINE: v->mod += v->i_mod; if (p->bend_ms) dec_tick(&v->dep); if (!((b->k + i) & 7u) || v->live < 8u) v->fm = (int32_t)(((int64_t)(p->depth * touch >> 9) * (p->bend_ms ? v->dep.v >> 15 : 32767)) >> 15) * (tone + 256) / 768;
                     w = v->fm;
                     y = sine(v->mod); x = sine_fm(v->a.ph, y, w); y = p->detune ? sine_fm(v->b.ph, y, w) : x; break;
        case W_TRI: x = tri(v->a.ph); y = p->detune ? tri(v->b.ph) : x; break;
        case W_SAW: x = osc_saw(&v->a); y = p->detune ? osc_saw(&v->b) : x; break;
        default: w = sine(b->lfo >> 4) * 14000; x = osc_pulse(&v->a, 0x70000000u + (uint32_t)w); y = p->detune ? osc_pulse(&v->b, 0x90000000u - (uint32_t)w) : x; break;
        }
        if (p->wave <= W_TRI) { w = y - x; y = x + (w * 5 >> 4); x += w * 3 >> 4; }                                   /* two pure tones as loud as each other would take turns to vanish */
        else { w = (x + y) >> 1; x = (x + w) >> 1; y = (y + w) >> 1; }
        if (!v->open) { if (p->detune) { x = svf_tick(&v->f, x); y = svf_tick(&v->g, y); } else x = y = svf_tick(&v->f, x); }
        if (p->air && (!p->air_ms || v->air.v)) { svf_tick(&v->n, noise()); c = v->n.bp * p->air >> (p->air_ms ? 9 : 11); if (p->air_ms) c = q15(c, dec_tick(&v->air)); }
        if (p->sub) { v->sub += v->i_sub; c += sine(v->sub) * p->sub >> 10; }
        x = q15(x + c, e); y = q15(y + c, e);
        if (v->tp.v) { v->top += v->i_top; w = q15(sine(v->top), dec_tick(&v->tp)) * (p->top_lv * touch >> 9) >> 10; x += w; y += w; }
        w = p->level * v->hot >> 10; x = x * w >> 12; y = y * w >> 12;
        if (i & 1u) { *l += x + (x >> 3); *r += y - (y >> 3); } else { *l += x - (x >> 3); *r += y + (y >> 3); }
    }
}
SK void band_room(band_t *b, int32_t *l, int32_t *r)                 /* chorus, echo, hall, as the instrument wants them */
{
    const patch_t *p = b->p ? b->p : PATCH; int32_t sp = band_knob(b->space), a, c, x = *l, y = *r;        /* another instrument changes what goes into the room, never what is already ringing in it */
    b->s_wide += ((p->chorus ? 32767 : 0) - b->s_wide) / 128 + (p->chorus ? b->s_wide < 32767 : -(b->s_wide > 0)); b->s_echo += ((clip(p->echo * sp >> 9, 0, 1000) << 8) - b->s_echo) >> 8; b->s_hall += ((clip(p->hall * sp >> 9, 0, 1400) << 8) - b->s_hall) >> 8;
    if (b->s_wide) { chorus(&x, &y, p->chorus ? p->chorus : 300); *l += q15(x - *l, b->s_wide); *r += q15(y - *r, b->s_wide); }
    if (p->echo) b->tail = 200000u; else if (b->tail) b->tail--;
    if (b->tail) echo(l, r, b->s_echo >> 8, b->beat ? b->beat : 16300u, 380, 420);
    hall(((*l + *r) >> 1) * (b->s_hall >> 8) >> 10, &a, &c, 300 + (sp >> 1), 420); *l += a; *r += c;
}
SK void band_pair(band_t *a, band_t *b, int32_t *l, int32_t *r)      /* both, each as far back as it wants to be */
{
    static int16_t cb[2048] POOL; static chorus_t ch = {cb}; const patch_t *p = a->p ? a->p : PATCH, *q = b->p ? b->p : PATCH; int32_t al = 0, ar = 0, bl = 0, br = 0, sa = band_knob(a->space), sb = band_knob(b->space), ea, eb, x, y, el, er;
    band_tick(a, &al, &ar); band_tick(b, &bl, &br);
    if (p->chorus) chorus(&al, &ar, p->chorus);
    if (q->chorus) chorus_in(&ch, &bl, &br, q->chorus);
    ea = clip(p->echo * sa >> 9, 0, 1000); eb = clip(q->echo * sb >> 9, 0, 1000); el = x = (al * ea + bl * eb) >> 10; er = y = (ar * ea + br * eb) >> 10;
    echo(&el, &er, 1000, a->beat ? a->beat : 16300u, 380, 420); el -= x; er -= y;
    ea = clip(p->hall * sa >> 9, 0, 1400); eb = clip(q->hall * sb >> 9, 0, 1400);
    hall((((al + ar) >> 1) * ea + ((bl + br) >> 1) * eb + ((el + er) >> 1) * 300) >> 10, &x, &y, 300 + ((sa > sb ? sa : sb) >> 1), 420);
    *l += al + bl + el + x; *r += ar + br + er + y;
}
#endif
