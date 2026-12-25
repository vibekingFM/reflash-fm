// Runs inside a frame without an origin: no cookies, no storage, no network. Keeps the files of the project in memory and starts one worker per call.
let parts, wasm, urls, files = new Map(), dirs = new Set(), chain = Promise.resolve();
const url = (s) => URL.createObjectURL(new Blob([s], { type: "text/javascript" })), up = (m, t) => parent.postMessage(m, "*", t);
const HOME = "/home/.cache/synth-firmware/fm1_web.wasm";
function run({ id, argv, port }) {
  return new Promise((end) => {
    const w = new Worker(urls.worker), stop = (r) => { w.terminate(); up({ id, ...r }); end(); };
    w.onerror = (e) => stop({ done: true, code: 1, line: `The tool stopped: ${e.message}` });
    w.onmessage = ({ data: d }) => { if (!d.done) return up({ id, ...d }); for (const [k, v] of d.wrote) files.set(k, v); for (const k of d.gone) files.delete(k); dirs = new Set(d.dirs); stop({ done: true, code: d.code, wrote: d.wrote, gone: d.gone }); };
    const small = [...files].filter(([k]) => k !== HOME || argv[0] === "page");
    w.postMessage({ argv, files: small, dirs: [...dirs], wasm, code: { tools: urls.tools, helper: urls.helper }, port }, port ? [port] : []);
  });
}
addEventListener("message", async (e) => {
  if (e.source !== parent) return; const d = e.data;
  if (d.parts) { parts = d.parts; try { wasm = await WebAssembly.compile(d.wasm); } catch (x) { return up({ broken: x.message }); } urls = { tools: url(parts.tools), helper: url(parts.helper), worker: url(parts.worker) }; for (const [k, v] of Object.entries(parts.files)) files.set(k, { d: new TextEncoder().encode(v), m: 0 }); files.set(HOME, { d: new Uint8Array(d.wasm), m: Date.now() }); return up({ ready: true }); }
  if (d.put) { for (const [k, v] of d.put) files.set(k, v); for (const k of d.drop ?? []) files.delete(k); }
  if (d.argv) { const port = e.ports[0]; chain = chain.then(() => run({ ...d, port })); }
});
up({ awake: true });
