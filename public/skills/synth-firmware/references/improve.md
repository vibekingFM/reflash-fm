# Changing a firmware that exists

**Which one?** One they know: it is on their synth, they liked it, they played it. `others SLUG` for its picture and its source. Do not read them a list.

**Pick it up first,** unchanged: `node scripts/fm1.mjs hand THEIR.fwsc "..."`. The person likes something about it, otherwise they would not ask. Find out what, ask
what bothers them, and leave alone what they already have in their fingers.

`python3 scripts/new.py --kit FOLDER` puts the test tool into their project (`tools/fm1/`) and the shelf next to its sources (`firmware/src/kit/`), and names
what both define. The parts work one by one. When a name clashes: `#define rnd kit_rnd` before the `#include`, `#undef rnd` after it. `panel.h` wants to own
the keys: copy single functions from there instead. `fm1.mjs look .` on the untouched version keeps it as "before".

Read the code before you change it, stay in its style, and keep changes small enough that its maker could take them. If it is somebody else's project,
a pull request to them is often better than one more copy.

## Remix

**Rights.** GPL code stays GPL: publish the source under the same license, keep all copyright lines, say in the README "based on X by Y" with a link and what
you changed. Without a license nobody may use it: ask the maker. Names, logos, artwork, samples and characters are not covered by the code's license.

Give it its own name and identity, so that settings and updates of the two never mix: the name and `STORE_MAGIC`, `BACKUP_TAG`, `PRODUCT`/`BOARD_PREFIX`,
`SCREEN_NAME` in Dinghy-based ones (`scripts/new.py` shows every place). `new.py` makes the frame, move the kept parts into it, or work in a fork when most of it
stays. A fork needs `controls.json` (test.md), a `LICENSE` file, and a README that names the license and the original.
