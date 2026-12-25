#!/usr/bin/env python3
"""Start a firmware for the M-VAVE FM-1: a complete project that builds, under its own name.

  new.py "Night Bus" ~/night-bus --colour "#FF7A3C"
  new.py "Night Bus" ~/night-bus --github      without the compiler: GitHub builds it (references/setup.md)
  new.py --kit ~/their-firmware          only the test tool and the kit, for a project that exists

Fetches the base (Dinghy, GPL-3.0: updates, USB rescue, MIDI, audio, screen), renames every place that carries a name,
adds the kit (sound, drums, music, drawing, knobs) and the test tool, and gets the chip's compiler if it is missing
(about 80 MB, once, into ~/.jieli). Then: ./build.sh  and  node tools/fm1/fm1.mjs check .

Works on Linux and in WSL as it is; on a Mac the compiler runs in Docker (references/setup.md)."""
import argparse, hashlib, io, json, os, re, shutil, subprocess, sys, tarfile, urllib.request
from pathlib import Path

BASE = "https://codeload.github.com/zvenson/dinghy/tar.gz/refs/tags/v0.6.1"
SDK = "https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/raw/AC79NN_SDK_V1.2.1_2023-12-13/cpu/wl82/tools/"
SDK_SHA = {"uboot.boot": "4e3b4c220dc96641cb5a723f41e68ce41d5261ae9434bb33fbd7f2c59976ded4",
           "cfg_tool.bin": "276579954f076886a6a7694f65dc71c034a63a2c204b76749065c0ac7b010d1b",
           "cfg/eq_cfg_hw.bin": "41167491bffed4651750719c973d2758adeb9021a5670d02d6a53c85ed80ea7d"}
SKILL = Path(__file__).resolve().parent.parent


def fetch(url, what):
    try:
        return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "synth-firmware"}), timeout=120).read()
    except Exception as e:
        sys.exit(f"new.py: could not get {what} from {url}: {e}")


def tools():
    """the chip's compiler and three files of its maker's SDK"""
    tc = Path(os.environ.get("JIELI_TOOLCHAIN") or Path.home() / ".jieli" / "toolchain")
    if not (tc / "pi32v2" / "bin" / "clang").exists():
        if os.environ.get("JIELI_TOOLCHAIN"): sys.exit(f"new.py: JIELI_TOOLCHAIN is {tc}, but there is no compiler in it.")
        print("getting the chip's compiler (JieLi's own, about 80 MB, only once) ...", flush=True)
        home = Path.home() / ".jieli"; home.mkdir(exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(fetch("https://pkgman.jieliapp.com/s/linux-toolchain", "the compiler")), mode="r:xz") as t:
            t.extractall(home, **({"filter": "tar"} if sys.version_info >= (3, 12) else {}))
        found = sorted(home.glob("jieli-linux-toolchains-*"))
        if not found: sys.exit("new.py: the compiler's archive looks different than expected.")
        tc.unlink(missing_ok=True); tc.symlink_to(found[-1].name)
    sdk = Path(os.environ.get("AC79_SDK") or Path.home() / "fw-AC79_AIoT_SDK")
    for f, sha in SDK_SHA.items():
        p = sdk / "cpu" / "wl82" / "tools" / f
        if p.exists(): continue
        data = fetch(SDK + f, f"the SDK file {f}")
        if hashlib.sha256(data).hexdigest() != sha: sys.exit(f"new.py: {f} is not the file it should be.")
        p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(data)


def base(to):
    here = os.environ.get("DINGHY_DIR")
    if here: shutil.copytree(here, to, ignore=shutil.ignore_patterns("build", ".git")); return
    with tarfile.open(fileobj=io.BytesIO(fetch(BASE, "the base")), mode="r:gz") as t:
        for m in t.getmembers():
            m.name = m.name.partition("/")[2]
            if m.name and ".." not in m.name.split("/"): t.extract(m, to, **({"filter": "tar"} if sys.version_info >= (3, 12) else {}))


