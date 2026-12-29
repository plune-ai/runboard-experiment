// spec: results/count-W1/casefiles/84c8bb8a-1e30-4a75-8d61-4a7130a4f27e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Renaming to an empty or too long title is refused', { annotation: { type: "stableId", description: "0311e1ba343e" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add the case "Login"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Press Rename, clear the text, accept and read the message', async () => {
    await board.renameCase('Login', '');
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Press Rename, enter 81 letters "a", accept and read the message', async () => {
    await board.renameCase('Login', 'a'.repeat(81));
    await expect(board.message()).toHaveText('Title is too long');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Login'), 'The first attempt shows "Title is required", the second "Title is too long". The list still has the case "Login".').toBeVisible();
  });
});
