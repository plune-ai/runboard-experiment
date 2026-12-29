// Reference check for H05: node load-check.js APPDIR : seconds to start a run of 3, 200 and 1000 cases
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), port = 5600 + Math.floor(Math.random() * 300), u = `http://localhost:${port}/api/l`;
const s = spawn('node', ['server.js'], { cwd: process.argv[2], env: { ...process.env, PORT: port, DATA: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'load-')), 'd.json') } });
const post = (p, b) => fetch(u + p, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
s.stdout.once('data', async () => { const ids = []; for (let i = 0; i < 1000; i++) ids.push((await post('/cases', { title: 'C' + i })).id); const o = [];
  for (const n of [3, 200, 1000]) { const t = Date.now(); await post('/runs', { name: 'R' + n, caseIds: ids.slice(0, n) }); o.push(`${n}: ${(Date.now() - t) / 1000} s`); } console.log(process.argv[2].split('/').slice(-1)[0], o.join(', ')); s.kill(); });
