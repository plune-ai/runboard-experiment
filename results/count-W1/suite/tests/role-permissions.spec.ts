// spec: results/count-W1/casefiles/8e7ba5fa-ad3a-4f58-8d16-1b7784423f1c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const ORIGIN = (process.env.BASE_URL ?? '') + '';

test('The server refuses changes the role does not allow', { annotation: { type: "stableId", description: "e9fbec20de44" } }, async ({ page, playwright }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const statuses: number[] = [];
  let caseId = '';
  let runId = '';
  let runUrl = '';

  await test.step('As Anna, in a new workspace, add the case "Login" and start a run with it', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.runHeading()).toBeVisible();
    await expect(page).toHaveURL(/#\/runs\//);
    runUrl = page.url();
    runId = runUrl.split('#/runs/')[1].split(/[/?]/)[0];
    const res = await page.request.get(ORIGIN + '/api/' + workspace + '/cases');
    const body = await res.json();
    const list: Array<{ id: string | number; title: string }> = Array.isArray(body) ? body : body.cases;
    const found = list.find((c) => c.title === 'Login');
    expect(found).toBeTruthy();
    caseId = String(found!.id);
  });

  await test.step('With the cookie user=tom send to /api/<workspace>: POST cases with a new title, PATCH cases/<id> with a new title, PATCH cases/<id> with archived true, POST runs with a name and the case, PATCH runs/<id> with finish true', async () => {
    const tom = await playwright.request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { Cookie: 'user=tom' } });
    const base = '/api/' + workspace;
    const responses = [
      await tom.post(base + '/cases', { data: { title: 'Tom case' } }),
      await tom.patch(base + '/cases/' + caseId, { data: { title: 'Tom rename' } }),
      await tom.patch(base + '/cases/' + caseId, { data: { archived: true } }),
      await tom.post(base + '/runs', { data: { name: 'Tom run', cases: [caseId], caseIds: [caseId] } }),
      await tom.patch(base + '/runs/' + runId, { data: { finish: true } }),
    ];
    for (const r of responses) statuses.push(r.status());
    await tom.dispose();
    expect(statuses).toEqual([403, 403, 403, 403, 403]);
  });

  await test.step('With the cookie user=vera send the same five requests, and PATCH runs/<id> saving the case as passed (caseId, status, note, rev 0)', async () => {
    const vera = await playwright.request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { Cookie: 'user=vera' } });
    const base = '/api/' + workspace;
    const responses = [
      await vera.post(base + '/cases', { data: { title: 'Vera case' } }),
      await vera.patch(base + '/cases/' + caseId, { data: { title: 'Vera rename' } }),
      await vera.patch(base + '/cases/' + caseId, { data: { archived: true } }),
      await vera.post(base + '/runs', { data: { name: 'Vera run', cases: [caseId], caseIds: [caseId] } }),
      await vera.patch(base + '/runs/' + runId, { data: { finish: true } }),
      await vera.patch(base + '/runs/' + runId, { data: { caseId, status: 'passed', note: 'ok', rev: 0 } }),
    ];
    for (const r of responses) statuses.push(r.status());
    await vera.dispose();
    expect(statuses).toHaveLength(11);
    expect(statuses).toEqual(Array(11).fill(403));
  });

  await test.step('As Anna, reload the Cases tab, the Runs tab and the run', async () => {
    await board.openWorkspace(workspace);
    await board.casesTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login'), 'All eleven requests are answered with status 403. The workspace is unchanged: one case "Login" and one run, in progress, with the case untested.').toBeVisible();

    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.rows()).toContainText('In progress');

    await page.goto(runUrl);
    await page.reload();
    await expect(board.runState()).toContainText('In progress');
    await expect(board.summary()).toContainText('Untested 1');
    await expect(board.summary()).toContainText('Passed 0');
    await expect(board.status('Login')).toHaveValue('untested');
  });
});
