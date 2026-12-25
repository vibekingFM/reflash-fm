// node:fs in memory, as much of it as the tools use.
import { Buffer } from "buffer";
import w, { norm } from "./world.js";
const enc = new TextEncoder(), fail = (p, code = "ENOENT") => Object.assign(new Error(`${code}: ${p}`), { code });
const under = (p) => (p === "/" ? "/" : `${p}/`), isDir = (p) => { if (p === "/" || p === w.cwd || w.dirs?.has(p)) return true; const u = under(p); for (const k of w.files.keys()) if (k.startsWith(u)) return true; return false; };
const bytes = (d) => (typeof d === "string" ? enc.encode(d) : d instanceof Uint8Array ? new Uint8Array(d) : new Uint8Array(d.buffer ?? d));
const put = (p, d) => { w.files.set(p, { d, m: Date.now() }); (w.wrote ??= new Set()).add(p); w.gone?.delete(p); };
export const existsSync = (p) => { p = norm(p); return w.files.has(p) || isDir(p); };
export const readFileSync = (p, o) => { const q = norm(p), f = w.files.get(q); if (!f) throw fail(p); const b = Buffer.from(f.d.buffer, f.d.byteOffset, f.d.byteLength), e = typeof o === "string" ? o : o?.encoding; return e ? b.toString(e) : Buffer.from(b); };
export const writeFileSync = (p, d) => put(norm(p), bytes(d));
export const appendFileSync = (p, d) => { const q = norm(p), a = w.files.get(q)?.d ?? new Uint8Array(), b = bytes(d), c = new Uint8Array(a.length + b.length); c.set(a); c.set(b, a.length); put(q, c); };
export const mkdirSync = (p) => { let q = norm(p); w.dirs ??= new Set(); while (q !== "/") { w.dirs.add(q); q = q.slice(0, q.lastIndexOf("/")) || "/"; } };
export const readdirSync = (p, o) => {
  const q = norm(p), u = under(q), seen = new Map(); if (!isDir(q)) throw fail(p);
  for (const k of w.files.keys()) if (k.startsWith(u)) { const r = k.slice(u.length), i = r.indexOf("/"); seen.set(i < 0 ? r : r.slice(0, i), i >= 0); }
  for (const k of w.dirs ?? []) if (k.startsWith(u)) seen.set(k.slice(u.length).split("/")[0], true);
  const names = [...seen].sort(([a], [b]) => (a < b ? -1 : 1)); return o?.withFileTypes ? names.map(([name, d]) => ({ name, isDirectory: () => d, isFile: () => !d })) : names.map(([n]) => n);
};
export const statSync = (p) => { const q = norm(p), f = w.files.get(q); if (!f && !isDir(q)) throw fail(p); return { size: f?.d.length ?? 0, mtimeMs: f?.m ?? 0, isDirectory: () => !f, isFile: () => !!f }; };
export const rmSync = (p, o = {}) => { const q = norm(p); if (!w.files.has(q) && !isDir(q)) { if (o.force) return; throw fail(p); } for (const k of [...w.files.keys()]) if (k === q || (o.recursive && k.startsWith(under(q)))) { w.files.delete(k); (w.gone ??= new Set()).add(k); w.wrote?.delete(k); } for (const k of [...(w.dirs ?? [])]) if (k === q || k.startsWith(under(q))) w.dirs.delete(k); };
export const cpSync = (a, b) => { const p = norm(a), q = norm(b), f = w.files.get(p); if (f) return put(q, f.d); if (!isDir(p)) throw fail(a); for (const [k, v] of [...w.files]) if (k.startsWith(under(p))) put(q + k.slice(p.length), v.d); };
export const copyFileSync = cpSync, renameSync = (a, b) => { cpSync(a, b); rmSync(a, { recursive: true }); };
const later = (f) => async (...a) => f(...a);
export const readFile = later(readFileSync), writeFile = later(writeFileSync), mkdir = later(mkdirSync), rename = later(renameSync), rm = later(rmSync), readdir = later(readdirSync), stat = later(statSync);
export default { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync, readdirSync, statSync, rmSync, cpSync };
