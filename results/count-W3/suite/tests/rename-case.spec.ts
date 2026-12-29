// spec: results/count-W3/casefiles/88a847bb-9b20-456d-991b-8e42fbbb1b1a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test.use({ baseURL: (process.env.BASE_URL ?? '') + '' });

test('Renaming changes only the title of the chosen case', { annotation: { type: "stableId", description: "150992af8809" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace and add "Login" with priority high and "Logout" with priority low', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'high');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Logout', 'low');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Press "Rename" at "Login", enter "Sign in" and confirm', async () => {
    await board.renameCase('Login', 'Sign in');
    await expect(board.row('Sign in')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    const signInHigh = board.row('Sign in').filter({ has: page.getByRole('cell', { name: /^high$/i }) });
    const logoutLow = board.row('Logout').filter({ has: page.getByRole('cell', { name: /^low$/i }) });
    await expect(signInHigh, 'The list shows "Sign in" with priority high and "Logout" with priority low, and nothing else.').toBeVisible();
    await expect(logoutLow, 'The list shows "Sign in" with priority high and "Logout" with priority low, and nothing else.').toBeVisible();
    await expect(board.rows()).toHaveCount(2);
    await expect(board.row('Login')).toHaveCount(0);
  });
});
