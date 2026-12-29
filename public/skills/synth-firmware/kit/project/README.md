# @Name@

<!-- One sentence: what it is and why someone wants to play it. Then a screenshot or a film. -->

A firmware for the M-VAVE FM-1.

## Play

<!-- What to press first. Then the controls, the way controls.json has them: a short table per page. -->

## Install

Get `@slug@.fwsc` from the [releases](../../releases) or build it, then open it at
[synthcoders.com/play/open](https://synthcoders.com/play/open) (Chrome or Edge on a computer): play it there, and install it
from the same page. Other ways: [M-Flasher](https://github.com/jvitkauskas/m-flasher), or `python3 tools/fm1_install.py
@slug@.fwsc` (needs mido and python-rtmidi). The original firmware can be put back the same way at any time. If something goes wrong: hold **OCT-**
while switching on, then install again.

## Build

```sh
./build.sh                            # build/@slug@.fwsc
node tools/fm1/fm1.mjs check .        # plays it on an emulated FM-1 and checks every control
```

## License

GPL-3.0-only, see [LICENSE](LICENSE). Built on [Dinghy](https://github.com/zvenson/dinghy) by zvenson, which stands on
[Felucca](https://github.com/hugelton/Felucca) by Leo Kuroshita (Hügelton Instruments) and
[SLOOP](https://github.com/isod89/sloop-fm1) by isod89. Who made what: [LICENSING.md](LICENSING.md).
