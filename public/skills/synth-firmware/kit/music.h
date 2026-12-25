/* music.h: scales, chords, rhythms and lines, so that whatever is pressed sounds like music. Public domain (CC0-1.0).
 * Include after synth.h. Plain functions, no state of their own except where a struct says so. */
#ifndef MUSIC_H
#define MUSIC_H
enum { SC_MAJOR, SC_MINOR, SC_DORIAN, SC_PHRYG, SC_LYDIAN, SC_MIXO, SC_HARM, SC_PENTA, SC_PENTM, SC_BLUES, SC_HIRA, SC_WHOLE, SC_CHROM, SC_N };
static const char *const SCALE_NAME[SC_N] = {"MAJOR", "MINOR", "DORIAN", "PHRYGIAN", "LYDIAN", "MIXOLYD", "HARMONIC", "PENTA", "PENTA MIN", "BLUES", "HIRAJOSHI", "WHOLE", "CHROMATIC"};
static const uint16_t SCALE[SC_N] = {0xAB5, 0x5AD, 0x6AD, 0x5AB, 0xAD5, 0x6B5, 0x9AD, 0x295, 0x4A9, 0x4E9, 0x18D, 0x555, 0xFFF};   /* bit k: semitone k */
static const char *const NOTE_NAME[12] = {"C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"};

SK int32_t scale_len(uint32_t sc) { int32_t n = 0; uint32_t m = SCALE[sc % SC_N]; while (m) { n += m & 1; m >>= 1; } return n; }
/* the note of a step on the scale: degree 0 = the root, 1 = the next one, -1 = the one below ... Never a wrong note. */
SK int32_t scale_note(int32_t root, uint32_t sc, int32_t degree)
{
    int32_t n = scale_len(sc), oct = 0, k; uint32_t m = SCALE[sc % SC_N];
    while (degree < 0) { degree += n; oct--; }
    while (degree >= n) { degree -= n; oct++; }
    for (k = 0; k < 12; k++) if (m >> k & 1u && !degree--) break;
    return root + oct * 12 + k;
}
/* the nearest note of the scale (down when in doubt) */
SK int32_t scale_snap(int32_t root, uint32_t sc, int32_t note)
{
    int32_t k; uint32_t m = SCALE[sc % SC_N];
    for (k = 0; k < 7; k++) {
        if (m >> (((note - k - root) % 12 + 12) % 12) & 1u) return note - k;
        if (m >> (((note + k - root) % 12 + 12) % 12) & 1u) return note + k;
    }
    return note;
}
SKI int is_black(int32_t note) { return (0x54Au >> (note % 12)) & 1u; }
/* key 0..26 (F3..G5) -> which key of the lower row (0..15) or, for the upper row, -1 - which one there (0..10) */
SK int32_t key_place(uint32_t key) { uint32_t k; int32_t w = 0, b = 0; for (k = 0; k < key; k++) { if (is_black((int32_t)k + 53)) b++; else w++; } return is_black((int32_t)key + 53) ? -1 - b : w; }

/* a chord built on a step of the scale: spread over two octaves so that it sounds like a pianist and not like a pile.
 * colour 0 triad, 1 seventh, 2 ninth, 3 open (no third). Returns how many notes are in out[] (up to 5). */
SK uint32_t chord(int32_t root, uint32_t sc, int32_t degree, uint32_t colour, int32_t *out)
{
    static const int8_t D[4][5] = {{0, 4, 7, 9, 99}, {0, 4, 6, 9, 99}, {0, 4, 6, 8, 9}, {0, 4, 7, 11, 99}};
    uint32_t i, n = 0; int32_t top, len = scale_len(sc);
    for (i = 0; i < 5u; i++) if (D[colour & 3u][i] != 99) out[n++] = scale_note(root, len < 7 ? (uint32_t)(sc == SC_PENTA ? SC_MAJOR : SC_MINOR) : sc, degree + D[colour & 3u][i]);
    top = out[n - 1u];
    for (i = 1; i < n; i++) while (out[i] > root + 24) out[i] -= 12;   /* the upper voices stay put, the bass moves */
    (void)top;
    return n;
}
/* progressions that carry a loop: degrees of the scale, one per bar */
static const int8_t PROG[8][4] = {{0, 5, 2, 6}, {0, 3, 5, 4}, {0, 6, 5, 6}, {0, 4, 5, 3}, {0, 2, 5, 3}, {0, 0, 5, 6}, {5, 3, 0, 4}, {0, 3, 0, 4}};

/* rhythm. euclid: `hits` spread as evenly as possible over `steps`; bit k = step k plays */
SK uint32_t euclid(uint32_t hits, uint32_t steps, uint32_t turn)
{
    uint32_t i, m = 0; if (!steps || steps > 32u) return 0; if (hits > steps) hits = steps;
    for (i = 0; i < steps; i++) if (i * hits % steps < hits) m |= 1u << ((i + turn) % steps);
    return m;
}
/* grooves that already work: per drum 16 steps, one hex digit each = how hard (0 = nothing), first step on the left.
 * order: kick, snare, clap, hat, open hat, tom, rim, bell, shaker. swing 0..50 (% of a step the off-steps come late) */
