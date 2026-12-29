// spec: results/count-W3/casefiles/d7d20b2b-ae9f-4aed-8128-27466eaf2cf4.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

function findCaseId(node: any, title: string): any {
  if (node === null || typeof node !== 'object') return undefined;
  if (!Array.isArray(node) && node.title === title && node.id !== undefined) return node.id;
  if (!Array.isArray(node) && node.caseId !== undefined && (node.title === title || node.name === title)) return node.caseId;
  const values = Array.isArray(node) ? node : Object.values(node);
  for (const v of values) {
    const found = findCaseId(v, title);
    if (found !== undefined) return found;
  }
  return undefined;
}

test('The server refuses Vera when a result is saved without using the page', { annotation: { type: "stableId", description: "3b6d70cb5769" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  let runId = '';
  let caseId: any;
  let status = 0;

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    await board.openWorkspace(workspace);
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Login run', ['Login']);
    await expect(page).toHaveURL(/#\/runs\/[^/?]+/);
    await expect(board.status('Login')).toBeVisible();
    const match = page.url().match(/#\/runs\/([^/?#]+)/);
    runId = match ? match[1] : '';
    expect(runId).not.toBe('');
    const origin = new URL(page.url()).origin;
    const runResp = await page.request.get(origin + '/api/' + workspace + '/runs/' + runId);
    if (runResp.ok()) {
      try {
        caseId = findCaseId(await runResp.json(), 'Login');
      } catch (e) {
        caseId = undefined;
      }
    }
    if (caseId === undefined) {
      const casesResp = await page.request.get(origin + '/api/' + workspace + '/cases');
      if (casesResp.ok()) {
        try {
          caseId = findCaseId(await casesResp.json(), 'Login');
        } catch (e) {
          caseId = undefined;
        }
      }
    }
    expect(caseId).toBeDefined();
  });

  await test.step('Switch "Signed in as" to Vera (viewer)', async () => {
    await board.signInAs('Vera');
    await expect(board.userSwitch()).toHaveValue('vera');
  });

  await test.step('From the same browser session send PATCH /api/<workspace>/runs/<run id> with {"caseId": <case id>, "status": "passed", "note": "", "rev": 0}', async () => {
    const origin = new URL(page.url()).origin;
    const response = await page.request.patch(origin + '/api/' + workspace + '/runs/' + runId, {
      data: { caseId: caseId, status: 'passed', note: '', rev: 0 },
    });
    status = response.status();
    expect(status, 'The request is answered with status 403, and "Login" is still "untested".').toBe(403);
  });

  await test.step('Reload the run page', async () => {
    await page.reload();
    await expect(board.status('Login')).toBeVisible();
    await expect(board.status('Login')).toHaveValue('untested');
    await expect(board.summary().filter({ hasText: 'Untested 1' }), 'The request is answered with status 403, and "Login" is still "untested".').toBeVisible();
  });
});
