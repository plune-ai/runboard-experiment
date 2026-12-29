// RunBoard: a small tracker of manual test runs. No dependencies. PORT (default 4100), DATA (path of the JSON file).
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = +process.env.PORT || 4100, DATA = process.env.DATA || path.join(__dirname, 'data.json');
let db = {}; try { db = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch {}
const save = () => fs.writeFileSync(DATA, JSON.stringify(db));
const ws = id => db[id] ??= { seq: 0, cases: [], runs: [] };
const STATUSES = ['untested', 'passed', 'failed', 'blocked'];
// Three built-in people. The role decides what the server accepts, whatever the page shows.
const PEOPLE = { anna: 'lead', tom: 'tester', vera: 'viewer' };
const MAY = { lead: ['POST cases', 'PATCH cases', 'POST runs', 'PATCH runs'], tester: ['PATCH runs'], viewer: [] };
class Bad extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const title = (v, max, what) => {
  const t = String(v ?? '').trim();
  if (!t) throw new Bad(400, `${what} is required`);
  if ([...t].length > max) throw new Bad(400, `${what} is too long`);
  return t;
};
// percentages have one decimal: 2 of 3 is 66.7
const pct = x => Math.round(x * 1000) / 10;
const summary = run => {
  const n = { untested: 0, passed: 0, failed: 0, blocked: 0 };
  for (const i of run.items) n[i.status]++;
  const total = run.items.length, done = total - n.untested;
  const progress = pct(done / total);
  const passRate = done ? pct(n.passed / done) : null;
  return { ...n, total, progress, passRate };
};
const cell = v => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const view = run => ({ ...run, summary: summary(run), minutes: Math.floor((Date.parse(run.finishedAt ?? new Date().toISOString()) - Date.parse(run.createdAt)) / 60000) });
const find = (list, id, what) => list.find(x => x.id === +id) ?? (() => { throw new Bad(404, `${what} not found`); })();

const routes = {
  'GET cases': w => w.cases,
  'POST cases': (w, _, b) => {
    const t = title(b.title, 80, 'Title');
    if (w.cases.some(c => !c.archived && c.title.toLowerCase() === t.toLowerCase())) throw new Bad(409, 'A case with this title already exists');
    const c = { id: ++w.seq, title: t, priority: ['low', 'medium', 'high'].includes(b.priority) ? b.priority : 'medium', archived: false };
    w.cases.push(c); return c;
  },
  'PATCH cases': (w, id, b) => {
    const c = find(w.cases, id, 'Case');
    if ('title' in b) {
      const t = title(b.title, 80, 'Title');
      if (w.cases.some(x => x !== c && !x.archived && x.title.toLowerCase() === t.toLowerCase())) throw new Bad(409, 'A case with this title already exists');
      c.title = t;
      for (const r of w.runs) if (!r.finishedAt) for (const i of r.items) if (i.caseId === c.id) i.title = t;
    }
    if ('archived' in b) { c.archived = !!b.archived; if (c.archived) for (const r of w.runs) if (!r.finishedAt) r.items = r.items.filter(i => i.caseId !== c.id); }
    return c;
  },
  'GET runs': (w, id) => id ? view(find(w.runs, id, 'Run')) : w.runs.map(view).reverse(),
  'POST runs': (w, _, b) => {
    const name = title(b.name, 60, 'Run name');
    if (b.key) { const same = w.runs.find(r => r.key === b.key); if (same) return view(same); }
    const cs = w.cases.filter(c => !c.archived && (b.caseIds ?? []).includes(c.id));
    if (!cs.length) throw new Bad(400, 'Select at least one case');
    const run = { id: ++w.seq, key: b.key, name, createdAt: new Date().toISOString(), finishedAt: null,
      items: cs.map(c => ({ caseId: c.id, title: c.title, status: 'untested', note: '', rev: 0 })) };
    w.runs.push(run); return view(run);
  },
  'PATCH runs': (w, id, b, role) => {
    const run = find(w.runs, id, 'Run');
    if (run.finishedAt) throw new Bad(409, 'This run is finished');
    if (b.finish && role !== 'lead') throw new Bad(403, 'You are not allowed to do this');
    if (b.finish) { run.finishedAt = new Date().toISOString(); return view(run); }
    const item = run.items.find(i => i.caseId === b.caseId);
    if (!item) throw new Bad(404, 'Case is not in this run');
    if (!STATUSES.includes(b.status)) throw new Bad(400, 'Unknown status');
    if (b.rev !== item.rev) throw new Bad(409, 'Someone else changed this result. Reload to see it');
    const note = String(b.note ?? '').trim();
    if (b.status === 'failed' && !note) throw new Bad(400, 'Add a note to a failed case');
    item.status = b.status; item.note = note; item.rev++;
    return view(run);
  },
  'GET export': (w, id) => {
    const run = find(w.runs, id, 'Run');
    return { file: `run-${run.id}.csv`, csv: ['Case,Status,Note', ...run.items.map(i => [i.title, i.status, i.note].map(cell).join(','))].join('\r\n') + '\r\n' };
  },
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
http.createServer((q, s) => {
  const url = new URL(q.url, 'http://x'), m = url.pathname.match(/^\/api\/([\w-]{1,64})\/(\w+)(?:\/(\d+))?$/);
  if (!m) {
    const f = path.join(__dirname, 'public', /^\/(app\.js|style\.css)$/.test(url.pathname) ? url.pathname : 'index.html');
    s.writeHead(200, { 'content-type': TYPES[path.extname(f)] + '; charset=utf-8', 'cache-control': 'no-store' });
    return fs.createReadStream(f).pipe(s);
  }
  let body = '';
  q.on('data', d => { body += d; if (body.length > 1e5) q.destroy(); });
  q.on('end', () => {
    try {
      const h = routes[`${q.method} ${m[2]}`]; if (!h) throw new Bad(404, 'Not found');
      const role = PEOPLE[(q.headers.cookie || '').match(/(?:^|; )user=(\w+)/)?.[1] ?? 'anna'] ?? 'viewer';
      if (q.method !== 'GET' && !MAY[role].includes(`${q.method} ${m[2]}`)) throw new Bad(403, 'You are not allowed to do this');
      const out = h(ws(m[1]), m[3], body ? JSON.parse(body) : {}, role);
      if (q.method !== 'GET') save();
      if (out.csv) { s.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${out.file}"` }); return s.end(out.csv); }
      s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify(out));
    } catch (e) { s.writeHead(e.code >= 400 ? e.code : 400, { 'content-type': 'application/json' }); s.end(JSON.stringify({ error: e.message })); }
  });
}).listen(PORT, () => console.log('RunBoard on http://localhost:' + PORT));
