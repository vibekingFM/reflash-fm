# What expensive instruments do

It is rarely the sound alone. It is that a hand can be careless and the music stays in time, that every change announces
itself, and that letting go always lands somewhere good. All of these are in `kit/perform.h`, `voices.h` and `synth.h`, tested;
the comments there show the lines to write.

**Choose two or three that belong to the idea and finish them: in the hand, in the lights, on the screen, with a way out.** All of
them together are a feature list. Write the chosen ones into CONCEPT.md, each with its control and its picture.

| Trick | Hand | What you hear, and why it feels expensive | The detail that decides | Where |
| --- | --- | --- | --- | --- |
| **Change on the one** | press another pattern, scene or song at any time | it comes in exactly with the next bar: nobody can be late | show it waiting (blinking, counting 3 2 1). The same press again: at the next sixteenth. The old one again: never mind | `later_t` |
| **Hold or tap** | hold = as long as the finger is down, tap = stays | one button is a gesture and a switch | the light says which of the two it is | `latch_t` |
| **Punch-in** | a finger on a black key while it plays | stutter, backwards, tape stop, gate, filter fall. The music runs on underneath, letting go lands in time | six at the most, on neighbouring keys, the picture bends with them. 59 KB of the pool | `punch_t` |
| **The knob remembers** | hold REC and turn | the movement comes back every bar | show the knob moving by itself; turning without REC gives it back | `motion_t` |
| **Go wild, come home** | one press keeps the state, another brings it back on the one | courage: nothing can be ruined | say "kept" for a second. A knob that fades between two states is a whole show | `snap_…` + `later_t` |
| **It was listening** | play around, then press REC | the last thing you played becomes a loop, in its own tempo | no counting in, nothing armed before. Best at 70 to 130 BPM | `catch_t` |
| **Fill** | hold | four drum fills that grow into the next bar | works from any step on | `fill_vel` |
| **Steps with a will** | nothing | a hat every fourth round, a ghost note half of the time: the loop never sounds like one | three or four steps, not all | `rule`, `roll_t` |
| **Sounds change without a hole** | turn PRESETS while notes ring | the old notes and their room fade in their own colour | is built in; do not cut notes off yourself | `voices.h` |
| **Alive like old circuits** | nothing | every voice wanders a little in pitch, tone and length | `band.drift` 150 to 350; at 1000 it is broken on purpose | `voices.h` |
| **Stand still** | press and hold a key or button | what rings in the room stays for ever, and you play over it dry | fade the new notes in over it; one lamp says it is frozen | `hall_hold` in `synth.h` |
| **The band follows the hand** | tap a tune with any finger | bass and chords wait for you and take your tempo | `kit/song.h` | `song_play_t` |

## Which ones fit

| Kind | First choice | Leave out |
| --- | --- | --- |
| beats, grooves | change on the one, punch-in, fill, steps with a will | drift, stand still |
| chords, melodies | sounds change without a hole, drift, it was listening | punch-in |
| real songs | the band follows the hand, parts in and out on the one, hold or tap | punch-in on the tune itself |
| calm, drone | stand still, drift, the knob remembers (4 bars) | fill, stutter |
| plays by itself | go wild and come home, change on the one | it was listening |
| toys and games | change on the one (a new level, a new scene), fill as a reward | anything that has to be explained |

## Wiring that goes wrong

- `punch_clock` belongs at the top of `app_tick`, before the drums are hit, or the loop has no first beat in it.
- `later` is asked in `app_tick`, and once per block while the clock stands, or a change waits for ever.
- `perform.h` comes after `music.h` and before `panel.h`; `song.h` too.
- Turning things on is half of it. Play the way out: let go in the middle of the bar, press twice, change the preset meanwhile, stop.
- Look at the processor afterwards (`load`): `punch_tick` takes 70 to 250 cycles a sample.
