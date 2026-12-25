# What the computer needs

`node scripts/fm1.mjs ready` looks at all of this and says exactly what is missing. Run it first, solve what you can yourself, and tell the person the rest in one sentence.

**Without a computer:** a cloud session of a coding agent, started from a phone, is enough to make, play, measure and share a firmware. The person tries it on the phone, by a link or a
file: [bench.md](bench.md). Only putting it onto the synth needs a
computer with Chrome or Edge and a cable. A chat without a shell cannot build anything: say so, and point them to a session that has one. In the cloud the network is often closed:
`ready` names the addresses to allow. What is not pushed or sent is gone when the session ends: keep the project in a repository of theirs, or send them `share/NAME.zip`.

`scripts/new.py` gets the chip's compiler (JieLi's own, about 80 MB, into `~/.jieli`) and three small files of the maker's
SDK (into `~/fw-AC79_AIoT_SDK`) if they are missing. Tell the person before the first download what it is and how big.

| Computer | Needs |
| --- | --- |
| Linux (x86-64), cloud sessions | Python 3 with Pillow and numpy, a C compiler for the tests. Node 20 or newer, unless you test on the web page. ffmpeg for films |
| Mac | the same, and Docker running: the compiler is a Linux program (`build.sh` uses Docker by itself) |
| Windows | WSL (`wsl --install`, then Ubuntu), and in it everything as on Linux. Work in the Linux folders, not under /mnt/c |
| Any of them, nothing big installed | git, Python with Pillow and numpy, and a GitHub account of the person: GitHub builds, the web page plays and tests |

**When GitHub builds:** `new.py NAME FOLDER --github`, make it a repository of theirs (ask first; a public one everybody can read, in a private one GitHub gives a limited number of free minutes a month), then
`python3 tools/fm1/github_build.py` instead of `./build.sh`. It sends the folder as it is to the branch `try`, waits, and puts the firmware into `build/`, where the [bench](bench.md) finds it by itself; or it
prints what the compiler did not like. A round takes minutes instead of seconds: change several things at once, and work out pictures and sounds here before you send them.

- **No network to github.com or pkgman.jieliapp.com** (some cloud environments): say which address is blocked and ask the
  person to allow it. If the pieces are already on the computer: `JIELI_TOOLCHAIN=.../toolchain`, `AC79_SDK=...`,
  `DINGHY_DIR=...` point to them.
- **The test tool** downloads its emulator once from synthcoders.com (4 MB). Without network: `FM1_EMU_WASM=/path/fm1_web.wasm`.
- `fm1.mjs` needs nothing else installed. `check` takes one to four minutes, a round of `look` ten to thirty seconds; both use all processor cores but one.
- Shell scripts with Windows line endings do not run: `.gitattributes` with `*.sh text eol=lf`.

## So that the person can try it, and you can test

Nothing has to be installed for that: the machine and the test tools run in a browser tab. [bench.md](bench.md)
