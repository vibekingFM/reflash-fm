# Hardware and platform API (Dinghy / Felucca)

The source of truth is the project itself: `firmware/src/platform.c` (its header comment lists everything),
`firmware/hal/fm1_input.h`, `firmware/src/gfx.c`, `firmware/src/lcd.c`, `firmware/src/store.h`. This page is the
short version.

## FM-1 hardware

- JieLi AC791N (WL82), pi32v2 CPU, 240 MHz, no FPU, 32-bit hardware division, one flash bank (an interrupted update
  is not fatal thanks to the loader and the rescue mode).
- Display 240 x 240, RGB565 (`RGB(r,g,b)` macro), sent over SPI/DMA in strips.
- **27 piano keys**, F3 to G5: in `fm1_in.notes`, bit k is MIDI note 53 + k (bit 0 = F3, bit 26 = G5). No velocity on
  the FM-1 (the SMK-37 has it). Key LEDs: `KEY_LED(k)` = 14 + k. Black keys: `(53 + k) % 12` in {1, 3, 6, 8, 10}.
- **Buttons** (bit numbers in `fm1_in.buttons`, also their LED IDs):
  `BTN_OCT_DOWN 0, BTN_OCT_UP 1, BTN_FX 2, BTN_SEL 3, BTN_ENV 4, BTN_LFO 5, BTN_EDIT 6, BTN_GLO 7, BTN_HOME 8,
  BTN_SAVE 9, BTN_ARP 10, BTN_SEQ 11, BTN_PLAY 12, BTN_REC 13`.
- **Panel:** left of the display MASTER and SELECT, below them PRESETS and ALGORITHM, below those OCT- and OCT+.
  Right: KNOB1 to KNOB4 in a row, under them two rows of six buttons:
  `FX SEL ENV LFO EDIT GLO` and `HOME SAVE ARP SEQ PLAY/STOP REC`.
- **Encoders** (relative steps): `ENC_SELECT 0, ENC_ALGORITHM 1, ENC_KNOB1 2, ENC_KNOB2 3, ENC_KNOB3 4, ENC_KNOB4 5,
  ENC_PRESETS 6`. MASTER is a potentiometer (volume, read via ADC).
- OCT- held at power-on is the USB rescue, handled by the platform. The app may use OCT- freely otherwise.
- Audio: stereo out at 44.1 kHz, plus USB audio out (`FELUCCA_UAC 0` turns it off).
- MIDI: USB in and out, TRS in.
- SMK-37: same calls, different IDs, build with `--board smk37` (see `platform.c`).

## App skeleton (`firmware/src/dinghy.c`)

```c
#define APP_NAME "NAME"
#include "platform.c"          /* first: brings hal, lcd, gfx, store, midi, usb */
#include "my_engine.c"         /* unity build: include further .c files here */

/* ring main loop -> interrupt (single producer, single consumer) */
typedef struct { uint8_t type, a; uint16_t b; } ev_t;
static volatile uint32_t ev_w, ev_r; static ev_t ev_q[64];
static void ev_put(uint8_t t, uint8_t a, uint16_t b) { uint32_t w = ev_w; if (w - ev_r < 64u) { ev_q[w & 63u] = (ev_t){t, a, b}; ev_w = w + 1u; } }

static void app_audio(int32_t *out, uint32_t n)     /* interrupt: n stereo frames, L R L R, Q15, out is zeroed */
{
    while (ev_r != ev_w) { ev_t e = ev_q[ev_r & 63u]; ev_r++; /* note on/off, start a sound ... */ }
    /* render, ADD to out[], clamp to +-32767 */
}

static void app_main(void)
{
    /* init: settings_load, tables, first screen */
    for (;;) {
        platform_poll();                           /* every pass: USB, updater, watchdog */
        uint32_t now = fm1_ms;                     /* milliseconds since start */
        uint32_t keys = fm1_in.notes;              /* held keys (27 bits) */
        uint32_t hit = fm1_input_note_edges();     /* newly pressed keys, even very short ones */
        uint32_t rel, b = fm1_input_edges(&rel);   /* pressed / released buttons (bit masks) */
        int32_t d = fm1_enc_take(ENC_KNOB1);       /* encoder steps since the last call */
        /* logic, ev_put(...) for sound, redraw at most one strip */
    }
}
```

For MIDI out of notes generated in the interrupt (an arpeggiator, say), add a second ring from the interrupt to
the main loop.

## Display (`gfx.c`, `lcd.c`)

- `lcd_fill(x, y, w, h, colour)` fills a rectangle directly.
- Canvas for strips: `cv_begin(w, h, bg)`, `cv_rect`, `cv_line`, `cv_pset`, `cv_text(x, y, FONT, "txt", colour)`,
  `text_w(FONT, s)`, then `cv_blit(x, y)`. The canvas is small: split big areas into strips.
- `draw_text_box(x, y, w, FONT, s, ...)`; fonts `FONT_S` (16 px) and `FONT_L` (32 px), ASCII only.
- `LCD_IDLE()` (define it before the include) runs while the DMA sends a strip.
- Redraw only what changed. A full redraw in one go blocks `platform_poll()` for too long.

## Storage (`store.h`, everything CRC-checked)

- `settings_load(p, n)` / `settings_save(p, n)`: one 4 KB sector, returns 0 on success. Keep a version field in your
  struct and check version and value ranges on load.
- `blob_load/save(i, p, n)`: 8 sectors of 4 KB (patches, for example).
- `slot_load/save(i, p, n)`: 8 slots of 16 KB (patterns, for example).
- All firmwares share these sectors. With your own `STORE_MAGIC`, another firmware's settings start fresh once
  after a switch instead of being misread. Tell users this before they switch.
- Writing takes time (erase about 50 ms): only from the main loop, never while sound matters, debounced.

## MIDI

- `midi_get(&st, &d1, &d2)` returns 1 (USB), 2 (TRS) or 0 (nothing); clock and transport (F8 FA FB FC) included.
- `midi_send(st, d1, d2)`: main loop only.
- CC 32 to 63 are the LSB controllers of 0 to 31 (CC 32 is Bank Select LSB): do not use them for parameters. Common
  free ranges: 20 to 31, 70 to 90, 102 to 119. CC 1 mod wheel, 64 sustain, 123 all notes off.
