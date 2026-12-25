# How it looks

240 x 240 pixels, about 4 x 4 cm, seen from half a metre, next to four knobs. It is a dial face, a stage or a window. It
is not a web page and not a phone.

## One picture with an idea

Decide what the thing on the screen **is** before you place anything: an aquarium, a poster, a machine, a creature, a
map. Then let the sound drive it: what plays moves, what is loud is big or bright, what is held stays. If you covered the
name, a stranger should still know which instrument this is and what it is doing right now.

Test: describe the picture in one sentence without the words "display", "bar", "waveform", "neon" and "grid". If that is
not possible there is no idea yet.

**What every AI draws first, so you do not:** a black screen with a cyan or purple accent; a title at the top, four values
in a row at the bottom; an oscilloscope in the middle; rows of small rectangles; tiny capitals in the built-in pixel font;
a glowing circle that pulses. Each of them can be right when the idea asks for it. As a default they say that nobody
decided anything.

## Type

- Get a face that belongs to the world: `python3 tools/fm1/font.py --list`, then for example
  `python3 tools/fm1/font.py "Shrikhand" 30 F_BIG --chars "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 " -o firmware/src/fonts.h`.
  The built-in font is for debugging. Draw with `caps(x, y, F_BIG, "PLAY", colour, 1, 255)`: y is the top of the capitals, and
  `F_BIG_CAP` their height, so words sit exactly in the middle of a box and stay there when you add letters to the font.
- Two sizes with a clear distance: one big (24 to 90 px capitals) for the thing that matters now, one small (8 to 11 px)
  for labels. Nothing under 7 px capitals. A script or decorative face only big.
- Few words. A name, a value, a state. Never sentences, never abbreviations you have to guess ("RVB SZ").
- Write in their language, with its real letters: umlauts and accents work in fonts made with `font.py` (name them in
  `--chars`). "FUER" and "GRUEN" look broken. At 9 or 10 px many faces run together: `--spacing 1`.
- Numbers people understand: a tempo, a note name, or a picture of the amount. "573" means nothing to anyone.

## Colour

- Three to five colours from the world, written down in CONCEPT.md, one of them reserved for "this is active / you are
  touching this". Not the whole rainbow, unless it is about the rainbow.
- The ground may be light, warm, red, paper. A small bright screen looks great, and dark is only one option.
- Contrast: small text needs a clear difference in brightness from its ground, not just another hue.
- 16 bits make bands in gradients. `fade` dithers; `image.py` does too; flat colours get speckled by that: `--no-dither`.

## Composition

- One main thing takes half the screen or more. Everything else gives way. Empty space is allowed.
- The four knobs sit to the right of the screen, in a row at its upper edge; SELECT, PRESETS and ALGORITHM to its left.
  When you show what they do, use the same order, and only show all four when it helps. While one is turned, show that
  one big and let the rest step back.
- Bleed off the edges, overlap, vary the sizes. Four equal boxes are a form, not a picture.
- Keep 8 px of air to the edge for anything that must be read. Whatever changes (messages, names, song words) goes through `words()`,
  which breaks it into lines, and gets looked at with its longest text: a word cut off at the edge is the first thing a stranger sees.
- A panel or a message never stays over the picture by itself, and never two at once: the newer one replaces the older.
- The other pages belong to the same world: the same light, another corner of it. Not a table on black.

## Movement

- The full screen takes 77 ms, so a moving background means 13 pictures a second. A still ground with things that move on
  it runs smoothly: `paint_show` sends only what changed. Up to a third of the screen in motion is fine.
- Start moving within one picture after the touch, and let it settle slowly: quick in, slow out. Use the envelope of the
  sound itself (`voice.amp.v`, `kit.duck`) instead of a timer; then it is in time by nature.
- Always something small that lives when nobody plays: breathing, drifting, blinking. Never more than that.
- `fm1_ms` for time, never a count of pictures: they come at different speeds.

## How to draw

`paint.h` draws the whole picture anew each time, in shapes with soft edges: `fade`, `box`, `card`, `disc`, `ring`, `arc`,
`line`, `poly`, `curve`, `glow`, `text`, `image`. Keep a picture under 15 ms of drawing (a full-screen fade 4.5 ms, a big
disc 4, a large arc 2.3, a triangle 1, a line 0.3, a word 0.2; more while the sound is busy, because it goes first).

For a rich scene, paint the ground on the computer: draw it with Pillow or as an SVG at four times the size, look at it,
then `python3 tools/fm1/image.py room.png ROOM --size 240x240 -o firmware/src/art.h` and, in place of `paint_begin`,
`backdrop(&ROOM, 256)`: fast, and a smaller number dims the whole room. Then draw what moves on top of it. Sprites with a transparent ground work the same way; several poses side by side on one sheet are shown with `image_part`. Keep the
script that makes the art in the project (`art/`). Up to about 400 KB fit in total, 57 per full picture.

Then **look**: `fm1.mjs play` writes `sheet.png`, `check` writes `start.png` three times enlarged. Open them and judge
like a stranger with taste. Is it obvious what it is? Is anything cut off, touching, trembling, unreadable? Would someone
photograph it? What is the weakest spot? Change that and look again; the picture needs more rounds than anything else.
