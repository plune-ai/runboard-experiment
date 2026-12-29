// spec: results/count-W1/casefiles/33187613-7318-45cd-bfd4-23731db66163.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The title of an archived case can be used again', { annotation: { type: "stableId", description: "3be6f23b14e0" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Login" with priority low and "Logout"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'low');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Logout', 'medium');
    await expect(board.row('Logout')).toBeVisible();
    await expect(board.message()).not.toHaveText(/\S/);
  });

  await test.step('Archive "Login"', async () => {
    await board.archiveButton('Login').click();
    await expect(board.row('Login')).toHaveCount(0);
    await expect(board.message()).not.toHaveText(/\S/);
  });

  await test.step('Add "Login" with priority high', async () => {
    await board.addCase('Login', 'high');
    await expect(board.row('Login')).toBeVisible();
    await expect(board.message()).not.toHaveText(/\S/);
  });

  await test.step('Archive "Logout", then rename "Login" to "Logout"', async () => {
    await board.archiveButton('Logout').click();
    await expect(board.row('Logout')).toHaveCount(0);
    await board.renameCase('Login', 'Logout');
    await expect(board.row('Logout')).toBeVisible();
    await expect(board.row('Login')).toHaveCount(0);
    await expect(board.message()).not.toHaveText(/\S/);
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.message()).not.toHaveText(/\S/);
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Logout')).toContainText('high');
    await expect(board.row('Logout'), 'No error message is shown at any step. The list has one case, "Logout" with priority high.').toBeVisible();
  });
});
