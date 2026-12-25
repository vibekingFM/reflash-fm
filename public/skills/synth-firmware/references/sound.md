# How it sounds

You cannot hear it. You can measure it, look at it, and use what is known to sound good. `kit/synth.h`, `voices.h`,
`drums.h` and `music.h` are tested parts (in tune, no aliasing to speak of, no clicks, evenly loud). Read their comments
once from top to bottom.

## Start from something finished

`voices.h` holds sixteen instruments, one line of numbers each: piano, bell, music box, kalimba, marimba, pluck, pad,
strings, choir, organ, flute, brass, lead, two basses, a toy. Pick the lines nearest to your world, copy them into your
own table and change them there: other detune, another top, more breath, a slower filter, its own room. That way every
sound begins full and in balance, and your time goes into what makes it yours. Two of them at once (a second `band_t`)
is already an arrangement: a pad under a kalimba, a bass under strings.

Write a voice from the parts in `synth.h` when the idea needs something those lines cannot do: acid slides, seven saws,
plucked strings with a hand on them, feedback, speech, noise with a will of its own. An unusual instrument should have at
least one sound that no other firmware has.

**What every AI plays first, so you do not:** minor pentatonic for everything; a detuned saw pad in a very long hall; four on the floor at 120;
the same bell with more or less reverb as six presets; cutoff, resonance, decay and reverb on the four knobs. Right when the idea asks for
it, otherwise nobody decided.

**Mix like a record.** In a whole beat, look at the share of each range: 30 to 65 % under 120 Hz, at least 2 % above
2 kHz (hats, claps, the top of the notes), stereo over 0.15. Bring the quietest part up before you take the loudest down.

## Look at what you made

`fm1.mjs play` gives a line per note, plus `sound.png`: loudness above, frequencies below (bright = strong, low notes at
the bottom).

| You see | It means | Do |
| --- | --- | --- |
| loudness under -28 dBFS with a chord held | too quiet, feels weak | more level per voice. One voice alone peaks at about a third of full level, `bus_glue` catches the sum |
| -20 to -14 dBFS when played hard (a beat with a big kick: -23 to -17) | right. Peaks at the ceiling and still too quiet: `bus_glue` cannot lift that, round off the drums with `soft` before it. The device's own volume stage takes 6 dB, so a full mix peaks at about -6 | |
| "on a small speaker" 10 dB or more under the loudness | thin or gone on the built-in speaker, a phone, a laptop: all the weight is below 250 Hz | more body between 250 and 800 Hz: `soft` on the bass, an octave above the kick, longer snare, chords an octave higher |
| "clipping", flat tops in the wave | broken sound | lower the voices before `bus_glue`, not after |
| DC offset over 0.02 | clicks on start and stop | `dc_block`, or find the lopsided shaper |
| a vertical line through all frequencies at a start or end | a click | attack at least 2 ms, release at least 5 ms, no jump of a phase or a filter |
| nothing above 1 kHz | dull, far away | open the filter, add a second layer an octave up, a bit of noise in the attack |
| a solid block from 3 to 12 kHz that stays | harsh, tiring | lower cutoff, shorter noise; only short hits belong there |
| more than 70 % of the energy under 120 Hz | booms on headphones, vanishes on small speakers | shorter kick, add harmonics (`soft`, a click), let the rest be heard |
| everything between 200 and 500 Hz | mud | one part gives way: thinner chord, higher register, less reverb on the bass |
| "stereo 0.0" | small, everything in the middle | keep bass and kick in the middle; spread the rest: two detuned voices left and right, `chorus`, `hall`, `echo`, drums with `.pan` |
| the same straight lines from start to end | static, "a test tone" | movement: slow detune, filter envelope, vibrato that comes after 300 ms |
| "outside the note's harmonics" over 10 % on a plain tone | out of tune, aliasing or ring modulation | on purpose or not? |

Brightness as a rough guide (centre of the energy): bass 100 to 400 Hz, warm pads 400 to 900, keys and plucks 800 to 2000,
leads 1200 to 3000, whole beats 1500 to 5000.

`play`, `look` and `check` also say in words what they find ("Hear: a click at 3.20 s"). Silence from them means nothing measurable is
wrong; whether it is beautiful you judge from the picture, the shares and the recipe.

## What makes it rich

