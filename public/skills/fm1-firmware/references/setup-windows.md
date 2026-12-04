# Setting up the build on a Windows PC

No WSL or Docker needed: Dinghy's `tools/build.py` finds the Windows toolchain by itself once `JIELI_TOOLCHAIN`
points at a folder containing `bin\clang.exe`. Ask before downloading anything, and name file, source and size.

## 1. JieLi toolchain 2.5.3 (clang 4.0.1 for pi32v2)

- Source: `https://jl-update.oss-cn-shenzhen.aliyuncs.com/2.5.3.exe` (a signed Inno Setup installer).
- If the installer stops with errors, unpack instead of installing, with innoextract 1.9
  (`https://github.com/dscharrer/innoextract/releases/download/1.9/innoextract-1.9-windows.zip`):
  `innoextract.exe -e 2.5.3.exe -d <target>`.
- Move the unpacked pi32 folder (the one with `bin\clang.exe`, `bin\pi32v2-ld.exe`, `bin\llvm-objcopy.exe`,
  `bin\llvm-objdump.exe`) to `%USERPROFILE%\.jieli\pi32`.
- The SHA-256 of `bin\clang.exe` starts with `d4bc97cf` (the same one M-VAVE's FM1 Open expects).

## 2. Three files from JieLi's AC79 SDK V1.2.1

Into `%USERPROFILE%\.jieli\ac79_sdk\cpu\wl82\tools\`: `uboot.boot`, `cfg_tool.bin`, `cfg\eq_cfg_hw.bin`. Source
(raw files; `curl -L` follows the redirect):
`https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK/raw/AC79NN_SDK_V1.2.1_2023-12-13/cpu/wl82/tools/<file>`.
`build.py` checks their SHA-256 and stops early if they differ.

## 3. Host compiler for tests: Zig via pip

`python -m pip install ziglang`, then `python -m ziglang cc` works as the C compiler for host runs and small tools.

## 4. Flash tool: Python 3.12 with mido and python-rtmidi

python-rtmidi has no wheels for Python 3.13. With uv:

```powershell
python -m pip install uv
python -m uv python install 3.12
python -m uv venv --python 3.12 "$HOME\.jieli\fm1-venv"
python -m uv pip install --python "$HOME\.jieli\fm1-venv\Scripts\python.exe" mido python-rtmidi
```

Then run the installer with `"$HOME\.jieli\fm1-venv\Scripts\python.exe" -u tools/fm1_install.py ...`.

## 5. Line endings

Add a `.gitattributes` with `*.sh text eol=lf` and `*.py text eol=lf`; CRLF breaks the shell scripts.
