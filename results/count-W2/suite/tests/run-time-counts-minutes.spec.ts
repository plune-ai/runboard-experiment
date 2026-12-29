// spec: results/count-W2/casefiles/54fd4c96-769d-4923-afc5-abcbfe6ba654.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The running time counts whole minutes and updates by itself', { annotation: { type: "stableId", description: "c04fe5c3b9ef" } }, async ({ page }) => {
  test.setTimeout(150000);
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let start = 0;

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and start the run "Clock"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await board.startRun('Clock', ['A1']);
    start = Date.now();
  });

  await test.step('Check that the run shows "Running for 0 min"', async () => {
    await expect(board.runTime()).toHaveText('Running for 0 min');
  });

  await test.step('Wait until 50 seconds after the start and check that it still shows "Running for 0 min"', async () => {
    await expect.poll(() => Date.now() - start, { timeout: 70000, intervals: [1000] }).toBeGreaterThanOrEqual(50000);
    await expect(board.runTime()).toHaveText('Running for 0 min');
  });

  await test.step('Without reloading, wait until 75 seconds after the start', async () => {
    await expect.poll(() => Date.now() - start, { timeout: 40000, intervals: [1000] }).toBeGreaterThanOrEqual(75000);
    await expect(page.getByText('Running for 1 min', { exact: true }), 'The run shows "Running for 1 min"').toBeVisible({ timeout: 15000 });
  });
});
