# The picture

Four centimetres, held in the hand, looked at in passing by somebody whose fingers are busy. Nobody studies it. They see whether it is alive, what it is, and what their finger just did.

## Think of

- **What is it, if there were no words at all?** Find that first. Words come last, and only those that are missing.
- **One world.** Where does the light come from, what is it made of, what time of day is it, who made it? A dozen small decisions then answer themselves: colours, letters, how
  things move, how they sound. If you could swap the ground for another one without anything else having to change, it is wallpaper.
- **One thing is big.** The rest is smaller than you think. The biggest is the one that answers the hand.
- **Colours from the thing itself,** few, and one that belongs to the hand alone. Try them light, pale, loud, two only: dark with a glowing accent is where everybody ends up.
- **Letters are a voice.** One face that belongs to this world, large or not at all; under 7 pixels nobody reads it. `font.py --list` has moods.
- **It moves because of something.** A key pushes, a note swells and dies, the beat has weight. Things speed up, overshoot, settle. What moves for no reason is a screensaver.
- **Imperfect on purpose.** Grain, a worn edge, a line that is not quite straight. Perfectly even means nobody was there.

Which way of drawing it is, you choose as part of the idea: lit bodies, ink, paper, woodcut, pixels, one single line, a photograph of something you built in code.

## Make it before you draw it

Drawing live with circles and boxes ends up looking like circles and boxes. Work the picture out beforehand, with all the time in the world, and put it into the flash:

```sh
PYTHONPATH=tools/fm1 python3 art/world.py                      # your script: from art import *    (tools/fm1 is in your project; before there is one: scripts/ of this skill)
python3 tools/fm1/image.py art/world.png WORLD --colours 64 -o firmware/src/art.h
```

`art.py` (read its first lines, run it alone to see them) paints shapes with light, volume, shadow, glow, wood, brushed metal, paper, and it builds real bodies in space that throw shadows. A scene takes
two seconds. Look at each PNG with your own eyes, at its real size too, and go on until you like it; five or ten tries are normal and cost nothing. Render living things in several poses,
from the same light as the ground, and let them change.

- About 450 KB fit in all, pictures and sounds together; the build says how much is taken. A full ground 56 KB, with 16 colours 28. A sprite of 80 x 80 with 16 colours and soft edges (`--soft`) 6 KB.
- `backdrop(&WORLD, 256)` paints the ground in 2 ms. `image`, `image_part` put sprites on it, `image_turn` turns, sizes, squashes them.
- A full new screen takes 77 ms on the wire, a tenth of it 5. So: a rich world that stands still, and a few things in it that live. That feels faster than everything moving a bit.
- 16 bits of colour: dithering is done for you, dark gradients still show it first.
- Live drawing (`paint.h`) is right for what has to follow the sound exactly: a string, a wave, sparks, a level. Give it the colours and the light of the world around it.

## Look again

- `shelf .` : among the loved ones, on one table. Would somebody take a photo of yours?
- Half closed eyes: what is left? Is that the thing that matters?
- The moment of the press, frame by frame (`hand-moments.png`): does the picture say which finger it was, and how it felt?
- `See:` in the output of `hand` names words that run into each other or out of the picture.
