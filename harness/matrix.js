// node harness/matrix.js NAME [cleanRuns=5] : one suite against the correct build N times and every regression once.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..'), name = process.argv[2], clean = +(process.argv[3] || 5), out = path.join(root, 'results', name);
const bugs = require('./bugs.json'), jobs = [...Array.from({ length: clean }, (_, i) => 'CLEAN' + (i + 1)), ...bugs.map(b => b.id)], res = {}; let port = 4400 + Math.floor(Math.random() * 400);
const one = id => new Promise(done => {
  const p = ++port, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mx-')), srv = spawn('node', ['server.js'], { cwd: path.join(root, id.startsWith('CLEAN') ? 'app' : 'variants/' + id.split('.')[0]), env: { ...process.env, PORT: p, DATA: path.join(tmp, 'd.json') } });
  srv.stdout.once('data', () => {
    if (fs.existsSync(path.join(out, 'fill'))) require('child_process').spawnSync('node', [path.join(__dirname, 'fill.js'), 'http://localhost:' + p, 'demo']); // the data the tool saw
    const dir = path.join(tmp, 's'); fs.cpSync(path.join(out, 'suite'), dir, { recursive: true }); fs.symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules')); fs.writeFileSync(path.join(dir, 'package.json'), '{}');
    const t0 = Date.now(), t = spawn('npx', ['playwright', 'test', '--reporter=json', '--retries=0'], { cwd: dir, env: { ...process.env, BASE_URL: 'http://localhost:' + p, PLAYWRIGHT_JSON_OUTPUT_NAME: path.join(tmp, 'r.json') } });
    t.stdout.resume(); t.stderr.resume(); const kill = setTimeout(() => t.kill(), 15 * 60e3);
    t.on('close', () => { clearTimeout(kill); srv.kill(); let r = { error: 'no report' };
      try { const j = JSON.parse(fs.readFileSync(path.join(tmp, 'r.json'))), all = [], walk = (s, pre) => { s.specs?.forEach(x => all.push({ t: pre + x.title, ok: x.ok, err: x.ok ? undefined : (x.tests[0]?.results[0]?.error?.message || '').replace(/\u001b\[\d+m/g, '').slice(0, 500) })); s.suites?.forEach(y => walk(y, pre + y.title + ' > ')); }; j.suites.forEach(s => walk(s, '')); r = j.errors?.length ? { error: 'suite broken: ' + (j.errors[0].message || '').slice(0, 200) } : !all.length ? { error: 'no tests ran' } : { tests: all.length, red: all.filter(x => !x.ok), sec: Math.round((Date.now() - t0) / 1000) }; } catch {}
      res[id] = r; done(); });
  });
});
const pool = q => Promise.all(Array.from({ length: +(process.env.POOL || 2) }).map(async () => { while (q.length) await one(q.shift()); }));
(async () => {
  await pool([...jobs]);
  const cl = jobs.filter(j => j.startsWith('CLEAN')), N = res.CLEAN1.tests, broken = Object.keys(res).filter(k => res[k].error || res[k].tests !== N);
  const cnt = {}; cl.forEach(c => res[c].red?.forEach(x => cnt[x.t] = (cnt[x.t] || 0) + 1));
  // a test that was ever red on the correct build proves nothing by itself
  const doubt = new Set(Object.keys(cnt)), solid = k => (res[k].red ?? []).filter(x => !doubt.has(x.t)).map(x => x.t);
  const again = bugs.filter(b => solid(b.id).length); // a red regression is repeated twice; caught = the same test red all three times
  await pool(again.flatMap(b => [b.id + '.2', b.id + '.3']));
  const sum = { name, tests: N, broken, redEveryClean: [...doubt].filter(t => cnt[t] === cl.length), flaky: [...doubt].filter(t => cnt[t] < cl.length),
    falseAlarmRuns: cl.filter(c => res[c].red?.some(x => cnt[x.t] < cl.length)).length, cleanRuns: cl.length, bugs: {} };
  for (const b of bugs) { const s = [b.id, b.id + '.2', b.id + '.3'].filter(k => res[k]); const all3 = s.length === 3 ? solid(s[0]).filter(t => solid(s[1]).includes(t) && solid(s[2]).includes(t)) : [];
    sum.bugs[b.id] = { red: solid(b.id).length > 0, stable: all3 }; }
  fs.writeFileSync(path.join(out, 'matrix.json'), JSON.stringify({ sum, res }, null, 1));
  console.log(JSON.stringify({ ...sum, bugs: undefined })); for (const b of bugs) console.log(b.id, sum.bugs[b.id].stable.length ? 'RED x3' : sum.bugs[b.id].red ? 'red, not repeatable' : 'green', '|', sum.bugs[b.id].stable.slice(0, 2).join(' ;; '));
  if (broken.length) { console.log('BROKEN BUILDS OF THE SUITE, not a result:', broken); process.exit(1); }
})();
