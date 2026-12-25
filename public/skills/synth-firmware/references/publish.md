# Onto the device, and out into the world

## The first install

Only after a clear yes to exactly this. Before it, in plain words:

1. **It replaces the firmware that is on it now.** Songs and sounds of the old one may be lost: save them first with its
   own backup if they matter. The way back is always open: the original firmware or any other installs the same way.
2. **The rescue:** if the screen stays dark or it hangs, switch it off, hold **OCT-**, switch it on, and install again. Do not
   panic, do not unplug while it writes.
3. **A USB data cable straight into the computer**, no hub; the battery not empty; the computer stays awake.

Then the person opens [synthcoders.com/play/open](https://synthcoders.com/play/open) in Chrome or Edge on their computer,
drops the `.fwsc` in, can play it there once more, and presses "Install on your FM-1". The file stays on their computer.

If that does not work: [M-Flasher](https://github.com/jvitkauskas/m-flasher) (an app for Windows, macOS and Linux; it can also
make a complete backup, a very good idea the first time), or from the project folder `python3 tools/fm1_install.py
build/NAME.fwsc` (needs `pip install mido python-rtmidi`; not from WSL or the cloud, the synth is out of reach there). You do
not start an install yourself without that yes.

After it, let them try it and ask three things: Is it loud enough? Do the knobs feel right? What did you do first? Then
adjust. That is a round of the loop, and the best one.

| Trouble | Do |
| --- | --- |
| the synth is not found | another cable (many only charge), directly into the computer, close other programs that use MIDI |
| it broke off while writing | start the install again, it continues |
| dark, also with OCT- held | leave it on for two minutes; OCT- and OCT+ for 10 seconds; then the community's guides on recovery at synthcoders.com |
| settings are gone after changing firmware | normal: every firmware keeps its own |

## Publishing

- A public repository with the source, `LICENSE`, `LICENSING.md`, README and `controls.json`. GPL-3.0 asks for the source with
  every `.fwsc` you give away.
- README: the one sentence, a film or picture (`fm1.mjs film . "tempo 120; tap PLAY; beat 16; turn KNOB1 +20; beat 32" --out docs/film.mp4`; `beat` keeps the hands in time), what to press first,
  controls, install and way back, who made what.
- Push a tag `v0.1`: the project's GitHub workflow builds, tests and publishes the release with a proof that the file came from
  this source. Or `./build.sh --release 0.1` and attach the `.fwsc` to a release by hand.
- Add the topic `synthcoders-firmware` to the repository, then it shows up on [synthcoders.com](https://synthcoders.com/submit).
- Create repositories, push and publish only when the person asked for it.
