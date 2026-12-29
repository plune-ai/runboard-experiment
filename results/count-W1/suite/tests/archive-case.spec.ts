// spec: results/count-W1/casefiles/d28d39de-9e30-4b48-926e-3962689d46fc.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('An archived case disappears from the list and the others stay', { annotation: { type: "stableId", description: "8a9b2a24f50c" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const expectedList = 'Both times the list shows exactly "Alpha" and "Gamma".';

  const checkList = async () => {
    await expect(board.row('Alpha'), expectedList).toBeVisible();
    await expect(board.row('Gamma'), expectedList).toBeVisible();
    await expect(board.row('Beta')).toHaveCount(0);
    await expect(board.rows()).toHaveCount(2);
  };

  await test.step('Open a new workspace as Anna and add "Alpha", "Beta" and "Gamma"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.addCase('Gamma', 'medium');
    await expect(board.row('Gamma')).toBeVisible();
  });

  await test.step('Press Archive on "Beta"', async () => {
    await board.archiveButton('Beta').click();
    await expect(board.row('Beta')).toHaveCount(0);
  });

  await test.step('Read the list, then reload the page and read it again', async () => {
    await checkList();
    await page.reload();
    await expect(board.search()).toBeVisible();
    await checkList();
  });
});
