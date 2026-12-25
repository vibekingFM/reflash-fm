/* SPDX-License-Identifier: GPL-3.0-only */
/* @NAME@. A key plays a plain tone, the screen is blank. The tedious part is done: MIDI, a clock that stands still until it is asked, keeping
 * values when off, backup, mirroring. What it becomes is open.
 *
 * What is heard happens in app_audio (the audio interrupt), what is seen and touched in app_main. Keep that split; the rest is yours.
 * Ready parts, if one is wanted: synth.h voices.h drums.h samples.h music.h song.h perform.h panel.h paint.h, each explained at its top. */
#include <stdint.h>
#define APP_NAME "@NAME@"
#define BACKUP_TAG0 '@TAG0@'
#define BACKUP_TAG1 '@TAG1@'
static void app_idle(void);
static void clock_rt(uint32_t st);
#define LCD_IDLE app_idle
#define MIDI_RT_HOOK(st) clock_rt(st)
#define LCD_MIRROR 1
#define CV_MAX (240u * 240u)
#include "platform.c"
#include "synth.h"
#include "voices.h"
#include "drums.h"
#include "samples.h"
#include "music.h"
#include "perform.h"
#include "paint.h"

static volatile int16_t channel;                        /* MIDI: 0 = all */
static band_t band;                                     /* the plain tone */

static volatile uint32_t clk_tempo, clk_run; static void clock_start(void); static void clock_stop(void); static uint32_t clock_bpm10(void);      /* for app_tick, which stands before them */
/* the clock: 24 ticks a quarter, ours or a MIDI master's (kit_clock.h). It runs after clock_start(); tempo: clk_tempo. ofs = the frame within the block */
static void app_tick(uint32_t tick, uint32_t ofs) { (void)tick; (void)ofs; }
#define CLOCK_TICK(tick, ofs) app_tick(tick, ofs)
#include "kit_clock.h"                                /* stays, also when you replace everything around it */

static uint32_t hold_ms(uint32_t btn);                  /* for KEY_SPECIAL, which stands before it: is a button held? */
/* #define KEY_NOTE(k) and KEY_SPECIAL(k, down) here decide what a key does: see panel.h */
#include "panel.h"

static void note_on(uint32_t note, uint32_t vel) { band_play(&band, note, vel); }
static void note_off(uint32_t note) { band_stop(&band, note); }
#define MIDI_NOTE(on, note, vel) note_push((on) ? 1u : 0u, note, vel)
#define MIDI_PANIC() do { uint32_t q; for (q = 0; q < 128u; q++) note_off(q); } while (0)
#include "kit_midi.h"
#include "kit_link.h"
#include "kit_mirror.h"
#define BACKUP_STOP() clock_stop()
#include "kit_backup.h"

static void app_audio(int32_t *out, uint32_t n)         /* 256 frames at a time, out is zero: add to it */
{
    uint32_t i;
    keys_in_audio(100);
    clock_audio(n);
    for (i = 0; i < n; i++) band_tick(&band, &out[2u * i], &out[2u * i + 1u]);
    bus_glue(out, n, 0);                                /* never above full level */
}

/* what survives switching off: every value in KEEP. Add yours at the end; count SET_VER up when an old one changes its meaning */
#define SET_VER 1u
static volatile int16_t *const KEEP[] = {&channel};
#define NKEEP (sizeof KEEP / sizeof *KEEP)
static struct { uint16_t ver, n; int16_t v[NKEEP]; } set;
static void settings_get(void)
{
    uint32_t i;
    if (settings_load(&set, sizeof set) || set.ver != SET_VER || set.n != NKEEP) return;
    for (i = 0; i < NKEEP; i++) *KEEP[i] = set.v[i];
    channel = (int16_t)clip(channel, 0, 16);            /* never trust old data: put limits on each of yours */
}
static __attribute__((unused)) void settings_put(void)  /* stops the sound for 50 ms: only while nothing sounds, band_quiet(&band) && !clk_run */
{ uint32_t i; set.ver = SET_VER; set.n = NKEEP; for (i = 0; i < NKEEP; i++) set.v[i] = *KEEP[i]; settings_save(&set, sizeof set); }

static void draw(void)
{
    if (!paint_due(33)) return;
    paint_begin(RGB(0, 0, 0));
    paint_show();
}

static uint32_t idle_ok;
static void app_idle(void) { if (idle_ok) midi_poll(1); }

static void app_main(void)
{
    uint32_t k;
    band.p = &PATCH[P_FLUTE]; settings_get();
    for (;;) {
        uint32_t b, tapped;
        if (mirror_poll()) paint_all();
        if (backup_poll()) { platform_poll(); continue; }
        platform_poll(); clock_poll(); midi_poll(0); midi_out_poll(channel ? (uint32_t)channel - 1u : 0u);
        midi_ch = (uint8_t)channel;

        b = buttons_poll(&tapped); (void)b;             /* if (b & 1u << BTN_PLAY) ... pressed just now. Knobs: fm1_enc_take(ENC_KNOB1), or a table (panel.h) */

        lights_clear();
        for (k = 0; k < 27u; k++) if (key_plays[k]) light(KEY_LED(k), 1);
        lights_show();

        idle_ok = 1; draw(); idle_ok = 0;
    }
}
