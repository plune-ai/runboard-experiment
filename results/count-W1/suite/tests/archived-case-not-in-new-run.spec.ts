// spec: results/count-W1/casefiles/8fe4ca1e-c031-45c2-b12a-7b50f2e5a146.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case archived in another window does not get into a new run', { annotation: { type: "stableId", description: "ff0ad6f8cf9a" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('Open a new workspace as Anna, add "Alpha" and "Beta", and tick both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.checkbox('Alpha').check();
    await board.checkbox('Beta').check();
    await expect(board.checkbox('Alpha')).toBeChecked();
    await expect(board.checkbox('Beta')).toBeChecked();
  });

  await test.step('Open the same workspace in a second window and archive "Alpha" there', async () => {
    const page2 = await page.context().newPage();
    const board2 = new RunBoard(page2);
    await board2.openWorkspace(workspace);
    await expect(board2.row('Alpha')).toBeVisible();
    await board2.archiveButton('Alpha').click();
    await expect(board2.archiveButton('Alpha')).toHaveCount(0);
  });

  await test.step('In the first window, without reloading, enter the run name "Late" and press Start run', async () => {
    await board.runName().fill('Late');
    await board.startRunButton().click();
    await expect(board.row('Beta'), 'The new run lists only "Beta".').toBeVisible();
    await expect(board.row('Alpha')).toHaveCount(0);
  });
});
