// Copies the FM-1 emulator (fm1-emu by Joakim Eriksson, MIT, https://github.com/joakimeriksson/fm1-emu) from its
// GitHub Pages site into public/emu, so the player runs on synthcoders.com itself: nothing loads from another site,
// and one click (or none) starts it. Run by hand or by the weekly import: node scripts/sync-emulator.mjs
//
// Small changes to the copy, each checked (if one no longer applies, the script stops and the old copy stays):
//   1. main.js does not read the FM-1 Firmware Hub's list when a package is linked (a request to another site,
//      and up to 3 seconds before the emulator starts).
//   2. main.js starts at once with ?autostart=1, where the browser lets the page play sound (else Start shows).
//   3. main.js plays through the sound the page opened with the press on Play (src/lib/player.ts): Safari and iPhones
//      allow sound only within that press, and the emulator is loaded a moment later.
//   4. main.js takes the computer's keys by their place, so every keyboard layout plays the same notes, and tells the page
//      where the keys sit on the panel, so it can write the letters on them (src/lib/emulatorKeys.ts).
//   5. The sound mends itself: a synth that breaks up moves to a larger audio buffer while it runs, or gets another speed,
//      which is kept for that firmware only (scripts/emulator/sound.js and move.js, the page's switch in PlayerSettings).
//   6. index.html loads no picture from another site (the release film's preview, hidden in the embed anyway).
//   7. The embed's "full page" link goes to the author's own site, not to this copy.
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const SOURCE = "https://joakimeriksson.github.io/fm1-emu/";
const REPO = "joakimeriksson/fm1-emu";
const OUT = path.join(process.cwd(), "public", "emu");
const SCRIPTS = ["main.js", "worklet.js", "jit.js", "fwsc.js", "persistence.js", "tryout.js", "panel3d.js"];
const PAGES = {
  "": ["index.html", "style.css", ...SCRIPTS, "fm1.glb", "firmwares.json", "fm1_web.wasm", "fonts/archivo-latin.woff2"],
  "smk37/": ["index.html", "style.css", ...SCRIPTS, "firmwares.json", "fm1_web.wasm", "fonts/archivo-latin.woff2"],
};
const OPTIONAL = new Set(["smk37/panel3d.js"]);

