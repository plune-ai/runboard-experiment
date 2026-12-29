#!/bin/bash
# The automation stage of group D: `cairn automate --case` for each approved case, with the tester's page object (Cairn writes the test, runs it on the correct build, repairs it).
# usage: automate.sh NAME PORT CASEFILE...     work dir is kept between calls in results/NAME/workdir
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd); NAME=$1; PORT=$2; shift 2; OUT=$ROOT/results/$NAME; mkdir -p "$OUT/auto"
export PATH=$(ls -d "$HOME"/.local/share/fnm/node-versions/*/installation/bin | tail -1):$PATH
if [ -f "$OUT/autodir" ]; then W=$(cat "$OUT/autodir"); else
  W=$(mktemp -d "/tmp/auto-$NAME-XXXX"); echo "$W" > "$OUT/autodir"; cp -r "$ROOT/app" "$W/srv"
  (cd "$W"; "$ROOT/node_modules/.bin/esbuild" "$W/srv/public/app.js" --minify --format=iife --outfile="$W/srv/public/app.js" --allow-overwrite --log-level=error)
  mkdir "$W/repo"; ln -s "$HOME/kira/tools/cairn/node_modules" "$W/repo/node_modules"; echo '{"private":true}' > "$W/repo/package.json"; cp -r "$ROOT/tester-repo/." "$W/repo/"; mkdir -p "$W/repo/tests"
fi
(cd "$W/srv" && PORT=$PORT DATA=$W/data-$RANDOM.json exec node server.js) > /dev/null & SRV=$!; trap 'kill $SRV' EXIT; sleep 1; node "$ROOT/harness/fill.js" "http://localhost:$PORT" demo
val() { sed -n "s/^$1=//p" "$HOME/kira/tools/plune.env" | tr -d "\"' \r"; }
export ANTHROPIC_API_KEY=$(val ANTHROPIC_API_KEY) BASE_URL=http://localhost:$PORT; cd "$W/repo"
cp -r "$ROOT/tester-repo/." .; one() { id=$(basename "$1" .md); timeout 900 "$HOME/kira/tools/cairn/node_modules/.bin/cairn" automate --case "$1" --repo . --url "$BASE_URL/demo" --validate --allow-mutations < /dev/null > "$OUT/auto/$id.txt" 2>&1; echo "$id exit $?"; }
export -f one; export OUT; printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'
