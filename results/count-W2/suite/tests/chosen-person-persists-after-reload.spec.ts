// spec: results/count-W2/casefiles/3b6ed7e2-828d-48b9-8572-4767f09b68ae.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The chosen person stays after a reload', { annotation: { type: "stableId", description: "9e5a86ed4c3f" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Switch "Signed in as" to Vera', async () => {
    await board.signInAs('Vera');
    await expect(board.userSwitch()).toHaveValue('vera');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.userSwitch(), '"Signed in as" shows Vera, and "Add case" is not shown').toHaveValue('vera');
    await expect(board.addCaseButton(), '"Signed in as" shows Vera, and "Add case" is not shown').toBeHidden();
  });
});
