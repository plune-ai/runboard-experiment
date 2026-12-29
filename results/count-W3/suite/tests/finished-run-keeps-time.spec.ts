// spec: results/count-W3/casefiles/6822c504-6795-44b3-9cb8-dff3734bf4ba.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A finished run keeps the time it took', { annotation: { type: "stableId", description: "3e2f3d393340" } }, async ({ page }) => {
  test.setTimeout(240000);
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let startedAt = 0;
  let finishedAt = 0;

  await test.step('As Anna, open a new empty workspace, add the case "Login", start a run with it and save it as "passed"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    startedAt = Date.now();
    await board.startRun('Run 1', ['Login']);
    await expect(board.status('Login')).toBeVisible();
    await board.saveResult('Login', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('75 seconds after the start press "Finish run" and read the time', async () => {
    // Real elapsed time must pass; poll the clock with an auto-retrying assertion instead of a sleep
    await expect.poll(() => Date.now() - startedAt, { timeout: 100000, intervals: [1000] }).toBeGreaterThanOrEqual(75000);
    await board.finishRunButton().click();
    finishedAt = Date.now();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.runTime().filter({ hasText: 'Took 1 min' }), 'Both times the page reads "Took 1 min".').toBeVisible();
  });

  await test.step('Wait 65 seconds more and reload the page', async () => {
    await expect.poll(() => Date.now() - finishedAt, { timeout: 90000, intervals: [1000] }).toBeGreaterThanOrEqual(65000);
    await page.reload();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.runTime().filter({ hasText: 'Took 1 min' }), 'Both times the page reads "Took 1 min".').toBeVisible();
  });
});
