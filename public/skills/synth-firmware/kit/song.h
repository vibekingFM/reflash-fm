/* song.h: a real tune under hands that never learned to play. Public domain (CC0-1.0). Include after music.h, voices.h, drums.h and
 * before panel.h. The tunes are in songs.h; all of them are free of rights, the settings are our own.
 *
 * The hand leads and the band follows: a key brings the next right note, bass and chords fill the time until the one after it in the
 * tempo of the last notes, and then they wait. Nobody is ever too late. Three ways to play, one instrument:
 *   sp.way = SONG_ANY      any key is the next note (somebody who has never touched a keyboard)
 *   sp.way = SONG_LIGHTS   the lit key is the next note; another one sounds too, as a note that fits, but the tune waits
 *   sp.way = SONG_FREE     the real keyboard; the band goes on when it runs
 *
 *   static song_play_t sp;                              song_load(&sp, &SONG[0]);           main loop: at the start and for another song
 *   #define KEY_NOTE(k) song_key(&sp, k)                before #include "panel.h"
 *   app_audio, after keys_in_audio:                     if (song_step(&sp, n)) { song_band(&sp, STYLE_ROLL, &chords, &bass, &kit); if ((v = song_self(&sp, &ms)) != 0) band_hit(&melody, v, 95, ms); }
 *   note_on:                                            band_play(&melody, note, song_vel(&sp));       strong beats a little stronger
 *   song_play(&sp);                                     PLAY: it plays by itself, or stops. Touch a key and the tune is yours, leave it for two bars and it goes on alone
 *   sp.want ^= PART_BASS;                               a part in or out, on the next bar (sp.want != sp.parts: it is waiting, show it)
 *   light(KEY_LED(k), song_lit(&sp, k));                which key is next. light_glow the others while sp.way == SONG_ANY
 *   song_seek(&sp, -1);                                 a bar back or on
 * For the picture: sp.at of sp.n notes, sp.ev[] (at, len in ticks of 24 a quarter; note), sp.pos, sp.spq, sp.waits, sp.ends (counts up when a song is finished), sp.mine (when
 * the hand played every note of it: reward that). sp.quiet 0..127: the band under the tune, 0 = as designed, 127 = gone: a knob.
 * Room in the processor (measured, one hall for all): melody.max = 2, chords.max = 3, bass.max = 1 takes 160 to 205 MHz, depending on the instruments: measure with
 * fm1.mjs load while hands play along. Two chord voices or no hall bring it down. A MIDI keyboard plays its own notes: panel.h asks song_key only for the keys of the device. */
#ifndef SONG_H
#define SONG_H
typedef struct { const char *name, *by; uint8_t bpm, bar, beat; const char *tune, *chords; } song_t;      /* bpm: quarters. bar and beat in sixteenths: 16, 4 = 4/4; 12, 4 = 3/4; 12, 6 = 6/8 */
#include "songs.h"
#ifndef SONG_MAX
#define SONG_MAX 256u                                   /* notes in a song */
#endif
enum { SONG_ANY, SONG_LIGHTS, SONG_FREE };
enum { STYLE_HOLD, STYLE_ROLL, STYLE_OOMPAH, STYLE_DRIVE, STYLE_N };      /* long chords, broken chords, bass and chord in turn, a band that pushes */
enum { PART_BASS = 1, PART_CHORDS = 2, PART_DRUMS = 4, PART_ALL = 7 };
typedef struct { uint16_t at, len; uint8_t note; } tune_t;
typedef struct { uint16_t at; uint8_t root, bass; int8_t tone[4]; } harm_t;     /* root 0..11, bass 0..11, tones above the root, -1 = none. root 255 = nobody plays */
typedef struct {
    const song_t *s; tune_t ev[SONG_MAX]; harm_t ch[SONG_MAX / 2u]; uint32_t frac, since, idle; volatile uint32_t spq; int32_t bar_was, ch_was;
    volatile uint16_t n, at, nch, end; volatile int32_t pos; volatile uint8_t run, lead, land, waits, way, want, parts, ends, mine, quiet; uint8_t over, wrong; uint16_t hand;
} song_play_t;

