// The workspace is the first part of the path: /demo, /team-a. Each one has its own data.
const W = location.pathname.split('/')[1] || 'demo';
const $ = s => document.querySelector(s), main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let picked = new Set(), search = '', runKey = crypto.randomUUID();
const user = () => document.cookie.match(/(?:^|; )user=(\w+)/)?.[1] ?? 'anna';
const lead = () => user() === 'anna', writes = () => user() !== 'vera';
$('#user').value = user(); $('#user').onchange = e => { document.cookie = `user=${e.target.value}; path=/`; say(''); render(); };
const say = t => { $('#msg').textContent = t || ''; };
async function api(method, path, body) {
  const r = await fetch(`/api/${W}/${path}`, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error); return j;
}
const act = f => async e => { e?.preventDefault?.(); say(''); try { await f(e); } catch (x) { say(x.message); } };
const go = h => { if (location.hash === h) render(); else location.hash = h; };
$('#tab-cases').onclick = () => go('#/cases'); $('#tab-runs').onclick = () => go('#/runs');
window.onhashchange = () => { say(''); render(); };
const shown = cs => cs.filter(c => !c.archived && c.title.toLowerCase().includes(search.trim().toLowerCase()));

async function cases() {
  const all = await api('GET', 'cases'), list = shown(all);
  picked = new Set([...picked].filter(id => all.some(c => c.id === id && !c.archived)));
  main.innerHTML = `<form id="add" ${lead() ? '' : 'hidden'}><label>Title <input id="title" autocomplete="off"></label> <label>Priority <select id="priority"><option>low</option><option selected>medium</option><option>high</option></select></label> <button>Add case</button></form>
  <p><label>Search <input id="search" value="${esc(search)}"></label></p>
  <table><thead><tr><th><input type="checkbox" id="all" aria-label="Select all"></th><th>Title</th><th>Priority</th><th></th></tr></thead><tbody id="rows"></tbody></table>
  <form id="start" ${lead() ? '' : 'hidden'}><p><span id="count"></span></p><label>Run name <input id="run-name" autocomplete="off"></label> <button>Start run</button></form>`;
  const rows = () => {
    const l = shown(all);
    $('#rows').innerHTML = l.map(c => `<tr data-id="${c.id}"><td><input type="checkbox" class="pick" aria-label="Select ${esc(c.title)}" ${picked.has(c.id) ? 'checked' : ''}></td><td>${esc(c.title)}</td><td>${c.priority}</td><td>${lead() ? '<button type="button" class="rename">Rename</button> <button type="button" class="archive">Archive</button>' : ''}</td></tr>`).join('') || '<tr><td colspan="4">No cases</td></tr>';
    $('#count').textContent = `${picked.size} selected`;
    $('#all').checked = l.length > 0 && l.every(c => picked.has(c.id));
    document.querySelectorAll('.pick').forEach(b => b.onchange = () => { const id = +b.closest('tr').dataset.id; b.checked ? picked.add(id) : picked.delete(id); rows(); });
    document.querySelectorAll('.archive').forEach(b => b.onclick = act(async () => { await api('PATCH', 'cases/' + b.closest('tr').dataset.id, { archived: true }); await cases(); }));
    document.querySelectorAll('.rename').forEach(b => b.onclick = act(async () => { const id = +b.closest('tr').dataset.id, t = prompt('New title', all.find(c => c.id === id).title); if (t === null) return; await api('PATCH', 'cases/' + id, { title: t }); await cases(); }));
  };
  rows();
  $('#search').oninput = e => { search = e.target.value; rows(); };
  $('#all').onchange = e => { for (const c of shown(all)) e.target.checked ? picked.add(c.id) : picked.delete(c.id); rows(); };
  $('#add').onsubmit = act(async () => { await api('POST', 'cases', { title: $('#title').value, priority: $('#priority').value }); await cases(); $('#title').focus(); });
  $('#start').onsubmit = act(async () => { const r = await api('POST', 'runs', { name: $('#run-name').value, caseIds: [...picked], key: runKey }); runKey = crypto.randomUUID(); picked.clear(); go('#/runs/' + r.id); });
}
const rate = s => s.passRate === null ? 'n/a' : s.passRate + '%';
async function runs() {
  const list = await api('GET', 'runs');
  main.innerHTML = `<table><thead><tr><th>Run</th><th>Progress</th><th>Pass rate</th><th>State</th></tr></thead><tbody>${list.map(r => `<tr><td><a href="#/runs/${r.id}">${esc(r.name)}</a></td><td>${r.summary.progress}%</td><td>${rate(r.summary)}</td><td>${r.finishedAt ? 'Finished' : 'In progress'}</td></tr>`).join('') || '<tr><td colspan="4">No runs</td></tr>'}</tbody></table>`;
}
const time = r => `${r.finishedAt ? 'Took' : 'Running for'} ${r.finishedAt ? r.minutes : Math.floor((Date.now() - Date.parse(r.createdAt)) / 60000)} min`;
let clock;
async function run(id) {
  let r = await api('GET', 'runs/' + id);
  const draw = () => {
    const s = r.summary, off = r.finishedAt || !writes() ? 'disabled' : '';
    main.innerHTML = `<h2>${esc(r.name)}</h2><p id="state">${r.finishedAt ? 'Finished' : 'In progress'}</p><p id="time">${time(r)}</p><div class="bar"><i style="width:${s.progress}%"></i></div>
    <p id="summary">Progress ${s.progress}% · Pass rate ${rate(s)} · Passed ${s.passed} · Failed ${s.failed} · Blocked ${s.blocked} · Untested ${s.untested}</p>
    <table><tbody>${r.items.map(i => `<tr data-id="${i.caseId}"><td>${esc(i.title)}</td><td><select aria-label="Status of ${esc(i.title)}" ${off}>${['untested', 'passed', 'failed', 'blocked'].map(x => `<option ${x === i.status ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td><input aria-label="Note for ${esc(i.title)}" value="${esc(i.note)}" ${off}></td><td><button class="save" ${off}>Save</button></td></tr>`).join('')}</tbody></table>
    <p><button id="finish" ${off || !lead() ? 'disabled' : ''}>Finish run</button> <a id="export" href="/api/${W}/export/${r.id}">Export CSV</a></p>`;
    document.querySelectorAll('.save').forEach(b => b.onclick = act(async () => {
      const tr = b.closest('tr'), cid = +tr.dataset.id, drafts = {};
      document.querySelectorAll('#main tr[data-id]').forEach(x => { if (x !== tr) drafts[x.dataset.id] = [x.querySelector('select').value, x.querySelector('input').value]; });
      r = await api('PATCH', 'runs/' + id, { caseId: cid, status: tr.querySelector('select').value, note: tr.querySelector('input').value, rev: r.items.find(i => i.caseId === cid).rev });
      draw();
      for (const [k, [st, nt]] of Object.entries(drafts)) { const x = $(`#main tr[data-id="${k}"]`); x.querySelector('select').value = st; x.querySelector('input').value = nt; }
    }));
    $('#finish').onclick = act(async () => {
      if (r.summary.untested && !confirm(`${r.summary.untested} untested. Finish anyway?`)) return;
      r = await api('PATCH', 'runs/' + id, { finish: true }); draw();
    });
  };
  draw();
  // the running time goes on by itself; the rest of the page waits for a save or a reload
  if (!r.finishedAt) clock = setInterval(async () => { const now = await api('GET', 'runs/' + id).catch(() => null), el = $('#time'); if (now && el && !r.finishedAt && location.hash === '#/runs/' + id) el.textContent = time({ ...r, minutes: now.minutes }); }, 5000);
}
async function render() {
  clearInterval(clock);
  const h = location.hash || '#/cases', m = h.match(/^#\/runs\/(\d+)$/);
  $('#tab-cases').setAttribute('aria-current', h === '#/cases'); $('#tab-runs').setAttribute('aria-current', h.startsWith('#/runs'));
  try { await (m ? run(+m[1]) : h === '#/runs' ? runs() : cases()); } catch (x) { main.innerHTML = ''; say(x.message); }
}
render();
