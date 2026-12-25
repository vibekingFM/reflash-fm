#!/bin/sh
# Everything this skill needs on a computer, in one go: sh scripts/setup.sh     Linux, WSL, Mac. Takes only what is missing, and says so.
# Windows, once, in PowerShell: wsl --install      (it restarts the computer), then in this folder: wsl sh scripts/setup.sh
set -e
here="$(cd "$(dirname "$0")" && pwd)"; os="$(uname -s)"
root() {                                                    # as administrator, without asking for a password where that is possible
    if [ "$(id -u)" = 0 ]; then "$@"
    elif [ -n "$WSL_DISTRO_NAME" ] && command -v wsl.exe >/dev/null; then wsl.exe -d "$WSL_DISTRO_NAME" -u root -- "$@"
    else sudo "$@"; fi
}
get() {                                                     # packages by their names for apt, dnf, pacman, brew
    if [ "$os" = Darwin ]; then command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh"; exit 1; }; [ -z "$4" ] || brew install $4
    elif command -v apt-get >/dev/null; then root env DEBIAN_FRONTEND=noninteractive sh -c "apt-get update -q >/dev/null; apt-get install -yq $1 >/dev/null"
    elif command -v dnf >/dev/null; then root dnf install -yq $2
    elif command -v pacman >/dev/null; then root pacman -S --noconfirm --needed $3
    else echo "Please install yourself: $1"; exit 1; fi
}
if ! python3 -c 'import PIL, numpy' 2>/dev/null; then
    echo "Python with Pillow and numpy ..."
    if [ "$os" = Darwin ]; then command -v python3 >/dev/null || get "" "" "" python; python3 -m pip install -q --user Pillow numpy 2>/dev/null || python3 -m pip install -q --user --break-system-packages Pillow numpy
    else get "python3 python3-pil python3-numpy" "python3 python3-pillow python3-numpy" "python python-pillow python-numpy" ""; fi
fi
command -v cc >/dev/null || { echo "A C compiler for the tests ..."; if [ "$os" = Darwin ]; then xcode-select --install; else get "gcc libc6-dev" gcc gcc ""; fi; }
command -v curl >/dev/null && command -v xz >/dev/null || get "curl xz-utils" "curl xz" "curl xz" xz
PATH="$HOME/.local/bin:$PATH"
if [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 20 ]; then
    echo "Node ..."
    case "$os-$(uname -m)" in Darwin-arm64) k=darwin-arm64;; Darwin-*) k=darwin-x64;; *-aarch64) k=linux-arm64;; *) k=linux-x64;; esac
    from=https://nodejs.org/dist/latest-v22.x; line="$(curl -fsSL $from/SHASUMS256.txt | grep "$k.tar.xz")"; file="${line##* }"
    mkdir -p "$HOME/.local/bin" "$HOME/.local/node"; curl -fsSL "$from/$file" -o "$HOME/.local/$file"
    [ "$( (sha256sum "$HOME/.local/$file" 2>/dev/null || shasum -a 256 "$HOME/.local/$file") | cut -d' ' -f1)" = "${line%% *}" ] || { echo "The download is not the file it should be."; exit 1; }
    tar -xJf "$HOME/.local/$file" -C "$HOME/.local/node" --strip-components=1; rm "$HOME/.local/$file"
    for p in node npm npx; do ln -sf "$HOME/.local/node/bin/$p" "$HOME/.local/bin/$p"; done
    echo "Node is in ~/.local/bin: export PATH=\"\$HOME/.local/bin:\$PATH\""
fi
if [ "$os" = Darwin ] && ! docker info >/dev/null 2>&1; then command -v docker >/dev/null || { echo "Docker ..."; brew install --cask docker; }; open -a Docker; echo "Docker is starting. The first time it asks for a click."; fi
exec node "$here/fm1.mjs" ready
