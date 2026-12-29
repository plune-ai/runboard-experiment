#!/bin/bash
# The counted sessions that need no person: three rounds of Agent (B), Agent + answers (Q), Cairn alone on two screens (C). One after another.
cd "$(dirname "$0")/.."; P=4500
for i in 1 2 3; do
  for g in B Q; do P=$((P+1)); harness/session.sh $g count-$g$i $P; done
  P=$((P+1)); env -u CLAUDE_CODE_OAUTH_TOKEN harness/cairn.sh count-C$i-list $P --style all --allow-mutations --fresh --flow --critique
  P=$((P+1)); PAGE='#/runs/6' env -u CLAUDE_CODE_OAUTH_TOKEN harness/cairn.sh count-C$i-run $P --style all --allow-mutations --fresh --critique
done
