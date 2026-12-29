// Reference check for H04: node memory-check.js APPDIR : memory of the server after a warm-up, then after 1000 and 2000 more reads of one run
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), port = 5200 + Math.floor(Math.random() * 300), u = `http://localhost:${port}/api/m`;
const s = spawn('node', ['server.js'], { cwd: process.argv[2], env: { ...process.env, PORT: port, DATA: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mem-')), 'd.json') } });
const mb = () => Math.round(+fs.readFileSync(`/proc/${s.pid}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)[1] / 1024), post = (p, b) => fetch(u + p, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
s.stdout.once('data', async () => { const c = await post('/cases', { title: 'A' }), r = await post('/runs', { name: 'R', caseIds: [c.id] }), read = async n => { for (let i = 0; i < n; i++) await (await fetch(`${u}/runs/${r.id}`)).text(); };
  await read(300); const a = mb(); await read(1000); const b = mb(); await read(1000); console.log(process.argv[2].split('/').slice(-1)[0], 'MB:', a, b, mb()); s.kill(); });
