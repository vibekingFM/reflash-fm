# Is it good?

Run `node tools/fm1/fm1.mjs check .` after every larger change. When it says "nothing more", the real questions begin. Go
through them with the images open. Write down the three weakest points, fix them, and do it again. Stop when a round finds
nothing you would be ashamed of, not when you are tired of it.

## The stranger

Play these takes and look at every image and number. Imagine somebody who found the device on a table.

```sh
node tools/fm1/fm1.mjs play . "wait 1500; keys C4 for 900; wait 900; keys F3 for 900; wait 900; keys G5 for 900; wait 900"
node tools/fm1/fm1.mjs play . "keys C4 E4 G4 for 1500; turn KNOB1 +25; keys C4 E4 G4 for 1500; turn KNOB1 -50; keys C4 E4 G4 for 1500"
node tools/fm1/fm1.mjs play . "tap PLAY; wait 8000; play C4 E4 G4 A4 G4 E4 every 250; wait 3000; tap PLAY; wait 2500"
node tools/fm1/fm1.mjs play . "turn PRESETS +2; turn KNOB1 +30; wait 6000; shot before; power; shot after; keys C4 for 900"   # power = off and on
```

- After switching on: do I know what this is? Do I want to touch it?
- First key: does it sound finished, or like a component of something?
- Each knob: is the difference clear and worth it? Do both ends still make music?
- PLAY: does my foot move, or do I get calm, or whatever it promised? After eight bars, is it still interesting?
- Every page: does it look like the same instrument, is it clear what the knobs do now, do I find the way back?
- Everything off and on again: is my setting still there, does it still start with something good?
- With everything pressed at once and all knobs at the right: is it still beautiful, or at least still safe?

## Would I

- recognise it on a photo among ten others?
- be able to say in one sentence why somebody should install it?
- still play with it after ten minutes? With what, exactly?
- miss anything if I removed a feature? What nobody would miss, goes.

## Before it goes to anyone

- [ ] `check` finds nothing more, and every "Look at" is on purpose
- [ ] the same with everything on: `check . --busy "tap PLAY; tap b1 b2 b3; keys C4 E4 G4 B4 for 2000"` (your own busiest moment:
      all parts, a recorded loop, a fill, a chord)
- [ ] `sh tests/run_tests.sh` passes: the way to other firmwares stays open
- [ ] all presets heard with `tour`, levels within 4 dB, each with a reason
- [ ] `controls.json` is true for every page, in words a child understands; `start` names the best first touch
- [ ] README: the one sentence, a picture or film, controls, how to install and go back, who made what
- [ ] with a MIDI clock and without; notes over MIDI (`midi 90 3C 64`) and a changed channel, if it takes notes
- [ ] you said plainly what was only emulated

If you can start another agent, let it play the stranger: give it only the `.fwsc`, `controls.json` and the test tool, not
your thoughts, and ask what is confusing, boring or ugly. Its first impression is worth more than your tenth look.

`controls.json` is what synthcoders.com shows on the virtual synth and on the firmware's page:

```json
{ "format": "synthcoders-controls/1", "device": "m-vave/fm-1", "name": "Night Bus",
  "start": "Press PLAY, then hold any white key.",
  "pages": [
    { "id": "main", "name": "DRIVE", "controls": [
      { "ids": ["knob1"], "label": "RAIN", "does": "More rain on the roof: brighter and denser." },
      { "ids": ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8"], "label": "STOPS", "does": "Eight chords that always fit." } ] },
    { "id": "fx", "name": "WINDOW", "lit": ["fx"], "controls": [ ] } ] }
```

The first page is how it wakes up. `lit` names the page buttons whose lights are on while that page is open; that is how
the site knows which page to show. Name page buttons only: a light that shows a state (PLAY running, REC armed, SAVE unsaved,
a played key) does not belong there. No two pages with the same `lit`.

Labels have at most ten characters. Write in the person's language with its real letters (für, not fuer). Names: `master
select presets algorithm knob1..knob4 oct_down oct_up fx sel env lfo edit glo home save arp seq play rec w1..w16 b1..b11`.

These labels are printed on the instrument itself in the page you hand over (`fm1.mjs page .`): over the knobs, under groups
of keys. Open that page once and read it like somebody who has never seen the thing.
