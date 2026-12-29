#!/usr/bin/env python3
"""Two numbers per suite (PROTOCOL.md, Deviations 8): as approved, and without every test that expects a whole-number percentage. usage: bounds.py NAME..."""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
WHOLE = re.compile(r'(?<![\d.])\d{1,3}(?:\\)?%')
def blocks(suite):
    """title -> source of the test, cut from one test( to the next; the part before the first test (helpers) is not searched"""
    for f in suite.rglob('*'):
        if 'node_modules' in f.parts or f.suffix not in ('.ts', '.js', '.mjs') or not re.search(r'\.(spec|test)\.', f.name): continue
        s = f.read_text(); at = [m for m in re.finditer(r"^[ \t]*test(?:\.only)?\(\s*(['\"`])((?:\\.|(?!\1).)*)\1", s, re.M)]
        for k, a in enumerate(at): # a test made in a loop (${...} in its title) also gets the text before it, where its table stands
            loop = '${' in a.group(2); start = (at[k - 1].start() if k else 0) if loop else a.start(); end = at[k + 1].start() if k + 1 < len(at) else len(s)
            yield re.compile('.*?'.join(re.escape(re.sub(r'\\(.)', r'\1', x)) for x in re.split(r'\$\{[^}]*\}', a.group(2))) + '$'), s[start:end], f.name
for n in sys.argv[1:]:
    d = root / 'results' / n; m = json.loads((d / 'matrix.json').read_text())['sum']; bl = list(blocks(d / 'suite')); whole = {(f, t) for t, s, f in bl if WHOLE.search(s)}
    hit = lambda full: any(t.search(full) for f, t in whole)
    def row(skip):
        r = {}
        for b, v in m['bugs'].items():
            if [t for t in v['stable'] if not (skip and hit(t))]: r.setdefault(b[0], []).append(b)
        return {k: (len(r.get(k, [])), ' '.join(r.get(k, []))) for k in 'CGH'}
    print(f"{n}: tests {m['tests']} (found in source {len(bl)}), whole percent {len(whole)}, clean red always {len(m['redEveryClean'])}, flaky {len(m['flaky'])}, false alarm runs {m['falseAlarmRuns']}/{m['cleanRuns']}, broken {m['broken']}")
    print('   as approved ', row(False)); print('   without them', row(True))
