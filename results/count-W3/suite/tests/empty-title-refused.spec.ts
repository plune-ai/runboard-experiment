// spec: results/count-W3/casefiles/63e5ecb5-81ef-4df3-a714-7f82dacac446.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('An empty title, or one of spaces only, is refused', { annotation: { type: "stableId", description: "d145705f077b" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const expected = 'Both tries show "Title is required", and the list holds only "Login".';

  await test.step('As Anna, open a new empty workspace', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Leave the title empty and press "Add case"; read the message', async () => {
    await board.addCaseButton().click();
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Add the case "Login", so that the message goes away', async () => {
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await expect(board.message()).not.toHaveText('Title is required');
  });

  await test.step('Type three spaces as the title and press "Add case"; read the message', async () => {
    await board.title().fill('   ');
    await board.addCaseButton().click();
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('Login'), expected).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });
});
