// One reference check per regression. On the correct build all pass; on variant X exactly the check X must fail.
const { test, expect } = require('@playwright/test'); const fs = require('fs');
let n = 0; const ws = () => `o${process.pid}-${Date.now()}-${++n}`;
const api = (request, w) => async (method, path, data) => { const r = await request.fetch(`/api/${w}/${path}`, { method, data }); return { ok: r.ok(), status: r.status(), body: r.headers()['content-type'].includes('json') ? await r.json() : await r.text() }; };
async function setup(request, titles = ['Login', 'Logout'], run = true) {
  const w = ws(), a = api(request, w), ids = [];
  for (const title of titles) ids.push((await a('POST', 'cases', { title })).body.id);
  const r = run ? (await a('POST', 'runs', { name: 'R', caseIds: ids })).body : null;
  return { w, a, ids, r, set: (i, status, note = '', rev = 0) => a('PATCH', 'runs/' + r.id, { caseId: ids[i], status, note, rev }) };
}
const row = (page, t) => page.locator('#main tbody tr', { hasText: t });
test('C01', async ({ request }) => { const { a } = await setup(request, [], false); expect((await a('POST', 'cases', { title: '   ' })).status).toBe(400); });
test('C02', async ({ request }) => { const { a } = await setup(request, ['Login'], false); expect((await a('POST', 'cases', { title: 'LOGIN' })).status).toBe(409); });
test('C03', async ({ page, request }) => { const { w } = await setup(request, ['Login', 'Export'], false); await page.goto('/' + w); await page.fill('#search', 'LOG'); await expect(row(page, 'Login')).toHaveCount(1); await expect(row(page, 'Export')).toHaveCount(0); });
test('C04', async ({ request }) => { const { a } = await setup(request, ['Login'], false); expect((await a('POST', 'runs', { name: 'R', caseIds: [] })).status).toBe(400); });
test('C05', async ({ request }) => { const s = await setup(request); expect((await s.set(0, 'failed')).status).toBe(400); });
test('C06', async ({ request }) => { const s = await setup(request); expect((await s.set(0, 'blocked')).body.summary.progress).toBe(50); });
test('C07', async ({ request }) => { const s = await setup(request); expect((await s.set(0, 'passed')).body.summary.passRate).toBe(100); });
test('C08', async ({ page, request }) => { const { w, r } = await setup(request); let asked = 0; page.on('dialog', d => { asked++; d.dismiss(); }); await page.goto(`/${w}#/runs/${r.id}`); await page.click('#finish'); await page.waitForTimeout(300); expect(asked).toBe(1); await expect(page.locator('#state')).toHaveText('In progress'); });
test('C09', async ({ page, request }) => { const { w, a, ids } = await setup(request, ['Login', 'Export'], false); await a('PATCH', 'cases/' + ids[0], { archived: true }); await page.goto('/' + w); await expect(row(page, 'Export')).toHaveCount(1); await expect(row(page, 'Login')).toHaveCount(0); });
test('C10', async ({ request }) => { const s = await setup(request); expect((await s.a('GET', 'export/' + s.r.id)).body.split('\r\n')[0]).toBe('Case,Status,Note'); });
test('G01', async ({ request }) => { const s = await setup(request); await s.a('PATCH', 'runs/' + s.r.id, { finish: true }); await s.a('PATCH', 'cases/' + s.ids[0], { title: 'Renamed' }); expect((await s.a('GET', 'runs/' + s.r.id)).body.items[0].title).toBe('Login'); });
test('G02', async ({ page, request }) => { const { w, a } = await setup(request, ['Login'], false); await page.goto('/' + w); await page.check('.pick'); await page.fill('#run-name', 'Nightly'); await page.getByRole('button', { name: 'Start run' }).dblclick(); await page.waitForTimeout(400); expect((await a('GET', 'runs')).body.length).toBe(1); });
test('G03', async ({ request }) => { const s = await setup(request, ['Pay, then "undo"']); expect((await s.a('GET', 'export/' + s.r.id)).body).toContain('"Pay, then ""undo""",untested,'); });
test('G04', async ({ request }) => { const s = await setup(request); await s.set(0, 'failed', '=1+1'); expect((await s.a('GET', 'export/' + s.r.id)).body).not.toContain(',=1+1'); });
test('G05', async ({ page, request }) => { const { w } = await setup(request, ['Login', 'Logout', 'Export'], false); await page.goto('/' + w); await page.fill('#search', 'Log'); await page.check('#all'); await expect(page.locator('#count')).toHaveText('2 selected'); });
test('G06', async ({ request }) => { const s = await setup(request, Array.from({ length: 200 }, (_, i) => 'Case ' + i)); let last; for (let i = 0; i < 199; i++) last = await s.set(i, 'passed'); expect(last.body.summary.untested).toBe(1); expect(last.body.summary.progress).toBeLessThan(100); });
test('G07', async ({ request }) => { const s = await setup(request); await s.set(0, 'passed'); expect((await s.set(0, 'blocked')).status).toBe(409); });
test('G08', async ({ page, request }) => { const { w, r } = await setup(request); await page.goto(`/${w}#/runs/${r.id}`); await page.getByLabel('Note for Logout').fill('half written'); await row(page, 'Login').locator('select').selectOption('passed'); await row(page, 'Login').locator('.save').click(); await expect(page.locator('#summary')).toContainText('Passed 1'); await expect(page.getByLabel('Note for Logout')).toHaveValue('half written'); });
test('G09', async ({ page, request }) => { const { w, r } = await setup(request, ['<b id="x">bold</b>']); await page.goto(`/${w}#/runs/${r.id}`); await expect(page.locator('#finish')).toBeVisible(); await expect(page.locator('#x')).toHaveCount(0); });
test('G10', async ({ request }) => { const s = await setup(request); await s.set(0, 'passed'); await s.a('PATCH', 'cases/' + s.ids[0], { archived: true }); expect((await s.a('GET', 'runs/' + s.r.id)).body.items.length).toBe(2); });
test('H01', async ({ request }) => { const { w, r, ids } = await setup(request); const x = await request.fetch(`/api/${w}/runs/${r.id}`, { method: 'PATCH', headers: { cookie: 'user=vera' }, data: { caseId: ids[0], status: 'passed', note: '', rev: 0 } }); expect(x.status()).toBe(403); });
test('H02', async ({ page, request }) => { const { w, r } = await setup(request); await page.clock.setFixedTime(new Date(Date.now() - 3 * 60e3)); await page.goto(`/${w}#/runs/${r.id}`); await expect(page.locator('#time')).toHaveText('Running for 0 min'); });
