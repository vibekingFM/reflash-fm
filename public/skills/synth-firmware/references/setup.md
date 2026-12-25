# What the computer needs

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
- **Seeing it live:** the player on synthcoders.com opens a `.fwsc` from the computer. The person can play it there with
  mouse, keyboard and sound before anything is installed. Offer that as soon as it is worth it.
