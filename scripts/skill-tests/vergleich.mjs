// Baut die Vergleichsseite: node scripts/skill-tests/vergleich.mjs LISTE.json ZIELORDNER
// LISTE: { prompts: [{ id, text, note }], synths: [{ id: "p1-a", dir, firmware, name, was, start, gut, fehlt }] }
// Braucht FM1_EMU_WASM wie fm1.mjs. Ziel: index.html und daten/*.txt (gzip und base64, weil Artifacts keine Binärdateien ausliefern).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
const lib = new URL("../../public/skills/synth-firmware/scripts/lib/", import.meta.url);
const { Machine, coreBytes } = await import(new URL("machine.mjs", lib));
const [listFile, out] = process.argv.slice(2), list = JSON.parse(readFileSync(listFile, "utf8"));
rmSync(path.join(out, "daten"), { recursive: true, force: true }); mkdirSync(path.join(out, "daten"), { recursive: true });
const put = (id, bytes) => writeFileSync(path.join(out, "daten", id + ".txt"), gzipSync(bytes, { level: 9 }).toString("base64"));
const synths = [];
for (const s of list.synths) {
  const bytes = readFileSync(s.firmware), f = s.controls ?? path.join(s.dir, "controls.json"), c = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
  const m = await Machine.boot(bytes); m.run(3500); const lcd = m.screen();
  put("scr-" + s.id, Buffer.from(lcd.buffer, lcd.byteOffset, lcd.byteLength)); put("fw-" + s.id, bytes);
  synths.push({ id: s.id, name: s.name, was: s.was, start: s.start, gut: s.gut, fehlt: s.fehlt, by: s.by ?? "Dinghy (zvenson, GPL-3.0)", build: createHash("sha256").update(bytes).digest("hex").slice(0, 10), pages: c.pages ?? [] });
}
put("emu", await coreBytes());
let js = readFileSync(new URL("player.html", lib), "utf8");
js = js.slice(js.indexOf("// The synth itself:"), js.lastIndexOf("load.catch(fail);") + "load.catch(fail);".length);
const swap = (from, to) => { const n = js.split(from).length - 1; if (n !== 1) throw new Error(`${n} mal statt einmal in player.html: ${String(from).slice(0, 60)}`); js = js.replace(from, () => to); };
const cut = (from, to) => { const a = js.indexOf(from), b = js.indexOf(to, a); if (a < 0 || b < 0) throw new Error("nicht gefunden: " + from); swap(js.slice(a, b), ""); };
cut("const $=(i)=>", "const de=");
swap("const t=atob($(id).textContent.trim())", "const q=await fetch('daten/'+id+'.txt');if(!q.ok)throw new Error('Datei fehlt');const t=atob((await q.text()).trim())");
swap("$('t-list').textContent=T.list;", "");
swap("$('name').textContent=s.name;$('line').textContent=s.line??'';", "place(s);");
swap("$('from').textContent=s.prompt?T.from+'„'+s.prompt+'“':'';$('from').hidden=!s.prompt;", "");
cut("[...$('list').children].forEach((b,i)=>b.setAttribute", "document.documentElement.style.setProperty('--tint'");
swap("document.body.classList.toggle('many',D.synths.length>1);", "");
cut("$('list').onclick=", "$('tabs').onclick=");
cut("for(const s of D.synths){const b=document.createElement('button')", "const load=(async");
swap("paint($('list').children[i].querySelector('canvas'),s.fb)", "paint($('cv-'+s.id),s.fb)");
swap("if(e.ctrlKey||e.metaKey||e.altKey||!ready)return;", "if(e.ctrlKey||e.metaKey||e.altKey||!ready||e.target.closest?.('textarea,.rate,nav'))return;");
const data = JSON.stringify({ lang: "de", prompts: list.prompts, synths }).replaceAll("<", "\\u003c");
writeFileSync(path.join(out, "index.html"), readFileSync(new URL("vergleich.html", import.meta.url), "utf8").replace("%DATA%", () => data).replace("%PLAYER%", () => js));
console.log(path.join(out, "index.html"), synths.length, "Ergebnisse");
