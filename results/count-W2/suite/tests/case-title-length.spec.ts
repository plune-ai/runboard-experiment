// spec: results/count-W2/casefiles/1515209a-b8e2-4b36-ae83-5d558836107a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Titles of 1 and 80 characters are accepted, outer spaces not counted', { annotation: { type: "stableId", description: "b645864aefa8" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const longTitle = 'x'.repeat(80);

  await test.step('Open a new empty workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
  });

  await test.step('Add a case with the title "Q"', async () => {
    await board.addCase('Q', 'medium');
    await expect(board.row('Q'), 'Both cases are in the list, the second with exactly 80 letters x, and no error is shown').toBeVisible();
  });

  await test.step('Add a case whose title is a space, 80 times the letter x and a space', async () => {
    await board.addCase(' ' + longTitle + ' ', 'medium');
    await expect(board.row('Q'), 'Both cases are in the list, the second with exactly 80 letters x, and no error is shown').toBeVisible();
    await expect(board.row(longTitle), 'Both cases are in the list, the second with exactly 80 letters x, and no error is shown').toBeVisible();
    await expect(board.message()).not.toContainText(/\S/);
  });
});
