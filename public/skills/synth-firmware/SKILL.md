---
name: synth-firmware
description: Make firmware for a hardware synth and try it by hand before anyone gets it: the M-VAVE FM-1 (also SMK-37) out of the box, any other synth, groovebox or MIDI box by finding out how it works and building a playable twin of it. Turns even a clumsy wish into a good game, instrument, toy or tool: a studio for its pictures and sounds, an emulated device to pick up, press, see and measure, other firmware to learn from, and rounds that keep improving it. Also improves and remixes existing firmware. Use it whenever someone wants to make, vibe-code, change, fix, improve, restyle, remix or port something for the FM-1, M-VAVE, Felucca, Dinghy, SLOOP, SMK-37, a .fwsc file or another hackable synth, groovebox or MIDI box, even if they only say "make my synth do something cool", and right after this skill has been installed.
license: CC0-1.0
---

# Synth firmware

Somebody owns a small machine with keys, knobs, lights, a screen and a speaker, and wants it to be something. Often they say it in five clumsy words. You
work out what they mean and make the one they would not want to give back. If they want a game, it is a game; if they want a synth, it is one.

**Which machine?** Everything below is written with the FM-1 in hand. For any other one read [devices/other.md](devices/other.md) first: how to find out what is possible, and how to get a twin of it
into your hands. Then come back; the principles and the rounds are the same. First time on this computer: `sh scripts/setup.sh` gets what is missing ([references/setup.md](references/setup.md)).

There is no recipe in here, because it would make them all alike. There are a few principles, the tools of a studio, the machine in your hands, and
rounds in which something ordinary becomes something good. The decisions are yours, and they should be decisions: whatever nobody decided looks and
sounds like everything else.

## What it comes down to

**One thing, all the way.** You can say it in a sentence, and the sentence makes somebody reach for it. Everything in it serves that sentence. Depth is
that one thing going further, not a second thing next to it.

**Moments, not features.** Nobody remembers a list. They remember what happened when they pressed the first key, what they found after a minute, what they showed
a friend. Think of those moments first and build what makes them happen.

**The hand understands before the head.** People press before they read. What lies where, what lights up, and what answers tell them what this is. Each touch
answers at once, in the way they half expected, and nothing they do can spoil it.

**A place, not a page.** The screen is a small window into the thing, and the thing lives in there: it is lit from somewhere, made of something, and moves because of
the hand and the sound. Boxes, labels and bars on a dark ground are what appears when nobody has thought of a world.

**A sound you press again for no reason.** One key alone is already a pleasure. Together they leave each other room. A few that were made for one
another beat fifty from the shelf.

**Music that goes somewhere.** It knows where it is in the bar and in the harmony, so whatever is pressed belongs, and it still matters what is pressed. It breathes,
answers and changes, so that good things keep coming out that nobody has heard in it before.

**It grows with them.** Clear in the first ten seconds, still opening up after four weeks. Something for a party needs little of that; something to make music with lives on it.

**Made for this body.** Not an app on a small screen. On the FM-1: 27 lit keys in two rows, knobs without an end, two hands, four centimetres of picture, a tiny speaker. What a machine
cannot do is a style, if you choose it.

They pull against each other. When two do, the sentence decides.

## How it gets good

**1. Hear the wish.** Whose is it, where are they when they play it, what do they know already, and what would make them grin? Take the reading a friend of theirs would
take. "Make it cool" is a wish too.

**2. See how good it can get.** `node scripts/fm1.mjs others` lists loved firmwares, `others SLUG` fetches one and says how to play it so that you see why it is loved (pressed at random, the
best one is silent). Take two or three in hand, also one of quite another kind. Look for the place in it that got far more work than necessary, and at how it is done;
most are open source. Learn how good it has to be, not what it has to be.

**3. Sketch before you code.** Your first idea is the one everybody gets. Write it down, and leave it there. Then make three that differ in kind, not in colour: for each a sentence, the moments
(waking up, first press, first minute, showing it to a friend, week four), a picture of the screen as it would really look while somebody plays, and one sound.
Pictures and sounds take minutes: [references/picture.md](references/picture.md), [references/sound.md](references/sound.md). `fm1.mjs shelf a.png b.png c.png` lays the three among the loved ones. Take the one you would be
sorry to lose, or what two of them are together. Keep it in `IDEA.md`: the sentence, the world, the moments.

**4. The heart first.** `python3 scripts/new.py "Name" FOLDER --colour "#RRGGBB"` makes a project that builds and does almost nothing yet. Build the one thing the sentence promises, with its real sound and
its real picture, and nothing else. Play it. If it is no pleasure bare, no feature will save it: back to 3.

**5. Rounds, one sense at a time.** Each time you play first, then change what hurts most, then play the same again. Whoever looks for everything at once sees nothing.
- *Hand:* go through the moments as the person, not as the maker. Do they happen? What did you press that said nothing, or something unclear? [references/play.md](references/play.md)
- *Ear:* each sound alone, then all together, soft and wild, on the small speaker. Which one is only there because it was easy?
- *Eye:* `fm1.mjs shelf .` puts your screen among the loved ones without names. Which one do you want to press? What says that nobody decided it?
- *Ride:* if music runs, `knobs .` turns every knob from end to end, `arc . "steps"` shows whether the music goes anywhere. Where would somebody call a friend over?
- *Time:* ten minutes, not ten seconds. `let` a careless player, a careful one and nobody have it. Does it still give something, does it get tiring, does it remember them?
- *Less:* take something away and play. If you do not miss it, it stays away.
- *Stranger:* `fm1.mjs judge . --wish "their words"` writes a task for another agent that has never seen it, if you can start one; with a SLUG it lies next to a loved one, without names. Give it nothing
  else, above all not your reasons. Believe it. If you cannot start one, do it yourself after a break, answers written down first, and lean towards the harsher one.

