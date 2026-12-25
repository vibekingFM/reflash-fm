# The test bench on the web

[synthcoders.com/bench](https://synthcoders.com/bench/) is the machine in a browser tab, with all the test tools of this skill in it. The person plays there, you test there. It runs on their
computer, inside that tab: no server, no Node, nothing to install, nothing uploaded. You stay in the chat; the page is only the synth on the table between you.

## Together with the person, on their computer

Say it in one sentence: "Open synthcoders.com/bench in Chrome or Edge, press *Choose the folder* and pick FOLDER." It is the project folder, the one with `controls.json`. The browser asks them
once whether the page may use it. From then on:

- **Every new build is there by itself.** You run `./build.sh`, they hear the difference.
- **What they say about a moment** ("Good", "Not good", a few words) lies in `preview/said/`. `heard` plays you that very moment again.
- **You test there too, with a note in the folder.** Write the command into `bench/do.txt`, exactly as you would give it to `fm1.mjs`; the page takes the note away, runs it and writes
  the answer into `bench/did.txt`. Pictures and sounds land where they always do, in `preview/`. Then look at them.

```sh
b() { mkdir -p bench; rm -f bench/did.txt; printf '%s\n' "$1" > bench/do.txt
      i=0; while [ ! -s bench/did.txt ] && [ $i -lt 300 ]; do sleep 0.3; i=$((i+1)); done; cat bench/did.txt; }
b 'hand . "keys C4 for 800"'
```

```powershell
function b($c) { mkdir bench -Force | Out-Null; rm bench/did.txt -ea 0; Set-Content bench/do.txt $c
  for ($i=0; $i -lt 300 -and !((gi bench/did.txt -ea 0).Length); $i++) { sleep -m 300 }; gc bench/did.txt }
b 'hand . "keys C4 for 800"'
```

If `do.txt` is still there after ten seconds, the page is closed or the folder not allowed: ask them to open it. `check` takes some minutes: write the note, do something else, look for the answer later.
Several lines in one note run one after the other. The person sees each of your tests next to the synth, with its picture. That is worth something: they see that you try things.

## Which way fits

| Where you work | Do |
| --- | --- |
| on their computer | the bench with the folder, as above. If Node is there, `node tools/fm1/fm1.mjs ...` does the same without the page, also while they are away; the numbers are the same |
| on their computer, and they have only Safari or Firefox | those cannot follow a folder. They open the `.fwsc` and `controls.json` there by hand, or you run `fm1.mjs live .` and give them http://localhost:4173/ |
| you have a browser of your own | open the page, give it the firmware file or a link, then in the page `await bench('hand . "keys C4 for 800"')`, or type into the field. The text comes back, the pictures stand on the page |
| in the cloud, they are on a phone or elsewhere | test with `fm1.mjs` where you are. For them: `fm1.mjs live . --to play`, commit and push that folder to a public repository of theirs (they have to know that it is public), and send the link it prints. Their browser fetches the two files and plays them |
| in the cloud, nothing public | `fm1.mjs page . --ask`: one file with everything in it. "Tell the AI" copies a few lines, they paste them into the chat, you run `fm1.mjs heard "what they pasted"` |

Only building needs more than a browser: the chip's compiler, or GitHub does it ([setup.md](setup.md)). What needs another program (`film`, building a twin, `share`) does not run on the page.