def names(text):
    """what a C file defines at the top level: functions, macros, types, enum values (roughly)"""
    text = re.sub(r"/\*.*?\*/|//[^\n]*", "", text, flags=re.S); found = set(re.findall(r"^#define\s+(\w+)", text, re.M)) | set(re.findall(r"^\}\s*(\w+)\s*;", text, re.M))
    found |= set(re.findall(r"^(?:SK|SKI|PT|PTI|static|inline|void|u?int\d*_t|int|char|const)\b[^;={(\n]*?(\w+)\s*(?:\(|\[|=|;)", text, re.M))
    for e in re.findall(r"^enum\s*\w*\s*\{([^}]*)\}", text, re.M): found |= set(re.findall(r"(\w+)\s*(?:=[^,]*)?(?:,|$)", e))
    return found


def kit_only(P):
    """the test tool and the kit for a project that exists: nothing of theirs is changed"""
    src = next((d for d in (P / "firmware/src", P / "src") if d.is_dir()), P); to = src / "kit"
    if not P.is_dir(): sys.exit(f"new.py: there is no folder {P}")
    theirs = {n: f.name for f in sorted(src.glob("*.[ch]")) for n in names(f.read_text(encoding="utf-8", errors="replace"))}
    to.mkdir(exist_ok=True); (P / "tools/fm1").mkdir(parents=True, exist_ok=True); shutil.copytree(SKILL / "scripts/lib", P / "tools/fm1/lib", dirs_exist_ok=True)
    for f in ("fm1.mjs", "font.py", "image.py", "art.py", "sound.py", "github_build.py"): shutil.copy(SKILL / "scripts" / f, P / "tools/fm1" / f)
    print(f"The test tool is in {P}/tools/fm1, the kit in {to}. Nothing of yours was changed.")
    for f in sorted((SKILL / "kit").glob("*.h")):
        shutil.copy(f, to / f.name); both = sorted(n for n in names(f.read_text(encoding="utf-8")) if n in theirs and not n.startswith("_"))
        print(f"  {f.name:10} " + ("no names clash" if not both else "clashes: " + ", ".join(f"{n} ({theirs[n]})" for n in both[:12]) + (" ..." if len(both) > 12 else "")))


