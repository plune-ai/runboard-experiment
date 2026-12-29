#!/usr/bin/env python3
"""Blind reading of the reds (PROTOCOL.md, "Caught"). One item = one suite x one regression: the bug, the first test red x3, its source, its error. No group, shuffled.
Writes results/blind/part1.md, part2.md, second.md (a random quarter) and key.json (item -> suite, bug, test; not for readers)."""
import json, pathlib, random, re
src = pathlib.Path(__file__).with_name('bounds.py').read_text().split('for n in sys.argv[1:]')[0]; exec(src)
bugs = {b['id']: b['what'] for b in json.loads((root / 'harness/bugs.json').read_text())}; items = []
for n in [f'count-{g}{i}' for g in 'BQCW' for i in (1, 2, 3)]:
    d = root / 'results' / n; j = json.loads((d / 'matrix.json').read_text()); bl = list(blocks(d / 'suite'))
    for b, v in j['sum']['bugs'].items():
        if not v['stable']: continue
        t = v['stable'][0]; e = next(x['err'] for x in j['res'][b]['red'] if x['t'] == t); s = next(s for p, s, f in bl if p.search(t))
        s = re.sub(r', \{ annotation: .*?\} \}', '', s); s = re.sub(r'\n\s*//[^\n]*', '', s)
        items.append(dict(suite=n, bug=b, test=t, text=f"Bug: {bugs[b]}\nTest: {t.split(' > ')[-1]}\n```\n{s[:3500]}\n```\nError on the build with the bug:\n```\n{e}\n```\n"))
random.Random(20261229).shuffle(items); out = root / 'results/blind'; out.mkdir(exist_ok=True)
fmt = lambda xs: '\n'.join(f"## Item {i}\n{x['text']}" for i, x in xs); num = list(enumerate(items, 1)); h = len(num) // 2
(out / 'part1.md').write_text(fmt(num[:h])); (out / 'part2.md').write_text(fmt(num[h:])); q = sorted(random.Random(7).sample(num, round(len(num) / 4)), key=lambda x: x[0]); (out / 'second.md').write_text(fmt(q))
(out / 'key.json').write_text(json.dumps({i: {k: x[k] for k in ('suite', 'bug', 'test')} for i, x in num}, indent=1)); print(len(num), h, len(q))
