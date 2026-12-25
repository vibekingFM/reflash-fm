---
name: synth-firmware
description: Make firmware for a small hardware synth and try it by hand before anyone gets it, starting with the M-VAVE FM-1 (also SMK-37, and a path for other devices). Gives you an emulated device to pick up, press, see and measure, the facts about the machine, and tested parts. Also improves and remixes existing firmware. Use it whenever someone wants to make, vibe-code, change, fix, improve, restyle, remix or port something for the FM-1, M-VAVE, Felucca, Dinghy, SLOOP, SMK-37, a .fwsc file or another hackable synth, groovebox or MIDI box, even if they only say "make my synth do something cool", and right after this skill has been installed.
license: CC0-1.0
---

# Synth firmware

Somebody owns a small machine with keys, knobs, lights, a screen and a speaker, and wants it to be something. What it becomes, and whether it is
good, you judge yourself. This skill has no recipes. It puts the machine into your hands so that you can find out.

## Pick it up

```sh
python3 scripts/new.py "Name" FOLDER --colour "#RRGGBB"    # a project that builds and does almost nothing yet
./build.sh && node tools/fm1/fm1.mjs hand . "keys C4 for 800"
```

`hand` is the machine in front of you. You press something, you get back what it looks like now, what happened on the screen meanwhile and what it
sounded like. It stays switched on and remembers everything until you say `hand . off` or build again. So do what anybody does with a new thing: press, look, get curious, press
the next one. Do not write down the whole take beforehand; let what you see decide what your finger does next.

Do it early, with the first version that makes a sound, and after every change. You know what people enjoy, what is beautiful and what is
annoying. Use that on what is in front of you, not on your plan. When something is not right you will notice it here, and you will know what to do.

Then put it down and pick it up again as somebody else: as the person who wrote the wish and knows nothing about what you built. If you can
start another agent, hand it the file and nothing else, and ask what it did, what it liked and where it stopped.

When something is already running, a loop or a groove, `hand` also plays the same moment without you and tells you what your finger changed, when it
was heard, and how far from the beat. So you can feel for yourself whether you are playing along or only pressing beside it.

## Know what good feels like

Hundreds of firmwares exist for this machine. `node scripts/fm1.mjs others` lists them, `others jam` or `others drum` those with that word,
`others SLUG` fetches one so that you can pick it up with `hand` like your own. Before you build, play two or three that are near the wish and one that is
nothing like it. Play them, do not read about them: what makes you press again, what makes you put it down?

Learn from that what quality is on this machine, how full and clear it can sound, how quickly it answers. Do not learn what to make: that one exists already.
Take over no code, sounds, pictures or names unless the license allows it and you name the maker.

When yours is done, play it right after the best of them. If you would rather go back to the other one, you know what is missing.

## Where your judgement slips

You are good at this, except in a few places where you cannot feel it by yourself:

- **You add.** It costs you nothing, it costs the player something. Empty buttons are fine. After each round try what happens without a thing.
- **You make a synthesizer,** because the machine is called one and the shelf is full of parts for it. Read the wish again. Is that what it says?
- **You put a picture over it** and call it an idea. Cover the screen: what is left in the hand?
- **You take the first thing that comes to mind,** and so does every other AI with the same wish.
- **You cannot hear.** Look at the sound picture and believe it rather than the code, listen in every state it can be in and with all fingers down, and compare
  with the good ones. The small speaker loses everything under 250 Hz.
- **You know where everything is.** Nobody else does.
- **You stop when it works.** That is when you can begin to see what it is like.

## With the person

A vague wish is enough. Ask only if the answer would change what you build: one short question in their words, never about technique. "You choose"
means choose. Give them something to play as soon as you like it yourself: `fm1.mjs page .` writes one file that is the whole machine, with sound.
Say in one sentence what to press first. What they feel with it counts more than anything you measured.

## When you need it

| | |
| --- | --- |
| What the machine can do, and its traps | [devices/fm-1.md](devices/fm-1.md), before you write code. SMK-37 or another device: [devices/other.md](devices/other.md) |
| More ways to try and measure | [references/test.md](references/test.md) |
| Ready parts for sound, music, touch and drawing | [references/kit.md](references/kit.md) |
| Changing a firmware that exists | [references/improve.md](references/improve.md) |
| What the computer needs | [references/setup.md](references/setup.md) |
| Installing, releasing | [references/publish.md](references/publish.md) |

## What must never happen

- **Nothing goes onto a device without the owner's clear yes in this conversation.** Before the first install they need a data cable, the way
  back and the rescue key: references/publish.md.
- Never touch the bootloader, the flash layout or the update code, and never switch off a check of the build. That part is why every FM-1 can be
  brought back. If the build complains, change your code.
- Do not say it works because it compiles. Say what you played, saw and measured, and what only the real device can show.
- Other people's work stays theirs: keep licenses and copyright lines, name the makers, use no samples, songs, fonts, logos or characters you have
  no right to.
