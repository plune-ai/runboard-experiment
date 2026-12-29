#!/bin/bash
# One agent session in a sandbox that sees only its own directory. usage: session.sh ARM(A source | B criteria only | C stories | Q criteria + the owner's answers) NAME PORT   (auth comes from the environment)
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd); ARM=$1; NAME=$2; PORT=$3
NODE=$(ls -d "$HOME"/.local/share/fnm/node-versions/*/installation | tail -1)
BIN=$(ls -dt "$HOME"/.local/share/fnm/node-versions/*/installation/lib/node_modules/@anthropic-ai/claude-code/bin/claude.exe | head -1)
W=$(mktemp -d "/tmp/qa-$NAME-XXXX"); OUT=$ROOT/results/$NAME; mkdir -p "$OUT" "$W/work" "$W/cfg"
echo '{"name":"suite","private":true}' > "$W/work/package.json"; cp -r "$ROOT/node_modules" "$W/work/"
DOC=ACCEPTANCE.md; SRC=""; [ "$ARM" = C ] && DOC=STORIES.md
cp "$ROOT/app/$DOC" "$W/work/"; if [ "$ARM" = Q ]; then cp "$ROOT/prompts/answers.md" "$W/work/ANSWERS.md"; DOC="ACCEPTANCE.md and ANSWERS.md"; fi
if [ "$ARM" = A ]; then mkdir "$W/work/app"; cp -r "$ROOT/app/server.js" "$ROOT/app/public" "$W/work/app/"; SRC=" Its source is in app/ for reading; do not change it."; fi
sed -e "s|{DOC}|$DOC|; s|{BASE}|http://localhost:$PORT|g; s|{SOURCE}|$SRC|" "$ROOT/prompts/task.md" > "$OUT/prompt.md"
cp -r "$ROOT/app" "$W/srv"
# without the source the page script is minified, as on a real site (the pilot agent read the plain one through the browser)
cd "$W"; [ "$ARM" = A ] || "$ROOT/node_modules/.bin/esbuild" "$W/srv/public/app.js" --minify --format=iife --outfile="$W/srv/public/app.js" --allow-overwrite --log-level=error
(cd "$W/srv" && PORT=$PORT DATA=$W/data.json exec "$NODE/bin/node" server.js) & SRV=$!; trap 'kill $SRV' EXIT
date -Is > "$OUT/started"
# only the login and the basics go in: no names of this experiment, no other keys
KEEP=" CLAUDE_CODE_OAUTH_TOKEN HOME LANG USER PATH "; for v in $(compgen -e); do [[ $KEEP == *" $v "* ]] || unset "$v"; done
timeout 5400 bwrap --ro-bind / / --dev /dev --proc /proc --tmpfs /home --tmpfs /run/media --tmpfs /tmp --bind "$W/work" /tmp/work --bind "$W/cfg" /tmp/cfg \
  --ro-bind "$NODE" "$NODE" --ro-bind "$(dirname "$BIN")" "$(dirname "$BIN")" --ro-bind "$HOME/.cache/ms-playwright" "$HOME/.cache/ms-playwright" \
  --setenv PATH "$NODE/bin:/usr/bin:/bin" --setenv CLAUDE_CONFIG_DIR /tmp/cfg --setenv CLAUDE_CODE_DISABLE_AUTO_MEMORY 1 --unshare-pid --die-with-parent --chdir /tmp/work \
  "$BIN" -p "$(cat "$OUT/prompt.md")" --model claude-opus-5-6 --permission-mode bypassPermissions --disallowedTools WebSearch WebFetch Agent --output-format stream-json --verbose < /dev/null > "$OUT/session.jsonl" 2> "$OUT/err" || echo "exit $?" > "$OUT/exit"
date -Is > "$OUT/ended"
mkdir -p "$OUT/suite"; (cd "$W/work" && cp -r --parents $(ls -d tests playwright.config.js NOTES.md 2>/dev/null) "$OUT/suite/")
