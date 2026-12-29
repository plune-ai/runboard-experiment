// spec: results/count-W3/casefiles/7cd95944-60e2-435d-acfc-d062e2e5f7a3.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('The server refuses Tom everything except saving results', { annotation: { type: "stableId", description: "8a6be4551fc2" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const api = (process.env.BASE_URL ?? '') + `/api/${workspace}`;
  let caseId = '';
  let runId = '';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start the run "R1" with it', async () => {
    await board.openWorkspace(workspace);
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('R1', ['Login']);
    await expect(page).toHaveURL(/#\/runs\//);
    await expect(board.runHeading()).toBeVisible();
    const match = page.url().match(/#\/runs\/([^/?#]+)/);
    runId = match ? match[1] : '';
    expect(runId).not.toBe('');
    const res = await page.request.get(`${api}/cases`);
    const body = await res.json();
    const list: Array<{ id: string | number; title: string }> = Array.isArray(body) ? body : body.cases;
    const found = list.find((c) => c.title === 'Login');
    expect(found).toBeTruthy();
    caseId = String(found!.id);
  });

  await test.step('Switch to Tom (tester) and send the next requests from the same browser session', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  const statuses: number[] = [];

  await test.step('POST /api/<workspace>/cases with {"title":"New","priority":"low"}', async () => {
    const res = await page.request.post(`${api}/cases`, { data: { title: 'New', priority: 'low' } });
    statuses.push(res.status());
    expect(res.status()).toBe(403);
  });

  await test.step('PATCH /api/<workspace>/cases/<case id> with {"title":"Changed"}, then with {"archived":true}', async () => {
    const res1 = await page.request.patch(`${api}/cases/${caseId}`, { data: { title: 'Changed' } });
    statuses.push(res1.status());
    expect(res1.status()).toBe(403);
    const res2 = await page.request.patch(`${api}/cases/${caseId}`, { data: { archived: true } });
    statuses.push(res2.status());
    expect(res2.status()).toBe(403);
  });

  await test.step('POST /api/<workspace>/runs with {"name":"R2","caseIds":[<case id>]}', async () => {
    const res = await page.request.post(`${api}/runs`, { data: { name: 'R2', caseIds: [caseId] } });
    statuses.push(res.status());
    expect(res.status()).toBe(403);
  });

  await test.step('PATCH /api/<workspace>/runs/<run id> with {"finish":true}', async () => {
    const res = await page.request.patch(`${api}/runs/${runId}`, { data: { finish: true } });
    statuses.push(res.status());
    expect(res.status()).toBe(403);
  });

  await test.step('Reload and look at the case list and the run list', async () => {
    expect(statuses).toEqual([403, 403, 403, 403, 403]);
    await page.reload();
    await expect(board.casesTab()).toBeVisible();
    await board.casesTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login')).toBeVisible();
    await expect(board.row('Changed')).toHaveCount(0);
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('R1')).toContainText('In progress');
    await expect(
      board.row('R1').filter({ hasText: 'In progress' }),
      'All five requests are answered with status 403. The only case is still "Login", and the only run is "R1", "In progress".'
    ).toBeVisible();
  });
});
