# Think it through before you build it

Building takes hours, thinking takes minutes. The most common failure is not bad code: it is the first idea, built well.

## From a sentence to one direction

**1. What do they want to feel?** Behind "something with drums" is a wish: to nod, to show off, to calm down, to finally make music. One line.

**2. Name the obvious answer, and its obvious opposite.** What would nearly everybody build from this sentence? Write both down; they are
now out, unless the person asked for exactly that. Then make it excellent instead of strange: a clear wish always beats originality.

**3. Four directions that differ in what the hand does.** Not four looks for one instrument. If two of them have the same first minute,
they are one. Run `node scripts/spark.mjs` for grit. Take them from different rows of the table below, or cross two rows. For each,
write **the first minute** as if you were watching somebody:

| | |
| --- | --- |
| switched on | what stands there, and what it invites them to touch |
| 1st second | the key or button they will really press (not the one you want), and what they hear and see |
| 10 seconds | the first moment they smile: what exactly caused it? They must feel that they did it |
| 1 minute | what they try next, and why. What the four knobs do to what sounds now |
| 10 minutes | why they are still there: something that changes by itself, something that can be got better at, or something to make and keep |
| all wrong | they press everything, at the wrong time, with the whole hand. What happens? |
| back | how do they return to the good state? One touch, always the same one |

**4. Be hard on them.** Cross out every direction where: the first key is not yet nice; the second minute is the first one again; it needs
a sentence of explanation before it is fun; the picture could belong to another instrument; the machine does the good part and the hand
only watches; it is a list of features. If none is left, the sentence in step 1 was too vague.

**5. Choose one, say why in two sentences, and what you gave up for it.** Two or three survive? Then do not take your favourite: the same wish
leads every AI to the same favourite, however good its reasons sound. `node scripts/spark.mjs --of 3` draws one; build that, unless the person's own
words speak for another. This goes to the top of CONCEPT.md. The person hears only the
winner (talk.md, the pitch), as a scene and not as a comparison.

**6. Try the hands before the world.** Build the first minute with plain kit sounds and no picture, and play it with `fm1.mjs play`. Not sure
between two ways a key could work? Build both, twenty lines each, play the same take on both, keep one. Only then everything else.

## CONCEPT.md, one page

A line that cannot be played or seen is not decided yet.

- **The sentence** (bold): why somebody wants to touch it. Under it: the obvious answer you did not build, and why this one.
- **The first minute**, the table above, and its first ten seconds as a line for `fm1.mjs play`
- **The hands:** a job for every control (table in instrument.md). For the four knobs: what you hear far left and far right
- **Time:** what changes after 4, 8 and 32 bars, or after ten notes
- **Two or three tricks** (tricks.md), each with its control and its way out
- **The world:** place, light, material, typeface, three to five colours; what in the picture is driven by which sound
- **Left out**, on purpose

## The directions

| Direction | It shines when | The hand | The trap |
| --- | --- | --- | --- |
| **Beat machine** | a groove runs after one touch and every key hits something | drums on neighbouring keys, a finger that mutes, fills and breaks it | sixteen empty steps; silent keys; hats nobody hears; a kick that eats everything; mono |
| **Groove with parts** | few parts, each playable alone, all from one harmony | lets parts in and out on the one, plays over it | all in one register, no silence, six pages |
| **Chords under one finger** | one key is a whole chord that leads to the next | left picks the chord, right strums, spreads or bends it | jumping voices, every chord equally loud, no bass, no reason to press the next one |
| **It plays by itself** | it is beautiful at once and obeys | steers mood, density, brightness; hears the effect within a bar | dice instead of taste; the person is audience; nothing ever happens on the large scale |
| **Songs, live** | somebody who cannot play plays something they know | any key is the next right note, the band waits for the hand | starting with a menu; one wrong note in a famous tune; no reward at the end; a karaoke machine instead of an instrument |
| **Backing band** | the band follows what you do and leaves you room | one key a chord, the other hand a solo that cannot go wrong | the band is louder than you; it plays the same bar for ever; no ending |
| **Drone, landscape** | one touch opens a place that lives by itself | lets layers in, holds still, moves slow knobs far | no answer to a touch for seconds; mud; minutes without an event |
| **A classic, rebuilt** | you hear in one note which one it is | the panel people remember, on the controls that are there | everything of it at once, tiny; the name and the look of a brand; a copy without its one great trick |
| **One line: bass, acid, lead** | it slides, screams and calms down under one hand | one touch for a new line, another for a small change | resonance flattened by drive; no low end; no accents |
| **Melody instrument** | you want to play one note, longer | real keys; expression from length, legato, a knob | every note alike; twenty variants of a saw; nothing under 200 Hz |
| **Toy** | a child laughs in three seconds | every key is somebody or something; two keys together are a surprise | text; modes; ugly sounds "because it is a toy" |
| **Game** | playing well sounds better than playing badly, and losing sounds good too | two or three keys, one rule that you see | an arcade game with beeps; a game over that stops the music; it ignores the other 24 keys |
| **Something that answers** | it takes what you play and gives it back changed | plays a phrase, gets one back | it talks too much; you cannot tell what is yours |
| **Noise, experiment** | strange but in your hands | opposites under two knobs; one touch back to calm | painful by accident; no pulse, tone or memory to hold on to |
| **Tool** (controller, sequencer, tuner) | it is quick, exact and readable | big values, no way to get lost | decoration; no sound of its own at all when nothing is plugged in |

