#!/bin/bash
# The mission stage of group D: Claude with the qa-mission skill and the Plune MCP server. usage: mission.sh NAME PORT
# The Plune token stays outside the sandbox: the MCP server runs here, the agent talks to it through a socket.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd); NAME=$1; PORT=$2
NODE=$(ls -d "$HOME"/.local/share/fnm/node-versions/*/installation | tail -1)
BIN=$(ls -dt "$HOME"/.local/share/fnm/node-versions/*/installation/lib/node_modules/@anthropic-ai/claude-code/bin/claude.exe | head -1)
W=$(mktemp -d "/tmp/qa-$NAME-XXXX"); OUT=$ROOT/results/$NAME; mkdir -p "$OUT" "$W/work" "$W/cfg"
echo '{"name":"suite","private":true}' > "$W/work/package.json"; cp -r "$ROOT/node_modules" "$W/work/"
cp "$ROOT/app/ACCEPTANCE.md" "$W/work/"; mkdir -p "$W/work/.claude/skills"; cp -r "$HOME/kira/tmp/plune-repos/cli/skills/qa-mission" "$W/work/.claude/skills/"
sed -e "s|{BASE}|http://localhost:$PORT|g" "$ROOT/prompts/mission.md" > "$OUT/prompt.md"
echo '{"mcpServers":{"plune":{"command":"socat","args":["-t","60","-","UNIX-CONNECT:/tmp/work/.plune.sock"]}}}' > "$W/work/.mcp.json"
cp -r "$ROOT/app" "$W/srv"
# without the source the page script is minified, as on a real site (the pilot agent read the plain one through the browser)
cd "$W"; "$ROOT/node_modules/.bin/esbuild" "$W/srv/public/app.js" --minify --format=iife --outfile="$W/srv/public/app.js" --allow-overwrite --log-level=error
(cd "$W/srv" && PORT=$PORT DATA=$W/data.json exec "$NODE/bin/node" server.js) & SRV=$!; sleep 1; "$NODE/bin/node" "$ROOT/harness/fill.js" "http://localhost:$PORT" demo
val() { sed -n "s/^$1=//p" "$HOME/kira/tools/plune.env" | tr -d "\"' \r"; }
PLUNE_TOKEN=$(val PLUNE_TOKEN) PLUNE_API_URL=$(val PLUNE_API_URL) PATH="$NODE/bin:$PATH" socat "UNIX-LISTEN:$W/work/.plune.sock,fork" "EXEC:$HOME/kira/tools/plune-cli/node_modules/.bin/plune mcp serve" 2> "$OUT/mcp.err" & MCP=$!; trap 'kill $SRV $MCP' EXIT
date -Is > "$OUT/started"
# only the login and the basics go in: no names of this experiment, no other keys
KEEP=" CLAUDE_CODE_OAUTH_TOKEN HOME LANG USER PATH "; for v in $(compgen -e); do [[ $KEEP == *" $v "* ]] || unset "$v"; done
timeout 5400 bwrap --ro-bind / / --dev /dev --proc /proc --tmpfs /home --tmpfs /run/media --tmpfs /tmp --bind "$W/work" /tmp/work --bind "$W/cfg" /tmp/cfg \
  --ro-bind "$NODE" "$NODE" --ro-bind "$(dirname "$BIN")" "$(dirname "$BIN")" --ro-bind "$HOME/.cache/ms-playwright" "$HOME/.cache/ms-playwright" \
  --setenv PATH "$NODE/bin:/usr/bin:/bin" --setenv CLAUDE_CONFIG_DIR /tmp/cfg --setenv CLAUDE_CODE_DISABLE_AUTO_MEMORY 1 --unshare-pid --die-with-parent --chdir /tmp/work \
  "$BIN" -p "$(cat "$OUT/prompt.md")" --model claude-opus-5-6 --permission-mode bypassPermissions --disallowedTools WebSearch WebFetch Agent --mcp-config /tmp/work/.mcp.json --strict-mcp-config --output-format stream-json --verbose < /dev/null > "$OUT/session.jsonl" 2> "$OUT/err" || echo "exit $?" > "$OUT/exit"
date -Is > "$OUT/ended"
mkdir -p "$OUT/work"; (cd "$W/work" && cp -r --parents $(ls -d docs 2>/dev/null) "$OUT/work/") || true
