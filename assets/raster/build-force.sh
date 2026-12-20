#!/bin/sh
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
"${CC:-clang}" --target=wasm32 -O3 -mbulk-memory -fwrapv -nostdlib -ffreestanding \
  -Wl,--no-entry,--export=prepare,--export=tick,--export=__heap_base,--strip-all \
  -o "$tmp" force.c
python3 - "$tmp" <<'PY'
import base64, pathlib, re, sys
p = pathlib.Path("../force-viewer.js")
s, count = re.subn(r'const force64 = "[^"]*";', 'const force64 = "' +
                   base64.b64encode(pathlib.Path(sys.argv[1]).read_bytes()).decode() + '";', p.read_text())
assert count == 1
p.write_text(s)
PY
