# Other devices

## SMK-37 (Pro, Elite, MKE-P37)

The same chip and the same base, in a 37-key keyboard: velocity, 16 colour pads, 4 faders, 2 wheels, 8 knobs. Take the
unchanged [Dinghy](https://github.com/zvenson/dinghy): `./build.sh --board smk37`, docs/SMK37.md and the SMK part of
docs/API.md. The kit's headers for sound, drums, music and drawing work as they are. `panel.h` handles the FM-1's 27 keys and
its lights: use the pads' colours (`padled_set`), the velocity (`fm1_in.key_vel`), the faders and wheels, because on this
keyboard they are the instrument. A firmware for both devices needs its own thoughts about each: do not squeeze one into
the other. The test tool runs its `.fwsc` too, but `check` is made for the FM-1's panel.

## Another synth, groovebox or MIDI box

What makes an instrument good (talk.md, instrument.md, sound.md, screen.md, check.md) does not depend on the device. The
machine does. Find out in this order, and write it down as `devices/<name>.md` in the same form as fm-1.md:

1. **Is there a way back?** How is the original firmware restored when yours does not start? Without a tested answer from
   somebody who did it, stop here and tell the owner. A dead synth is worse than no firmware.
2. **Is there a way in?** An official SDK, an open firmware, an update format somebody has worked out. Look on GitHub, in the
   maker's downloads and in the device's community. Start from a base that already plays a tone and can be updated, never from
   zero. Respect the licenses, do not publish the maker's own code or keys.
3. **What can it do?** Processor, whole numbers or floating point, memory, sample rate and block size, screen and how long a
   picture takes, every control with its label and place, what answers to velocity or pressure, lights, connections, what
   survives switching off.
4. **How do you test without it?** An emulator, a simulator, or a host build: compile the sound code for your computer with a
   thin layer that feeds keys and writes WAV and images. `scripts/lib/sound.mjs` and `picture.mjs` turn those into the same
   numbers and pictures. Build this first; without eyes and ears you are guessing.
5. **Move the kit.** `synth.h`, `voices.h`, `drums.h`, `music.h` are plain C for 44.1 kHz with whole numbers and run anywhere (at another
   sample rate: `note_inc`, `hz_inc`, `ms_rate`, `tan_note` and the lengths of the delays change). `paint.h` draws into a 16-bit
   picture: give it one in the new size and your own function that sends it. `panel.h` is a pattern to copy, not code to keep.

Then the way in SKILL.md is the same: talk, concept, sound, controls, picture, loop.

When you bring an **existing firmware** to another device, do not copy its panel. List what the player can do in the
original, decide what this device's hands can do well, and design the controls anew. Fewer functions that feel at home
beat all of them behind key combinations.
