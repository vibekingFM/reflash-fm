# Improving and remixing

## Improve an existing firmware

The person likes something about it, otherwise they would not ask. Keep that.

1. **Play it first.** `check` and the takes from check.md on the unchanged version. Keep its images and sound as "before".
2. **Say what you found** in a few plain sentences: what is good, the two or three things that hurt most, in the order of how
   much a player feels them. Usually it is one of these: nothing happens in the first ten seconds; dead controls; thin or
   harsh sound; everything in the middle and at the same level; a screen of tables; too many modes.
3. **Ask what bothers them** and what must stay as it is. Their habits are worth more than your taste: do not move controls
   that people already know without asking.
4. Fix the biggest thing completely before touching the next. Same takes again, then compare before and after side by side.
5. Read the code before you change it, stay in its style, and keep changes small enough that its maker could take them.
   If it is someone else's project, a pull request to them is often better than one more copy.

The kit's headers can go into any firmware for this chip: `drums.h` for flat drums, `hall` for a missing room, `paint.h` for the
screen. They are public domain. Check for clashing names first.

## Remix: take one thing further

A remix is a new instrument that owes something to an old one. "The same with other colours" is a skin.

1. **Look at the original as a player** (`fm1.mjs play` with its `.fwsc`), then at its code and license.
2. Ask two things: what do you love about it? What should be different when yours is done?
3. Name the one idea you keep (its sequencer, its sound engine, its way of playing chords) and build everything else around
   the new sentence: another moment, other hands, another world. A new name, look, sounds and first ten seconds.
4. Decide what goes. A remix that only adds gets worse.

**Rights.** GPL code stays GPL: publish the source under the same license, keep all copyright lines, say in the README "based
on X by Y" with a link and what you changed. Without a license nobody may use it: ask the maker. Names, logos, artwork,
samples and characters are not covered by the code's license. Give it its own name and identity, so that settings and updates of
the two never mix: the name and `STORE_MAGIC`, `BACKUP_TAG`, `PRODUCT`/`BOARD_PREFIX`, `SCREEN_NAME` in Dinghy-based ones
(`scripts/new.py` shows every place). `new.py` makes the frame; move the kept parts into it when the original has no clear
structure, or work in a fork when most of it stays.
