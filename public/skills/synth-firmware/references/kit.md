# The shelf

Ready, tested parts in `firmware/src/`, public domain. Each header begins with how to use it. That something is here is
no reason to use it, and nothing in here has to sound or look the way it comes.

| File | What it is |
| --- | --- |
| `synth.h` | oscillators, FM, plucked strings, envelopes, filters, delay, chorus, hall, soft limiting, the mix bus. For sounds of your own |
| `voices.h` | sixteen instruments as one line of numbers each, played with `band_play`. |
| `drums.h` | nine drums in five characters |
| `music.h` | scales, chords, progressions, rhythms, swing |
| `song.h`, `songs.h` | tunes that wait for the hand, with a band that follows; nine free ones. `fm1.mjs songs` checks them and turns a MIDI file into one |
| `perform.h` | things that happen on the beat, hold or tap, stutter and tape stop, recorded movement, going back to a kept state |
| `panel.h` | keys, buttons, knobs, lights, pages |
| `paint.h` | drawing with soft edges: shapes, lines, text, images. `words()` breaks long text into lines so that nothing is cut off |

`python3 tools/fm1/font.py --list` offers typefaces; `font.py "Face" 30 F_BIG --chars "..." -o firmware/src/fonts.h` makes one usable, umlauts included if
you name them. `caps(x, y, F_BIG, "TEXT", colour, 1, 255)` draws it, y is the top of the capitals. The built-in font is for debugging.
`python3 tools/fm1/image.py file.png NAME --size 240x240 -o firmware/src/art.h` brings in a picture (`--no-dither` for flat colours): `backdrop(&NAME, 256)` as a ground,
`image`, `image_part` for sprites. About 400 KB fit, 57 for a full screen.

## What it costs

**Screen:** 240 x 240 pixels on 4 x 4 cm. A full new picture takes 77 ms, so 13 a second; `paint_show` sends only what changed, and small things move
smoothly. Drawing: a full fade 4.5 ms, a big disc 4, a large arc 2.3, a line 0.3, a word 0.2. The four knobs sit in a row to the right of the screen.
Colours have 16 bits: gradients show steps unless dithered (`fade` does it).

**Processor:** about 5400 cycles a sample. Keep the busiest moment under 3500, which is 160 of the 240 MHz: above that, picture and knobs get slow.
A saw takes 10, a sine 24, a filter 25, the ladder 85, a string 55, a drum 50 to 200 (a whole `kit_t` with everything ringing 700), `chorus` 100, `echo` 110, `hall` 400, a `band_t` voice 250 to 380
and its room 700. `fm1.mjs load . "steps"` measures it.

**Numbers:** whole ones. Multiply two samples with `q15`, not with `*`; shift after adding. `knob_cut` and `ms_rate` make knobs move the way ears hear.
The keys have no velocity.
