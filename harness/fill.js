// node fill.js BASE WORKSPACE : sample data, so that an exploring tool has something to see
const [, , B, W] = process.argv, a = async (m, p, d) => (await fetch(`${B}/api/${W}/${p}`, { method: m, body: JSON.stringify(d) })).json();
(async () => {
  const ids = []; for (const t of ['Login with a valid password', 'Login with a wrong password', 'Export the report', 'Reset the password']) ids.push((await a('POST', 'cases', { title: t })).id);
  const one = await a('POST', 'runs', { name: 'Release 1.3', caseIds: ids }); for (const id of ids) await a('PATCH', 'runs/' + one.id, { caseId: id, status: 'passed', note: '', rev: 0 }); await a('PATCH', 'runs/' + one.id, { finish: true });
  const two = await a('POST', 'runs', { name: 'Release 1.4', caseIds: ids }); await a('PATCH', 'runs/' + two.id, { caseId: ids[0], status: 'passed', note: '', rev: 0 }); await a('PATCH', 'runs/' + two.id, { caseId: ids[1], status: 'failed', note: 'No error message', rev: 0 });
})();
