// spec: results/count-W1/casefiles/8b77f77a-f6fd-4450-b35b-e227501f6732.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('An empty title or one made only of spaces is refused', { annotation: { type: "stableId", description: "dbb5a8d6ce3a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await expect(board.addCaseButton()).toBeVisible();
  });

  await test.step('Leave the title empty, press Add case and read the message', async () => {
    await board.title().fill('');
    await board.addCaseButton().click();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Enter three spaces as the title, press Add case and read the message', async () => {
    await board.title().fill('   ');
    await board.addCaseButton().click();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows().filter({ hasText: 'No cases' }), 'Both attempts show "Title is required", and the list still reads "No cases" after the reload.').toBeVisible();
  });
});
