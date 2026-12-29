// spec: results/count-W2/casefiles/5c6fb9e9-0c57-46b3-a95f-d05d3a8b1c77.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A finished run keeps showing how long it took', { annotation: { type: "stableId", description: "8fd8b13e0daf" } }, async ({ page }) => {
  test.setTimeout(300000);
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and start the run "Stopped clock"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.startRun('Stopped clock', ['A1']);
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Save A1 as passed', async () => {
    await board.saveResult('A1', 'passed', 'All good');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('When the run shows "Running for 1 min", press "Finish run" at once and check that it shows "Took 1 min"', async () => {
    await expect(board.runTime()).toHaveText('Running for 1 min', { timeout: 120000 });
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.runTime()).toHaveText('Took 1 min');
  });

  await test.step('Wait 65 seconds and reload the page', async () => {
    const start = Date.now();
    await expect.poll(() => Date.now() - start, { timeout: 90000, intervals: [1000] }).toBeGreaterThanOrEqual(65000);
    await page.reload();
    await expect(board.runTime().filter({ hasText: 'Took 1 min' }), 'The run still shows "Took 1 min"').toBeVisible();
  });
});
