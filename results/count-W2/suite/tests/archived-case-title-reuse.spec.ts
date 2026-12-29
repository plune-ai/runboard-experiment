// spec: results/count-W2/casefiles/c6d719a6-57a2-4dc1-897d-62c811ff0964.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The title of an archived case can be used again', { annotation: { type: "stableId", description: "c24168f1f08a" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases Login and Pay', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Pay');
    await expect(board.row('Pay')).toBeVisible();
  });

  await test.step('Press Archive on Login and check that it left the list', async () => {
    await board.archiveButton('Login').click();
    await expect(board.row('Login')).toHaveCount(0);
  });

  await test.step('Add the case "login"', async () => {
    await board.addCase('login');
    await expect(board.row('Pay'), 'The list holds Pay and login, and no error is shown').toBeVisible();
    await expect(board.row('login'), 'The list holds Pay and login, and no error is shown').toBeVisible();
    await expect(board.rows()).toHaveCount(2);
    await expect(board.message()).not.toContainText(/\S/);
  });
});
