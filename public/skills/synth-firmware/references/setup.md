# What the computer needs

`node scripts/fm1.mjs ready` looks at all of this and says exactly what is missing. Run it first, solve what you can yourself, and tell the person the rest in one sentence.

**Without a computer:** a cloud session of a coding agent, started from a phone, is enough to make, play, measure and share a firmware. The person tries it on the phone: `fm1.mjs page .` writes one file
with the whole machine in it that opens in any browser; send it to them the way your surroundings allow (a file, a preview, a private page). Only putting it onto the synth needs a
computer with Chrome or Edge and a cable. A chat without a shell cannot build anything: say so, and point them to a session that has one. In the cloud the network is often closed:
`ready` names the addresses to allow. What is not pushed or sent is gone when the session ends: keep the project in a repository of theirs, or send them `share/NAME.zip`.

`scripts/new.py` gets the chip's compiler (JieLi's own, about 80 MB, into `~/.jieli`) and three small files of the maker's
SDK (into `~/fw-AC79_AIoT_SDK`) if they are missing. Tell the person before the first download what it is and how big.

| Computer | Needs |
| --- | --- |
| Linux (x86-64), cloud sessions | Python 3 with Pillow and numpy, Node 20 or newer, a C compiler for the tests. ffmpeg for films |
| Mac | the same, and Docker running: the compiler is a Linux program (`build.sh` uses Docker by itself) |
| Windows | WSL (`wsl --install`, then Ubuntu), and in it everything as on Linux. Work in the Linux folders, not under /mnt/c |

- **No network to github.com or pkgman.jieliapp.com** (some cloud environments): say which address is blocked and ask the
  person to allow it. If the pieces are already on the computer: `JIELI_TOOLCHAIN=.../toolchain`, `AC79_SDK=...`,
  `DINGHY_DIR=...` point to them.
- **The test tool** downloads its emulator once from synthcoders.com (4 MB). Without network: `FM1_EMU_WASM=/path/fm1_web.wasm`.
- `fm1.mjs` needs nothing else installed. `check` takes one to four minutes, a round of `look` ten to thirty seconds; both use all processor cores but one.
- Shell scripts with Windows line endings do not run: `.gitattributes` with `*.sh text eol=lf`.

## So that the person can try it

Nothing has to be installed for this, and nothing is put onto a synth.

| Where you work | Do |
| --- | --- |
| on their computer | `fm1.mjs live .` in the background, then give them http://localhost:4173/ . It is reachable from this computer only. Each new build appears by itself; what they say is in `preview/said/` |
| in the cloud, and you can show a private page or send a file | `fm1.mjs page . --ask`: one file, works on a phone too. "Tell the AI" copies a few lines, they paste them into the chat, you run `fm1.mjs heard "what they pasted"` |
| in the cloud, with a public repository of theirs | `fm1.mjs live . --to play`, commit and push the folder (they have to know that it is public), then the link that the command prints: synthcoders.com fetches the files into their browser and plays them there. Our site stores nothing |

A twin of another synth has `fm1.mjs page twin` only.
