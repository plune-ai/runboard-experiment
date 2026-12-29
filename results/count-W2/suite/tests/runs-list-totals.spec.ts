// spec: results/count-W2/casefiles/3b308114-252a-4c17-82c9-09219c3b01ea.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Runs list shows the same progress, pass rate and state as the run', { annotation: { type: "stableId", description: "ab80ff55dd60" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1, B1 and C1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.addCase('C1', 'medium');
    await expect(board.row('C1')).toBeVisible();
  });

  await test.step('Select all three and start the run "Totals"', async () => {
    await board.startRun('Totals', ['A1', 'B1', 'C1']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('Save A1 as passed, B1 as passed and C1 as blocked', async () => {
    await board.saveResult('A1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('B1', 'passed');
    await expect(board.summary()).toContainText('Passed 2');
    await board.saveResult('C1', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Check that the summary of the run reads "Progress 100% · Pass rate 66.7%" at the start', async () => {
    await expect(board.summary()).toContainText('Progress 100% · Pass rate 66.7%');
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    const totalsRow = board.row('Totals');
    await expect(totalsRow.getByRole('cell', { name: '100%', exact: true }), 'The row "Totals" shows progress 100%, pass rate 66.7% and the state "In progress"').toBeVisible();
    await expect(totalsRow.getByRole('cell', { name: '66.7%', exact: true }), 'The row "Totals" shows progress 100%, pass rate 66.7% and the state "In progress"').toBeVisible();
    await expect(totalsRow.getByRole('cell', { name: 'In progress', exact: true }), 'The row "Totals" shows progress 100%, pass rate 66.7% and the state "In progress"').toBeVisible();
  });
});
