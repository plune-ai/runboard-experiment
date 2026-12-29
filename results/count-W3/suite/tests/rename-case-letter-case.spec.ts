// spec: results/count-W3/casefiles/44597c1d-db4f-4b45-9587-d489202a1f5c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The letter case of a case\'s own title can be changed', { annotation: { type: "stableId", description: "7adf648dc9ef" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace and add the case "login"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('login', 'medium');
    await expect(board.row('login').getByRole('cell', { name: 'login', exact: true })).toBeVisible();
  });

  await test.step('Press "Rename", enter "Login" and confirm', async () => {
    await board.renameCase('login', 'Login');
    await expect(board.row('Login').getByRole('cell', { name: 'Login', exact: true })).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Login').getByRole('cell', { name: 'Login', exact: true }), 'No message is shown and the case is called "Login".').toBeVisible();
    await expect(board.message(), 'No message is shown and the case is called "Login".').toBeEmpty();
  });
});
