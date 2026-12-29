// spec: results/count-W3/casefiles/9d3e5dc4-d616-45d3-8be3-ead8e396016f.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run with only blocked results has a pass rate of 0%, not "n/a"', { annotation: { type: "stableId", description: "e7ee33883bb0" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Blocked run', ['One', 'Two']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save both as "blocked"', async () => {
    await board.saveResult('One', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await board.saveResult('Two', 'blocked');
    await expect(board.summary()).toContainText('Blocked 2');
  });

  await test.step('Read the summary', async () => {
    await expect(board.summary().filter({ hasText: 'Progress 100%' }).filter({ hasText: 'Pass rate 0%' }), 'The progress is 100% and the pass rate is 0%.').toBeVisible();
  });
});
