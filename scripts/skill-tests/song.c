// Prüft kit/song.h auf dem Rechner: cc -O1 -w -I public/skills/synth-firmware/kit scripts/skill-tests/song.c -lm -o /tmp/song && /tmp/song
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "synth.h"
#include "voices.h"
#include "drums.h"
#include "music.h"
#include "song.h"
static int bad; static song_play_t sp; static band_t c, b; static kit_t kit;
#define OK(c, ...) do { if (!(c)) { bad++; printf("FAIL %s: ", #c); printf(__VA_ARGS__); puts(""); } } while (0)
static uint32_t ticks, self_n; static int32_t self_last;
static void run(double sec, uint32_t style) { for (uint32_t i = 0; i < sec * 44100 / 256; i++) { int32_t v, ms, l = 0, r = 0; if (song_step(&sp, 256)) { ticks++; song_band(&sp, style, &c, &b, &kit); if ((v = song_self(&sp, &ms)) != 0) { self_n++; self_last = v; OK(ms > 20, "%d", ms); } } } }
int main(int argc, char **argv)
{
    kit_load(&kit, 0); c.p = b.p = &PATCH[0];
    for (int s = 0; s < NSONGS; s++) {
        song_load(&sp, &SONG[s]); OK(sp.n && sp.nch, "%s", SONG[s].name);
        if (argc > 1) { printf("%s", SONG[s].name); for (int i = 0; i < sp.n; i++) printf(" %d", sp.ev[i].note); puts(""); }
        for (int i = 0; i < sp.n; i++) { OK(song_lit(&sp, sp.ev[i].note - 53), "light"); int32_t n = song_key(&sp, i % 27); OK(n == sp.ev[i].note && !sp.wrong, "%s %d", SONG[s].name, i); run(0.15 + (i % 7) * 0.05, s % STYLE_N); }
        run(12, 1); OK(sp.ends == s + 1, "ends %d", sp.ends);
        { int32_t t = sp.pos; run(3, 1); OK(sp.pos == t, "silent at the end"); }
        OK(song_key(&sp, 3) == sp.ev[0].note && sp.at == 1, "again from the start");
    }
    /* it waits, and follows the tempo */
    song_load(&sp, &SONG[0]); song_key(&sp, 0); ticks = 0; run(9, 1); OK(sp.waits && ticks == 24, "ticks %u", ticks);
    for (int i = 0; i < 30; i++) { song_key(&sp, 0); run((sp.ev[sp.at].at - sp.ev[sp.at - 1].at) / 24. * 0.8, 1); } OK(abs((int)sp.spq - 35280) < 900, "tempo %u", sp.spq);
    { int a = sp.at; song_key(&sp, 0); int32_t n = song_key(&sp, 5); OK(sp.at == a + 1 && sp.wrong, "a cluster is one note"); (void)n; }
    /* lights: a wrong key fits and does not move the tune */
    song_load(&sp, &SONG[0]); sp.way = SONG_LIGHTS; { int32_t n = song_key(&sp, 0); OK(sp.wrong && !sp.at && (n % 12 == 7 || n % 12 == 11 || n % 12 == 2), "%d", n); n = song_key(&sp, 71 - 53); OK(n == 71 && sp.at == 1, "."); }
    /* by itself; a hand takes over; it goes on alone */
    sp.way = SONG_ANY; song_load(&sp, &SONG[1]); sp.run = 1; self_n = 0; run(10, 2); OK(self_n > 6, "%u", self_n); { int a = sp.at; song_key(&sp, 9); OK(sp.at == a + 1 && sp.lead, "."); self_n = 0; run(2, 2); OK(!self_n, "."); run(8, 2); OK(self_n > 1 && !sp.lead, "%u", self_n); }
    run(120, 2); OK(sp.ends > 10, "round and round %d", sp.ends);
    /* a part leaves on the bar */
    song_load(&sp, &SONG[0]); song_key(&sp, 0); run(0.3, 1); sp.want ^= PART_BASS; run(0.1, 1); OK(sp.parts & PART_BASS, "waits"); for (int i = 0; i < 4; i++) { song_key(&sp, 0); run(0.5, 1); } OK(!(sp.parts & PART_BASS), "gone");
    { int a = sp.pos / 96; song_seek(&sp, 1); song_key(&sp, 0); OK(sp.pos / 96 == a + 1, "seek %d %d", a, sp.pos); }
    sp.way = SONG_FREE; sp.run = 1; OK(song_key(&sp, 7) == 60, "free"); run(5, 3);
    puts(bad ? "NOT fine" : "all fine"); return bad != 0;
}
