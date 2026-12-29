// spec: results/count-W1/casefiles/5296d0e9-3779-43ce-90f8-036095e31f53.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Select all ticks only the cases the search shows', { annotation: { type: "stableId", description: "59d168d5ee95" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Login ok", "Login bad" and "Export"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (const title of ['Login ok', 'Login bad', 'Export']) {
      await board.addCase(title, 'medium');
      await expect(board.checkbox(title)).toBeVisible();
    }
  });

  await test.step('Type "login" in Search and tick the Select all box in the table header', async () => {
    await board.search().fill('login');
    await expect(board.checkbox('Export')).toBeHidden();
    await board.selectAll().check();
    await expect(board.checkbox('Login ok')).toBeChecked();
  });

  await test.step('Clear the search', async () => {
    await board.search().fill('');
    await expect(board.search()).toHaveValue('');
  });

  await test.step('Enter the run name "Logins" and press Start run', async () => {
    await board.runName().fill('Logins');
    await board.startRunButton().click();
    await expect(board.status('Login ok'), 'The new run lists exactly "Login ok" and "Login bad".').toBeVisible();
    await expect(board.status('Login bad'), 'The new run lists exactly "Login ok" and "Login bad".').toBeVisible();
    await expect(board.status('Export')).toHaveCount(0);
  });
});
