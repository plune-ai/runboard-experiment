// node harness/oracle.js : each regression must turn exactly its own reference check red, the correct build none.
const { spawn, spawnSync } = require('child_process'), path = require('path'), os = require('os'), fs = require('fs');
const root = path.join(__dirname, '..'), bugs = require('./bugs.json').map(b => b.id); let bad = 0, port = 4200;
const one = id => new Promise(done => {
  const p = ++port, data = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rb-')), 'd.json'), dir = id === 'CLEAN' ? 'app' : 'variants/' + id;
  const srv = spawn('node', ['server.js'], { cwd: path.join(root, dir), env: { ...process.env, PORT: p, DATA: data } });
  srv.stdout.once('data', () => { let out = ''; const t = spawn('npx', ['playwright', 'test', '-c', 'harness/oracle.config.js', '--output', path.join(os.tmpdir(), 'orc-' + id)], { cwd: root, env: { ...process.env, BASE: 'http://localhost:' + p } });
    t.stdout.on('data', d => out += d); t.on('close', () => { srv.kill(); const j = JSON.parse(out), red = []; const walk = s => { s.specs?.forEach(x => x.ok || red.push(x.title)); s.suites?.forEach(walk); }; j.suites.forEach(walk);
      const want = id === 'CLEAN' ? '' : id, ok = red.sort().join() === want; bad += !ok; console.log(ok ? 'ok ' : 'BAD', id, 'red:', red.join() || '-'); done(); }); });
});
(async () => { const q = ['CLEAN', 'CLEAN', 'CLEAN', ...bugs]; await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) await one(q.shift()); })); console.log('problems:', bad); process.exit(bad ? 1 : 0); })();
