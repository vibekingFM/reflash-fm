/* panel.h: the hands' side of the synth without any look of its own. Public domain (CC0-1.0).
 * Include after platform.c and synth.h; what KEY_NOTE and KEY_SPECIAL call has to be declared before this line
 * (one line such as "static int32_t my_special(uint32_t k, uint32_t down);" is enough, the function itself can follow later).
 *
 * Two worlds that must not wait for each other:
 *   the audio interrupt   everything you hear: keys, sequencer, voices, drums. 172 times a second, always on time.
 *   the main loop         everything you see: knobs, buttons, pages, drawing, saving. May take its time.
 * The interrupt reads the keys itself (keys_in_audio), so a note never waits for a picture. Settings are plain
 * volatile numbers that the main loop writes and the interrupt reads. */
#ifndef PANEL_H
#define PANEL_H

/* ---- notes: one queue for keys and MIDI, played in the interrupt */
#ifndef KEY_NOTE
#define KEY_NOTE(k) (53 + (k))                          /* what key 0..26 plays, asked at every press: replace it with a scale, drums, or a function with a memory (the next note of a song) */
#endif
#ifndef KEY_SPECIAL
#define KEY_SPECIAL(k, down) 0                          /* keys that are no notes (fills, mutes, effects while held): do it and return 1; 0 = an ordinary note. You read all keys yourself? Define it as 1, or every press also plays a note */
#endif
static void note_on(uint32_t note, uint32_t vel);       /* yours; called in the interrupt */
static void note_off(uint32_t note);
static volatile uint32_t in_ev[32], in_w; static uint32_t in_r;     /* main loop -> interrupt (MIDI) */
static volatile uint32_t out_ev[32], out_w; static uint32_t out_r;  /* interrupt -> main loop (MIDI out) */
static uint32_t keys_was, keys_special; static uint8_t key_plays[27];             /* the note each held key started */
static volatile uint32_t keys_block;                                /* bit k: key k is used for something else now, stays silent */

SK void note_push(uint32_t on, uint32_t note, uint32_t vel) { in_ev[in_w & 31u] = on << 16 | note << 8 | vel; in_w++; }   /* from the main loop */
SK void note_tell(uint32_t on, uint32_t note, uint32_t vel) { out_ev[out_w & 31u] = on << 16 | note << 8 | vel; out_w++; }   /* from the interrupt: goes out over MIDI */
/* first thing in app_audio. key_vel: 1..127, the FM-1's keys have no velocity: vary it for feeling (accents, a knob) */
SK void keys_in_audio(uint32_t key_vel)
{
    uint32_t keys = fm1_in.notes, down = keys & ~keys_was & ~keys_block, up = keys_was & ~keys, k;
    keys_was = keys;
    for (k = 0; k < 27u; k++) {
        if (up & keys_special & 1u << k) { keys_special &= ~(1u << k); (void)KEY_SPECIAL(k, 0); }
        if (down >> k & 1u && KEY_SPECIAL(k, 1)) { keys_special |= 1u << k; continue; }
        if (up >> k & 1u && key_plays[k]) { note_off(key_plays[k]); note_tell(0, key_plays[k], 0); key_plays[k] = 0; }
        if (down >> k & 1u) { uint32_t n = (uint32_t)KEY_NOTE((int32_t)k); if (n - 1u < 127u) { key_plays[k] = (uint8_t)n; note_on(n, key_vel); note_tell(1, n, key_vel); } }
    }
    while (in_r != in_w) { uint32_t e = in_ev[in_r++ & 31u]; if (e >> 16) note_on(e >> 8 & 127u, e & 127u); else note_off(e >> 8 & 127u); }
}
SK void midi_out_poll(uint32_t channel)                 /* main loop: what the keys and the sequencer played, over USB. channel 0..15 */
{
    if (out_w - out_r > 32u) out_r = out_w - 32u;
    while (out_r != out_w) { uint32_t e = out_ev[out_r++ & 31u]; midi_send((e >> 16 ? 0x90u : 0x80u) | channel, e >> 8 & 127u, e & 127u); }
}

/* ---- knobs. A page is a row of them; the same four knobs mean something else on every page.
 *   static volatile int16_t cutoff = 600, reso = 200;
 *   static const knob_t SOUND[] = {{ENC_KNOB1, "TONE", &cutoff, 0, 1023, 12}, {ENC_KNOB2, "BITE", &reso, 0, 1023, 12}};
 *   if (knobs_poll(SOUND, 2)) changed = 1;
 * step: how far one click goes when turned slowly; a quick turn goes up to 6 times as far. */
