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
//   4. index.html loads no picture from another site (the release film's preview, hidden in the embed anyway).
//   5. The embed's "full page" link goes to the author's own site, not to this copy.
import { mkdir, rm, rename, writeFile } from "node:fs/promises";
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
  const worklet = js.match(/addModule\(("worklet\.js\?v=[\w-]+")\)/);
  if (!worklet) throw new Error("the emulator changed, this no longer applies: the worklet's address (main.js)");
  js = js.replace(worklet[0], `addModule(new URL(${worklet[1]}, location.href).href)`);
  return patch(
    js,
    "  tryStart(true);\n}\n",
    '  tryStart(true);\n} else if (params.get("autostart") === "1") tryStart(true);   // (synthcoders: the player starts it at once)\n',
    "the start (main.js)",
  );
}

function patchPage(html, dir) {
  html = patch(html, 'id="fullpage" href="./"', `id="fullpage" href="${SOURCE}${dir}"`, "the full page link (index.html)");
  html = html.replace(/<img [^>]*src="https?:\/\/[^"]*"[^>]*>/g, "");
  const foreign = html.match(/<(script|link|img|iframe)[^>]*(src|href)="https?:\/\/(?![^"]*joakimeriksson\.github\.io)[^"]*"[^>]*>/g)
    ?.filter((tag) => !/^<link[^>]*rel="(canonical|me)"/.test(tag));
  if (foreign?.length) throw new Error(`index.html loads from another site: ${foreign[0].slice(0, 120)}`);
  return html;
}

const stamp = (await (await fetch(SOURCE, { headers: { "User-Agent": "synthcoders-sync" } })).text()).match(/main\.js\?v=([\w-]+)/)?.[1] ?? "";
const tmp = `${OUT}.new`;
await rm(tmp, { recursive: true, force: true });
for (const [dir, files] of Object.entries(PAGES)) {
  for (const name of files) {
    let body = await get(dir + name);
    if (!body) continue;
    if (name === "main.js") body = Buffer.from(patchMain(body.toString("utf8"), dir));
    if (name === "index.html") body = Buffer.from(patchPage(body.toString("utf8"), dir));
    const to = path.join(tmp, dir, name);
    await mkdir(path.dirname(to), { recursive: true });
    await writeFile(to, body);
  }
}
const license = await (await fetch(`https://raw.githubusercontent.com/${REPO}/HEAD/LICENSE`)).text();
await writeFile(path.join(tmp, "LICENSE"), license);
await writeFile(
  path.join(tmp, "SOURCE.md"),
  `# fm1-emu\n\nA copy of [fm1-emu](https://github.com/${REPO}) by Joakim Eriksson (MIT, see LICENSE), taken from\n${SOURCE} (build ${stamp || "unknown"}) by scripts/sync-emulator.mjs. Do not edit here: run the script.\n`,
);
await rm(OUT, { recursive: true, force: true });
await rename(tmp, OUT);
console.log(`emulator ${stamp || "?"} copied to public/emu`);
