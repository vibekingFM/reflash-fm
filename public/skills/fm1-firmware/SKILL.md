---
name: fm1-firmware
description: Build custom firmware for the M-VAVE FM-1 pocket synth (and the SMK-37 keyboards) on the open Dinghy / Felucca platform - synths, games, soundboards, groove tools, anything that runs on the 240x240 screen, 27 keys, 4 knobs and the audio out. Covers the toolchain, the JieLi AC791N chip rules (no FPU, no 64-bit division, the ROM address trap), the platform API, firmware identity, build, emulator, safe flashing over USB MIDI and the rescue mode. Use it whenever someone wants to make something for the FM-1, M-VAVE, Felucca, Dinghy, SLOOP, JieLi AC791N / WL82 or a .fwsc file, even if they only ask "can I program my little synth to do X?".
license: CC0-1.0
---

# Building FM-1 firmware

Published by synthcoders.com (CC0). Written from firmwares that run on real devices.

## Starting point

Do not start from an empty folder. Copy an open firmware and change only the app:

- **[zvenson/dinghy](https://github.com/zvenson/dinghy)** (GPL-3.0): a minimal app platform built on Felucca's
  hardware layer. The platform (`firmware/src/platform.c`, `hal/`, updater, USB, rescue) stays untouched; an app is
  essentially **one file**, `firmware/src/dinghy.c`, plus your own headers and tables. Best start for anything new.
- **[hugelton/Felucca](https://github.com/hugelton/Felucca)** (GPL-3.0): the full multi-engine synth most community
  firmwares fork. Start here only if you want to change an existing synth rather than build a new app.
- Ideas and reusable code: [awesome-fm-1](https://github.com/cicloid/awesome-fm-1) and
  [synthcoders.com/m-vave/fm-1](https://synthcoders.com/m-vave/fm-1). Search GitHub too; a web search finds little.

Your firmware inherits the licence of what you copied (GPL-3.0 for both above). Keep the licence file and say so.

## Workflow

1. **Agree on the idea and the controls first.** What it does, which keys, knobs and buttons do what, whether it
   needs a sound engine, samples or saved settings. Read `references/hardware-and-api.md` before proposing controls,
   so they fit the real panel.
2. **Copy the base project** into a new folder (leave the original untouched).
3. **Give it its own identity** (see below), so it never reads another firmware's settings.
4. **Write the app** following the hard rules below.
5. **Build**, then run the host test and look at one or two rendered screen PNGs.
6. **Try it in the browser emulator** before touching hardware.
7. **Flash only when the owner says so**, and tell them how to get back (stock firmware, rescue mode).
8. **Write a short manual**: what it is, a table of every control, how to install, how to go back, licences.

## Hard rules (break one and the device locks up or fails silently)

**Chip:** JieLi AC791N (WL82), pi32v2 CPU at 240 MHz, **no FPU, no libgcc**.
- No `float` or `double` anywhere, not even in constant expressions the compiler might not fold.
- No 64-bit division or modulo. 32x32 to 64-bit multiplication is fine (`(int64_t)a * b >> 30`); 32-bit hardware
  division exists.
- No immediates in `0xFFC00000..0xFFCFFFFF` (int32 -4194304 to -3145729): that is ROM address space and gets loaded
  wrongly. Split such constants differently (negate, shift, load from a table).
- Register access only inside `hal/`.
- Dinghy's build checks all of this and stops. Never switch the checks off.

**Audio interrupt** `app_audio(int32_t *out, uint32_t n)`: n = 256 stereo frames, 44.1 kHz, Q15, `out` arrives
zeroed, budget 5.8 ms. No game logic, no flash access, no drawing in it. Input reaches it through a single-producer,
single-consumer ring filled by the main loop. Add to `out`, then clamp to +-32767.

**Main loop** `app_main` never returns and calls `platform_poll()` every few milliseconds: USB MIDI, the updater and
the watchdog live on it. Never block. Redraw the screen in strips (at most one strip per pass), no busy waits. A
firmware that blocks here disappears from USB and needs the rescue mode to be replaced.

**Memory:** `.data + .bss` is about 96 KB, so put big buffers in the pool with
`__attribute__((section(".pool")))` (about 336 KB). The flash image can be about 580 KB. Write settings only from
the main loop, only when something changed, debounced (for example 2 s after the last change, while nothing plays).

**Tables** (sine, exp2, curves, note frequencies): generate them as a header with a Python script using only the
standard library, instead of computing them at runtime.

## Identity

In `tools/build.py`: `BOARD_PREFIX["fm1"]`, `PRODUCT`, `SCREEN_NAME` (only letters the loader font has),
`SCREEN_COLOUR` (RGB565), `DATA_FAMILY`. In `firmware/src/dinghy.c`: `APP_NAME`. In `firmware/src/store.h`: your own
`STORE_MAGIC` (4 ASCII characters).

Dinghy's installer accepts identities of the form `FM-1_9NN`; Dinghy itself uses 99. Pick another number and check
the community lists that nobody else uses it. A dev build is `..._9N0`, `--release 0.X` gives `..._9NX`.

## Build (Windows, PowerShell, in the project folder)

```powershell
$env:JIELI_TOOLCHAIN = "$HOME\.jieli\pi32"; $env:AC79_SDK = "$HOME\.jieli\ac79_sdk"; python tools/build.py --release 0.1
```

Result: `build/dinghy-0.1.fwsc`. The output lists image size, RAM, pool and the checks. Extra defines:
`$env:DINGHY_DEFS = '-DFOO'`. For the SMK-37: `--board smk37`. Setting up a new PC: `references/setup-windows.md`.

## Test

Host run (PC simulation, writes WAV and screen PNGs to `build/host/`):

```bash
CC="python -m ziglang cc" sh tests/run_host.sh
```

Scripts in `tests/scripts/*.txt` press keys at given times. Then the browser emulator:
`https://joakimeriksson.github.io/fm1-emu/?fw=local&mhz=240`, load the file with "Open .fwsc...". If the sound
stutters, the PC is too slow: use the larger audio buffer, never "Use 60 MHz" (it falsifies the DSP load).

## Flash (only with the owner's explicit OK)

```bash
python -u tools/fm1_install.py --info
python -u tools/fm1_install.py build/<name>-v0.1.fwsc --port "<port from --info>" --yes
```

Run `--info` again afterwards; it should show your identity as running. An interrupted install can simply be
started again. Browser installers (Chrome or Edge, Web MIDI) do the same without Python.

**Device not found:** rescue mode. Unplug USB, switch the FM-1 fully off, **hold OCT-**, switch on, release at the
updater screen, plug USB back in. It then reports as `FM-1_73010000` on port `Penumbra FM-1 0`, and the installer
writes over it normally. Back to stock: M-VAVE's updater or any browser installer's "official firmware" option.

## More

- `references/hardware-and-api.md`: key, button and encoder IDs, display, storage, MIDI, app skeleton
- `references/audio-dsp.md`: fixed-point audio, CPU budget, loudness
- `references/pitfalls.md`: what went wrong in real projects, and the fix
- `references/setup-windows.md`: toolchain on a new Windows PC
