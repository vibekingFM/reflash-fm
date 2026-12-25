# The sound

It comes out of a speaker the size of a coin, or out of headphones. Both have to be good.

## Think of

- **What does this world sound like?** Wood, tape, glass, a cellar, a cartoon? Every sound in it comes from there, also the drums, also the click of a menu.
- **A sound is three things:** what hits, what sings, and where it stands. The first ten milliseconds say what it is, the rest says whether you want to stay.
- **Alive.** Nothing real sounds the same twice or stands still: a little pitch, a little level, a filter that opens with the note, a vibrato that comes late.
- **Room for each other.** Two sounds that want the same place at the same time become mud. Move one: an octave, a sixteenth, to the side, shorter. Taking away makes louder than pushing.
- **The small speaker loses everything under 250 Hz.** A bass is heard there through its overtones, a kick through its knock between 300 and 1500 Hz.
  This is what strangers complain about most, also in good ones: the groove has lost its floor. Compare each kick and bass alone, full and "on a small speaker":
  loved ones are 1 to 5 dB quieter there; at 8 the floor is gone.
- **Silence is part of it.** What is always there is not heard.
- **Few, and made for each other.** Better five that belong together than a list to scroll through.

## Make it in the studio, bend it on the machine

The chip works out simple voices live, and they sound like it. What has to be rich is worked out beforehand, with layers, saturation, compression, rooms, and lies in the flash:

```sh
PYTHONPATH=tools/fm1 python3 sounds/make.py                 # your script: from sound import *
node tools/fm1/fm1.mjs hear sounds/KICK.wav sounds/PAD.wav  # measured and drawn like everything else
```

`sound.py` (read its first lines) has oscillators, noise, plucked strings, FM, throats, moving filters, drive, compressor, rooms, detuned crowds, tape. `samples.h` plays the result at any pitch, once or
round and round while a key is held, for an eighth of what a live pad costs: so there is suddenly room for many at once, and for a slow screen.

- Space: a second costs 11 KB at 22050 (pads, basses, kicks), 22 at 44100 (hats, breath). A good drum kit takes 60, a choir that goes round 20.
- Moved by more than four or five half tones, a voice or a wooden body becomes a dwarf or a giant. Make one every six or seven half tones, or enjoy the dwarf.
- Things repeated fast (hats, steps, a little blip) want two or three takes, or a few 256ths of pitch and level at random. The same one every time is what makes a good beat sound cheap, and a high ping
  that never stops is the first thing people want to throw out.
- Live synthesis (`synth.h`, `voices.h`) is right where the hand bends it: a filter under a knob, a glide, a drone that changes for minutes. The best of both: a sampled hit or breath on a live body.
- Make variations and compare them, as with the pictures. The first kick is never the kick.

## Listen, although you cannot

- Each sound alone (`hear`), in the machine (`hand`), then all of them together: `peak`, `loudness`, `on a small speaker`, and the four bands say whether something is missing or piled up.
- Loved ones play at about -16 to -21 dBFS when played hard, on the small speaker a few less. `shelf` prints them next to yours.
- The picture of the sound: a sharp left edge is a clear attack; one flat stripe is a beep; a solid block is noise; a kick is a curve that falls. Two layers in one place hide each other.
- `Hear:` in the output names what is wrong for certain: clicks, clipping, gaps, a hanging note.
- Let it run for a minute with everything on. Would you turn it down?