async function get(file) {
  const res = await fetch(SOURCE + file, { headers: { "User-Agent": "synthcoders-sync" } });
  if (res.status === 404 && OPTIONAL.has(file)) return null;
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

function patch(text, from, to, what) {
  if (!text.includes(from)) throw new Error(`the emulator changed, this no longer applies: ${what}`);
  return text.replace(from, to);
}

/** What is added to the emulator's own files. */
const added = (name) => readFile(new URL(`emulator/${name}.js`, import.meta.url), "utf8");
const [KEYS, SOUND, MOVE] = await Promise.all(["keys", "sound", "move"].map(added));

function patchMain(js, dir) {
  js = patch(
    js,
    'document.getElementById("fullpage").href = `./${',
    `document.getElementById("fullpage").href = \`${SOURCE}${dir}\${`,
    "the full page link (main.js)",
  );
  js = patch(
    js,
    'const newcomers = DEVICE === "fm1"\n',
    '// (synthcoders: not with a linked package, so the page asks no other site)\nconst newcomers = DEVICE === "fm1" && !params.has("package")\n',
    "the Hub's list (main.js)",
  );
  if (!/^const params = /m.test(js.slice(0, js.indexOf("const newcomers")))) throw new Error("main.js: params is not defined before the Hub's list");
  js = patch(
    js,
    "  ac = new AudioContext({ sampleRate: 44100, get latencyHint() { bufferRead = true; return latency; } });\n",
    `  // (synthcoders: the press on Play already opened the sound in the page around this frame, src/lib/player.ts)
  ac = auto && window.parent !== window ? window.parent.synthcodersSound?.() ?? null : null;
  const opened = ac !== null;
  if (opened) bufferRead = true;
  else ac = new AudioContext({ sampleRate: 44100, get latencyHint() { bufferRead = true; return latency; } });
`,
    "the page's sound (main.js)",
  );
  // (a sound opened by a press is on its way: a busy phone gets the time it needs)
  js = patch(js, "setTimeout(() => resolve(false), 500)", "setTimeout(() => resolve(false), opened ? 4000 : 500)", "the wait for sound (main.js)");
  js = patch(js, 'const padKey = (k) =>', `${KEYS}const padKey = (k) =>`, "the keys' places (main.js)");
  js = js.replaceAll("padKey(e.key)", "padKey(placeOf(e))").replaceAll("keyId(e.key, e.shiftKey)", "keyId(placeOf(e), e.shiftKey)");
  if (js.split("placeOf(e)").length !== 5) throw new Error("the emulator changed, this no longer applies: the keys' places (main.js)");
  const worklet = js.match(/addModule\(("worklet\.js\?v=[\w-]+")\)/);
  if (!worklet) throw new Error("the emulator changed, this no longer applies: the worklet's address (main.js)");
  js = js.replace(worklet[0], "addModule(WORKLET)");
  js = patch(js, "const perf = {\n", `const WORKLET = new URL(${worklet[1]}, location.href).href;\n${SOUND}const perf = {\n`, "the sound's repair (main.js)");
  js = patch(
    js,
    "    if ((hungry || this.bad >= 3) && warnBox.hidden && !this.dismissed) this.warn(over, hungry);\n",
    `    // (synthcoders: a first larger buffer is hardly felt, so one bad second is enough for it)
    const soon = late && !over && latency === "interactive" && stored(MEND) !== "0";
    if ((hungry || soon || this.bad >= 3) && warnBox.hidden && !this.dismissed && !mendSound(over, hungry)) this.warn(over, hungry);
`,
    "the moment the sound is repaired (main.js)",
  );
  js = patch(js, "    warnBox.hidden = false;\n", "    text.textContent = soundTrouble(over, hungry, fix);\n    warnBox.hidden = false;\n", "the warning's words (main.js)");
  js = patch(
    js,
    "const catalogMin = () => running ?",
    'const catalogMin = () => Math.max(clockOf(params.get("mhz")) ?? 0, running ?',
    "the measured speed (main.js)",
  );
  js = patch(js, "minMhzOf(fw, running.record.hash) : 0;", "minMhzOf(fw, running.record.hash) : 0);   // (synthcoders: a link's speed is its minimum)", "the measured speed (main.js)");
  // a speed is kept for the firmware it was picked for, not for all of them
  js = patch(
    js,
    'clockOf(params.get("mhz")) ?? clockOf(stored("fm1.mhz"))',
    'clockOf(stored(CLOCK)) ?? clockOf(params.get("mhz"))',
    "the kept speed (main.js)",
  );
  js = patch(
    js,
    '  if (url.protocol !== "https:") return null;\n',
    "  if (url.origin !== location.origin) return null;   // (synthcoders: a link never brings a firmware from another site)\n",
    "packages from this site only (main.js)",
  );
  js = patch(js, "let pickedMhz = ", 'const CLOCK = params.has("package") ? `synthcoders:speed:${params.get("package").replace(/^https?:\\/\\/[^/]+/, "")}` : "fm1.mhz";\nlet pickedMhz = ', "the kept speed (main.js)");
  js = js.replace('store("fm1.mhz", pickedMhz)', "store(CLOCK, pickedMhz)").replace('store("fm1.mhz", c)', "store(CLOCK, c)").replace(', "fm1.mhz"].map((k)', ", CLOCK].map((k)");
  if (js.split('"fm1.mhz"').length !== 2) throw new Error("the emulator changed, this no longer applies: the kept speed (main.js)");
  return patch(
    js,
    "  tryStart(true);\n}\n",
    '  tryStart(true);\n} else if (params.get("autostart") === "1") tryStart(true);   // (synthcoders: the player starts it at once)\n',
    "the start (main.js)",
  );
}

/** The running machine can move to another sound (scripts/emulator/move.js). */
function patchWorklet(js) {
  js = patch(js, "function jitImports(exports, stats) {\n  let next;\n  return {\n", `function jitImports(exports, stats) {
  let next;
  const blocks = [];
  const place = ({ slot, bytes, hRead, hWrite, hOp }) => {
    const x = exports(), table = x.__indirect_function_table;
    if (slot >= table.length) table.grow(slot + 256 - table.length);
    const env = { memory: x.memory, h_read: table.get(hRead), h_write: table.get(hWrite), h_op: table.get(hOp) };
    table.set(slot, new WebAssembly.Instance(new WebAssembly.Module(bytes), { env }).exports.run);
  };
  return {
    blocks,
    restore(kept) {
      kept.forEach(place);
      blocks.push(...kept);
    },
`, "the compiled blocks (worklet.js)");
  js = patch(js, "        table.set(slot, run);\n", "        table.set(slot, run);\n        blocks.push({ slot, bytes, hRead, hWrite, hOp });\n", "a compiled block (worklet.js)");
  js = patch(
    js,
    "    x = (await WebAssembly.instantiate(this.module, { env: jitImports(() => x, this.jit) })).exports;\n",
    "    const host = jitImports(() => x, this.jit);\n    x = (await WebAssembly.instantiate(this.module, { env: host })).exports;\n",
    "the emulator's host (worklet.js)",
  );
  js = patch(js, "    this.x = x;                         //", "    this.host = host;\n    this.x = x;                         //", "the emulator's host, kept (worklet.js)");
  js = patch(
    js,
    '      if (m.type === "boot") {\n',
    `      if (m.type === "prepare") {
        this.module = await WebAssembly.compile(m.wasm);
        this.port.postMessage({ type: "ready" });
      } else if (m.type === "give") this.give();
      else if (m.type === "take") this.take(m.state);
      else if (m.type === "boot") {
`,
    "the messages (worklet.js)",
  );
  return patch(js, "  async boot(m, token) {\n", `${MOVE}  async boot(m, token) {\n`, "the move (worklet.js)");
}

function patchPage(html, dir) {
  html = patch(html, 'id="fullpage" href="./"', `id="fullpage" href="${SOURCE}${dir}"`, "the full page link (index.html)");
  html = html.replace(/<img [^>]*src="https?:\/\/[^"]*"[^>]*>/g, "");
  const foreign = html.match(/<(script|link|img|iframe)[^>]*(src|href)="https?:\/\/(?![^"]*joakimeriksson\.github\.io)[^"]*"[^>]*>/g)
    ?.filter((tag) => !/^<link[^>]*rel="(canonical|me)"/.test(tag));
  if (foreign?.length) throw new Error(`index.html loads from another site: ${foreign[0].slice(0, 120)}`);
  return html;
}

