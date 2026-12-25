// The only part with access to anything: reads the folder the visitor chose, writes results into preview/, look/, share/ and bench/ there.
const $ = (i) => document.getElementById(i), enc = new TextEncoder(), P = "/project/";
const state = (s) => ($("state").textContent = s), complain = (s) => { $("bad").textContent = s; $("bad").hidden = !s; };
let root = null, known = new Map(), kernel, player, build = "", busy = 0, calls = new Map(), n = 0, isTwin = false, link = "", where = ".";

// ---- the closed room for everything that is not ours
const frame = (html, title) => { const f = document.createElement("iframe"); f.setAttribute("sandbox", "allow-scripts allow-forms"); f.allow = "autoplay; midi; clipboard-write"; f.title = title; f.srcdoc = html; return f; };
const room = () => (kernel ??= new Promise((ok, no) => {
  const code = $("kernel").textContent, csp = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src blob:", f = frame(`<meta http-equiv="Content-Security-Policy" content="${csp}"><script>${code}<\/script>`, "Tools"); f.hidden = true;
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };
  const load = Promise.all([get("tools.json").then((r) => r.json()), get("/emu/fm1_web.wasm").then((r) => r.arrayBuffer())]); load.catch(no);
  addEventListener("message", async (e) => {
    if (e.source !== f.contentWindow) return; const d = e.data;
    if (d.awake) { try { const [parts, wasm] = await load; f.contentWindow.postMessage({ parts, wasm }, "*"); } catch (x) { no(x); } }
    if (d.ready) ok(f.contentWindow); if (d.broken) no(new Error(d.broken));
    const c = calls.get(d.id); if (!c) return; if (d.line !== undefined) { c.lines.push(d.line); c.on?.(d.line); } if (d.done) { calls.delete(d.id); c.ok({ code: d.code, text: c.lines.join("\n"), wrote: d.wrote ?? [], gone: d.gone ?? [] }); }
  });
  document.body.append(f);
}));
/** What a tool asks from the web: only our own catalog and packages, without cookies. */
const fetcher = (port) => (port.onmessage = async ({ data: { n, url } }) => { try { const u = new URL(url); if (u.origin !== "https://synthcoders.com" || !/^\/api\/(catalog|package\/)/.test(u.pathname)) throw new Error(`${u.host} cannot be reached from here`); const r = await fetch(u.pathname, { credentials: "omit" }), body = await r.arrayBuffer(); port.postMessage({ n, status: r.status, body }, [body]); } catch (x) { port.postMessage({ n, error: x.message }); } });
async function tool(argv, on) { const k = await room(), id = ++n, ch = new MessageChannel(); fetcher(ch.port1); return new Promise((ok) => { calls.set(id, { ok, on, lines: [] }); k.postMessage({ id, argv }, "*", [ch.port2]); }); }
/** "hand . 'tap PLAY; wait 800'" as a shell would cut it. */
const words = (s) => [...s.trim().replace(/^(node\s+)?\S*fm1\.mjs\s+/, "").matchAll(/(?:[^\s"']+|"((?:\\.|[^"\\])*)"|'([^']*)')+/g)].map((m) => m[0].replace(/"((?:\\.|[^"\\])*)"|'([^']*)'/g, (_, a, b) => (a !== undefined ? a.replace(/\\(["\\$`])/g, "$1") : b)));

// ---- the folder
const SKIP = /^(\.git|node_modules|__pycache__|bench|\.next|\.venv)$/, MAY = /^(preview|look|share|bench)\/|^look\.txt$/, LIMIT = 6e6;
const want = (p) => (p.startsWith("build/") || p.startsWith("firmware/build/") ? /^(firmware\/)?build\/[^/]+\.(fwsc|twin)$/.test(p) : p.startsWith("twin/build/") ? p.endsWith(".twin") : p.startsWith("preview/") ? /^preview\/(hand\.json|hand\/|builds\/|said\/)/.test(p) : p.startsWith("look/") ? /\/(round\.json|LOG\.md)$|^look\/LOG\.md$/.test(p) : !/^(firmware\/(hal|loader)|assets|sounds|share)\/|\.(wav|mp3|mp4|zip|elf|o|bin|dis)$/.test(p));
async function* walk(dir, at = "") { for await (const [name, h] of dir.entries()) { if (h.kind === "directory") { if (!SKIP.test(name) && at.split("/").length < 8) yield* walk(h, `${at}${name}/`); } else if (want(at + name)) yield [at + name, h]; } }
async function sync() {
  if (!root) return; const put = [], seen = new Set();
  for await (const [p, h] of walk(root)) { seen.add(p); let f; try { f = await h.getFile(); } catch { continue; } const sig = `${f.size} ${f.lastModified}`; if (known.get(p) === sig || f.size > LIMIT) continue; put.push([P + p, { d: new Uint8Array(await f.arrayBuffer()), m: f.lastModified }]); known.set(p, sig); }
  const drop = [...known.keys()].filter((p) => !seen.has(p)); for (const p of drop) known.delete(p);
  if (put.length || drop.length) (await room()).postMessage({ put, drop: drop.map((p) => P + p) }, "*");
}
const into = async (path, create) => { let d = root; const parts = path.split("/"), name = parts.pop(); for (const x of parts) d = await d.getDirectoryHandle(x, { create }); return [d, name]; };
async function write(path, data) { const [d, name] = await into(path, true), h = await d.getFileHandle(name, { create: true }), w = await h.createWritable(); await w.write(data); await w.close(); const f = await h.getFile(); if (want(path)) known.set(path, `${f.size} ${f.lastModified}`); }
async function erase(path) { try { const [d, name] = await into(path, false); await d.removeEntry(name); known.delete(path); } catch { /* it is gone already */ } }
async function keep(r) { if (!root) return; for (const [k, v] of r.wrote) { const p = k.slice(P.length); if (k.startsWith(P) && MAY.test(p)) await write(p, v.d); } for (const k of r.gone) if (k.startsWith(P) && MAY.test(k.slice(P.length))) await erase(k.slice(P.length)); }

// ---- playing
const newest = async () => { let best = null; for (const at of ["build", "firmware/build", "release", "twin/build", "."]) { let d = root; try { if (at !== ".") for (const x of at.split("/")) d = await d.getDirectoryHandle(x); for await (const [name, h] of d.entries()) if (/\.(fwsc|twin)$/.test(name)) { const f = await h.getFile(); if (f.size > 1000 && (!best || f.lastModified > best.f.lastModified)) best = { f, name, dir: at.startsWith("twin") ? "twin" : "." }; } } catch { /* no such folder */ } if (best) return best; } return null; };
/** The player with our own type: nothing is fetched from other servers. */
const ours = async (html) => { const b = new Uint8Array(await (await fetch("sora.woff2")).arrayBuffer()); let s = ""; for (const c of b) s += String.fromCharCode(c); return html.replace(/<link href="https:\/\/fonts[^>]*>/, "").replace("</style>", `@font-face{font-family:Sora;src:url(data:font/woff2;base64,${btoa(s)}) format("woff2");font-weight:100 800}html,body{font-family:Sora,system-ui,sans-serif}</style>`); };
/** The newest build on the stage: a page of its own the first time, after that only the new firmware goes in. */
async function show(first) {
  const r = first || isTwin || !player ? await tool(["page", where, "--frame", "--lang", "en", "--out", "/out/page.html"]) : await tool(["live", where, "--to", "/out"]), got = (f) => r.wrote.find(([k]) => k === `/out/${f}`)?.[1].d;
  if (r.code) { $("wait").textContent = r.text.replace(/^fm1: /, ""); $("wait").hidden = false; return false; }
  if (got("page.html")) { player?.remove(); player = frame(await ours(new TextDecoder().decode(got("page.html"))), "Your synth"); $("wait").hidden = true; $("stage").style.background = isTwin ? "none" : ""; $("stage").append(player); }
  else player.contentWindow.postMessage({ about: JSON.parse(new TextDecoder().decode(got("about.json"))), pkg: got("firmware.fwsc") }, "*");
  return true;
}
addEventListener("message", async (e) => {
  if (!player || e.source !== player.contentWindow) return; const d = e.data;
  if (d.height) player.style.height = `${Math.min(6000, Math.max(300, Math.ceil(d.height)))}px`;
  if (typeof d.note === "string" && d.note.length < 2e6) { const said = String(d.note), i = [...known.keys()].filter((p) => /^preview\/said\/\d+\.txt$/.test(p)).length + 1, p = `preview/said/${String(i).padStart(2, "0")}.txt`; (await room()).postMessage({ put: [[P + p, { d: enc.encode(said), m: Date.now() }]] }, "*"); if (root) await write(p, said); else known.set(p, ""); entry(`You said: ${said.split("\n")[0]}`); }
});

// ---- what the AI tries
function entry(title) { $("none").hidden = true; const box = document.createElement("div"), b = document.createElement("b"); box.className = "run"; b.textContent = title; box.append(b); $("log").prepend(box); while ($("log").children.length > 30) $("log").lastChild.remove(); return box; }
async function attempt(line) {
  const argv = words(line), box = entry(argv[0] === "hand" && argv.length > 2 ? argv.slice(2).join("; ") : argv.join(" ")), pics = document.createElement("div"); pics.className = "pics"; box.append(pics); busy++;
  try {
    if (!argv.length) throw new Error('Nothing to do. Example: hand . "tap PLAY; wait 800"'); await sync(); const r = await tool(argv); await keep(r);
    for (const [k, v] of r.wrote.filter(([k]) => k.endsWith(".png")).slice(0, 4)) { const i = new Image(); i.src = URL.createObjectURL(new Blob([v.d], { type: "image/png" })); i.alt = k.split("/").pop(); i.onload = () => URL.revokeObjectURL(i.src); pics.append(i); }
    const more = document.createElement("details"), s = document.createElement("summary"), t = document.createElement("pre"); s.textContent = r.code ? "It found something to fix" : "What was measured"; t.textContent = r.text; more.append(s, t); box.append(more); return r;
  } catch (x) { const t = document.createElement("pre"); t.textContent = x.message; box.append(t); return { code: 1, text: x.message, wrote: [] }; } finally { busy--; }
}
/** For an AI that has this page open in a browser: await bench('hand . "tap PLAY; wait 800"') gives the text; the pictures stand on the page. */
window.bench = async (line) => (await attempt(String(line))).text;
$("ask").onsubmit = (e) => { e.preventDefault(); const v = $("cmd").value.trim(); if (v) { $("cmd").value = ""; attempt(v); } };

// ---- the notes in the folder: bench/do.txt is asked, bench/did.txt is the answer
const text = async (f) => { const b = new Uint8Array(await f.arrayBuffer()); return new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8").decode(b).replace(/^\uFEFF/, ""); };
let ticking = false;
async function tick() {
  if (ticking || !root) return; ticking = true;
  try {
    const b = await newest(), sig = b ? `${b.name} ${b.f.size} ${b.f.lastModified}` : "";
    if (b && sig !== build && Date.now() - b.f.lastModified > 400) { const first = !build; build = sig; isTwin = b.name.endsWith(".twin"); where = b.dir; await sync(); if (await show(first)) state(`${root.name}: ${b.name}, built ${new Date(b.f.lastModified).toTimeString().slice(0, 5)}`); }
    else if (!b && !player) $("wait").textContent = "Your AI has not built anything yet. The synth appears here as soon as it has.";
    let ask = null; try { const d = await root.getDirectoryHandle("bench"); ask = await (await d.getFileHandle("do.txt")).getFile(); } catch { /* nothing asked */ }
    if (ask?.size && Date.now() - ask.lastModified > 150) { const lines = (await text(ask)).split(/\r?\n/).filter((l) => l.trim()); await erase("bench/do.txt"); const out = []; for (const l of lines) { const r = await attempt(l); out.push(lines.length > 1 ? `> ${l}\n${r.text}` : r.text, r.code ? `(exit ${r.code})` : ""); } await write("bench/did.txt", `${out.filter(Boolean).join("\n")}\n`); }
  } catch (x) { if (x.name === "NotAllowedError") { state("The browser has closed the folder. Load this page again."); root = null; } else state(x.message); } finally { ticking = false; }
}
/** A clock that goes on when the tab is in the background. */
function clock() { const w = new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),350)"], { type: "text/javascript" }))); w.onmessage = tick; navigator.locks?.request("synthcoders-bench", { mode: "shared" }, () => new Promise(() => {})); }

// ---- ways in
const db = () => new Promise((ok, no) => { const r = indexedDB.open("synthcoders-bench", 1); r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const remember = async (h) => { try { (await db()).transaction("k", "readwrite").objectStore("k").put(h, "folder"); } catch { /* then not */ } }, recall = async () => { try { const s = (await db()).transaction("k").objectStore("k").get("folder"); return await new Promise((ok) => { s.onsuccess = () => ok(s.result); s.onerror = () => ok(null); }); } catch { return null; } };
const stage = () => { $("start").hidden = true; $("bench").hidden = false; complain(""); };
const offer = (h, text) => { $("again").hidden = false; $("again").textContent = text; $("again").onclick = () => folder(h); };
async function folder(h) {
  let may; try { may = (await h.requestPermission?.({ mode: "readwrite" })) ?? "granted"; } catch { may = "ask"; }
  if (may !== "granted") { offer(h, `Allow ${h.name}`); return complain(`This page may not use ${h.name} yet. Press "Allow ${h.name}" and say yes to the browser's question: your AI needs it to see the new builds and to leave its tests there.`); }
  root = h; remember(h); stage(); state(`${h.name}: looking for a build`); room().catch((x) => ($("wait").textContent = `The synth does not run in this browser: ${x.message}`)); clock(); tick();
}
async function given(files) {
  const fw = files.find((f) => /\.(fwsc|twin)$/i.test(f.name)); if (!fw) return complain("There is no firmware in it. It is the file that ends in .fwsc.");
  const put = []; for (const f of files) if (f.size < LIMIT) put.push([`${P}${/\.(fwsc|twin)$/i.test(f.name) ? "build/" : ""}${f.name}`, { d: new Uint8Array(await f.arrayBuffer()), m: Date.now() }]);
  stage(); state(fw.name); isTwin = /\.twin$/i.test(fw.name); try { (await room()).postMessage({ put }, "*"); await show(true); } catch (x) { $("wait").textContent = x.message; }
}
async function follow(from) {
  const u = new URL(from); if (u.origin !== "https://raw.githubusercontent.com") return complain("This link points somewhere this page does not load from. Only files on GitHub can be opened by a link.");
  const [, owner, repo] = u.pathname.split("/"); stage(); state(`${owner}/${repo}`); $("from").hidden = false; $("from").textContent = `This comes from ${owner}/${repo} on GitHub, not from our catalog, and nobody here has checked it. It runs closed off inside this tab.`;
  await open(u.href.replace(/\/?$/, "/"));
}
async function open(address) {
  link = address;
  try {
    const a = JSON.parse(new TextDecoder().decode(await grab("about.json", 3e5))); if (a.format !== "synthcoders-live/1" || !/^[\w.-]{1,80}\.(fwsc|twin)$/.test(a.firmware)) throw new Error("There is no synth at this address."); const fw = await grab(a.firmware, LIMIT); isTwin = a.firmware.endsWith(".twin");
    (await room()).postMessage({ put: [[`${P}build/${a.firmware}`, { d: fw, m: Date.now() }], [`${P}controls.json`, { d: enc.encode(JSON.stringify({ name: String(a.name ?? ""), start: String(a.start ?? ""), pages: a.pages ?? [] })), m: Date.now() }]] }, "*"); await show(true);
  } catch (x) { $("wait").textContent = x.message; }
}
const grab = async (name, most) => { const r = await fetch(link + name, { credentials: "omit", cache: "no-cache" }); if (!r.ok) throw new Error(`The link does not work (any more): ${name} is not there.`); const b = new Uint8Array(await r.arrayBuffer()); if (b.length > most) throw new Error(`${name} is too large.`); return b; };
if (window.showDirectoryPicker) { $("which").textContent = "It is the folder with controls.json in it. The browser asks you once whether this page may use it."; $("folder").onclick = async () => { try { await folder(await showDirectoryPicker({ id: "bench", mode: "readwrite" })); } catch (x) { if (x.name !== "AbortError") complain(x.message); } }; recall().then((h) => { if (h) offer(h, `Go on with ${h.name}`); }); }
else { $("folder").hidden = true; $("file").classList.add("main"); $("which").textContent = "To follow a folder, use Chrome or Edge on a computer. Here you can open the firmware file your AI gave you, with controls.json if you have it."; }
const example = () => { stage(); state("Example: Jump In"); $("made").hidden = false; return open("example/"); }; $("example").onclick = example;
$("file").onclick = () => $("pick").click(); $("pick").onchange = () => given([...$("pick").files]);
addEventListener("dragover", (e) => { e.preventDefault(); document.body.classList.add("over"); }); addEventListener("dragleave", () => document.body.classList.remove("over"));
addEventListener("drop", async (e) => { e.preventDefault(); document.body.classList.remove("over"); const files = [...e.dataTransfer.files], hs = await Promise.all([...e.dataTransfer.items].map((i) => i.getAsFileSystemHandle?.())), d = hs.find((h) => h?.kind === "directory"); d ? folder(d).catch((x) => complain(x.message)) : given(files); });
const from = new URLSearchParams(location.hash.slice(1)).get("from"); if (from) follow(from).catch((x) => complain(x.message)); else if (location.hash === "#example") example();
