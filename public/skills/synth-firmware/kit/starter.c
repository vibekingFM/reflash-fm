/* SPDX-License-Identifier: GPL-3.0-only */
/* @NAME@: the frame to build on. It already does what every instrument needs, and has no character yet: that is yours.
 *
 * What you hear is in app_audio (the audio interrupt), what you see and touch is in app_main. Nothing in here is sacred
 * except that split. Kit: synth.h (sound), drums.h, music.h, panel.h (keys, knobs, lights), paint.h (picture). */
#include <stdint.h>
static void app_idle(void);
static void clock_rt(uint32_t st);
#define LCD_IDLE app_idle
#define MIDI_RT_HOOK(st) clock_rt(st)
#define LCD_MIRROR 1
#define CV_MAX (240u * 240u)
#include "platform.c"
#include "synth.h"
#include "drums.h"
#include "music.h"
#include "paint.h"
/* #include "fonts.h"  your typefaces: python3 tools/kit/font.py --list */

/* ==== what can be changed and is kept (volatile: written by the main loop, read by the interrupt) */
static volatile int16_t tone = 520, bite = 180, len = 420, space = 300, tempo = 120, octave = 0;


/* ==== the sound */
#define VOICES 6u
typedef struct { osc_t a, b; env_t amp; dec_t sweep; lad_t f; uint8_t note, vel; uint32_t age; } voice_t;
static voice_t vo[VOICES];
static kit_t kit;
static uint8_t groove[9][16];
static uint32_t ages; static volatile uint32_t step_now;

#define KEY_NOTE(k) (53 + (k) + 12 * octave)            /* every key its own note. scale_note() here makes wrong notes impossible */
#include "panel.h"

static void note_on(uint32_t note, uint32_t vel)
{
    uint32_t i, pick = 0, best = 0xFFFFFFFFu;
    for (i = 0; i < VOICES; i++) { uint32_t s = vo[i].note == note ? 0u : env_done(&vo[i].amp) ? 1u : vo[i].amp.on ? 0x80000000u + vo[i].age : 0x40000000u + vo[i].age; if (s < best) { best = s; pick = i; } }
    vo[pick].note = (uint8_t)note; vo[pick].vel = (uint8_t)vel; vo[pick].age = ++ages;
    osc_pitch(&vo[pick].a, note_inc((int32_t)note << 8)); osc_pitch(&vo[pick].b, note_inc(((int32_t)note << 8) + 18));
    env_set(&vo[pick].amp, 4, len * 3 + 60, 300, len * 2 + 40); env_on(&vo[pick].amp); dec_hit(&vo[pick].sweep, (int32_t)vel * 200, len + 80);
}
static void note_off(uint32_t note) { uint32_t i; for (i = 0; i < VOICES; i++) if (vo[i].note == note) env_off(&vo[i].amp); }

/* the clock: 24 ticks a quarter, ours or a MIDI master's (kit_clock.h). A 16th step = 6 ticks. */
static void app_tick(uint32_t tick, uint32_t ofs)
{
    uint32_t s = tick / 6u % 16u, d; (void)ofs;
    if (tick % 6u) return;
    step_now = s;
    for (d = 0; d < 9u; d++) if (groove[d][s]) drum_hit(&kit, d, groove[d][s]);
}
#define CLOCK_TICK(tick, ofs) app_tick(tick, ofs)
#include "kit_clock.h"
#define MIDI_NOTE(on, note, vel) note_push((on) ? 1u : 0u, note, vel)
#define MIDI_PANIC() do { uint32_t q; for (q = 0; q < 128u; q++) note_off(q); } while (0)
#include "kit_midi.h"
#include "kit_link.h"
#include "kit_mirror.h"
#define BACKUP_STOP() clock_stop()
#include "kit_backup.h"

