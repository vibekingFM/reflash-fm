// The rest of Node, as far as it makes sense in a browser. What needs another program says so.
import { sha256 } from "@noble/hashes/sha2.js";
import { Buffer } from "buffer";
import w, { norm } from "./world.js";
export const createHash = () => { const h = sha256.create(), me = { update: (d) => (h.update(typeof d === "string" ? new TextEncoder().encode(d) : new Uint8Array(d)), me), digest: (e) => { const b = Buffer.from(h.digest()); return e ? b.toString(e) : b; } }; return me; };
export const homedir = () => "/home", cpus = () => Array.from({ length: navigator.hardwareConcurrency || 4 }), availableParallelism = () => navigator.hardwareConcurrency || 4, tmpdir = () => "/tmp";
export const fileURLToPath = (u) => norm(new URL(u));
/** Something that import() can load: the file out of memory. */
export const pathToFileURL = (p) => { const f = w.files.get(norm(p)); if (!f) throw new Error(`${p} is not there`); return { href: URL.createObjectURL(new Blob([f.d], { type: "text/javascript" })) }; };
const none = { status: 1, stdout: "", stderr: "This needs a program on a computer and does not run in the browser.", error: new Error("not in the browser") };
export const spawnSync = () => none, spawn = () => { throw new Error(none.stderr); }, createServer = () => { throw new Error("The page is the player already: nothing to start."); };
// ---- worker threads
export const isMainThread = !w.helper, workerData = w.helper ?? null;
export const parentPort = w.helper ? { postMessage: (m) => postMessage({ m }), on: (_, f) => { (w.ears ??= []).push(f); for (const m of w.early?.splice(0) ?? []) f(m); } } : null;
export class Worker {
  constructor(_, { workerData }) { const x = (this.x = new globalThis.Worker(w.boot)); x.postMessage({ helper: workerData, env: w.env, wasm: w.wasm, code: w.code, files: [...w.files].filter(([k]) => /\.m?js$/.test(k)) }); }
  on(what, f) { if (what === "message") this.x.addEventListener("message", (e) => (e.data.error !== undefined ? this.bad?.(new Error(e.data.error)) : f(e.data.m))); if (what === "error") { this.bad = f; this.x.addEventListener("error", (e) => f(new Error(e.message))); } }
  postMessage(m) { this.x.postMessage({ m }); }
  terminate() { this.x.terminate(); }
}
export default { homedir, cpus, availableParallelism, tmpdir };
