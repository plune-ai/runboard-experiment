// spec: results/count-W1/casefiles/015a87e6-3763-4557-8c94-c763a3e77035.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Search finds text anywhere in the title and ignores letter case', { annotation: { type: "stableId", description: "48c9f1ff56c3" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Login page", "User login" and "Export"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login page', 'medium');
    await expect(board.row('Login page')).toBeVisible();
    await board.addCase('User login', 'medium');
    await expect(board.row('User login')).toBeVisible();
    await board.addCase('Export', 'medium');
    await expect(board.row('Export')).toBeVisible();
    await expect(board.rows()).toHaveCount(3);
  });

  await test.step('Type "LOGIN" in Search', async () => {
    await board.search().fill('LOGIN');
  });

  await test.step('Read the list, then clear the search', async () => {
    await expect(board.rows()).toHaveCount(2);
    await expect(board.row('Login page'), 'With the search, the list shows exactly "Login page" and "User login". After clearing it, all three cases are shown.').toBeVisible();
    await expect(board.row('User login'), 'With the search, the list shows exactly "Login page" and "User login". After clearing it, all three cases are shown.').toBeVisible();
    await expect(board.row('Export')).toHaveCount(0);

    await board.search().fill('');

    await expect(board.rows()).toHaveCount(3);
    await expect(board.row('Login page')).toBeVisible();
    await expect(board.row('User login')).toBeVisible();
    await expect(board.row('Export'), 'With the search, the list shows exactly "Login page" and "User login". After clearing it, all three cases are shown.').toBeVisible();
  });
});
