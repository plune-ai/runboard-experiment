// spec: results/count-W1/casefiles/fe1004bf-ac58-4bde-ab5e-70c1cf678497.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A renamed case keeps its new title and its priority', { annotation: { type: "stableId", description: "a5718e6a4aef" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Login" with priority high and "Logout" with priority low', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'high');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Logout', 'low');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Press Rename on "Login", enter "Sign in" and accept', async () => {
    await board.renameCase('Login', 'Sign in');
    await expect(board.row('Sign in')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Sign in').filter({ hasText: 'high' }), 'The list has "Sign in" with priority high and "Logout" with priority low. "Login" is gone.').toBeVisible();
    await expect(board.row('Logout').filter({ hasText: 'low' }), 'The list has "Sign in" with priority high and "Logout" with priority low. "Login" is gone.').toBeVisible();
    await expect(board.row('Login'), 'Login is gone').toHaveCount(0);
  });
});
