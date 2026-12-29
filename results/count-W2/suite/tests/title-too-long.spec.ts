// spec: results/count-W2/casefiles/5a39ac51-11d0-4c9d-993b-ffe6d4e10c75.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A title of 81 characters is refused and the typed text stays', { annotation: { type: "stableId", description: "7dbd9e79906d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const longTitle = 'x'.repeat(81);
  const expected = 'The message "Title is too long" is shown, the list still reads "No cases", and the title field still holds the 81 characters';

  await test.step('Open a new empty workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
  });

  await test.step('Type 81 times the letter x as the title', async () => {
    await board.title().fill(longTitle);
    await expect(board.title()).toHaveValue(longTitle);
  });

  await test.step('Press "Add case"', async () => {
    await board.addCaseButton().click();
    await expect(board.message().filter({ hasText: 'Title is too long' }), expected).toBeVisible();
    await expect(board.rows().filter({ hasText: 'No cases' }), expected).toBeVisible();
    await expect(board.title(), expected).toHaveValue(longTitle);
  });
});
