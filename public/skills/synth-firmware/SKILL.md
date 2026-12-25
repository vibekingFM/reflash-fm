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

A long list of features is none of these. When in doubt, build less and finish it. And the first idea is everybody's first idea: yours
should be recognisable from across the room and in the first two seconds of its sound.

All paths here are relative to this skill's own folder. A project made with `new.py` carries its own copy of the test tool.

## The way

**1. Talk.** You ask, they answer. If the skill was only just installed, or the wish is one sentence, start asking now,
in their language: read [references/talk.md](references/talk.md) first. Two to four short questions, then you pitch one
concrete instrument and build after their yes. If they say "just do something" or cannot be asked, decide yourself, say
in three sentences what it will be, and build that.

**2. Think it through to the end, before any code and before the pitch.** Read [references/directions.md](references/directions.md):
name the obvious answer, then find four directions that differ in what the hand does (`node scripts/spark.mjs` for grit), write the
first minute of each, be hard on them, and let the script draw among those that are left (`spark.mjs --of N`): your favourite is every AI's favourite. After their yes it goes into `CONCEPT.md` (step 3 puts an empty one into the project; fill
in all of it before the first line of code, `check` looks): the sentence, the directions that lost, the first minute, a job for every control ([references/instrument.md](references/instrument.md)), what changes over time, two or three
tricks from expensive machines ([references/tricks.md](references/tricks.md)), the world it lives in, what you leave out.

**3. Set up.** `python3 scripts/new.py "Name" FOLDER --colour "#RRGGBB"` makes a complete project under its own name that
builds in two seconds. What it needs on which computer: [references/setup.md](references/setup.md). For an existing
firmware or another device see the table below.

**4. Build, in this order:** the first minute with plain sounds (is it fun in the hand? if not, back to 2), then the sound, then all
controls and the tricks, then the picture. Read [devices/fm-1.md](devices/fm-1.md) (the machine and its limits) at the start,
[references/sound.md](references/sound.md) before the sound and [references/screen.md](references/screen.md) before the picture. After each part, play it:

```sh
./build.sh && node tools/fm1/fm1.mjs play . "keys C4 for 900; wait 800; keys C4 E4 G4 for 1500; tap PLAY; wait 4000"
```

It answers with numbers per note, what an ear would complain about ("Hear"), `sheet.png` (the screen after every step; with `shot name`
in it only those) and `sound.png` (the sound as a picture). **Open both images.** You cannot hear, but you can see silence, clicks, mud
and harshness once you know what to look for.

**5. Polish in rounds until somebody else finds nothing more.** `node tools/fm1/fm1.mjs check .` presses and turns everything the way a
curious stranger would and says what is dead, silent, stuck, too loud or too slow. That is the floor. Then `fm1.mjs look .`: the same views
every round, before and after, three weakest points, fix, again. At least six rounds, and the end only when a fresh player who knows
nothing about it says "clean" twice in a row: [references/polish.md](references/polish.md). What to ask, and the list for the end:
[references/check.md](references/check.md). The first version that works is never the good one.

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
