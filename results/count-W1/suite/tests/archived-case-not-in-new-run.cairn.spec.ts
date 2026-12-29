// spec: results/count-W1/casefiles/e40fb75f-f532-4f7e-9b8d-9af2e6746819.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case archived after it was ticked does not get into a new run', { annotation: { type: "stableId", description: "ccbb4f760f35" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Alpha" and "Beta"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
  });

  await test.step('Tick both cases, then press Archive on "Alpha"', async () => {
    await board.checkbox('Alpha').check();
    await board.checkbox('Beta').check();
    await board.archiveButton('Alpha').click();
  });

  await test.step('Enter the run name "After archive" and press Start run', async () => {
    await board.runName().fill('After archive');
    await board.startRunButton().click();
    await expect(board.row('Beta'), 'The new run lists only "Beta".').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Alpha')).toHaveCount(0);
  });
});
