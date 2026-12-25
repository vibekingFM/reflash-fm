#!/usr/bin/env python3
"""Build on GitHub, for a computer on which the chip's compiler does not run. Needs git, and this project as a repository on GitHub that you may push to.

  python3 tools/fm1/github_build.py      everything as it lies in the folder now goes to the branch "try", .github/workflows/try.yml builds it there,
                                         and build/NAME.fwsc is here when this is done (or the compiler's errors are). Your own branch and its history stay as they are."""
import os, re, subprocess, sys, tempfile, time
from pathlib import Path

ROOT = Path(subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() or sys.exit("github_build.py: this folder is no git repository yet: git init, then a repository on GitHub"))
def git(*a, ok=False, raw=False, env=None):
    r = subprocess.run(["git", *a], cwd=ROOT, capture_output=True, env={**os.environ, **(env or {})})
    if r.returncode and not ok: sys.exit(f"github_build.py: git {' '.join(a[:2])}: {r.stderr.decode(errors='replace').strip()}")
    return (r.stdout if raw else r.stdout.decode(errors="replace").strip()) if not r.returncode else None

if not (ROOT / ".github/workflows/try.yml").exists(): sys.exit("github_build.py: .github/workflows/try.yml is missing")
url = git("remote", "get-url", "origin", ok=True) or sys.exit("github_build.py: there is no \"origin\": make a repository on GitHub and git remote add origin ...")
page = "https://github.com/" + re.sub(r"^.*[:/]([^/:]+/[^/]+?)(\.git)?/?$", r"\1", url) + "/actions"
name = re.search(r"build/([\w-]+\.fwsc)", (ROOT / "build.sh").read_text(encoding="utf-8")).group(1)
with tempfile.TemporaryDirectory() as d:                    # a snapshot beside your history
    e = {"GIT_INDEX_FILE": str(Path(d) / "index"), **{f"GIT_{w}_{k}": v for w in ("AUTHOR", "COMMITTER") for k, v in (("NAME", "build"), ("EMAIL", "build@localhost"))}}
    git("add", "-A", env=e); sha = git("commit-tree", git("write-tree", env=e), "-m", f"Try {time.strftime('%H:%M:%S')}", env=e)
git("push", "-f", "origin", f"{sha}:refs/heads/try"); print(f"GitHub builds {sha[:8]} ({page}) ...", flush=True)
start = time.time()
while True:
    time.sleep(float(os.environ.get("TRY_EVERY", 8)))
    said = git("fetch", "-q", "origin", "play", ok=True) is not None and git("show", "FETCH_HEAD:build.txt", ok=True) or ""
    if said.startswith(sha): break
    if time.time() - start > 900: sys.exit(f"github_build.py: nothing came back in 15 minutes. Look at {page}")
if not said.split("\n")[0].endswith(" ok"): sys.exit("It does not build:\n" + "\n".join(said.split("\n")[1:])[-4000:])
data = git("show", "FETCH_HEAD:firmware.fwsc", raw=True); (ROOT / "build").mkdir(exist_ok=True); t = ROOT / "build" / (name + ".part"); t.write_bytes(data); t.replace(ROOT / "build" / name)
print(f"build/{name}, {len(data) // 1024} KB, after {time.time() - start:.0f} s")
