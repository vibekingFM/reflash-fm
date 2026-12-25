# Play it without the device

`node tools/fm1/fm1.mjs` explains itself. The emulated FM-1 runs the real file. `hand` is for finding out, the rest is for looking closely.
A `hand` takes a few seconds; `check`, `let` and long `load` or `tour` calls one to three minutes: one per command, in the background if your shell has a time limit.
`check` presses what every synth has; if your busiest moment is another one, give it with `--busy "steps"`.

Steps: `tap PLAY`, `keys C4 E4 for 800`, `hold b1 b2` (both at once) ... `release b1 b2`, `turn KNOB1 +12`, `wait 500`, `tempo 120` and `beat 4`, `master 600` (0 to 1023), `midi 90 3C 64`,
`power`, `shot name`. Buttons and knobs go by the name on the case, keys by note (F3 to G5, F#3) or place: w1 to w16 the lower row, b1 to b11 the upper one.

```sh
./build.sh && node tools/fm1/fm1.mjs play . "keys C4 for 900; wait 800; tap PLAY; wait 4000"
```

| | |
| --- | --- |
| `hand . "steps"` | go on from where you are; `hand.png` (the whole device now), `hand-moments.png` (the screen on the way), `hand-sound.png`. `hand . back` takes the last move back, `hand . off` switches off |
| `let . nobody masher mine.mjs --seconds 40` | real time, from where `hand` left it. `mine.mjs`: `export default ({ t, light, pixel, tap, memory }) => { ... }`, asked every 20 ms; `fm1.mjs` alone lists all it gets. Right for anything where the rhythm of the hand counts. `hand` goes on from before it, not from its end |
| `versus . "steps"`, `versus . OTHER.fwsc "steps"` | the same hands on the build before, or on another firmware; ONE and TWO until `versus who` |
| `others`, `others WORDS`, `others SLUG` | what others made; for the loved ones with scenes that show how they are played |
| `shelf . "steps"` | your screen, playing, among the loved ones without names, and how loud and full each is. The first time it fetches and plays them: two minutes, in the background |
| `knobs . "steps"` | each knob from one end to the other while the music goes on, next to the same music without: `knobs.png` |
| `arc . "steps" --tempo 124` | a long stretch bar by bar: loud, floor, bright, busy; build-up, drop, and how many bars are different: `arc.png` |
| `hear a.wav b.wav` | sound files measured and drawn |
| `judge . --wish "..."`, `judge . SLUG --wish "..."` | a task for another agent in `preview/judge/task.md`: alone with yours, or yours and another one as ONE and TWO; `judge who` tells you |
| `play . "steps"` | `sheet.png` (the screen after every step), `sound.png`, `sound.wav`, a line per note. `shot name` for the moments you want |
| `look . --note "what changed"` | the moments in `look.txt` (put your own in), before and after side by side, each version kept so that you can go back |
| `check .` | what crashes, hangs, clips or never ends. It also lists what stayed without an answer: that is information, not a task |
| `load . "steps"`, `tour .`, `film .`, `songs FILE` | processor, sounds side by side, a video, tunes |
| `ready` | what is missing on this computer, or closed in this cloud session, and what to do about it |
| `share . --by NAME --line "..."` | one package for others, with the source; uploads nothing |
| `others --device NAME` | what exists for another synth |
| `hand twin` and all the others | the same with a twin of another synth: [devices/other.md](../devices/other.md) |
| `heard`, `heard "..."` | what the person said on the page, and that very moment played again: `heard.png`, `heard-sound.png` |
| `page .` | `preview/play.html`: everything in one file, to give away |

## Reading the sound

You cannot hear it. `sound.png` shows loudness above and frequencies below, bright = strong, low notes at the bottom.

| You see | It means |
| --- | --- |
| under -28 dBFS with a chord held | too quiet. -20 to -14 played hard is usual, a beat with a big kick -23 to -17 |
| "on a small speaker" 10 dB or more below the loudness | nearly gone on the built-in speaker: nothing between 250 and 800 Hz |
| flat tops, "clipping" | broken sound: lower the voices before `bus_glue` |
| a line through all frequencies at a start or end | a click: attack under 2 ms, release under 5, a jump |
| nothing above 1 kHz | dull |
| a solid block from 3 to 12 kHz that stays | tiring |
| everything between 200 and 500 Hz | mud |
| the same straight lines from start to end | static, a test tone |
| over 10 % outside the note's harmonics | out of tune, aliasing or ring modulation |

These describe, they do not judge. Whether it should be so, you decide.

## controls.json

What a player sees printed on the virtual synth, at synthcoders.com and in `play.html`. Only what does something is in it.

```json
{ "format": "synthcoders-controls/1", "device": "m-vave/fm-1", "name": "Name",
  "start": "What to press first, in one sentence.",
  "pages": [ { "id": "main", "name": "MAIN", "controls": [
      { "ids": ["knob1"], "label": "RAIN", "does": "More rain." } ] } ] }
```

Labels have at most ten characters. Another page needs `"lit": ["fx"]`, the page button whose light is on while it is open. Names: `master select presets
algorithm knob1..knob4 oct_down oct_up fx sel env lfo edit glo home save arp seq play rec w1..w16 b1..b11`.

## Before it goes to anyone

`check` finds nothing to fix, `sh tests/run_tests.sh` passes (the way to other firmwares stays open), settings survive `power`, `controls.json` and the README are true, and
you say plainly what was only emulated.
