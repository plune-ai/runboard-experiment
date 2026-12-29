// spec: results/count-W3/casefiles/0c685999-2a96-4390-91c1-021f63448c2d.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A title of 81 characters is refused', { annotation: { type: "stableId", description: "f404a8db957a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Type a title of 81 letters "x" and press "Add case"; read the message', async () => {
    await board.title().fill('x'.repeat(81));
    await board.addCaseButton().click();
    await expect(board.message(), '"Title is too long" is shown, and the list is still empty ("No cases").').toBeVisible();
    await expect(board.message()).toContainText('Title is too long');
    await expect(board.row('No cases'), '"Title is too long" is shown, and the list is still empty ("No cases").').toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('No cases'), '"Title is too long" is shown, and the list is still empty ("No cases").').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });
});
