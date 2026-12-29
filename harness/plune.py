"""One call of a Plune MCP tool. usage: plune.py TOOL [JSON]   (token from tools/plune.env, never printed)"""
import json, os, subprocess, sys, glob
H = os.path.expanduser('~'); env = dict(os.environ); env['PATH'] = sorted(glob.glob(H + '/.local/share/fnm/node-versions/*/installation/bin'))[-1] + ':' + env['PATH']
for l in open(H + '/kira/tools/plune.env'):
    if l.startswith(('PLUNE_TOKEN=', 'PLUNE_API_URL=')): k, v = l.rstrip('\n').split('=', 1); env[k] = v.strip().strip('"\'')
class Plune:
    def __init__(s):
        s.p = subprocess.Popen([H + '/kira/tools/plune-cli/node_modules/.bin/plune', 'mcp', 'serve'], env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); s.n = 0
        s.rpc('initialize', {'protocolVersion': '2025-06-18', 'capabilities': {}, 'clientInfo': {'name': 'harness', 'version': '1'}})
        s.p.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n'); s.p.stdin.flush()
    def rpc(s, m, p=None):
        s.n += 1; s.p.stdin.write(json.dumps({'jsonrpc': '2.0', 'id': s.n, 'method': m, 'params': p or {}}) + '\n'); s.p.stdin.flush()
        for l in s.p.stdout:
            d = json.loads(l)
            if d.get('id') == s.n: return d
    def call(s, tool, **a):
        r = s.rpc('tools/call', {'name': tool, 'arguments': a})['result']; t = '\n'.join(c.get('text', '') for c in r['content'])
        try: return json.loads(t)
        except ValueError: return t
if __name__ == '__main__':
    P = Plune()
    if sys.argv[1] == 'schema': print(json.dumps([t for t in P.rpc('tools/list')['result']['tools'] if t['name'] == sys.argv[2]], indent=1))
    else: print(json.dumps(P.call(sys.argv[1], **json.loads(sys.argv[2] if len(sys.argv) > 2 else '{}')), ensure_ascii=False, indent=1).replace(env.get('PLUNE_TOKEN') or '#', '***'))
    P.p.terminate()
