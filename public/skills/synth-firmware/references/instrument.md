# How it plays

An instrument is good when the hand gets an answer and wants to know what comes next. Everything here serves that.

## The first ten seconds

Nobody reads a manual. They switch it on, press a key, turn a knob, press PLAY. Therefore:

- **Any key sounds good at once**, with the settings it wakes up with. No arming, no empty pattern, no menu first.
- **PLAY starts something worth hearing**, not a metronome on an empty grid. If the instrument has patterns, it wakes up
  with a finished one; clearing it is one gesture away.
- **The four knobs change what is sounding now**, and you hear it within the first few clicks. A knob whose effect needs
  a second key or a lucky moment feels broken.
- **The picture answers every touch**, even those that change nothing audible yet.

## A job for every control

Go through all of them and decide. People believe what is printed on a button, so use the meaning that is there, or a
picture of it: ENV may be "shape", LFO "movement", but LFO as "delete" is a trap. A control without a job is worse than
a small job: the hand presses it, nothing happens, and trust is gone.

| Control | What the hand expects | Good jobs |
| --- | --- | --- |
| 27 keys F3..G5 | sound, now | notes, chords, drums, characters, scenes. 16 white keys = 16 steps or 16 places in a scale; the 11 black ones can be something else (accents, fills, mutes, variations: `KEY_SPECIAL` in panel.h). Even those answer with a sound of their own while nothing plays |
| KNOB 1 to 4 | the four things you hear most | the same four roles on every page, for example colour, movement, length, space. Left = less, right = more, always |
| PRESETS | another sound | sounds, kits, scenes, songs: each one a complete, good state |
| ALGORITHM | the same music by another hand | the engine, the pattern, the behaviour, the scale |
| SELECT | the one big choice | tempo, root note, or what the knobs apply to |
| MASTER | volume | is done by the base; leave it |
| PLAY / REC | start and stop / keep what I play | REC: play along, it lands in time, plays round and round. A second REC adds or ends it |
| SEQ, ARP | steps, broken chords | a step page on the white keys; an arpeggio with good patterns |
| ENV, LFO, FX | shape, movement, space | a page each, or: hold FX and the keys become live effects (stutter, filter fall, echo throw) |
| SEL, EDIT | choose, change | which part the knobs work on; the step or voice under the finger |
| OCT- OCT+ | lower, higher | octave of the keys; both together: back to the middle |
| SAVE | keep this | hold: store it (say so on the screen). Tap: show what is kept |
| HOME | back to where I can play | from everywhere, always |
| GLO | settings | MIDI channel, clock, tuning: things you touch once |

If one of them truly has no place, let it do something small and kind (a button that makes the character blink, the name
of the sound in full), but do not leave it dead.

## Keep it in one layer

- One page deep. A button opens its page, the same button or HOME closes it, its light is on while it is open. Keys and
  PLAY work the same on every page. `pages_poll` in panel.h does this.
- At most one held button (hold FX + a key). While it is held, the screen shows what the keys do now.
- Nothing is lost by a tap. What deletes needs a hold of about a second with something on the screen that fills up
  meanwhile, or an undo.
- When a knob changes something, its name and value are big on the screen while it turns, then go away.

## Every position is good

- **Curves.** Hearing works in ratios: pitch, cutoff, time and level need exponential steps. `knob_cut`, `ms_rate` and
  the note8 numbers are made for that. A sweep over the whole range should take about two turns; `knobs_poll` goes faster
  when the hand does.
- **Limits.** Both ends of every knob still make music. A filter that closes into silence, a decay that ends in clicks or
  a resonance that hurts are limits set too wide. If the last tenth is ugly, cut it off.
- **Several things at once.** One knob may move three values: "darker" lowers the cutoff, softens the attack and adds
  room. That is the difference between a panel of parameters and an instrument.
- **Volume stays.** Turning a knob changes the colour, not the loudness; correct it in the code.

## Music that cannot go wrong

- For people who do not play: put the notes on a scale (`scale_note` over the white keys, `key_place` in `music.h` tells you which
  key is which) or give every key a chord that fits (`chord`). Light the root so there is a home.
- For people who do: all twelve notes, a real keyboard, no correction unless they switch it on.
- **In time.** What is started while something plays starts on the beat or the next step (6 ticks); a new pattern on the
  bar. Late is better than wrong. Direct playing is never delayed.
- **Alive.** Nothing repeats exactly: velocity varies by a tenth, two voices are a few cents apart, a fill comes every
  eighth bar, a line changes one note now and then (`line_vary`). Swing belongs in anything with drums.
- **A shape in time.** Let something happen on a larger scale: after 4, 8, 16 bars. Loops that never change stop being
  heard.

## What makes people stay, and what makes them furious

Seen in many firmwares for this device and in what their players write:

- **One sentence first, depth behind it.** The loved ones do one thing that fits in a sentence. More engines, more tracks and a cute character
  did not save any that lacked it.
- **The knobs are drawn as four, in the order of the hand,** with names that can be read while nothing turns. What the keys do now is on the
  screen: note, chord, slice, drum. A modifier that is not drawn does not exist.
- **What plays by itself needs a second layer,** or it becomes wallpaper after a week: play along with it, travel somewhere, keep a moment of it.
- **Something of their own survives.** A loop, a progression, a preset is still there after switching off. Saving happens by itself, in silence,
  never while something sounds and never with a frozen screen. An update keeps what the old version stored.
- **It fails softly and says so.** Too much at once: the oldest voice goes, nothing crackles. Memory full: "loop full" on the screen, not lost notes.
- **PLAY ends it.** Whatever was started, by keys, by a game, by a loop, by itself: pressing PLAY to stop brings silence within a few seconds
  (`check` tries it). But nobody who has just played a note and presses PLAY for the first time wants silence: then it adds, and says how to stop.
- **Way back to empty and way back to the start.** One held button clears, one brings back what was there when it was new. The screen says which.
- **What was switched off by mashing is visible,** and comes back with the next song, preset or the way home.
- **The world changes, the rules do not.** A new level, town or preset never moves the tempo or the key under a hand that is in the middle of
  something: it waits for the next bar and shows it, or keeps them.
- **Never a trap.** Every firmware can be left again with any installer; the rescue mode of the base stays untouched. This is the one thing people
  give a single star for.
- **Never black, never deaf.** The picture stands and the keys sound within half a second of switching on, also during an intro.

## Three depths

Ten seconds: key, PLAY, one knob. Ten minutes: pages, presets, recording. An hour: what two things do together, a hidden
habit, a sound that only comes from an odd combination. Put the first on the surface and leave the last to be found. But
nothing that is needed may be hidden.

What each kind of instrument is good at and where it usually fails: [directions.md](directions.md). What makes a hand feel safe and
quick on expensive machines: [tricks.md](tricks.md).