Crossing two rows is often better than either: a game that is a backing band, a drone with one acid line in it.

## More about each kind

**Beats.** All 27 keys make a sound: nine drums on neighbouring keys, others with variations, fills or a bass line in key. A working
groove on PLAY, live recording that lands in time, white keys as 16 steps on SEQ, mute by hold. Knobs work on the drum that was hit
last, and the screen says which. What sounds expensive in a beat: three velocities of the same hat, a ghost note, a snare with a room,
a kick with a pitch, silence before the one, one small thing far left.

**Groove with bass and chords.** Three parts at most. Roots and progressions come from one place (`PROG`), so that everything always
fits. Let the player choose energy rather than notes.

**Quiet, ambient, sleep.** Slow sounds still need an immediate answer: a soft pluck or a change in the light on top of a slow swell.
Wide, warm, little above 5 kHz, long room. Everything fades, nothing stops. Controls that do nothing "because it is minimal" are dead.

**Playing melodies.** Velocity does not exist on these keys: get expression from how long a key is held, from legato, from repeated notes
getting stronger, or a knob. Two or three sounds of real character.

**One line, acid, bass.** Slides and accents make it, not the filter alone. Cutoff, resonance, decay, accent on the four knobs.

**Songs, live.** `kit/song.h` does the hard part and `kit/songs.h` holds nine tunes: a key brings the next right note, bass and chords fill the
time until the one after it in the hand's own tempo, then they wait. What is left for you is what makes it an instrument:

- *It starts with a song, not with a list.* The best known one, its first key lit. Another song is one click on PRESETS, and says its name big.
- *There is somewhere to go.* Any key (`SONG_ANY`), then the lit key (`SONG_LIGHTS`), then free: one control, always reachable, never a lesson.
- *You play it your way.* Bass, chords and drums in and out on the bar; another style of band under the same tune; another
  instrument in the hand; the second hand adds a harmony. A tune that can only be played one way is played once.
- *The tune is the loudest thing.* Melody sound with a clear start, band 6 to 10 dB under it and darker.
- *You see where you are:* the notes that come next as a path, a river, a string of lamps, not as a score.
- *The end is a party.* A last chord that rings, something happens in the picture, and the next key begins again.
- *Your own tunes.* Only what is free: composer dead for over 70 years, or traditional; set it from the bare tune, never from somebody's
  arrangement or a film's version. If they ask for a song that belongs to somebody, say so in a sentence and offer the nearest free one, or
  something in its mood, or their own file: `fm1.mjs songs tune.mid` turns a MIDI file they bring into an entry with chords. That stays in
  their own copy and never goes into a release. Then `fm1.mjs songs firmware/src/songs.h`, and compare note by note: one wrong note in a song that everybody knows ruins all of it.

**Plays by itself.** The player needs a clear influence: mood, density, brightness, key, "again". Choose from good material instead of rolling
dice over all notes. It should have weather: calm, build, a peak, a clearing.

**Noise, drones, experiments.** Keep a safe volume at every setting, let it always come back with one touch.

**Toys and games.** The game must make music by being played, and be fun without knowing its rules. The world moves on the beat, so that a
right move is also a right note: quantise what happens, never the answer to the finger. Mistakes play the wrong-but-nice note, darker or lower.
Better play adds parts. No text to read.

**Tools.** Reliability and overview are the beauty here. Every message tested with `midi` steps.
