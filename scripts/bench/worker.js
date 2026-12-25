// One run of a tool, like one call in a shell: gets the files, runs, hands back what it wrote. Classic script; the tools themselves are a module.
self.onmessage = async (e) => {
  const d = e.data; if ("m" in d) { const w = self.__world; if (w.ears) for (const f of w.ears) f(d.m); else (w.early ??= []).push(d.m); return; }
  const w = (self.__world = { files: new Map(d.files), dirs: new Set(d.dirs), argv: d.argv ?? [], cwd: "/project", env: d.env ?? {}, wasm: d.wasm, code: d.code, boot: self.location.href, helper: d.helper, wrote: new Set(), gone: new Set(), out: (line) => postMessage({ line }) });
  if (d.port) { let n = 0; const wait = new Map(); self.fetch = (url) => new Promise((ok, no) => { wait.set(++n, [ok, no]); d.port.postMessage({ n, url: String(url) }); }); d.port.onmessage = ({ data: r }) => { const [ok, no] = wait.get(r.n); wait.delete(r.n); if (r.error) no(new Error(r.error)); else ok(new Response(r.body, { status: r.status })); }; }
  if (d.helper) { try { await import(d.code.helper); } catch (x) { postMessage({ error: x.message }); } return; }
  let code = 0; try { await import(d.code.tools); code = w.process?.exitCode ?? 0; } catch (x) { if (/^exit \d+$/.test(x.message)) code = Number(x.message.slice(5)); else { postMessage({ line: `fm1: ${x.message}` }); code = 1; } }
  postMessage({ done: true, code, wrote: [...w.wrote].filter((k) => w.files.has(k)).map((k) => [k, w.files.get(k)]), gone: [...w.gone], dirs: [...w.dirs] });
};
