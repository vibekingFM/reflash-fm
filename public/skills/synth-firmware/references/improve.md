# Improving and remixing

## Improve an existing firmware

The person likes something about it, otherwise they would not ask. Keep that.

1. **Play it first.** `check` and the takes from check.md on the unchanged version. Keep its images and sound as "before".
2. **Say what you found** in a few plain sentences: what is good, the two or three things that hurt most, in the order of how
   much a player feels them. Usually it is one of these: nothing happens in the first ten seconds; dead controls; thin or
   harsh sound; everything in the middle and at the same level; a screen of tables; too many modes.
3. **Ask what bothers them** and what must stay as it is. Their habits are worth more than your taste: do not move controls
   that people already know without asking.
4. Fix the biggest thing completely before touching the next. Same views again: `fm1.mjs look .` on the unchanged version is round 01, and from then on every
   round shows before and after side by side (polish.md).
5. Read the code before you change it, stay in its style, and keep changes small enough that its maker could take them.
   If it is someone else's project, a pull request to them is often better than one more copy.

`python3 scripts/new.py --kit FOLDER` puts the test tool into an existing project (`tools/fm1/`) and the kit next to its own
sources (`firmware/src/kit/`), and names what both define: `drums.h` for flat drums, `voices.h` for dull sounds, `bus_glue`
and `hall` for loudness and room, `paint.h` for the screen. All of it is public domain and works piece by piece. When one
name clashes: `#define rnd kit_rnd` before the `#include`, `#undef rnd` after it. `panel.h` wants to own the keys; from there
rather copy single functions (`lights_show`, `knobs_poll`).

**"It sounds thin"** almost never means too little bass. Look at "on a small speaker": what counts is body between 250 and
800 Hz, longer tails, a room, two sides, and everything pressed together at the end (`bus_glue`, drive 200 to 500).

## Remix: take one thing further

A remix is a new instrument that owes something to an old one. "The same with other colours" is a skin.

1. **Look at the original as a player** (`fm1.mjs play` with its `.fwsc`; if there is only source, build it first or take the
   file from its releases), then at its code and license.
2. Ask two things: what do you love about it? What should be different when yours is done?
3. Name the one idea you keep (its sequencer, its sound engine, its way of playing chords) and build everything else around
   the new sentence: another moment, other hands, another world. A new name, look, sounds and first ten seconds.
4. Decide what goes. A remix that only adds gets worse.

**Rights.** GPL code stays GPL: publish the source under the same license, keep all copyright lines, say in the README "based
on X by Y" with a link and what you changed. Without a license nobody may use it: ask the maker. Names, logos, artwork,
samples and characters are not covered by the code's license. Give it its own name and identity, so that settings and updates of
the two never mix: the name and `STORE_MAGIC`, `BACKUP_TAG`, `PRODUCT`/`BOARD_PREFIX`, `SCREEN_NAME` in Dinghy-based ones
(`scripts/new.py` shows every place). `new.py` makes the frame; move the kept parts into it when the original has no clear
structure, or work in a fork when most of it stays. A fork needs three things before `check` is content: `controls.json`
(check.md), a `LICENSE` file, and a README that names the license and the original.