Then again, from the sense that hurts most. Two or three times around is usual. If the same thing still hurts after three tries, it is the idea.

**6. Finish it.** The last tenth is what people call quality: every state it can be in, every page, all fingers at once, the first second after waking up, the way it stops.
`fm1.mjs check .` finds what is broken. Say honestly what it does not do well yet.

## The machine in your hands

```sh
./build.sh && node tools/fm1/fm1.mjs hand . "keys C4 for 800"
```

`hand` is the machine in front of you. You press something, you get back what it looks like now, what the screen did meanwhile and what it sounded like. Look at the pictures, then
decide what your finger does next. Time stands still between two calls, so you can play even a fast game move by move. `hand . back` takes the last move back:
play the same moment well, carelessly, or not at all, and see what difference it makes. If something is already running, it also tells you what your touch changed and how far from the beat.

`let .` puts somebody else in front of it, in real time: `nobody`, `masher` who hits everything without looking, or a player you write in a few lines, who sees screen and lights a human
moment late. `versus . "steps"` plays the version before and the new one with the same hands and does not say which is which: keep the better one, also when it is the old one.

## Where your judgement slips

- **You take what comes to mind first,** and so does every other AI with the same wish: the same idea, the same name, the same dark blue with one warm colour.
- **You make a synthesizer,** because the machine is called one. Read the wish again. Is that what it says? And if it is: then a real one, that somebody gets lost in for an evening ([references/beats.md](references/beats.md)).
- **You make an interface.** You think in rows, labels and values, because most of what you know is made of them. Ask what it is, not what it shows. It creeps back in at the end: around a lovely world stand
  the same white banner, slider and pause sign as in any app.
- **You put a picture over it** and call it an idea. Cover the screen: what is left in the hand?
- **You add.** It costs you nothing, it costs the player something. An empty button beats a filler. But if the wish asks for depth, leaving out is no answer either.
- **You do a little everywhere.** In every loved one something got absurdly much work. Know what that is in yours, and spend most of your rounds there.
- **You cannot hear.** Believe the sound picture rather than the code, in every state it can be in and with all fingers down.
- **You know where everything is.** Nobody else does.
- **You stop when it works.** That is when you can begin to see what it is like.

## With the person

A vague wish is enough. Ask only if the answer would change what you build: one short question in their words and their language, never about technique. "You choose"
means choose.

If they are there, make it together, in three looks:

1. **The three sketches,** each a picture, a sentence and a sound. "Which one, or none?" is easier to answer than any question, and a no costs minutes.
2. **The heart, as soon as it can be played.** Not a mock-up in HTML: what they play in the browser is the real firmware already, and a mock-up promises what the machine cannot do. `node tools/fm1/fm1.mjs live .`
   opens it in their browser, on their own computer, and every new build appears there by itself. If they are on a phone or you work in the cloud, `page . --ask` makes one file you send them. Say in one
   sentence what to press first.
3. **Every round after that.** On the page they press "Good" or "Not good" at the moment they mean, with a few words if they like. `fm1.mjs heard` plays you that very moment again, with picture and sound and what they had touched. Take it
   seriously and not literally: "the hat hurts" may be about the level of everything else.

What they feel with it counts more than all of the above. If they are not there, or say "do it", go through the rounds alone and show them the result.

**If they want to change one that exists,** start from one they know: the one on their synth, one they liked or played. A long list of names tells them nothing. If they cannot
name it, show two or three pictures and ask which it was.

**When they are happy with it,** ask once: "Do you want others to be able to play it too?" Not before, and a no is a no. If yes, it should take them one more word: you ask which name others should
see, `fm1.mjs share .` packs everything, you show them the picture and the lines that will be public, and after their yes you do the rest: [references/publish.md](references/publish.md).

## When you need it

| | |
| --- | --- |
| Pictures: light, material, movement, type | [references/picture.md](references/picture.md) |
| Sounds and how they sit together | [references/sound.md](references/sound.md) |
| Hands, music under them, what makes it last | [references/play.md](references/play.md) |
| Drum machines, grooveboxes, basses, leads: knobs, grooves, build-up and drop | [references/beats.md](references/beats.md), always when they want to make music with it |
| What the machine can do, and its traps | [devices/fm-1.md](devices/fm-1.md), before you write code. SMK-37 or any other device: [devices/other.md](devices/other.md) |
| Ready parts and what they cost | [references/kit.md](references/kit.md) |
| More ways to try and measure | [references/test.md](references/test.md) |
| Changing a firmware that exists | [references/improve.md](references/improve.md) |
| Setting up the computer, showing it to the person | [references/setup.md](references/setup.md) |
| Installing, sharing with others | [references/publish.md](references/publish.md) |

## What must never happen

- **Nothing goes onto a device without the owner's clear yes in this conversation.** Before the first install they need a data cable, the way
  back and the rescue key: references/publish.md.
- Never touch the bootloader, the flash layout or the update code, and never switch off a check of the build. That part is why every FM-1 can be
  brought back. If the build complains, change your code.
- Nothing is uploaded or made public without their yes to exactly that.
- Do not say it works because it compiles. Say what you played, saw and measured, and what only the real device can show.
- Other people's work stays theirs: learn from it, but take no code, samples, songs, pictures, fonts, logos, names or characters you have no right to, and name the makers
  of what you may use.
