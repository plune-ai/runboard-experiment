// spec: results/count-W1/casefiles/ea972a90-88a8-4ddf-a82a-27347afa7e12.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A title of exactly 80 characters is accepted, not counting outer spaces', { annotation: { type: "stableId", description: "c50e0e97e593" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const exactTitle = 'a'.repeat(80);
  const paddedTitle = '  ' + exactTitle + '  ';

  await test.step('Open a new workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toBeVisible();
  });

  await test.step('Enter a title made of 2 spaces, 80 letters "a" and 2 spaces, and press Add case', async () => {
    await board.addCase(paddedTitle);
    // wait for the saved case to appear before reloading
    await expect(board.row(exactTitle)).toBeVisible();
    await expect(board.message().filter({ hasText: /\S/ })).toHaveCount(0);
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row(exactTitle), 'The list has one case whose title is exactly 80 letters "a". No error message was shown.').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.message().filter({ hasText: /\S/ })).toHaveCount(0);
  });
});
