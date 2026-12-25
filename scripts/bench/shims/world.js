// What a program finds around it: files, arguments, a place to write. In the browser all of it lives in memory and belongs to one worker.
const w = (globalThis.__world ??= { files: new Map(), argv: [], cwd: "/project", env: {}, out: () => {}, wasm: null });
export default w;
export const norm = (p) => {
  if (p instanceof URL || (p && typeof p === "object" && "pathname" in p)) p = decodeURIComponent(p.pathname);
  p = String(p); if (!p.startsWith("/")) p = `${w.cwd}/${p}`; const out = [];
  for (const x of p.split("/")) if (x === "..") out.pop(); else if (x && x !== ".") out.push(x);
  return `/${out.join("/")}`;
};
