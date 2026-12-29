"""Writes the approved automatable cases of a mission as case files for `cairn automate --case`. usage: case-md.py OUTDIR
Plune keeps every approved proposal as type "manual", so `execution` is taken from the agent's proposal (results/NAME/cases.json next to OUTDIR)."""
import sys, json, os; sys.path.insert(0, os.path.dirname(__file__)); from plune import Plune
out = sys.argv[1]; prop = {c['title']: c for c in json.load(open(os.path.join(os.path.dirname(out.rstrip('/')), 'cases.json')))}
P = Plune(); os.makedirs(out, exist_ok=True); cur = None; n = 0
while True:
    r = P.call('plune_cases_search', limit=100, **({'cursor': cur} if cur else {}))
    for c in r['testCases']:
        if prop.get(c['title'], {}).get('execution') != 'auto': continue
        n += 1; open(f"{out}/{c['id']}.md", 'w').write(f"---\nid: {c['id']}\ntitle: {json.dumps(c['title'], ensure_ascii=False)}\n---\n## Steps\n" + ''.join(f"{i}. {s['action']}\n" for i, s in enumerate(c['steps'], 1)) + f"\n## Expected Result\n- {c['expected']}\n")
    cur = r.get('nextCursor')
    if not cur: break
print(n); P.p.terminate()
