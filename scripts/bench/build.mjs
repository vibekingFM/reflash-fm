// Makes public/bench/ : the skill's own test tools (public/skills/synth-firmware/scripts/), packed so that they run in a browser tab.
// Run it after every change to the skill's scripts:   node scripts/bench/build.mjs
// Needs esbuild, fflate, buffer and @noble/hashes (npm install in this folder).
import { build } from "esbuild";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, "../.."), skill = path.join(root, "public/skills/synth-firmware/scripts"), out = path.join(root, "public/bench");
const shim = { "node:fs": "fs", "node:fs/promises": "fs", "node:zlib": "zlib" }, node = {
  name: "node", setup(b) {
    b.onResolve({ filter: /^node:path$/ }, () => ({ path: path.join(here, "node_modules/path-browserify/index.js") }));
    b.onResolve({ filter: /^node:/ }, (a) => ({ path: path.join(here, "shims", `${shim[a.path] ?? "rest"}.js`) }));
    b.onResolve({ filter: /^@lib\// }, (a) => ({ path: path.join(skill, "lib", a.path.slice(5)) }));
    b.onLoad({ filter: /synth-firmware\/scripts\/.*\.mjs$/ }, (a) => {
      let s = readFileSync(a.path, "utf8").replaceAll("import.meta.url", JSON.stringify(`file:///skill/${path.relative(skill, a.path)}`));
      if (a.path.endsWith("machine.mjs")) s += "\nMachine.module = globalThis.__world.wasm ?? undefined;\n";          // compiled once for all runs
      return { contents: s, loader: "js", resolveDir: here };
    });
  },
};
const lib = (f) => ({ name: "lib", setup(b) { b.onResolve({ filter: /^\.\.?\/.*\.mjs$/ }, (a) => ({ path: path.resolve(path.dirname(a.importer), a.path) })); } });
const pack = async (entry) => (await build({ entryPoints: [entry], bundle: true, format: "esm", minify: true, write: false, target: "es2022", inject: [path.join(here, "shims/globals.js")], define: { global: "globalThis" }, plugins: [lib(), node], nodePaths: [path.join(here, "node_modules")], logLevel: "warning", charset: "utf8" })).outputFiles[0].text;
mkdirSync(out, { recursive: true });
const parts = {
  tools: await pack(path.join(skill, "fm1.mjs")), helper: await pack(path.join(here, "helper.js")), worker: readFileSync(path.join(here, "worker.js"), "utf8"),
  files: Object.fromEntries(["lib/player.html", "lib/twin.html", "lib/loved.json"].map((f) => [`/skill/${f}`, readFileSync(path.join(skill, f), "utf8")])),
};
writeFileSync(path.join(out, "tools.json"), JSON.stringify(parts));
const page = readFileSync(path.join(here, "page.html"), "utf8"), raw = (f) => readFileSync(path.join(here, f), "utf8");
writeFileSync(path.join(out, "index.html"), page.replace("%KERNEL%", () => raw("kernel.js")).replace("%HOST%", () => raw("host.js")));
const licence = (m) => readdirSync(path.join(here, "node_modules", m)).filter((f) => /^licen[cs]e/i.test(f)).map((f) => raw(`node_modules/${m}/${f}`)).join("\n");
writeFileSync(path.join(out, "LICENSES.txt"), `The test tools are part of the synth-firmware skill (CC0-1.0). The emulated FM-1 is fm1-emu by Joakim Eriksson (MIT), see ../emu/. The typeface is Sora (SIL Open Font License 1.1, The Sora Project Authors).\nPacked into tools.json:\n\n${["fflate", "buffer", "base64-js", "ieee754", "@noble/hashes", "path-browserify"].map((m) => `== ${m} ==\n${licence(m)}`).join("\n")}`);
console.log(`public/bench/tools.json: ${(JSON.stringify(parts).length / 1024).toFixed(0)} KB`);
