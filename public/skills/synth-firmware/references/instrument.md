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

- For people who do not play: put the notes on a scale (`scale_note` over the white keys, `key_place` tells you which
  key is which) or give every key a chord that fits (`chord`). Light the root so there is a home.
- For people who do: all twelve notes, a real keyboard, no correction unless they switch it on.
- **In time.** What is started while something plays starts on the beat or the next step (6 ticks); a new pattern on the
  bar. Late is better than wrong. Direct playing is never delayed.
- **Alive.** Nothing repeats exactly: velocity varies by a tenth, two voices are a few cents apart, a fill comes every
  eighth bar, a line changes one note now and then (`line_vary`). Swing belongs in anything with drums.
- **A shape in time.** Let something happen on a larger scale: after 4, 8, 16 bars. Loops that never change stop being
  heard.

## Three depths

Ten seconds: key, PLAY, one knob. Ten minutes: pages, presets, recording. An hour: what two things do together, a hidden
habit, a sound that only comes from an odd combination. Put the first on the surface and leave the last to be found. But
nothing that is needed may be hidden.

## Common kinds, and where they usually fail

**Beats.** All 27 keys make a sound: nine drums on neighbouring keys, others with variations, fills or a bass line in
key. A working groove on PLAY, live recording that lands in time, white keys as 16 steps on SEQ, mute by hold. Knobs work
on the drum that was hit last, and the screen says which. Fails by: silent keys, hats nobody hears, a kick that eats
everything, mono.

**Groove with bass and chords.** Three parts at most, each playable by itself. Roots and progressions come from one place
(`PROG`), so that everything always fits. Let the player choose energy rather than notes. Fails by: parts in the same
register, no drops and no silence.

**Quiet, ambient, sleep.** Slow sounds still need an immediate answer: a soft pluck or a change in the light on top of a
slow swell. Wide, warm, little above 5 kHz, long room. Everything fades, nothing stops. Fails by: too quiet, nothing
moves for minutes, controls that do nothing "because it is minimal".

**Playing melodies.** Velocity does not exist on these keys: get expression from how long a key is held, from legato, from
repeated notes getting stronger, or a knob. Two or three sounds of real character beat twenty variations of a saw. Fails
by: notes that all sound the same, no low end, no room.

**One line, acid, bass.** Slides and accents make it, not the filter alone. Give it a new line on one touch and small
changes on another. Cutoff, resonance, decay, accent on the four knobs. Fails by: a resonance that is flattened by too
much drive in front, no movement over time.

**Real songs**, for people who cannot play. Any key gives the next note of a tune they know, in their own time, with chords
and bass that fit under it (`band_pair`). `KEY_NOTE` as a function that walks through the song does that, MIDI included.
Only tunes whose composer died more than 70 years ago, and your own arrangement: Ode to Joy, Silent Night, Greensleeves,
Brahms' lullaby, Amazing Grace, Bach's minuets. Store pitch and length, let a small script check that every bar is full,
then play it with the accompaniment off and compare each pitch in the output of `play` with the tune: one wrong note in a
song that everybody knows ruins all of it. Fails by: starting with the picker instead of the song, no reward at the end.

**Plays by itself.** The player needs a clear influence: mood, density, brightness, key, "again". They must hear what
they caused within a bar. Fails by: random notes. Choose from good material instead of rolling dice over all notes.

**Noise, drones, experiments.** Strange is welcome, painful by accident is not. Keep a safe volume at every setting, let
it always come back with one touch, and give the ear one thing to hold on to: a pulse, a tone, a memory.

**Toys and games.** The game must make music by being played, and be fun without knowing its rules. Two or three buttons,
no text to read, losing sounds good.

**Tools** (controller, sequencer for other gear, tuner). Reliability and overview are the beauty here. Big values, no
decoration in the way, every message tested with `midi` steps.
