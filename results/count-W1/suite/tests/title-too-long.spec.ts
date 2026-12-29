// spec: results/count-W1/casefiles/53b364a2-e954-4ac9-a432-25ecb5db8495.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A title of 81 characters is refused', { annotation: { type: "stableId", description: "f578edf0be08" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'The message is "Title is too long", and the list still reads "No cases" after the reload.';

  await test.step('Open a new workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
  });

  await test.step('Enter a title of 81 letters "a" and press Add case', async () => {
    await board.title().fill('a'.repeat(81));
    await board.addCaseButton().click();
  });

  await test.step('Read the message, then reload the page', async () => {
    await expect(board.message()).toHaveText('Title is too long');
    await expect(board.message().filter({ hasText: 'Title is too long' }), expected).toBeVisible();
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('No cases'), expected).toBeVisible();
  });
});
