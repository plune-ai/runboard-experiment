// spec: results/count-W3/casefiles/2efe146f-dd42-4fb5-8c33-bd54a7b26c3e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Renaming to an empty or too long title changes nothing', { annotation: { type: "stableId", description: "f7b40e15d9ff" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Press "Rename", clear the title and confirm; read the message', async () => {
    await board.renameCase('Login', '');
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Press "Rename", enter 81 letters "x" and confirm; read the message', async () => {
    await board.renameCase('Login', 'x'.repeat(81));
    await expect(board.message()).toHaveText('Title is too long');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('Login'), 'The messages are "Title is required" and then "Title is too long". The case is still called "Login".').toBeVisible();
  });
});
