# Pitfalls and their fixes

| Problem | Cause | Fix |
| --- | --- | --- |
| A "finished firmware" turned out to be a PC prototype that only renders WAVs | Engine without the platform | Build it into Dinghy; say clearly what it is before anyone flashes |
| Engine won't build for the chip (float in a setter, 64-bit divisions) | Desktop code | Tables, Newton reciprocal, exp2-based inverse, normalised 32-bit division |
| Device vanished from USB after flashing | The app blocks `platform_poll()` / USB too long | Never block the main loop, draw in strips; reflash via rescue mode (OCT- at power-on) |
| `FM-1 not found`, Windows shows no device | App without USB running, charge-only cable, hub or dock | Rescue mode; a data cable straight into the computer |
| Screen black even with OCT-, no USB device at all, charge LED on | Boot area damaged; the chip's emergency mode needs a key on D+/D- at power-on, which a PC cannot send | Try the button combos first (2 min on; OCT- + OCT+ for 10 s; OCT- + OCT+ + HOME for 5 s; three restarts). Otherwise a "transporter": a Seeed XIAO RP2040 with a USB-C pigtail and [Quixotic7/MvaveFM1Unbricker](https://github.com/Quixotic7/MvaveFM1Unbricker), then stock V15, then normal install |
| In rescue mode the device reports `FM-1_73010000` / `Penumbra FM-1 0` | Normal | Use `--port "Penumbra FM-1 0"`; the installer writes normally |
| Settings gone after switching firmware | All firmwares share the settings sector | Your own `STORE_MAGIC`; warn users that one fresh start happens |
| MIDI CC 32 to 43 collided | CC 32 to 63 are the LSB of 0 to 31 | Put parameters on 102 to 119 or 70 to 90 |
| Shell scripts break | CRLF line endings | `.gitattributes`: `*.sh text eol=lf`, `*.py text eol=lf` |
| A build check crashes on non-ASCII comments | File not read as UTF-8 | Open files as UTF-8 in `tools/build.py` |
| A 32-bit parameter mask ran out (over 32 parameters) | `uint32_t` bit mask | A byte array instead |
| Emulator stutters | PC too slow to emulate 240 MHz | "Use larger audio buffer"; never "Use 60 MHz"; judge sound on the device |
| Loading a .fwsc from a local server into the emulator: "Failed to fetch" | The browser blocks it | Use "Open .fwsc..." |
| python-rtmidi won't install | No wheels for Python 3.13 | A Python 3.12 virtual environment (see `setup-windows.md`) |
| JieLi toolchain installer stops with two Chinese error messages | Installer problem | Unpack it with innoextract instead |
| Ogg files fail to decode | Extra Ogg skeleton stream (`fishead`) | Keep only the Vorbis stream before decoding |
