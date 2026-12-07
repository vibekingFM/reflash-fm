---
name: fm1-firmware
description: Build or change custom firmware for the M-VAVE FM-1 pocket synth (and the SMK-37 keyboards) safely - synths, grooveboxes, games, soundboards, controllers. Picks the right open base (Dinghy or fm1-base), makes the agent read that base's own docs first, and adds the rules that hold for every FM-1 firmware - both flash chips, backups, no flashing without the owner's OK, test on the computer first, identity, licence and credits. Use it whenever someone wants to make something for the FM-1, M-VAVE, Felucca, Dinghy, fm1-base, SLOOP, JieLi AC791N / WL82 or a .fwsc file, even if they only ask "can I program my little synth to do X?".
license: CC0-1.0
---

# Building FM-1 firmware

Published by synthcoders.com (CC0). This skill is deliberately short. The real knowledge lives in the open base
projects, which their makers keep up to date: read the base's own documentation first and follow it over anything
here. This skill adds only what holds for every FM-1 firmware.

## 1. Pick a base (never start from an empty folder)

| Base | Pick it when | Licence |
| --- | --- | --- |
| [zvenson/dinghy](https://github.com/zvenson/dinghy) | Something new, kept simple. Your app is about one file on a finished platform (update path, USB rescue, MIDI, USB audio, storage). Also builds for the SMK-37. Most beginner-friendly. | GPL-3.0 |
| [charlesvestal/fm1-base](https://github.com/charlesvestal/fm1-base) | A bigger project, Bluetooth MIDI, WiFi, USB audio channels, or your own licence for the app. Host simulator and browser emulator run the same app. Beta: its interface may still change. | MPL-2.0 |
| An existing firmware you like | You want to change it rather than build something new. Fork it, keep its licence, credit its maker. | as the original |

Look for an existing firmware first: [synthcoders.com/m-vave/fm-1](https://synthcoders.com/m-vave/fm-1) and
[awesome-fm-1](https://github.com/cicloid/awesome-fm-1). Search GitHub too; a web search finds little.

## 2. Read the base before writing code

- Dinghy: `README.md`, `docs/RULES.md` (the chip's rules), `docs/API.md`, `docs/MAKE-IT-YOURS.md`,
  `docs/NEWER-FM1-SCREEN.md`, `docs/SMK37.md` for the keyboard.
- fm1-base: `README.md`, `DESIGN.md`, `LICENSING.md`, the `template/` app and its docs.
- A forked firmware: its README, build notes and any `CLAUDE.md` or `AGENTS.md` in the repository.

Build the unchanged base once before changing anything, so you know the setup works. The bases' builds check the
chip's rules (no `float` or `double`, no 64-bit division, no constants in the ROM range, register access only in
the hardware layer) and stop with the reason. Never switch those checks off; change the code instead.

## 3. Rules for every FM-1 firmware

1. **Agree on the idea and the controls first.** Propose what every key, knob and button does and wait for the
   owner's OK before writing code.
2. **Both flash chips.** FM-1s sold since autumn 2026 have a UC25HQ80 flash chip (JEDEC `0xB36014`) instead of the
   Puya (`0x856014`). A firmware that only knows the Puya keeps its saves in RAM only and refuses later updates. Use
   a base version that supports both (Dinghy 0.5 or later, fm1-base) and never hard-code the chip ID. Newer units
   also have a different screen panel: follow the base's notes on it.
3. **Its own identity.** Own name, product ID and storage magic, as the base describes, so it never reads another
   firmware's settings and the installers can tell it apart.
4. **Test on the computer first.** Host test or simulator, then a browser emulator
   ([fm1-emu](https://joakimeriksson.github.io/fm1-emu/) for `.fwsc` files, or the base's own). Hardware last.
5. **Never flash without the owner's explicit OK**, and only through the firmware's own update path or a browser
   installer. Never erase or write raw flash addresses and never touch the bootloader.
6. **Before the owner flashes:** a full backup, the way back (M-VAVE's updater or a browser installer's official
   firmware), and the rescue path. The base's README says how its rescue mode starts. The community guide
   [Read this before flashing](https://www.reddit.com/r/MVaveFM1/comments/1xzt2xq/read_this_before_flashing_custom_firmware_or_if/)
   covers m-bootloader and recovery. Keep the installer tab in front and the computer awake while it writes.
7. **Licence and credits.** Keep the base's licence file and name every project the code comes from in the README.
8. **Hand over:** the `.fwsc` file, a short manual (what it is, a table of every control, how to install, how to go
   back, licences) and one or two screenshots.
9. **Publish:** a public repository with a licence, a GitHub release with the `.fwsc`, and the topic
   `synthcoders-firmware`, so directories pick it up.

## More

- `references/pitfalls.md`: what went wrong in real projects, and the fix (rescue, USB, settings, MIDI CCs)
- `references/audio-dsp.md`: fixed-point audio, CPU budget, loudness
- `references/setup-windows.md`: a tested native Windows build setup without Docker or WSL (Dinghy)
- Deeper references by others, with thanks:
  [felucca-to-fm1-base](https://github.com/charlesvestal/fm1-base/tree/main/skill/felucca-to-fm1-base)
  (moves a Felucca-based firmware onto fm1-base),
  [maxfridbe/mvave-fm1](https://github.com/maxfridbe/mvave-fm1) (hardware details, base comparison, backup and
  recovery), [hugelton/felucca-bsp](https://github.com/hugelton/felucca-bsp) (the board support package under
  fm1-base).
