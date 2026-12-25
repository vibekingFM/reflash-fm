# Any other synth

The principles and the rounds in SKILL.md stay as they are. What is new each time is the machine: how to get in, what it can do, what its hands are.
You do not know it by heart, even if it feels like it. Find out, write it down as `devices/<name>.md` in your project, with a source for every fact, and try it on a twin before anybody risks a device.

## 1. What is possible at all

```sh
node scripts/fm1.mjs others --device digitakt      # what people made for it, as catalogued on synthcoders.com, with their repositories
```

Then the maker's downloads and documents, GitHub, the device's community. You are looking for one of these, best first:

| It has | Then you make |
| --- | --- |
| an official SDK, or its firmware is open | your own firmware, or a part that runs inside it (an oscillator, an effect, an app) |
| a base others built, with a tested update path | your own on top of that base |
| only a way to change the maker's file | small changes, delivered as a patch that the owner applies to their own copy. Never pass on the maker's file |
| nothing | no firmware. Say so at once, and make what the person really wants with what is open: sounds, patterns and samples in its own format, or something that plays it over MIDI |

**The way back comes first.** How does the original come back when yours does not start? Without an answer from somebody who did it, stop and tell the owner.
A dead synth is worse than no firmware. Leave the bootloader and the update code alone. No keys, no leaked files.

## 2. Know its body

From the manual, photos and other people's code: processor (whole numbers or floating point, speed), memory, sample rate and block size, screen (size, colours, how long a
picture takes), and **every control: what it is, where it sits, what stands on it, whether it feels pressure or velocity, whether it has a light and of which colour.** Also what
survives switching off. Measure what the documents do not say, mark what is a guess.

Then hold it in your mind: two hands, where do they rest? What did its maker build it for, what is it better at than any other? A row of faders, sixteen big pads, a wheel: that is
where yours should live. Do not carry the layout of another device over.

## 3. A twin

`scripts/lib/twin/` turns your own code and a drawing of the front panel into a machine you can take in your hands, with everything SKILL.md tells you to do with it:

```sh
mkdir twin; cp scripts/lib/twin/twin.json scripts/lib/twin/example.c twin/                # then make it yours
node scripts/fm1.mjs hand twin "keys pad1 pad3 for 800; set CUTOFF 300; turn SOUND 1"
```

- `twin.json` is the panel: every control with its real place and size (measure a photo from above), its label, its kind, the screen, the files of your code. `row` repeats a control.
- `twin.h` has five functions between your engine and the panel. The same thin layer, written a second time, is what runs on the real device. **The engine in between knows neither.**
- `hand`, `let`, `play`, `versus`, `hear`, `judge`, `check`, `film` and `page` all work with it. `check twin` tries every control and all of them at once.
- C and C++, whole numbers or floats. An engine that somebody opened (Plaits, a drum model) usually compiles as it is: `flags` takes include paths.
- A pad that feels: let `twin_midi` play it, then `midi 90 24 70` in the steps has a velocity (note and force in hexadecimal). `keys` always presses with the same one.
- Keep three things apart in the folder: `engine/` (sound, game, picture; what both share), `twin/`, `device/` (the thin layer for the real one, with its build). The thin layer can be tried here too: compile it, and run it against a
  small stand-in for the functions the host gives it. Most first-time failures sit there.
- Make it honest: the same sample rate, screen size and colours as the real one, and your screen no quicker than its screen.

**What a twin cannot tell** is whether the real processor keeps up. Count it: cycles per second divided by the sample rate is what one sample may cost, everything together. Keep half of it
free, avoid `sin`, `pow` and divisions per sample, use tables. If the SDK has a simulator or a cycle counter, use it. Say plainly that the rest shows on the device.

## 4. Port and kit

`synth.h`, `voices.h`, `drums.h`, `music.h`, `samples.h` are plain C for 44.1 kHz in whole numbers and run anywhere (another rate: `note_inc`, `hz_inc`, `ms_rate`, `tan_note` and the
lengths of the delays change). `paint.h` draws into a 16-bit picture. `art.py` and `sound.py` work for every device; `image.py` writes FM-1 colours. Build with the maker's
toolchain, exactly as its documents or the base say, and check the size against what fits.

When you bring an **existing firmware** to another device, list what the player can do in the original, decide what this device's hands do well, and design the controls anew.

## 5. Onto the real one

Only with a clear yes, only the way the maker or the base documents, with the way back at hand. The first time something harmless: a tone and a light. Then ask what they feel.

## SMK-37 (Pro, Elite, MKE-P37)

The same chip and the same base as the FM-1, in a 37-key keyboard: velocity, 16 colour pads, 4 faders, 2 wheels, 8 knobs. Take the
unchanged [Dinghy](https://github.com/zvenson/dinghy): `./build.sh --board smk37`, docs/SMK37.md and the SMK part of docs/API.md. The kit's headers for sound, music and drawing work as they
are. `panel.h` is made for the FM-1's 27 keys: use the pads' colours (`padled_set`), the velocity (`fm1_in.key_vel`), the faders and wheels, because on this keyboard they are the instrument.
A firmware for both devices needs its own thoughts about each. The test tool runs its `.fwsc` too, `check` is made for the FM-1's panel.
