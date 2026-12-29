#!/bin/bash
# The tester's step: promotes the manual cases (all, or the ids in $3), then automates them in batches of BATCH (default 6): one answer of the model is capped at 16,000 tokens and 25 cases do not fit.
# Each batch gets fresh sample data, the same the explorer saw. usage: cairn-stage2.sh NAME PORT [ids]
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd); NAME=$1; PORT=$2; N=${BATCH:-6}; OUT=$ROOT/results/$NAME; W=$(cat "$OUT/workdir"); C=$HOME/kira/tools/cairn/node_modules/.bin/cairn
export ANTHROPIC_API_KEY=$(sed -n 's/^ANTHROPIC_API_KEY=//p' "$HOME/kira/tools/plune.env" | tr -d "\"' \r")
cd "$W/work"; RUN=$(ls runs | head -1)
FIRST=$(($(ls "runs/$RUN/testcases" | grep -c ^ATC) + 1)); IDS=${3:-$(ls "runs/$RUN/testcases" | grep ^MTC | sed 's/\.md$//' | paste -sd,)}
"$C" promote --run "runs/$RUN" --cases "$IDS" < /dev/null > "$OUT/promote.txt" 2>&1 || { cat "$OUT/promote.txt"; exit 1; }
mapfile -t ALL < <(ls "runs/$RUN/testcases" | grep ^ATC | sort)
NEW=(); for f in "${ALL[@]}"; do n=${f%.md}; n=$((10#${n##*-})); [ $n -ge "$FIRST" ] && NEW+=("$f"); done
mkdir -p "$W/work/batches"; b=0
for ((i=0; i<${#NEW[@]}; i+=N)); do
  b=$((b+1)); D=$W/work/batches/b$b-$RANDOM; mkdir -p "$D/testcases"
  for f in "runs/$RUN"/*.json; do cp "$f" "$D/"; done; cp -r "runs/$RUN/snapshots" "$D/" 2>/dev/null || true
  for f in "${NEW[@]:i:N}"; do cp "runs/$RUN/testcases/$f" "$D/testcases/"; done
  (cd "$W/srv" && PORT=$PORT DATA=$W/data3-$b-$RANDOM.json exec node server.js) & SRV=$!; sleep 1
  node "$ROOT/harness/fill.js" "http://localhost:$PORT" demo
  timeout 1500 "$C" automate --run "$D" --validate --allow-mutations < /dev/null > "$OUT/batch$b.txt" 2>&1 || echo "batch $b exit $?"
  kill $SRV; wait $SRV 2>/dev/null || true
  mkdir -p "$OUT/batches"; cp -r "$D" "$OUT/batches/b$b"
done