1. **Two layers instead of one.** A body and something that gives it a start: a sine an octave up that dies in 80 ms, a
   breath of noise, a mallet click. That is most of the difference between "synth" and "instrument".
2. **Small differences.** Detune 5 to 12 cents, a different one on every note. Start each phase where it happens to be.
   Vary cutoff and level by a few percent per note (`rnd()`). `band.drift` = 150 to 350 lets every voice wander by itself.
3. **Movement in the tone, not just the level.** Every struck or plucked thing gets darker while it fades: a decay on the
   cutoff. Every held thing breathes.
4. **Follow the keyboard.** Higher notes: shorter, a bit quieter, cutoff up by half the interval.
5. **Room.** Nothing is ever played nowhere. A little `hall` on everything except the lowest notes, more as an effect.
   `echo` in time with the beat (three sixteenths).
6. **Space between things.** Bass under 200, chords 200 to 800, melody above, sparkle on top. Lower the music with
   `kit.duck` while the kick hits.

## Recipes for voices of your own (starting points, in the kit's numbers)

- **Warm pad:** `wall_t` detune 300, `lad_t` at `knob_cut(380)`, reso 80, attack 350 ms, release 1800, plus a soft sine
  an octave up with attack 40 so that the key answers at once; `chorus` 500, `hall` 750.
- **Electric piano:** `sine_fm` ratio 1:1 with depth 350 falling in 900 ms, a second pair 1:14 with depth 60 falling in
  60 ms for the tine; amp decay 2500; slow stereo tremolo; `soft` with a little drive.
- **Bell, glass:** `sine_fm` ratio 1:3.5, depth 500 falling in 1200; two of them 7 cents apart; decay 3500; hall 850.
- **Kalimba, koto, guitar:** `str_t`, bright 300 / 700 / 500, ringing 700 / 2500 / 3500 ms; a body: `svf_t` band-pass at
  note 55, a third of it added.
- **Round bass:** sine plus a triangle an octave up at a quarter, `soft` with drive 1.5; decay 600; nothing under 35 Hz.
- **Acid:** `osc_saw`, `lad_t` reso 780, drive 200, `dec_t` of 250 ms on the cutoff over 4 octaves; accent = higher and
  longer sweep, not just louder; slide = `glide` on the pitch within 60 ms, no new envelope.
- **Choir, strings:** two `osc_pulse` with slowly moving widths, three band-passes at 600, 1100 and 2600 Hz for a vowel;
  vibrato 5 Hz, 12 cents, after 400 ms.
- **Tape, old:** `lofi` crush 250, `pole_lp` at 9000, pitch wobble 0.6 Hz with 8 cents, noise floor at -55 dB.
- **Drums:** `drums.h` has five balanced kits. Change them: tune the kick to the key, make the snare longer, put the clap
  10 ms late. For your own ones: a body with a falling pitch, noise through a band-pass, both with their own decay.

Presets are characters: name them in the language of the instrument's world, make neighbours clearly different, and level
them: `fm1.mjs tour . --by "turn PRESETS 1" --count 8` shows loudness and colour side by side. Keep them within 4 dB.
Six that are all worth playing beat thirty.

## Room in the processor

About 5400 cycles per sample at 240 MHz; keep the busiest moment under 3500, which is 160 of the 240 MHz. This says how many
it takes:

```sh
node tools/fm1/fm1.mjs load . "tap PLAY; keys C4 E4 G4 for 1500"
```

Above that the picture and the knobs get slow, long before the sound gives up. Too much? Fewer notes at once (`band.max = 4`
for chords), one room for everything, filters set less often, instruments without a second half (`detune` 0).

A saw takes 10, a sine 24, the clean filter 25, an envelope 15, `soft` 20, the ladder 85, a string 55, `wall_t` 140, a drum 50
to 200, `chorus` 100, `echo` 110, `hall` 400, a `band_t` voice 250 (piano) to 380 (pad) and its room 700, setting a filter 65. A voice of two saws,
ladder and two envelopes is about 150: eight of them fit, but not next to a hall, an echo, drums and a band: a whole instrument has room for four to six played notes and two or three accompanying
ones. Run `fm1.mjs load` as soon as all parts sound together, not at the end. Set filters and envelopes once per block or every 16 samples.

Fixed point habits: multiply two full-level samples with `q15`, never with `*`; shift after adding, not before; a signed
value is divided by a constant, not shifted, when its rounding towards minus infinity would leave a DC offset.
