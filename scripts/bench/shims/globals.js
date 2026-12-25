import { Buffer } from "buffer";
import w from "./world.js";
class Exit extends Error {}
export { Buffer };
export const process = { get argv() { return ["node", "fm1.mjs", ...w.argv]; }, env: w.env, platform: "browser", versions: { node: "22.0.0" }, cwd: () => w.cwd, exitCode: 0, exit: (c = 0) => { process.exitCode = c; throw new Exit(`exit ${c}`); }, stdout: { on() {}, write: (s) => w.out(String(s).replace(/\n$/, "")) }, stderr: { write: (s) => w.out(String(s)) }, on() {} };
w.process = process;
export const console = { ...globalThis.console, log: (...a) => w.out(a.join(" ")), error: (...a) => w.out(a.map((x) => x?.stack ?? x).join(" ")) };