static void app_audio(int32_t *out, uint32_t n)
{
    static int32_t s_tone, s_space; uint32_t i, v; int32_t c, sp;
    keys_in_audio(100);
    clock_audio(n);
    c = smooth(&s_tone, tone); sp = smooth(&s_space, space);
    for (i = 0; i < n; i++) {
        int32_t l = 0, r = 0, x, wl, wr;
        for (v = 0; v < VOICES; v++) {
            voice_t *o = &vo[v]; int32_t e, w;
            if (env_done(&o->amp)) continue;
            w = dec_tick(&o->sweep);
            if (!(i & 15u)) lad_set(&o->f, knob_cut(c) + (w >> 2) + ((o->note - 60) << 6), bite, 200);
            e = env_tick(&o->amp);
            x = q15(lad_tick(&o->f, (osc_saw(&o->a) + osc_saw(&o->b)) >> 1), e) >> 2;
            l += x + (v & 1u ? x >> 2 : 0); r += x + (v & 1u ? 0 : x >> 2);
        }
        x = 32767 - (kit.duck >> 1); l = q15(l, x); r = q15(r, x);      /* the kick makes room for itself */
        hall((l + r) >> 1, &wl, &wr, 520, 400); l += (wl * sp) >> 10; r += (wr * sp) >> 10;
        kit_tick(&kit, &l, &r);
        out[2u * i] += l; out[2u * i + 1u] += r;
        scope_push(l);
    }
    bus_glue(out, n, 150);
}

/* ==== what survives switching off */
#define SET_VER 1u
static struct { uint8_t ver, oct; int16_t v[5]; } set;
static void settings_get(void) { if (settings_load(&set, sizeof set) || set.ver != SET_VER) return; tone = (int16_t)clip(set.v[0], 0, 1023); bite = (int16_t)clip(set.v[1], 0, 1023); len = (int16_t)clip(set.v[2], 0, 1023); space = (int16_t)clip(set.v[3], 0, 1023); tempo = (int16_t)clip(set.v[4], 40, 240); octave = (int16_t)clip((int8_t)set.oct, -2, 2); }
static void settings_put(void) { set.ver = SET_VER; set.oct = (uint8_t)octave; set.v[0] = tone; set.v[1] = bite; set.v[2] = len; set.v[3] = space; set.v[4] = tempo; settings_save(&set, sizeof set); }
static int quiet(void) { uint32_t i; for (i = 0; i < VOICES; i++) if (!env_done(&vo[i].amp)) return 0; return !clk_run; }

/* ==== the picture: placeholder. Draw the world of this instrument here (references/screen.md). */
static void draw(void)
{
    if (!paint_due(33)) return;
    paint_begin(RGB(20, 20, 24));
    text(120, 40, &FONT_L, "@NAME@", RGB(120, 120, 130), 1, 255);
    text(120, 80, &FONT_S, "PLACEHOLDER PICTURE", RGB(255, 60, 60), 1, 255);
    if (touched && fm1_ms - touched_ms < 900u) { char b[24]; put_i(put_s(put_s(b, touched->label), " "), knob_percent(touched)); text(120, 150, &FONT_L, b, C_WHITE, 1, 255); }
    paint_show();
}

static uint32_t idle_ok;
static void app_idle(void) { if (idle_ok) midi_poll(1); }

static void app_main(void)
{
    static const knob_t MAIN[] = {{ENC_KNOB1, "TONE", &tone, 0, 1023, 12}, {ENC_KNOB2, "BITE", &bite, 0, 1000, 12}, {ENC_KNOB3, "LENGTH", &len, 0, 1023, 12},
                                  {ENC_KNOB4, "SPACE", &space, 0, 1023, 12}, {ENC_SELECT, "TEMPO", &tempo, 40, 240, 1}};
    uint32_t dirty = 0, t_change = 0, k;
    settings_get(); kit_load(&kit, KIT_TIGHT); groove_load(0, groove); clk_tempo = (uint32_t)tempo;
    for (;;) {
        uint32_t b;
        if (mirror_poll()) paint_all();
        if (backup_poll()) { platform_poll(); continue; }
        platform_poll(); clock_poll(); midi_poll(0); midi_out_poll(0);

        b = buttons_poll(0);
        if (knobs_poll(MAIN, 5)) { dirty = 1; t_change = fm1_ms; clk_tempo = (uint32_t)tempo; }
        if (b & 1u << BTN_PLAY) clock_toggle();
        if (b & 1u << BTN_OCT_DOWN && octave > -2) { octave--; dirty = 1; t_change = fm1_ms; }
        if (b & 1u << BTN_OCT_UP && octave < 2) { octave++; dirty = 1; t_change = fm1_ms; }

        lights_clear();
        light(BTN_PLAY, clk_run && fm1_ms % 500u < 400u); light(BTN_OCT_DOWN, octave < 0); light(BTN_OCT_UP, octave > 0);
        for (k = 0; k < 27u; k++) if (key_plays[k]) light(KEY_LED(k), 1);

        idle_ok = 1; draw(); idle_ok = 0;
        if (dirty && fm1_ms - t_change > 2000u && quiet()) { settings_put(); dirty = 0; }     /* saving stops the sound for a moment: only in silence */
    }
}
