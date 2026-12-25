# The shelf

Ready, tested parts in `firmware/src/`, public domain. Each header begins with how to use it. That something is here is
no reason to use it, and nothing in here has to sound or look the way it comes.

| File | What it is |
| --- | --- |
| `synth.h` | oscillators, FM, plucked strings, envelopes, filters, delay, chorus, hall, soft limiting, the mix bus. For sounds of your own |
| `voices.h` | sixteen instruments as one line of numbers each, played with `band_play`. |
| `drums.h` | nine drums in five characters, worked out live |
| `samples.h` | plays sounds that were made beforehand with `sound.py`: drums, choirs, strings, noises, anything (see [sound.md](sound.md)) |
| `music.h` | scales, chords, progressions, rhythms, swing |
| `song.h`, `songs.h` | tunes that wait for the hand, with a band that follows; nine free ones. `fm1.mjs songs` checks them and turns a MIDI file into one |
| `perform.h` | things that happen on the beat, hold or tap, a build-up the hand holds and its drop, one knob for the whole mix, stutter and tape stop, recorded movement, going back to a kept state |
| `panel.h` | keys, buttons, knobs, lights, pages |
| `paint.h` | drawing with soft edges: shapes, lines, text, images. `words()` breaks long text into lines so that nothing is cut off |

`python3 tools/fm1/font.py --list` offers typefaces; `font.py "Face" 30 F_BIG --chars "..." -o firmware/src/fonts.h` makes one usable, umlauts included if
you name them. `caps(x, y, F_BIG, "TEXT", colour, 1, 255)` draws it, y is the top of the capitals. Read each drawing function's comment for its units: some take sixteenths of a pixel (`card`, `disc`), others whole ones (`box`, `fade`). The built-in font is for debugging.
Pictures and sprites come from `art.py` and `image.py`: [picture.md](picture.md).

## What it costs

**Screen:** 240 x 240 pixels on 4 x 4 cm. A full new picture takes 77 ms, so 13 a second; `paint_show` sends only what changed, and small things move
smoothly. Drawing: a full fade 4.5 ms, a big disc 4, a large arc 2.3, a line 0.3, a word 0.2. The four knobs sit in a row to the right of the screen.
Colours have 16 bits: gradients show steps unless dithered (`fade` does it).

**Processor:** 240 MHz, and above 160 in the busiest moment picture and knobs get slow. Measured, in MHz: an empty project already takes 35. Then, all at once: a
`band_t` voice 10 (piano) to 15 (pad), its room 35, the drum kit with everything ringing 45. So a beat, the room and four voices are the limit, and three bands of
five voices are far beyond it: set `band.max` low, share one room, or write a small voice of your own with only what it needs. Single parts: a saw 0.5, a sine or
filter 1, the ladder 4, a string 2.5, a drum 2 to 9, a sound from `samples.h` 2, `chorus` 4.5, `echo` 5, `hall` 18. `fm1.mjs load . "your busiest steps"` tells you the sum.

**Numbers:** whole ones. Multiply two samples with `q15`, not with `*`; shift after adding. `knob_cut` and `ms_rate` make knobs move the way ears hear.
The keys have no velocity.
