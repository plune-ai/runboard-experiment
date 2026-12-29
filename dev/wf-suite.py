#!/usr/bin/env python3
"""Suite of a workflow session for matrix.js. usage: wf-suite.py NAME
Copies the specs Cairn wrote (same folders), leaves out those Cairn did not get green on the correct build, puts BASE_URL in place of the address."""
import pathlib, re, shutil, sys
root = pathlib.Path(__file__).resolve().parent.parent; out = root / 'results' / sys.argv[1]
repo = pathlib.Path((out / 'autodir').read_text().strip()) / 'repo'; suite = out / 'suite'
if suite.exists(): sys.exit(f'{suite} exists already')
shutil.copytree(repo / 'pages', suite / 'pages'); shutil.copy(repo / 'playwright.config.ts', suite)
ids = {p.stem for p in (out / 'casefiles').glob('*.md')}; seen, dropped = {}, []
for f in sorted((repo / 'tests').rglob('*.ts')):
    s = f.read_text(); m = re.search(r'casefiles/([0-9a-f-]+)\.md', s); i = m and m.group(1)
    if i not in ids or i in seen: sys.exit(f'{f}: case {i} unknown or twice')
    seen[i] = f
    if '100% green out of 1 tests' not in (out / 'auto' / f'{i}.txt').read_text(): dropped.append(f.name); continue
    s = re.sub(r"(['\"`])http://localhost:\d+", r"(process.env.BASE_URL ?? '') + \1", s)
    d = suite / 'tests' / f.relative_to(repo / 'tests'); d.parent.mkdir(parents=True, exist_ok=True); d.write_text(s)
none = sorted(ids - seen.keys())
print(f'{sys.argv[1]}: cases {len(ids)}, specs {len(seen)}, dropped as not green {len(dropped)} {dropped}, no spec {none}, in the suite {len(seen) - len(dropped)}')
