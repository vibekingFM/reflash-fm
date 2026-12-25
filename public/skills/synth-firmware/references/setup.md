# What the computer needs

Everything runs on the person's own computer. You set it up, they only say yes: tell them in one sentence what it is and how big (the chip's compiler, 80 MB, comes from its maker), then

```sh
sh scripts/setup.sh          # Linux, Mac, WSL: gets what is missing, ends with what is still open
```

| Computer | Besides |
| --- | --- |
| Linux (x86-64), cloud sessions | nothing |
| Mac | the compiler is a Linux program and runs in Docker; setup.sh gets that too, the first start asks the person for a click. `build.sh` uses it by itself |
| Windows | once, in PowerShell: `wsl --install`, a restart, then `wsl sh scripts/setup.sh`. From then on work in there, in the Linux folders, not under /mnt/c. What `live` shows opens in the normal browser |

`node scripts/fm1.mjs ready` looks at everything again and says exactly what is missing. ffmpeg is only for films.

- **No network to github.com or pkgman.jieliapp.com** (some cloud environments): say which address is blocked and ask the
  person to allow it. If the pieces are already on the computer: `JIELI_TOOLCHAIN=.../toolchain`, `AC79_SDK=...`,
  `DINGHY_DIR=...` point to them.
- **The test tool** downloads its emulator once from synthcoders.com (4 MB). Without network: `FM1_EMU_WASM=/path/fm1_web.wasm`.
- `check` takes one to four minutes and uses all processor cores but one.
- Shell scripts with Windows line endings do not run: `.gitattributes` with `*.sh text eol=lf`.

## So that the person can play it

- **On their computer:** `node tools/fm1/fm1.mjs live .` in the background. It opens the synth in their browser, from this computer and only for this computer. Each new build appears there by itself. "Good",
  "Not good" and a few words land in `preview/said/`, and `heard` plays you that very moment again.
- **They are on a phone, or you work in the cloud:** `fm1.mjs page . --ask` makes one file with everything in it. Give it to them in the chat. "Tell the AI" copies a few lines, they paste them, you run
  `fm1.mjs heard "what they pasted"`. Nothing of it needs a server.

A chat without a shell cannot build anything: say so, and point them to one that has it. What a cloud session has not pushed or sent is gone when it ends: keep the project in a repository of theirs, or
send them `share/NAME.zip`.
