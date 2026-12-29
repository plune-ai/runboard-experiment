// spec: results/count-W2/casefiles/f574aee6-f49f-4721-a287-5d05f95b1c19.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case can be renamed to its own title in other letter case', { annotation: { type: "stableId", description: "6a79b30f1d72" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case "login page"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('login page', 'medium');
    await expect(board.row('login page')).toBeVisible();
  });

  await test.step('Press Rename on it and enter "Login Page"', async () => {
    await board.renameCase('login page', 'Login Page');
    await expect(board.row('Login Page')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('Login Page'), 'The list holds one case with the title "Login Page" and no error is shown').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.message()).toHaveText('');
  });
});
