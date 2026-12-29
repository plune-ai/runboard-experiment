// spec: results/count-W2/casefiles/43229cbc-aa4f-4836-a648-853d45bbac3c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Renaming to an empty or an 81-character title is refused', { annotation: { type: "stableId", description: "eb7e250386ad" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case Alpha', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
  });

  await test.step('Press Rename on Alpha, enter three spaces and confirm; check that the message "Title is required" is shown', async () => {
    await board.renameCase('Alpha', '   ');
    await expect(board.message()).toContainText('Title is required');
  });

  await test.step('Press Rename on Alpha, enter 81 times the letter g and confirm; check that the message "Title is too long" is shown', async () => {
    await board.renameCase('Alpha', 'g'.repeat(81));
    await expect(board.message()).toContainText('Title is too long');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Alpha'), 'The case is still named Alpha').toBeVisible();
  });
});
