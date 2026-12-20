#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
"${CC:-clang}" --target=wasm32 -O3 -mbulk-memory -fwrapv -nostdlib -ffreestanding \
  -Wl,--no-entry,--export=atlas,--export=paint,--export=__heap_base,--strip-all \
  -o "$tmp" kernel.c
python3 - "$tmp" <<'PY'
import base64, pathlib, re, sys
p = pathlib.Path("../offline-viewer.js")
s, count = re.subn(r'const kernel64 = "[^"]*";', 'const kernel64 = "' +
                   base64.b64encode(pathlib.Path(sys.argv[1]).read_bytes()).decode() + '";', p.read_text())
assert count == 1
p.write_text(s)
PY
