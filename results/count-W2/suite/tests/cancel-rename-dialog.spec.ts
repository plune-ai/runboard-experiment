// spec: results/count-W2/casefiles/50a9a6fd-75c8-4fd6-907d-04d40e32fc8e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Cancelling the rename dialog changes nothing', { annotation: { type: "stableId", description: "08752183364c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case Alpha', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
  });

  await test.step('Press Rename on Alpha and cancel the dialog', async () => {
    page.once('dialog', (dialog) => dialog.dismiss());
    await board.renameButton('Alpha').click();
    await expect(board.row('Alpha')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('Alpha'), 'The case is still named Alpha and no error is shown').toBeVisible();
    await expect(board.message()).toHaveText('');
  });
});
