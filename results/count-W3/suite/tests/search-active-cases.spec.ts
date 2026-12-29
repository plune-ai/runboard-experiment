// spec: results/count-W3/casefiles/c19c0afe-2559-41f9-a442-7082a49c4ebb.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Search finds text anywhere in the title, in any letter case, among active cases only', { annotation: { type: "stableId", description: "913d79ae932b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add "User login", "LOGIN page", "Old login" and "Export"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (const title of ['User login', 'LOGIN page', 'Old login', 'Export']) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
  });

  await test.step('Archive "Old login"', async () => {
    await board.archiveButton('Old login').click();
  });

  await test.step('Type "LoGin" into Search', async () => {
    await board.search().fill('LoGin');
    await expect(board.row('User login'), 'The list shows exactly "User login" and "LOGIN page".').toBeVisible();
    await expect(board.row('LOGIN page'), 'The list shows exactly "User login" and "LOGIN page".').toBeVisible();
    await expect(board.rows()).toHaveCount(2);
  });
});
