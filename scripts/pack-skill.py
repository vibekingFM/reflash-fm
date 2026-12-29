#!/usr/bin/env python3
"""Packs public/skills/synth-firmware/ into public/skills/synth-firmware.zip (same input, same bytes).
Run it after every change to the skill:  python3 scripts/pack-skill.py"""
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent / "public" / "skills"
out = root / "synth-firmware.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted((root / "synth-firmware").rglob("*")):
        if not f.is_file() or "__pycache__" in f.parts:
            continue
        info = zipfile.ZipInfo(str(f.relative_to(root)), (2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = (0o755 if f.suffix in (".py", ".sh", ".mjs") and f.parent.name != "lib" else 0o644) << 16
        z.writestr(info, f.read_bytes())
print(f"{out.relative_to(root.parent.parent)}: {out.stat().st_size // 1024} KB")
