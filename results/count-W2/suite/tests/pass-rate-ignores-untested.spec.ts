// spec: results/count-W2/casefiles/6b823154-776f-4860-8128-96073635f828.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Pass rate ignores untested cases', { annotation: { type: "stableId", description: "a01410635f3c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const summaryText = 'Progress 33.3% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 2';

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1, B1 and C1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.addCase('C1', 'medium');
    await expect(board.row('C1')).toBeVisible();
  });

  await test.step('Select all three and start the run "One passed"', async () => {
    await board.startRun('One passed', ['A1', 'B1', 'C1']);
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Save A1 as passed', async () => {
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary().filter({ hasText: summaryText }), 'The summary reads "Progress 33.3% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 2"').toBeVisible();
    await expect(board.summary()).toContainText(summaryText);
  });
});
