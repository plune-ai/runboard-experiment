// spec: results/count-W1/casefiles/53aebd49-8f32-4637-abcd-cfeba4e3c00d.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A new case appears in the list with its trimmed title and chosen priority', { annotation: { type: "stableId", description: "4971b5e501ef" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open http://localhost:4501/ followed by a new workspace name, as Anna', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
  });

  await test.step(`Type "  Login  " (two spaces on each side) as the title, choose priority high and press Add case`, async () => {
    await board.addCase('  Login  ', 'high');
    await expect(board.rows()).toHaveCount(1);
  });

  await test.step('Add "Logout" with priority low', async () => {
    await board.addCase('Logout', 'low');
    await expect(board.rows()).toHaveCount(2);
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows()).toHaveCount(2);

    const loginRow = board.rows()
      .filter({ has: page.getByRole('cell', { name: 'Login', exact: true }) })
      .filter({ has: page.getByRole('cell', { name: /^high$/i }) });
    const logoutRow = board.rows()
      .filter({ has: page.getByRole('cell', { name: 'Logout', exact: true }) })
      .filter({ has: page.getByRole('cell', { name: /^low$/i }) });

    await expect(loginRow, 'The list has exactly two rows: "Login" with priority high and "Logout" with priority low. "Login" has no spaces around it.').toBeVisible();
    await expect(logoutRow, 'The list has exactly two rows: "Login" with priority high and "Logout" with priority low. "Login" has no spaces around it.').toBeVisible();
  });
});
