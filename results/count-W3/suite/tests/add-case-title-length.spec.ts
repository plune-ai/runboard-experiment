// spec: results/count-W3/casefiles/5fc4a1bb-9621-4c89-95e4-42257728cccb.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Titles of 1 and of 80 characters are accepted, spaces around them don\'t count', { annotation: { type: "stableId", description: "bde60a08554d" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const longTitle = 'x'.repeat(80);

  await test.step('As Anna, open a new empty workspace', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Add a case with the title "A"', async () => {
    await board.addCase('A');
    await expect(board.row('A')).toBeVisible();
  });

  await test.step('Add a case whose title is two spaces, 80 letters "x" and two spaces', async () => {
    await board.addCase('  ' + longTitle + '  ');
    await expect(board.row(longTitle)).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('A'), 'Both cases are in the list, and the second title is exactly the 80 letters without the spaces.').toBeVisible();
    await expect(board.row(longTitle), 'Both cases are in the list, and the second title is exactly the 80 letters without the spaces.').toBeVisible();
  });
});
