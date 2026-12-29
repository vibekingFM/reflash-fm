---
name: synth-firmware
description: Design and build firmware that turns a small hardware synth into a new instrument, starting with the M-VAVE FM-1 (also SMK-37, and a path for other devices). Leads the conversation, turns even a vague wish into a playable idea, builds it with a tested sound, music, drawing and controls kit, and plays, looks at and listens to the result on an emulated device before anyone gets it. Also improves and remixes existing firmware. Use it whenever someone wants to make, vibe-code, change, fix, improve, restyle, remix or port something for the FM-1, M-VAVE, Felucca, Dinghy, SLOOP, SMK-37, a .fwsc file or another hackable synth, groovebox or MIDI box, even if they only say "make my synth do something cool", and right after this skill has been installed.
license: CC0-1.0
---

# Synth firmware

Someone owns a small synth and wants it to become something else. They may not know what an oscillator is, and their
whole wish may be "something cool". At the end they hold an instrument that they cannot put down. Getting there from a
bad description is your job, not theirs.

Three things decide whether it is good, in this order:

1. **How it plays.** The first key, right after switching on, sounds good. Every control answers at once and does what
   its place and its label promise. A stranger makes music within ten seconds, and finds something new after an hour.
2. **How it sounds.** Full, balanced, alive, never harsh by accident. Every preset earns its place.
3. **How it looks.** One picture with an idea of its own, readable from an arm's length, that shows what is being heard.

A long list of features is none of these. When in doubt, build less and finish it.

All paths here are relative to this skill's own folder. A project made with `new.py` carries its own copy of the test tool.

## The way

**1. Talk.** You ask, they answer. If the skill was only just installed, or the wish is one sentence, start asking now,
in their language: read [references/talk.md](references/talk.md) first. Two to four short questions, then you pitch one
concrete instrument and build after their yes. If they say "just do something" or cannot be asked, decide yourself, say
in three sentences what it will be, and build that.

**2. Decide.** Before any code, write `CONCEPT.md` in the project, half a page:
  - the one sentence that makes someone want to try it
  - the first ten seconds: what they press, what they hear, what they see
  - a job for every control (the table in [references/instrument.md](references/instrument.md))
  - the world it lives in: place, light, material, typeface, three to five colours
  - what you leave out

  If the wish leaves much open, run `node scripts/spark.mjs` for a few unlikely starting points. Without that, the same
  dark screen with neon lines and the same minor pentatonic pad come out every time, because they are the first idea of
  every AI. Yours should be recognisable from across the room.

**3. Set up.** `python3 scripts/new.py "Name" FOLDER --colour "#RRGGBB"` makes a complete project under its own name that
builds in two seconds. What it needs on which computer: [references/setup.md](references/setup.md). For an existing
firmware or another device see the table below.

**4. Build, in this order:** the sound and what the keys do, then all controls, then the picture. Read
[devices/fm-1.md](devices/fm-1.md) (the machine and its limits), [references/sound.md](references/sound.md) before the
sound and [references/screen.md](references/screen.md) before the picture. After each part, play it:

```sh
./build.sh && node tools/fm1/fm1.mjs play . "keys C4 for 900; wait 800; keys C4 E4 G4 for 1500; tap PLAY; wait 4000"
```

  It answers with numbers per note, `sheet.png` (the screen after every step; with `shot name` in it only those) and `sound.png` (the sound as a picture).
  **Open both images.** You cannot hear, but you can see silence, clicks, mud and harshness once you know what to look for.

**5. Loop until it is good.** `node tools/fm1/fm1.mjs check .` presses and turns everything the way a curious stranger
would and says what is dead, silent, stuck, too loud or too slow. That is the floor, not the goal. Then go through
[references/check.md](references/check.md), change what is weakest, and go round again. Expect at least three rounds;
the first version that works is never the good one.

**6. Hand over something they can play.** `node tools/fm1/fm1.mjs page .` writes `preview/play.html`: the whole synth in one
file, with sound, on a computer or a phone, every control explained. That file is what you give them (open it for them, send
it, or publish it as a page if you can), with one sentence on what to press first. Then ask what feels wrong and go on from
there. Do the same after every later change: they judge by playing, not by reading. Installing, releasing and publishing:
[references/publish.md](references/publish.md).

| They want | Read |
| --- | --- |
| something new for the FM-1 | the way above |
| their own or another firmware **improved** | [references/improve.md](references/improve.md) |
| an existing firmware **remixed** into something of their own | [references/improve.md](references/improve.md), the part about remixing |
| firmware for the **SMK-37** or **another synth** | [devices/other.md](devices/other.md) |

## What must never happen

- **Nothing goes onto a device without the owner's clear yes in this conversation.** Until then everything runs on the
  emulated one. Before the first install they need a data cable, the way back and the rescue key: references/publish.md.
- Never touch the bootloader, the flash layout or the update code, and never switch off a check of the build. That part
  is why every FM-1 can be brought back. If the build complains, change your code.
- Do not say it works because it compiles. Say what you played, saw and measured, and what only the real device can
  show (loudness in the hand, the feel of the knobs, the last bit of processor room).
- Other people's work stays theirs: keep licenses and copyright lines, name the makers, use no samples, fonts, logos or
  characters you have no right to.
- When you ask them for a decision, ask about the instrument, never about the technique. They want to know what it does
  when they press the red one, not which filter it is.
