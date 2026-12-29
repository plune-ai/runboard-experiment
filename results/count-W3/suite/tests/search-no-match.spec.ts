// spec: results/count-W3/casefiles/7471ffe6-780b-467d-8036-b6fbf10a57c9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('A search without a match shows "No cases", and clearing it brings all cases back', { annotation: { type: "stableId", description: "ff21fa4f6772" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add the cases "Login" and "Export"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Export', 'medium');
    await expect(board.row('Export')).toBeVisible();
  });

  await test.step('Type "zzz" into Search and look at the list', async () => {
    await board.search().fill('zzz');
    await expect(board.row('No cases'), 'First the list reads "No cases", then it shows "Login" and "Export" again.').toBeVisible();
  });

  await test.step('Clear Search', async () => {
    await board.search().clear();
    await expect(board.row('Login'), 'First the list reads "No cases", then it shows "Login" and "Export" again.').toBeVisible();
    await expect(board.row('Export'), 'First the list reads "No cases", then it shows "Login" and "Export" again.').toBeVisible();
  });
});
