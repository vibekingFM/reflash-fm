# M-VAVE FM-1

A pocket synth: 27 small keys with lights, 14 buttons with lights, 7 endless knobs with clicks, one volume knob, a
240 x 240 colour screen, headphones, speaker, MIDI IN on a small jack, USB for MIDI and sound. No velocity, no pitch
wheel, no microphone, no samples from outside at run time.

```
 MASTER   SELECT      +-----------+      KNOB1 KNOB2 KNOB3 KNOB4
                      |           |
 PRESETS ALGORITHM    |  screen   |      FX   SEL  ENV LFO EDIT GLO
                      | 240 x 240 |      HOME SAVE ARP SEQ PLAY REC
 OCT-  OCT+           +-----------+
   b1 b2 b3    b4 b5    b6 b7 b8    b9 b10    b11          upper row F#3 .. F#5
 w1 w2 w3 w4 w5 w6 w7 w8 w9 w10 w11 w12 w13 w14 w15 w16    lower row F3 .. G5
```

The two rows lie like the black and white keys of a piano, but all 27 look the same: say "lower keys" and "upper keys" to people, on the screen and in `controls.json`. Only the SMK-37 has white and black ones.

| | |
| --- | --- |
| Processor | JieLi AC791N, 240 MHz. The kit uses whole numbers. No `double`, no 64-bit division, no libm; `float` see below |
| Sound | 44.1 kHz stereo; `app_audio` runs every 5.8 ms for 256 frames; about 5400 cycles per sample |
| Memory | 96 KB for variables, 336 KB for big buffers (`POOL`), 568 KB for code and constants; stack 24 KB (big arrays `static`) |
| Kept when off | settings up to 4 KB, 8 blobs of 4 KB, 8 slots of 16 KB |
| Screen | 77 ms for a full picture, 5 ms for a tenth of it |

The picture's own buffer takes 113 KB of the pool, `echo` 96, `hall` 40, `chorus` 8, each string voice 2.8. The punch-in effects take 59.

**`float`** is there (single precision, fast) but switched off: without its flags the build ends in `undefined __mulsf3`. To
bring over a sound engine written in `float`, add `-mcpu=r3 -mfprev1 -ffp-contract=off` to `CFLAGS` in `tools/build.py`, as
MONK-1 and X0X do. There is no `sinf` or `expf`: use tables or short polynomials.

## How a program is built

`firmware/src/app.c` is the whole app. It includes the platform and the kit. Two worlds:

- **`app_audio(out, n)`**, the audio interrupt: keys, clock, sequencer, voices, effects. `out` is already zero, add to it;
  full level is +-32767. No drawing, no saving, no waiting, no `platform_poll`.
- **`app_main()`**, an endless loop: `platform_poll()` at least every few ms, knobs, buttons, pages, lights, picture, saving.

The interrupt goes first: whatever the sound takes is missing for the picture and the buttons. Look now and then with
`fm1.mjs load . "tap PLAY; keys C4 E4 G4 for 1500"`; over 160 of the 240 MHz the picture starts to stutter.

They talk through `volatile` numbers with one writer each. Bigger things (a new pattern, a new set of drums) go through a
flag: the loop prepares it, raises the flag, the interrupt takes it over at the right step.

The starter plays one plain tone per key and shows a blank screen. Behind that it already has what is tedious: MIDI in and out, a clock that is ready
but stands still, keeping values when off, backup and screen mirroring. Knobs, buttons and pages do nothing.

## From the base (details in `firmware/API.md`, rules in `firmware/RULES.md`)

- Clock: `app_tick(tick, ofs)` 24 times a quarter, `ofs` = the frame within the block. `clock_toggle()`, `clock_start()`,
  `clock_stop()`, `clock_tap()`, `clk_run`, `clk_tempo`, `clock_bpm10()`, `clk_ui_beat` (counts beats, for lights).
  For swing, remember the hit and let it sound `swing_wait()` samples later.
- MIDI: notes arrive through `note_on`/`note_off`. `MIDI_CC(n, v)`, `MIDI_PROGRAM(n)` can be defined before `kit_midi.h`;
  `bend_q12()` in the interrupt gives the bend in semitones (4096 = 1), `midi_mod` the mod wheel, `midi_vol_q15()` the volume.
- Save: `settings_save`, `blob_save(0..7)`, `slot_save(0..7)`, never while something sounds: it stops everything for
  50 ms per 4 KB. An instrument that plays for ever is never quiet: save when PLAY stops it, and at once when SAVE is
  pressed. Read back carefully: old or foreign data must never crash it.
- Panel: `fm1_in.notes`, `buttons_poll`, `knobs_poll`, `hold_ms`, `lights_show` (panel.h).

## Traps

| It happens | Because | So |
| --- | --- | --- |
| build: "constant in the ROM range" | a number between 0xFFC00000 and 0xFFCFFFFF, that is -4194304 to -3145729 | clamp before shifting, or write the sum differently |
| build: `__udivdi3`, `__divdi3` missing | division of a 64-bit number | shift, or divide 32-bit values |
| build: "RAM too big" | a large `static` array | put `POOL` behind it |
| a name is "redefined" | the platform is one big file with yours | it already uses `line`, `box`, `ring`, `card`, `dot`, `text`, `length`, `pal`, `key_note`, `is_black`, `heard`, `C_WHITE`, `C_DIM`, `C_ACC`, `FS`, `P` and many more: give all of yours a prefix |
| clicks when a picture is drawn | keys or steps handled in the main loop | everything audible belongs into `app_audio` |
| the sound tears | too much work in one block | `check` says how close you are; set filters every 16 samples, fewer voices |
| a ping three times a second that never ends | `echo` halves a time that is too long for its memory (544 ms), and the feedback was made for the longer one | half a beat, darker, less feedback |
| lights flicker | switched off and on again in each loop | `lights_clear`, `light`, then `lights_show` once |
| knob clicks get lost or jump | read once per slow picture | `fm1_enc_take` returns all clicks since last time: use its number, not its sign |
| a hit is missing now and then | two things write the same trigger | one writer; count up instead of setting a flag |
| red screen with numbers | a crash; the middle one is the place | look it up in `build/<name>.dis` |
| MIDI CC 32 to 63 act strangely | they are the fine half of 0 to 31 | use 70 to 90 or 102 to 119 |

**Do not change** the screen's clock or start-up (two kinds of panels are out there), the optimisation level (`-Os`; with
`-O2` USB MIDI broke on real devices), the update code, the rescue on OCT-, the two flash chips' support.

**The emulated FM-1** runs the real `.fwsc`: processor, screen timing, sound, lights, keys. Not covered: how loud it is in
the hand, the knobs' feel, the analogue output, USB and battery, and it is slightly generous with the processor. Say so.

## Other bases

Bluetooth or WiFi, a memory card, headphones over the air, or a license of your own instead of GPL-3.0 for the app: that is
[charlesvestal/fm1-base](https://github.com/charlesvestal/fm1-base) (MPL-2.0; its own docs first; still changing). The kit
works there too: include synth.h, voices.h, drums.h, music.h, and give paint.h and panel.h the few functions they call. Everything
else in this skill holds.
