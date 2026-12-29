#!/bin/bash
# One Cairn run on the correct build. usage: cairn.sh NAME PORT [extra explore flags]. The provider key is read from tools/plune.env and never printed.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd); NAME=$1; PORT=$2; shift 2; OUT=$ROOT/results/$NAME; mkdir -p "$OUT"
W=$(mktemp -d "/tmp/cairn-$NAME-XXXX"); cp -r "$ROOT/app" "$W/srv"
cd "$W"; "$ROOT/node_modules/.bin/esbuild" "$W/srv/public/app.js" --minify --format=iife --outfile="$W/srv/public/app.js" --allow-overwrite --log-level=error
(cd "$W/srv" && PORT=$PORT DATA=$W/data.json exec node server.js) & SRV=$!; trap 'kill $SRV' EXIT; sleep 1
mkdir "$W/work"; cd "$W/work"; cp "$ROOT/app/ACCEPTANCE.md" .; ln -s "$HOME/kira/tools/cairn/node_modules" node_modules; echo '{"private":true}' > package.json
# the page is not empty: four cases, one finished run, one run in progress
node "$ROOT/harness/fill.js" "http://localhost:$PORT" demo
export ANTHROPIC_API_KEY=$(sed -n 's/^ANTHROPIC_API_KEY=//p' "$HOME/kira/tools/plune.env" | tr -d "\"' \r")
date -Is > "$OUT/started"; echo "$*" > "$OUT/flags"
timeout 3600 "$HOME/kira/tools/cairn/node_modules/.bin/cairn" explore --url "http://localhost:$PORT/demo${PAGE:-}" --checklist ACCEPTANCE.md "$@" < /dev/null > "$OUT/log.txt" 2>&1 || echo "exit $?" > "$OUT/exit"
date -Is > "$OUT/ended"; cp -r runs "$OUT/" 2>/dev/null || true; echo "$W" > "$OUT/workdir"
