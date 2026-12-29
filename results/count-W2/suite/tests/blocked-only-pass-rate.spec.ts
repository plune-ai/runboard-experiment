// spec: results/count-W2/casefiles/707cd75d-17e5-49a5-a058-0987414cea09.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test.use({ baseURL: (process.env.BASE_URL ?? '') + '' });

test('A run with only blocked results has a pass rate of 0%, not n/a', { annotation: { type: "stableId", description: "58cee9af2e71" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Blocked only"', async () => {
    await board.startRun('Blocked only', ['A1']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save A1 as blocked with an empty note', async () => {
    await board.saveResult('A1', 'blocked', '');
    await expect(
      board.summary(),
      'The result is saved without an error and the summary reads "Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"'
    ).toHaveText('Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0');
    await expect(
      board.message(),
      'The result is saved without an error and the summary reads "Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"'
    ).toHaveText('');
  });
});