#ifndef KIT_KINDS                                       /* (the same as in drums.h: this file also works without it) */
#define KIT_KINDS
enum { KIT_ROUND, KIT_TIGHT, KIT_DUSTY, KIT_HARD, KIT_TINY, KIT_N };
#endif
typedef struct { const char *name; uint8_t bpm, swing, kit; const char *t[9]; } groove_t;
#define GROOVES 12
static const groove_t GROOVE[GROOVES] = {
    {"HOUSE", 123, 8, KIT_TIGHT, {"F000F000F000F000", "0000000000000000", "0000F0000000F002", "0050006000500060", "00D000D000D000D0", "0", "0003000000040000", "0", "5282528252825282"}},
    {"BOOM BAP", 88, 34, KIT_DUSTY, {"F0000009F0A00000", "0000F0020020F003", "0", "A060A060A0608050", "0000000000000070", "0", "0", "0", "0"}},
    {"TRAP", 140, 0, KIT_ROUND, {"F000000000F00000", "0", "00000000F0000000", "A06060A060A06666", "0", "0", "0000000300000300", "0", "0"}},
    {"TECHNO", 132, 0, KIT_HARD, {"F000F000F000F000", "0", "0000A0000000A000", "2060206020602060", "00C000C000C000C0", "0000000000300050", "0040030004003000", "0", "0"}},
    {"ELECTRO", 118, 0, KIT_ROUND, {"F00000F000F00000", "0000F0000000F000", "0000900000009000", "8484848484848484", "0", "0000000000000000", "0", "0060060000600600", "0"}},
    {"FUNK", 104, 14, KIT_DUSTY, {"F0F0000000D00F00", "0000F00202F0F003", "0", "A5A5A5A5A5A5A5A5", "0000000000000000", "0", "0", "0", "0"}},
    {"DEMBOW", 96, 0, KIT_ROUND, {"F000F000F000F000", "000D00D0000D00D0", "0", "6060606060606060", "0", "0", "0", "0", "3232323232323232"}},
    {"BREAKS", 166, 6, KIT_TIGHT, {"F0F0000000F40000", "0000F0020200F002", "0", "A080A080A080A080", "0000000000000000", "0", "0", "0", "0"}},
    {"BOSSA", 126, 0, KIT_ROUND, {"A0060A60A0060A60", "0", "0", "6363636363636363", "0", "0", "C00C00C000C00C00", "0", "4343434343434343"}},
    {"HALFTIME", 74, 18, KIT_ROUND, {"F0000000000A0600", "0", "00000000F0000000", "7050705070507055", "0000000000000080", "0", "0030000000300000", "0", "0"}},
    {"MOTORIK", 148, 0, KIT_DUSTY, {"F000F0A0F000F0A0", "0000F0000000F000", "0", "A060A060A060A060", "0", "0", "0", "0", "0"}},
    {"HEARTBEAT", 66, 0, KIT_ROUND, {"C007000000000000", "0", "0", "0", "0", "0", "0000000000200000", "0", "2000200020002000"}},
};
SKI uint32_t hexd(char c) { return c >= 'A' ? (uint32_t)(c - 'A' + 10) : (uint32_t)(c - '0'); }
SK void groove_load(uint32_t g, uint8_t step[9][16])    /* velocities 0..127 */
{
    uint32_t d, s; for (d = 0; d < 9u; d++) { const char *p = GROOVE[g % GROOVES].t[d]; for (s = 0; s < 16u; s++) { step[d][s] = p[0] && p[1] ? (uint8_t)(hexd(p[s]) * 127u / 15u) : 0; } }
}
SKI uint32_t swing_wait(uint32_t step, uint32_t step_len, uint32_t swing) { return step & 1u ? step_len * swing / 100u : 0; }   /* samples a step comes late */
SKI uint32_t beat_len(uint32_t bpm10) { return 26460000u / (bpm10 ? bpm10 : 1200u); }   /* samples in a quarter note */

/* a line that remembers what it said: one bar of a motif, repeated with small changes, the last bar answers.
 * Good for basses and melodies. deg: steps on the scale, REST = nothing, TIE = the last note goes on. */
#define REST -128
#define TIE -127
typedef struct { int8_t deg[16]; uint8_t acc, slide_lo; uint16_t accent, slide; } line_t;
SK void line_make(line_t *l, uint32_t seed, int32_t density, int32_t range, uint32_t bass)   /* density 0..1023, range: steps up from the root */
{
    uint32_t i, keep = rnd_s; int32_t last = 0;
    rnd_s = seed * 2654435761u | 1u; rnd(); rnd();
    l->accent = l->slide = 0; l->acc = l->slide_lo = 0;
    for (i = 0; i < 16u; i++) {
        int32_t strong = !(i & 3u) ? 420 : !(i & 1u) ? 160 : 0, r = (int32_t)(rnd() & 1023u);
        if (r > density + (i ? strong : 1023)) { l->deg[i] = (rnd() & 7u) < 2u && i ? TIE : REST; continue; }
        if (!i || (bass && (rnd() & 3u) < 2u)) last = bass && (rnd() & 7u) == 0 && i ? 7 : 0;   /* home, or its octave */
        else { int32_t j = (int32_t)(rnd() % 5u) - 2; if ((rnd() & 7u) == 0) j *= 2; last += j; if (last > range) last = range - (last - range); if (last < (bass ? -2 : 0)) last = bass ? 0 : 1; }
        l->deg[i] = (int8_t)last;
        if ((rnd() & 7u) < (i & 3u ? 2u : 3u)) l->accent |= (uint16_t)(1u << i);
        if ((rnd() & 7u) < 2u && i) l->slide |= (uint16_t)(1u << i);
    }
    rnd_s = keep;
}
SK void line_vary(line_t *l, uint32_t seed, uint32_t amount)   /* change `amount` steps, leave the first beat alone */
{
    uint32_t keep = rnd_s; rnd_s = seed * 2654435761u | 1u; rnd();
    while (amount--) { uint32_t a = 3u + rnd() % 13u, b = 3u + rnd() % 13u; int8_t t = l->deg[a]; if (rnd() & 1u) { l->deg[a] = l->deg[b]; l->deg[b] = t; } else if (t > REST + 1) l->deg[a] = (int8_t)(t + (rnd() & 1u ? 2 : -1)); }
    rnd_s = keep;
}
#endif