SK uint32_t song_letter(const char **q)                 /* C, F#, Bb -> 0..11 */
{
    static const uint8_t L[7] = {9, 11, 0, 2, 4, 5, 7}; uint32_t v = L[(uint32_t)(*(*q)++ - 'A') % 7u];
    if (**q == '#') { v++; (*q)++; } else if (**q == 'b') { v += 11u; (*q)++; }
    return v % 12u;
}
SK void song_start(song_play_t *p) { p->at = 0; p->pos = p->n ? (int32_t)p->ev[0].at - 1 : 0; p->frac = p->since = p->idle = 0; p->lead = p->land = p->waits = p->over = 0; p->hand = 0; p->bar_was = p->ch_was = -1; }
SK void song_load(song_play_t *p, const song_t *s)
{
    const char *q; uint32_t t = 0, len = 4, oct = 4, bars = 0, n = 0, first = 0, bar = s->bar * 6u, k, c = 0;
    p->n = 0; p->s = s; if (!p->want) p->want = p->parts = PART_ALL;
    for (q = s->tune; *q && n < SONG_MAX; ) {
        if (*q == '|') { if (!bars++) { first = t < bar ? bar - t : 0; } q++; continue; }
        if (*q == ' ') { q++; continue; }
        if (*q == '-') { q++; k = 255; } else { k = song_letter(&q); if (*q >= '0' && *q <= '9') oct = (uint32_t)(*q++ - '0'); }
        if (*q == ':') { len = 0; q++; while (*q >= '0' && *q <= '9') len = len * 10u + (uint32_t)(*q++ - '0'); }
        if (k < 12u) { p->ev[n].at = (uint16_t)t; p->ev[n].len = (uint16_t)(len * 6u); p->ev[n].note = (uint8_t)(k + 12u * (oct + 1u)); n++; }
        t += len * 6u;
    }
    for (k = 0; k < n; k++) p->ev[k].at = (uint16_t)(p->ev[k].at + first);      /* a tune that begins before the bar */
    p->end = (uint16_t)((t + first + bar - 1u) / bar * bar); t = first ? bar : 0;
    for (q = s->chords; *q && c < SONG_MAX / 2u; ) {    /* a bar: "G", or in equal parts "C,G7"; - = nobody */
        uint32_t m = 1, i; const char *e = q; while (*e && *e != ' ') { if (*e == ',') m++; e++; }
        for (i = 0; i < m && c < SONG_MAX / 2u; i++) {
            harm_t *h = &p->ch[c++]; h->at = (uint16_t)(t + bar * i / m); h->tone[0] = 0; h->tone[1] = 4; h->tone[2] = 7; h->tone[3] = -1;
            if (*q == '-') { h->root = 255; q++; }
            else {
                h->root = h->bass = (uint8_t)song_letter(&q);
                if (*q == 'm') { h->tone[1] = 3; q++; } else if (*q == 'o') { h->tone[1] = 3; h->tone[2] = 6; q++; } else if (*q == '4') { h->tone[1] = 5; q++; } else if (*q == '5') { h->tone[1] = -1; q++; }
                if (*q == '7') { h->tone[3] = 10; q++; } else if (*q == 'M') { h->tone[3] = 11; q++; }
                if (*q == '/') { q++; h->bass = (uint8_t)song_letter(&q); }
            }
            while (*q && *q != ',' && *q != ' ') q++;
            if (*q == ',') q++;
        }
        while (*q == ' ') q++;
        t += bar;
    }
    p->nch = (uint16_t)c; p->spq = 2646000u / (s->bpm ? s->bpm : 100u); song_start(p); p->n = (uint16_t)n;
}
SK const harm_t *song_harm(const song_play_t *p) { uint32_t i, k = 0; int32_t t = p->pos < 0 ? 0 : p->pos; if (!p->nch || t < p->ch[0].at) return 0; for (i = 0; i < p->nch && p->ch[i].at <= t; i++) k = i; return p->ch[k].root == 255 ? 0 : &p->ch[k]; }
SK void song_play(song_play_t *p) { p->run = !p->run; if (p->run) { p->idle = 0; p->lead = p->waits = 0; if (p->over) song_start(p); } }
SK int32_t song_fit(const song_play_t *p, int32_t note)  /* the nearest note of the chord that sounds now (or is about to) */
{
    const harm_t *h = song_harm(p); int32_t d, i; if (!h) h = p->nch && p->ch[0].root != 255 ? &p->ch[0] : 0; if (!h) return note;
    for (d = 0; d < 12; d++) for (i = 0; i < 4; i++) if (h->tone[i] >= 0) { if ((note - d - h->root - h->tone[i] + 1200) % 12 == 0) return note - d; if ((note + d - h->root - h->tone[i] + 1200) % 12 == 0) return note + d; }
    return note;
}
SK int32_t song_key(song_play_t *p, int32_t k)          /* KEY_NOTE: what this key plays */
{
    const tune_t *e; int32_t len, was;
    p->wrong = 0;
    if (!p->n || p->way == SONG_FREE) return 53 + k;
    if (p->at >= p->n) { if (!p->over && p->since < 11025u) { p->wrong = 1; return song_fit(p, 53 + k); } song_start(p); }   /* after the last note: from the beginning */
    e = &p->ev[p->at];
    if (p->lead && p->since < 1800u) { p->wrong = 1; return song_fit(p, 53 + k); }               /* a whole hand at once is one note of the tune, the other fingers fill the chord */
    if (p->way == SONG_LIGHTS && e->note != 53 + k) { p->wrong = 1; return song_fit(p, 53 + k); }
    if (p->lead && p->at) {                             /* how fast is the hand? A long thought is no tempo */
        len = e->at - p->ev[p->at - 1u].at; was = (int32_t)p->spq;
        if (len > 0 && p->since < 400000u) { int32_t m = (int32_t)(p->since * 24u / (uint32_t)len); if (m > was / 2 && m < was * 9 / 5) p->spq = (uint32_t)clip(was + (m - was) / 3, 9500, 66000); }
    }
    p->lead = 1; p->since = p->idle = 0; p->pos = e->at; p->land = 1; p->waits = 0; p->at++; p->hand++;
    return e->note;
}
SK int song_step(song_play_t *p, uint32_t n)            /* once per app_audio: 1 = one tick of 24 has come, p->pos is the one */
{
    int32_t bar;
    if (!p->n) return 0;
    if (p->since < 0x7FFFFFFFu) p->since += n;
    if (p->land) { p->land = 0; p->frac = 0; }
    else {
        if (!p->run && !p->lead) { if (p->parts != p->want) p->parts = p->want; return 0; }
        p->frac += n * 24u; if (p->frac < p->spq) return 0;
        p->frac -= p->spq; if (p->frac > p->spq) p->frac = 0;
        if (p->lead && p->at < p->n && p->way != SONG_FREE && p->pos + 1 >= (int32_t)p->ev[p->at].at) {          /* here the hand has the word */
            p->waits = 1; p->idle++; if (p->parts != p->want) p->parts = p->want;
            if (!p->run || p->idle < p->s->bar * 12u) return 0;
            p->lead = p->waits = 0;                     /* two bars without a touch: it goes on alone */
        }
        p->pos++;
        if (p->pos >= (int32_t)p->end) { p->over = 1; p->ends++; if (p->hand >= p->n) p->mine++; if (p->run) { uint8_t w = p->way == SONG_FREE ? p->lead : 0; song_start(p); p->lead = w; p->pos++; } else { p->lead = 0; p->pos = p->end; return 0; } }
    }
    bar = p->pos / (p->s->bar * 6); if (bar != p->bar_was) { p->bar_was = bar; p->parts = p->want; }
    return 1;
}
SKI int32_t song_ms(const song_play_t *p, uint32_t ticks) { return (int32_t)(ticks * (p->spq / 24u) / 44u); }
SK int32_t song_self(song_play_t *p, int32_t *ms)       /* the note of the tune when nobody else plays it, 0 = none now */
{
    const tune_t *e = &p->ev[p->at];
    if (!p->run || p->lead || p->at >= p->n || p->pos < (int32_t)e->at) return 0;
    p->at++; *ms = song_ms(p, e->len) * 15 / 16; return e->note;
}
SK uint32_t song_vel(const song_play_t *p) { uint32_t t = (uint32_t)(p->pos < 0 ? 0 : p->pos); return p->wrong ? 58u : (t % (p->s ? p->s->bar * 6u : 96u) == 0 ? 112u : t % (p->s ? p->s->beat * 6u : 24u) == 0 ? 102u : 90u) + rnd() % 7u; }
SKI int song_lit(const song_play_t *p, uint32_t k) { return p->n && p->way != SONG_FREE && p->ev[p->at < p->n ? p->at : 0].note == 53u + k; }
SK void song_seek(song_play_t *p, int32_t bars)         /* from the main loop */
{
    int32_t bar = p->s->bar * 6, to = clip((p->pos < 0 ? 0 : p->pos) / bar + bars, 0, p->end / bar - 1) * bar; uint32_t i = 0;
    while (i + 1u < p->n && (int32_t)p->ev[i].at < to) i++;
    p->at = (uint16_t)i; p->pos = (int32_t)p->ev[i].at - 1; p->since = 0x7FFFFFFFu; p->idle = 0; p->ch_was = -1;
}
SKI uint32_t song_soft(const song_play_t *p, uint32_t v) { v = v * (128u - (p->quiet & 127u)) / 128u; return v; }
SK void song_hit(const song_play_t *p, band_t *b, uint32_t note, uint32_t vel, int32_t ms) { if (p->quiet < 127u && (vel = song_soft(p, vel)) != 0) band_hit(b, note, vel, ms); }
SK void song_drum(const song_play_t *p, kit_t *k, uint32_t d, uint32_t vel) { if (p->quiet < 127u && (vel = song_soft(p, vel)) != 0) drum_hit(k, d, vel); }
/* the band for one tick. chords, bass, kit: 0 leaves one out. Write your own from song_harm() when it should sound like nobody else's. */
SK void song_band(song_play_t *p, uint32_t style, band_t *chords, band_t *bass, kit_t *kit)
{
    const harm_t *h = song_harm(p); uint32_t beat = p->s->beat * 6u, bar = p->s->bar * 6u, t = (uint32_t)p->pos % bar, i, n = 0, three = p->s->bar % 8u != 0; int32_t v[4], fresh, left, b;
    if (p->pos < 0) return;
    if (kit && (p->parts & PART_DRUMS) && p->pos >= (int32_t)(p->nch ? p->ch[0].at : 0)) {
        uint32_t half = p->s->beat == 6u ? 12u : 24u, k = t / beat;
        if (style == STYLE_DRIVE) { if (t % beat == 0) song_drum(p, kit, three ? (k ? DR_CLAP : DR_KICK) : (k & 1u ? DR_SNARE : DR_KICK), three && k ? 70 : 105); if (t % 12u == 0) song_drum(p, kit, DR_HAT, t % beat ? 40 : 62); }
        else if (style == STYLE_OOMPAH) { if (t % beat == 0) song_drum(p, kit, k && (three || (k & 1u)) ? DR_RIM : DR_KICK, k ? 55 : 88); if (t % half == 0) song_drum(p, kit, DR_SHAKER, 34); }
        else if (t % half == 0) song_drum(p, kit, t ? DR_SHAKER : DR_KICK, t ? 30 : 62);
    }
    if (!h) { p->ch_was = -1; return; }
    i = (uint32_t)(h - p->ch); fresh = (int32_t)i != p->ch_was; left = (i + 1u < p->nch ? p->ch[i + 1u].at : p->end) - p->pos; p->ch_was = (int32_t)i;
    b = 36 + h->bass; if (b < 40) b += 12;              /* E2 .. D#3 */
    for (i = 0; i < 4u; i++) if (h->tone[i] >= 0) v[n++] = 52 + (h->root + h->tone[i] + 144 - 52) % 12;      /* E3 .. D#4: under the tune, close together */
    if (bass && (p->parts & PART_BASS)) {
        if (fresh) song_hit(p, bass, (uint32_t)b, 60, song_ms(p, (uint32_t)(style == STYLE_HOLD || style == STYLE_ROLL ? left : style == STYLE_DRIVE ? 10 : (int32_t)beat)));
        else if (style == STYLE_DRIVE && t % 12u == 0) song_hit(p, bass, (uint32_t)(b + (t % 48u == 36u ? 12 : 0)), t % 24u ? 44 : 58, song_ms(p, 10));
        else if (style == STYLE_OOMPAH && t % beat == 0 && (!t || (!three && t == bar / 2u))) song_hit(p, bass, (uint32_t)(t && h->bass == h->root && h->tone[2] == 7 ? b - (b > 44 ? 5 : -7) : b), 52, song_ms(p, beat));
    }
    if (chords && (p->parts & PART_CHORDS)) {
        if (style == STYLE_HOLD) { if (fresh) for (i = 0; i < n; i++) song_hit(p, chords, (uint32_t)v[i], 72, song_ms(p, (uint32_t)left)); }
        else if (style == STYLE_ROLL) {                 /* up and down through the chord, an octave over its lowest note on top */
            uint32_t k = t / 12u, m = p->s->beat == 6u || three ? 6u : 8u, x; static const uint8_t U[2][8] = {{0, 1, 2, 3, 2, 1, 0, 0}, {0, 1, 2, 3, 2, 1, 2, 1}};
            if (t % 12u == 0 || fresh) { x = U[m == 8u][k % m]; song_hit(p, chords, (uint32_t)(x < n ? v[x] : v[x % n] + 12), t ? 62 + rnd() % 8u : 76, song_ms(p, 30)); }
        } else if (style == STYLE_OOMPAH) { if (t % beat == 0 && (three ? t != 0 : (t / beat & 1u))) for (i = 0; i < n; i++) song_hit(p, chords, (uint32_t)v[i], 66, song_ms(p, beat * 2u / 5u)); }
        else if (t % beat == beat / 2u || fresh) for (i = 0; i < n; i++) song_hit(p, chords, (uint32_t)v[i], 70, song_ms(p, 9));
    }
}
#endif
