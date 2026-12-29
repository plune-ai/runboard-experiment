// spec: results/count-W2/casefiles/4cea8050-89a1-472e-97bc-bc0727dc544d.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Progress and pass rate count passed, failed, blocked and untested cases correctly', { annotation: { type: "stableId", description: "2579b97bf1d9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1, B1, C1 and D1', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (const title of ['A1', 'B1', 'C1', 'D1']) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
  });

  await test.step('Select all four and start the run "Mix"', async () => {
    await board.startRun('Mix', ['A1', 'B1', 'C1', 'D1']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save A1 as failed with the note "No error shown"', async () => {
    await board.saveResult('A1', 'failed', 'No error shown');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Save B1 as blocked', async () => {
    await board.saveResult('B1', 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Save C1 as passed', async () => {
    await board.saveResult('C1', 'passed', '');
    await expect(
      board.summary().filter({ hasText: 'Progress 75% · Pass rate 33.3% · Passed 1 · Failed 1 · Blocked 1 · Untested 1' }),
      'The summary reads "Progress 75% · Pass rate 33.3% · Passed 1 · Failed 1 · Blocked 1 · Untested 1"'
    ).toBeVisible();
  });
});
