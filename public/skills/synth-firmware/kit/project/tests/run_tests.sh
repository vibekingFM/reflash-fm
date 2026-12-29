#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# The part that must never break: this firmware can always be replaced by another one. After ./build.sh:  sh tests/run_tests.sh
set -e
export AC79_SDK="${AC79_SDK:-$HOME/fw-AC79_AIoT_SDK}"
cd "$(dirname "$0")/.."
OUT=build/host; PKG=build/@slug@.fwsc; BIN=build/@slug@.bin; fail=0
mkdir -p "$OUT"
CC="${CC:-cc} -O1 -Wall -Wno-unused-function"
run() { echo "== $1"; shift; "$@" || fail=1; }
[ -f "$PKG" ] || { echo "run ./build.sh first"; exit 1; }
$CC -Ifirmware/hal -Ifirmware/src -o "$OUT/backup_test" tests/backup_test.c
run "backup over MIDI" "$OUT/backup_test"
$CC -o "$OUT/ota_test" tests/ota_test.c
run "the update mode starts" "$OUT/ota_test" "$PKG"
head -c 60000 "$BIN" > "$OUT/old_app.bin"
python3 tools/fm1pkg_make.py "$OUT/old_app.bin" build/loader/ota.bin "$OUT/old.fwsc" >/dev/null
$CC -DLDR_NAME='"@NAME@"' -o "$OUT/ldr_screen_test" tests/ldr_screen_test.c
run "the update's screen" "$OUT/ldr_screen_test" "$OUT"
$CC -o "$OUT/ldr_test" tests/ldr_test.c
run "another firmware is replaced by this one" "$OUT/ldr_test" "$OUT/old.fwsc" "$PKG"
[ "$fail" = 0 ] && echo "ALL TESTS PASSED" || echo "SOME TESTS FAILED"
exit "$fail"
