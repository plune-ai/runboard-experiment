// spec: results/count-W1/casefiles/76c184bf-092e-4284-95ad-56298da49251.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Renaming a case to another active case\'s title is refused', { annotation: { type: "stableId", description: "8a174b8acb5f" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const expected = 'The message is "A case with this title already exists", and the list still has "Login" and "Logout".';

  await test.step('Open a new workspace as Anna and add the cases "Login" and "Logout"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Logout', 'medium');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Press Rename on "Login", enter "LOGOUT" in the dialog and accept', async () => {
    await board.renameCase('Login', 'LOGOUT');
  });

  await test.step('Read the message, then reload the page', async () => {
    await expect(board.message()).toHaveText('A case with this title already exists');
    await expect(
      board.message().filter({ hasText: 'A case with this title already exists' }),
      expected
    ).toBeVisible();
    await expect(board.row('Login'), expected).toBeVisible();
    await expect(board.row('Logout'), expected).toBeVisible();

    await page.reload();

    await expect(board.row('Login'), expected).toBeVisible();
    await expect(board.row('Logout'), expected).toBeVisible();
  });
});
