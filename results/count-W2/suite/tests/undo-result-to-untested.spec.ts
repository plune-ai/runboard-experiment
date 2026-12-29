// spec: results/count-W2/casefiles/2730e959-31d8-4cb4-b986-cfa2c68a0554.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Setting the only result back to untested returns progress to 0% and pass rate to n/a', { annotation: { type: "stableId", description: "69c089136dac" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Undo"', async () => {
    await board.startRun('Undo', ['A1']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Save A1 as passed and check that the summary shows "Passed 1"', async () => {
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Save A1 as untested', async () => {
    await board.saveResult('A1', 'untested', '');
    await expect(
      board.summary().filter({ hasText: 'Progress 0% · Pass rate n/a · Passed 0 · Failed 0 · Blocked 0 · Untested 1' }),
      'The summary reads "Progress 0% · Pass rate n/a · Passed 0 · Failed 0 · Blocked 0 · Untested 1"'
    ).toBeVisible();
  });
});
