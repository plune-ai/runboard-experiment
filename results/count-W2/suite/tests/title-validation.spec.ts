// spec: results/count-W2/casefiles/cb51cff7-eedc-4cec-938e-656d03782b89.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('An empty title and a title of spaces are refused', { annotation: { type: "stableId", description: "7ec6b2c72e1b" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new empty workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
  });

  await test.step('Leave the title empty and press "Add case"; check that the message "Title is required" is shown', async () => {
    await board.addCaseButton().click();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Add the case "Temp" and check that the message is gone', async () => {
    await board.addCase('Temp');
    await expect(board.row('Temp')).toBeVisible();
    await expect(page.getByText('Title is required', { exact: true })).toBeHidden();
  });

  await test.step('Type three spaces as the title and press "Add case"', async () => {
    await board.title().fill('   ');
    await board.addCaseButton().click();
    await expect(board.message().filter({ hasText: 'Title is required' }), 'The message "Title is required" is shown again and the list holds only "Temp"').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Temp')).toBeVisible();
  });
});
