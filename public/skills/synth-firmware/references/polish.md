# Polishing

The first version that works is a sketch. What people call "well made" is the sixth look at it. This is a loop with a beginning,
a rule for every round and an end that somebody else decides.

## A round

```sh
./build.sh && node tools/fm1/fm1.mjs look . --note "what I changed and why"
```

It plays the views in `look.txt` (written the first time), each from the moment of waking up, so that two rounds can be laid side by
side, and writes `look/NN/`. **Before the first round, put your own views in:** the moments of CONCEPT.md as steps, every page, the
trick, the busiest moment, the reward.

1. **Open every picture.** `afar.png`: is there one clear thing, or porridge? `views.png`: at full size, what is cut off, touching,
   unreadable, empty, off centre? `motion.png`: does the picture answer within the first frame, does anything jump? `change.png`: is
   it better than before, or only different? `sound.png` and the lines "Hear": what would tire an ear?
2. **Write down the three weakest points**, most painful first, in this order when in doubt: hands, sound, picture. Say it as somebody
   who feels it: "I turn the second knob and nothing happens for a bar", not "improve knob 2".
3. **Take away before you add.** Would it be better without this thing? Then the round is already done.
4. Fix all three. Play the same views again. A point is only solved when the new picture or number shows it.
5. If it got worse, go back: `look/NN/src` holds the sources of each round.

What the rounds usually find: **1 and 2** the hands (a dead moment, a knob with a useless half, a page that nobody finds out of).
**3 and 4** the sound (thin on a small speaker, everything equally loud, no change after eight bars, presets that are twins). **5 and
6** the picture (hierarchy, type, one colour too many, movement that does not come from the sound) and the words on the panel.

## The fresh player

You know what it is meant to be, so you no longer see what it is. From round four on, and always at the end, somebody who does not
know has to play it. If you can start another agent, a new one each time, with nothing but this:

> You found this instrument on a table. Firmware: FILE.fwsc. Test tool: `node tools/fm1/fm1.mjs` (without arguments it explains itself).
> Do not read the project's sources or notes. Play it for as long as you like: switch it on, press things, turn things, PLAY, every button;
> open the pictures. First write what you think it is and what you wanted to do with it. Then answer: what confused you, what bored you,
> what sounded or looked cheap? At most five points, the worst first, each with the steps that show it. Then one thing that must stay as it
> is. If you find nothing worth changing, say "clean", but only if you would keep it on your own device.

Only afterwards compare with CONCEPT.md: if its guess of what this is differs from yours, that is the first point. Write the answer down:
`fm1.mjs look . --fresh "clean"` or `--fresh "the points"`, fix them, look again. If you cannot start one, take a break from the code, play the
stranger's takes in check.md in an order you have not used, judge only the pictures and numbers, and say in the handover that no second
pair of eyes has seen it. `check` keeps saying so too: that is a remark, not a fault, and no reason to stop earlier than six rounds.

## When it is finished

**At least six rounds, and only when a fresh player says "clean" twice in a row.** `check` counts them. A finding that you do not share
needs a reason in `look/LOG.md`, not silence. If a round solves nothing or the same point comes back a third time, the idea behind it is
wrong: change the idea, not the numbers. If the person wants to have it now, give it to them now, say which round it is, and go on after they have played.

It is never finished by adding.
