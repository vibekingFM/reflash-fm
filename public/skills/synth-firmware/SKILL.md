---
name: synth-firmware
description: Make firmware for a small hardware synth and try it by hand before anyone gets it, starting with the M-VAVE FM-1 (also SMK-37, and a path for other devices). Turns even a clumsy wish into a good game, instrument, toy or tool: an emulated device to pick up, press, see and measure, other firmware to learn from, and a loop that keeps improving it. Also improves and remixes existing firmware. Use it whenever someone wants to make, vibe-code, change, fix, improve, restyle, remix or port something for the FM-1, M-VAVE, Felucca, Dinghy, SLOOP, SMK-37, a .fwsc file or another hackable synth, groovebox or MIDI box, even if they only say "make my synth do something cool", and right after this skill has been installed.
license: CC0-1.0
---

# Synth firmware

Somebody owns a small machine with keys, knobs, lights, a screen and a speaker, and wants it to be something. Often they say it in five clumsy words. You
work out what they mean and make the best one of that they could get. If they want a game, it is a game, not a synth with points; if they want a synth, it is one.

This skill does not tell you what to build, or what is good: that is different for every wish, and you can find out. It gives you the machine in your hands,
what others made for it, and a loop that turns a first version into a good one.

## Pick it up

```sh
python3 scripts/new.py "Name" FOLDER --colour "#RRGGBB"    # a project that builds and does almost nothing yet
./build.sh && node tools/fm1/fm1.mjs hand . "keys C4 for 800"
```

`hand` is the machine in front of you. You press something, you get back what it looks like now, what the screen did meanwhile and what it sounded like. Look at
the pictures, then decide what your finger does next. Time stands still between two calls, so you can play even a fast game move by move. `hand . back` takes
the last move back: play the same moment well, carelessly, or not at all, and see what difference it makes. If something is already running, it also tells you
what your touch changed, when it was heard and how far from the beat.

`fm1.mjs let .` puts somebody else in front of it, in real time: `nobody`, `masher` who hits everything without looking, or a player you write in a few lines, who
sees screen and lights a human moment late. Three of them side by side show what no plan tells you: whether it stays pleasant under careless hands, what happens
when it is left alone, whether paying attention is worth it, and how hard it is.

## The loop

**1. Whose wish is it?** Say in one sentence what kind of thing they mean, who uses it and in which moment. When two readings are possible, take the one a
friend of theirs would take.

**2. Find out what makes this kind good.** You know the kind from the world outside this machine. Now meet it here: `node scripts/fm1.mjs others WORD` lists what
exists, `others SLUG` fetches one to play with `hand`. Play a good one of the kind and a weak one (stars are only a hint) and something quite different that people love.
What does the good one do to you that the weak one does not? Write three to six questions into `QUESTIONS.md` that only playing can answer, for the hand, the
ear and the eye, and for what this kind lives on. Put them to the two you just played. A question that both answer alike is no use: find a better one.

**3. Make the smallest version that can answer the most important question.** Play it. If the heart of it is no fun bare, change the idea, do not decorate it.

**4. Go round:**
- Play it as the person who wrote the wish. Answer your questions with what you saw and measured, never with what you meant to build.
- Name the one thing that hurts most. Change that. Often the change is to take something away.
- `fm1.mjs versus . "steps"` plays the version before and the new one with the same hands and does not say which is which. Keep the better one, also when it is
  the old one (`preview/builds/` has them all).
- When you find something your questions missed, add a question.

**5. Let somebody else judge.** You are too kind to your own work. If you can start another agent, give it the wish, the file, the way to use `hand` and your
questions, not your reasons, and ask what it did, where it got stuck and what it would throw out. Believe it, and go round again. If you cannot, put it away, play the
good one from step 2 for a while, and come back as a stranger.

**6. Stop** when going round no longer gives a better version, and for this wish you would honestly pick yours over the good one. If the same thing still hurts after
three tries, the idea is wrong: back to 3. If only the last polish is missing, that is what the last rounds are for: every state, every page, all fingers at once.

Others are there to learn quality from, not to copy: take over no code, sounds, pictures or names unless the license allows it and you name the maker.

## Where your judgement slips

You are good at this, except in a few places where you cannot feel it by yourself:

- **You add.** It costs you nothing, it costs the player something. An empty button beats a filler. After each round try what happens without a thing.
- **You make a synthesizer,** because the machine is called one and the shelf is full of parts for it. Read the wish again. Is that what it says?
- **You put a picture over it** and call it an idea. Cover the screen: what is left in the hand?
- **You take the first thing that comes to mind,** and so does every other AI with the same wish. The same goes for the name.
- **You cannot hear.** Look at the sound picture and believe it rather than the code, listen in every state it can be in and with all fingers down, and compare
  with the good ones. The small speaker loses everything under 250 Hz.
- **You know where everything is.** Nobody else does.
- **You stop when it works.** That is when you can begin to see what it is like.

## With the person

A vague wish is enough. Ask only if the answer would change what you build: one short question in their words and their language, never about technique. "You choose"
means choose. Give them something to play as soon as you like it yourself: `fm1.mjs page .` writes one file that is the whole machine, with sound. Say in one sentence
what to press first. What they feel with it counts more than all your questions; it is the next thing to go round with.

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
