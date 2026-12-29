// spec: results/count-W3/casefiles/35607065-1b7e-4674-8957-109439a66825.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A selection survives a search, and "Select all" takes only the cases shown', { annotation: { type: "stableId", description: "04dda5e311c9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add "Export", "Login one", "Login two" and "Search"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Export', 'medium');
    await expect(board.row('Export')).toBeVisible();
    await board.addCase('Login one', 'medium');
    await expect(board.row('Login one')).toBeVisible();
    await board.addCase('Login two', 'medium');
    await expect(board.row('Login two')).toBeVisible();
    await board.addCase('Search', 'medium');
    await expect(board.row('Search')).toBeVisible();
  });

  await test.step('Select "Export"', async () => {
    await board.checkbox('Export').check();
    await expect(board.checkbox('Export')).toBeChecked();
  });

  await test.step('Type "login" into Search and tick "Select all"', async () => {
    await board.search().fill('login');
    await expect(board.row('Login one')).toBeVisible();
    await expect(board.row('Login two')).toBeVisible();
    await board.selectAll().check();
  });

  await test.step('Clear Search, type the run name "Mixed" and press "Start run"', async () => {
    await board.search().fill('');
    await board.runName().fill('Mixed');
    await board.startRunButton().click();

    const expected = 'The run holds exactly "Export", "Login one" and "Login two".';
    await expect(board.row('Export'), expected).toBeVisible();
    await expect(board.row('Login one'), expected).toBeVisible();
    await expect(board.row('Login two'), expected).toBeVisible();
    await expect(board.rows()).toHaveCount(3);
    await expect(board.row('Search')).toHaveCount(0);
  });
});
