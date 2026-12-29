// spec: results/count-W2/casefiles/24ee4085-12d5-4a31-8a2c-6e22578010f2.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Renaming to the title of another active case is refused', { annotation: { type: "stableId", description: "061c31f82eeb" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases Alpha and Beta', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
  });

  await test.step('Press Rename on Beta and enter "ALPHA"', async () => {
    await board.renameCase('Beta', 'ALPHA');
  });

  await test.step('Check that the message "A case with this title already exists" is shown', async () => {
    await expect(board.message()).toContainText('A case with this title already exists');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Alpha'), 'The list holds Alpha and Beta, unchanged').toBeVisible();
    await expect(board.row('Beta'), 'The list holds Alpha and Beta, unchanged').toBeVisible();
    await expect(board.rows()).toHaveCount(2);
  });
});