def main():
    if sys.argv[1:2] == ["--kit"] and len(sys.argv) == 3: return kit_only(Path(sys.argv[2]).expanduser())
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("name", help="up to 12 letters, digits, spaces, for example \"Night Bus\""); ap.add_argument("folder", type=Path)
    ap.add_argument("--colour", default="#C8C8D0", help="the firmware's main colour, shown while it is being updated"); ap.add_argument("--github", action="store_true", help="no compiler here: GitHub builds (references/setup.md)"); ap.add_argument("--by", default="", help="who made it, for README and license notes")
    a = ap.parse_args()
    a.folder = a.folder.expanduser()
    if not re.fullmatch(r"[A-Za-z][A-Za-z0-9 -]{0,11}", a.name): sys.exit("new.py: the name needs 1 to 12 plain letters, digits, spaces or dashes, and starts with a letter.")
    if not re.fullmatch(r"#?[0-9a-fA-F]{6}", a.colour): sys.exit("new.py: --colour looks like #FF7A3C")
    if a.folder.exists() and any(a.folder.iterdir()): sys.exit(f"new.py: {a.folder} is not empty.")
    try: import PIL, numpy  # noqa: F401
    except ImportError: sys.exit("new.py: Python needs Pillow and numpy: pip3 install Pillow numpy")
    if not a.github: tools()
    a.folder.rmdir() if a.folder.exists() else None; base(a.folder)

    P, big = a.folder, a.name.upper()
    slug = re.sub(r"[^a-z0-9]+", "-", a.name.lower()).strip("-"); letters = re.sub(r"[^A-Z0-9]", "", big)
    h = hashlib.sha256(a.name.lower().encode()).digest(); ident = f"FM-1_9{(2, 4, 5, 6, 7, 8)[h[0] % 6]}"
    c = int(a.colour.lstrip("#"), 16); rgb = (c >> 19 & 31) << 11 | (c >> 10 & 63) << 5 | (c >> 3 & 31)
    magic = int.from_bytes((letters + "SYNT")[:3].encode() + bytes([65 + h[1] % 26]), "little")

    def edit(f, *pairs):
        s = (P / f).read_text(encoding="utf-8")
        for old, new in pairs:
            if old not in s: sys.exit(f"new.py: '{old}' is missing in {f}: the base has changed.")
            s = s.replace(old, new)
        (P / f).write_text(s, encoding="utf-8", newline="\n")

    # the name, everywhere it matters
    edit("tools/build.py", ('"src" / "dinghy.c"', '"src" / "app.c"'), ('"dinghy.', f'"{slug}.'), ("'dinghy.bin'", f"'{slug}.bin'"), ('f"dinghy{', f'f"{slug}{{'), ('f"dinghy-{', f'f"{slug}-{{'),
         ('"fm1": "FM-1_99"', f'"fm1": "{ident}"'), ('PRODUCT = "FM-1_990"', f'PRODUCT = "{ident}0"'), ('DATA_FAMILY = "DINGHY"', f'DATA_FAMILY = "{letters[:7]}"'),
         ('SCREEN_NAME = "DINGHY"', f'SCREEN_NAME = "{big}"'), ("SCREEN_COLOUR = 0xB47F", f"SCREEN_COLOUR = 0x{rgb:04X}"), ("# lilac, #B48CFF", f"# {a.colour}"), ('"""Build Dinghy (on', f'"""Build {a.name} (on Dinghy, on'),
         ("        if not mm:\n            continue\n        for v in", "        if not mm:\n            if re.match(r\"\\w+:\", ln):\n                where = ln.split(\":\")[0]\n            continue\n        for v in"),
         ('errors.append(f"reference to ROM address {val:#010x}")', 'errors.append(f"reference to ROM address {val:#010x} in {where}(): the compiler made the number {val - (1 << 32)} there; numbers from -4194304 to -3145729 are not allowed. Split the sum or clamp before shifting")'))
    edit("firmware/src/store.h", ("0x59474E44u", f"0x{magic:08X}u"), ('"DNGY"', "this firmware's own"))
    edit("firmware/loader/ldr_screen.c", ('uw.";', 'uw.JQZ-";'), ("0x00, 0x0C, 0x0C},   /* w . */", "0x00, 0x0C, 0x0C},   /* w . */\n    {0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0C}, {0x0E, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0D},   /* J Q */\n    {0x1F, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1F}, {0x00, 0x00, 0x00, 0x1F, 0x00, 0x00, 0x00},   /* Z - */"))
    edit("firmware/src/platform.c", ("            o[i] <<= 7;", "            o[i] *= 228;"), ("Q15 -> 24 bit (-6 dBFS ceiling)", "Q15 -> 24 bit (-1 dBFS at the most, as loud as the loudest others)"))
    edit("build.sh", ("# Build Dinghy (see README.md).", f"# Build {a.name}: build/{slug}.fwsc."))

    # what is Dinghy's own, or for the SMK-37 only, goes
    for f in ("assets/logo.svg", "assets/logo.png", "docs", "firmware/src/dinghy.c", "tests/scripts", "tests/run_host.sh", "tests/run_tests.sh", "tests/clock_sync_test.py", "tests/install_test.py",
              "tests/smk_flash_test.c", "tests/smk_pkg_test.py", "tests/smk_wheel_test.c", "README.md", "CHANGELOG.md", ".github/workflows/release.yml"):
        p = P / f
        if f == "docs":
            for d in ("RULES.md", "API.md"):            # (they show how Dinghy does it: say where that is here)
                t = (p / d).read_text(encoding="utf-8").replace("dinghy.dis", f"{slug}.dis").split("\n", 1)
                (P / "firmware" / d).write_text(f"{t[0]}\n\n> From the base, [Dinghy](https://github.com/zvenson/dinghy). Where it says `dinghy.c`, your file is `src/app.c`; examples from there are in Dinghy's own source.\n{t[1]}", encoding="utf-8", newline="\n")
        shutil.rmtree(p) if p.is_dir() else p.unlink(missing_ok=True)
    lic = (P / "LICENSING.md").read_text(encoding="utf-8")
    lic = re.sub(r"## The logo\n.*?(?=\n## )", "", lic, flags=re.S).replace("# Licensing\n\nDinghy is free", f"# Licensing\n\n{a.name} is free", 1).replace("Dinghy is not made", f"{a.name} is not made")
    lic = re.sub(r"\| The app `firmware/src/dinghy\.c`, the wiring", f"| The app: `firmware/src/app.c` and everything it draws and plays | {a.by or 'the makers of ' + a.name} |\n| The kit: `firmware/src/synth.h`, `voices.h`, `drums.h`, `music.h`, `song.h`, `songs.h`, `perform.h`, `panel.h`, `paint.h`, `tools/fm1/` | synthcoders.com, public domain (CC0-1.0) |\n| The base [Dinghy](https://github.com/zvenson/dinghy): the wiring", lic)
    (P / "LICENSING.md").write_text(lic, encoding="utf-8", newline="\n")

    # the kit, the starter, the tool
    for f in sorted((SKILL / "kit").glob("*.h")): shutil.copy(f, P / "firmware/src" / f.name)
    fill = lambda s: s.replace("@NAME@", big).replace("@Name@", a.name).replace("@slug@", slug).replace("@ID@", ident + "0").replace("@TAG0@", letters[0]).replace("@TAG1@", chr(65 + h[2] % 26)).replace("@BY@", a.by or "you")
    (P / "firmware/src/app.c").write_text(fill((SKILL / "kit/starter.c").read_text(encoding="utf-8")), encoding="utf-8", newline="\n")
    for f in sorted((SKILL / "kit/project").rglob("*")):
        if f.is_file(): t = P / str(f.relative_to(SKILL / "kit/project")).replace("DOT", "."); t.parent.mkdir(parents=True, exist_ok=True); t.write_text(fill(f.read_text(encoding="utf-8")), encoding="utf-8", newline="\n")
    (P / "tools/fm1").mkdir(exist_ok=True); shutil.copytree(SKILL / "scripts/lib", P / "tools/fm1/lib")
    for f in ("fm1.mjs", "font.py", "image.py", "art.py", "sound.py", "github_build.py"): shutil.copy(SKILL / "scripts" / f, P / "tools/fm1" / f)
    for f in ("build.sh", "tools/get_toolchain.sh", "tests/run_tests.sh"): (P / f).chmod(0o755)

    r = None if a.github else subprocess.run(["sh", "build.sh"], cwd=P, capture_output=True, text=True)
    if r and r.returncode: sys.exit("new.py: the fresh project does not build:\n" + (r.stdout + r.stderr)[-3000:])
    print(f"""{a.name} is ready in {P}  (identity {ident}0, {'not built yet' if a.github else 'builds in about 2 seconds'})
  firmware/src/app.c      yours. Now: one plain tone per key and a blank screen.
  firmware/src/*.h        the kit. Read the comments at the top of synth.h, voices.h, drums.h, music.h, perform.h, song.h, panel.h, paint.h.
  controls.json           what every control does, for the player. Keep it true.
  {"python3 tools/fm1/github_build.py" if a.github else "./build.sh             "} -> build/{slug}.fwsc{"   (first: git init, and a repository on GitHub as origin)" if a.github else ""}
  node tools/fm1/fm1.mjs  an emulated FM-1. Pick it up: hand . \"keys C4 for 800\"""")


main()
