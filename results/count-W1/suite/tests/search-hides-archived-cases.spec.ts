// spec: results/count-W1/casefiles/a4a8bf87-a0b3-425b-9588-bb9adc0bf147.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Search does not show archived cases', { annotation: { type: "stableId", description: "db6915f466ff" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Login old" and "Login new"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login old');
    await expect(board.row('Login old')).toBeVisible();
    await board.addCase('Login new');
    await expect(board.row('Login new')).toBeVisible();
  });

  await test.step('Archive "Login old"', async () => {
    await board.archiveButton('Login old').click();
    await expect(board.row('Login old')).toHaveCount(0);
  });

  await test.step('Type "login" in Search', async () => {
    await board.search().fill('login');
    await expect(board.row('Login new'), 'The list shows only "Login new".').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login old')).toHaveCount(0);
  });
});