const stamp = (await (await fetch(SOURCE, { headers: { "User-Agent": "synthcoders-sync" } })).text()).match(/main\.js\?v=([\w-]+)/)?.[1];
if (!stamp) throw new Error("the emulator's page names no build (main.js?v=...)");
const copies = new Map();
for (const [dir, files] of Object.entries(PAGES)) {
  for (const name of files) {
    let body = await get(dir + name);
    if (!body) continue;
    if (name === "main.js") body = Buffer.from(patchMain(body.toString("utf8"), dir));
    if (name === "worklet.js") body = Buffer.from(patchWorklet(body.toString("utf8")));
    if (name === "index.html") body = Buffer.from(patchPage(body.toString("utf8"), dir));
    copies.set(dir + name, body);
  }
}
// Browsers keep these files for a day by their address. fm1-emu's build number stays the same when only our changes do, so
// the address also carries what is in the files: a changed player is loaded at once.
const content = createHash("sha256");
for (const body of copies.values()) content.update(body);
const version = `${stamp}-${content.digest("hex").slice(0, 8)}`;
const tmp = `${OUT}.new`;
await rm(tmp, { recursive: true, force: true });
for (const [name, body] of copies) {
  const to = path.join(tmp, name);
  await mkdir(path.dirname(to), { recursive: true });
  await writeFile(to, /\.(js|html)$/.test(name) ? body.toString("utf8").replaceAll(`?v=${stamp}`, `?v=${version}`) : body);
}
const license = await (await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/LICENSE`)).text();
await writeFile(path.join(tmp, "LICENSE"), license);
await writeFile(
  path.join(tmp, "SOURCE.md"),
  `# fm1-emu\n\nA copy of [fm1-emu](https://github.com/${REPO}) by Joakim Eriksson (MIT, see LICENSE), taken from\n${SOURCE} (build ${stamp}) by scripts/sync-emulator.mjs. Do not edit here: run the script.\n`,
);
await rm(OUT, { recursive: true, force: true });
await rename(tmp, OUT);
console.log(`emulator ${version} copied to public/emu`);
