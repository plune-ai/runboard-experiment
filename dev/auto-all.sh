#!/bin/bash
# automation of the three workflow sessions, one after another; stops when the sum of the logs passes LIMIT dollars
cd "$(dirname "$0")/.."; LIMIT=${LIMIT:-7}
sum() { cat results/count-W*/auto/*.txt 2>/dev/null | grep -E "Cost: " | grep -oE '\$[0-9.]+' | tr -d '$' | awk '{s+=$1} END{print s+0}'; }
P=4511; for n in 1 2 3; do
  ls $PWD/results/count-W$n/casefiles/*.md | xargs -n 12 | while read -r B; do
    if awk "BEGIN{exit !($(sum) > $LIMIT)}"; then echo "limit reached: $(sum)"; exit 3; fi
    bash harness/automate.sh count-W$n $((P+n)) $B; done || exit 3
  echo "== W$n done, sum $(sum) $(date +%H:%M)"
done
