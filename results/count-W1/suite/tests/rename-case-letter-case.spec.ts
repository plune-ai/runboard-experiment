// spec: results/count-W1/casefiles/e9089f65-114a-425c-b608-2a7ea7c1e273.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case can be renamed to its own title in another letter case', { annotation: { type: "stableId", description: "550223aca961" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add the case "login"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('login');
    await expect(board.row('login')).toBeVisible();
  });

  await test.step('Press Rename on it, enter "Login" and accept', async () => {
    await board.renameCase('login', 'Login');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Login'), 'No error message is shown, and the list has one case, "Login".').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.message()).toHaveText('');
  });
});