typedef struct { uint8_t enc; const char *label; volatile int16_t *v; int16_t lo, hi, step; } knob_t;
static const knob_t *touched; static uint32_t touched_ms;   /* the knob in the hand: show its name and value big while fm1_ms - touched_ms < 900 */
SK int knobs_poll(const knob_t *k, uint32_t n)
{
    static uint32_t last[8]; uint32_t i; int any = 0;
    for (i = 0; i < n; i++) {
        int32_t e = fm1_enc_take(k[i].enc), v; uint32_t gap = fm1_ms - last[k[i].enc & 7u];
        if (!e) continue;
        last[k[i].enc & 7u] = fm1_ms;
        if (k[i].hi - k[i].lo > 30) e *= gap < 25u ? 6 : gap < 50u ? 4 : gap < 90u ? 2 : 1;
        v = clip(*k[i].v + e * k[i].step, k[i].lo, k[i].hi);
        *k[i].v = (int16_t)v; touched = &k[i]; touched_ms = fm1_ms; any = 1;
    }
    return any;
}
SK int32_t knob_percent(const knob_t *k) { return (*k->v - k->lo) * 100 / (k->hi > k->lo ? k->hi - k->lo : 1); }
/* takes a volatile setting to the sound without steps. Once per app_audio: static int32_t s; int32_t c = smooth(&s, cutoff);
 * Use what it returns. s is its own memory, 256 times larger: read as a value it makes nothing but noise. */
SKI int32_t smooth(int32_t *s, int32_t to) { *s += ((to << 8) - *s) >> 3; if (((to << 8) - *s) >> 3 == 0) *s = to << 8; return *s >> 8; }

/* ---- pages. The first one is where you play; the others open with their button and close with it or with HOME.
 *   static const page_t PAGES[] = {{NO_BTN, "PLAY", MAIN, 4}, {BTN_ENV, "SHAPE", SHAPE, 4}, {BTN_FX, "SPACE", SPACE, 3}};
 *   pages_poll(PAGES, 3, tapped);  knobs_poll(PAGES[page].k, PAGES[page].n);  light(PAGES[page].btn, 1);
 * One level, no menus inside menus. Keys and PLAY work the same on every page. */
#define NO_BTN 255u
typedef struct { uint8_t btn; const char *name; const knob_t *k; uint8_t n; } page_t;
static uint32_t page;
SK int pages_poll(const page_t *p, uint32_t n, uint32_t tapped)
{
    uint32_t i, was = page;
    for (i = 1; i < n; i++) if (tapped >> p[i].btn & 1u) page = page == i ? 0 : i;
    if (tapped >> BTN_HOME & 1u) page = 0;
    if (page != was) touched = 0;
    return page != was;
}

/* ---- buttons: held or tapped. hold_ms(BTN_FX) > 0 while it is down; tapped = let go within 0.4 s without anything else used meanwhile */
static uint32_t btn_t[32], btn_used;
SK uint32_t buttons_poll(uint32_t *tapped)              /* returns what was pressed just now (bits BTN_...) */
{
    uint32_t rel, b = fm1_input_edges(&rel), i, t = 0;
    for (i = 0; i < 14u; i++) { if (b >> i & 1u) { btn_t[i] = fm1_ms + !fm1_ms; btn_used &= ~(1u << i); } if (rel >> i & 1u) { if (btn_t[i] && fm1_ms - btn_t[i] < 400u && !(btn_used >> i & 1u)) t |= 1u << i; btn_t[i] = 0; } }
    if (tapped) *tapped = t;
    return b;
}
SKI uint32_t hold_ms(uint32_t btn) { return btn_t[btn] ? fm1_ms - btn_t[btn] + 1u : 0; }
SKI void hold_used(uint32_t btn) { btn_used |= 1u << btn; }     /* FX + a key did something: letting go of FX is no tap any more */

/* ---- lights: say what is on now, then show it all at once (switching lamps off and on again in every loop makes them flicker)
 *   lights_clear();  light(BTN_PLAY, clk_run);  light_glow(KEY_LED(3), 1);  lights_show();
 * on = this is active; glow (about 1/24 as bright) = here is something to press. Red cannot be chosen: every lamp has its one colour. */
static uint8_t lamps[41];
SK void lights_clear(void) { uint32_t i; for (i = 0; i < 41u; i++) lamps[i] = 0; }
SKI void light(uint32_t id, int on) { if (id < 41u) lamps[id] = on ? 2 : lamps[id] == 2 ? 0 : lamps[id]; }
SKI void light_glow(uint32_t id, int on) { if (id < 41u && lamps[id] != 2) lamps[id] = on ? 1 : 0; }
SK void lights_show(void)
{
    uint32_t p, r;
    for (p = 0; p < FM1_NCOL; p++) {
        uint32_t on = 0, glow_ = 0;
        for (r = 1; r < 5u; r++) { int32_t id = FM1_KEYMAP[r][p]; if (id < 0 || id > 40) continue; if (lamps[id] == 2) on |= 1u << r; else if (lamps[id]) glow_ |= 1u << r; }
        fm1_led[p] = (uint8_t)on; fm1_led_dim[p] = (uint8_t)glow_;
    }
}

/* ---- a small window into the sound, for drawing it: scope_push(sample) in the interrupt, SCOPE[] in the main loop */
static int16_t SCOPE[120]; static volatile uint32_t scope_full;
SKI void scope_push(int32_t x) { static uint32_t n, wait, skip; static int32_t was; if (wait) { wait--; was = x; return; } if (!n && !(was < 0 && x >= 0) && ++skip < 2000u) { was = x; return; } if (!(n & 3u)) SCOPE[n >> 2] = (int16_t)clip(x, -32767, 32767); if (++n >= 480u) { n = 0; skip = 0; wait = 1200; scope_full++; } }
#endif
