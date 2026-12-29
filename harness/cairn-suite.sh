#!/bin/bash
# Joins the specs of Cairn runs into a suite for matrix.js: only the address changes. usage: cairn-suite.sh NAME TESTSDIR...
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd); D=$ROOT/results/$1/suite; shift; mkdir -p "$D/tests"; i=0
for S in "$@"; do i=$((i+1)); for f in "$S"/*.ts; do cp "$f" "$D/tests/s$i-$(basename "$f")"; done; done
sed -i -E "s#(['\"\`])http://localhost:[0-9]+#(process.env.BASE_URL ?? '') + \1#g" "$D"/tests/*.ts
echo "module.exports = { testDir: './tests', workers: 1, retries: 0, use: { headless: true } };" > "$D/playwright.config.js"; echo demo > "$D/../fill"
