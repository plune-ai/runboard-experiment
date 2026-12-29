// spec: results/count-W2/casefiles/916e33d4-7adf-404d-ae43-072c312e7d5a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A new case is added with a trimmed title and the chosen priority', { annotation: { type: "stableId", description: "8b407570d3b3" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new empty workspace as Anna and check that the list reads "No cases"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await expect(board.row('No cases')).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });

  await test.step('Type "  Checkout by card  " (two spaces on each side) as the title and choose the priority high', async () => {
    await board.title().fill('  Checkout by card  ');
    await board.priority().selectOption('high');
  });

  await test.step('Press "Add case"', async () => {
    await board.addCaseButton().click();
    await expect(board.row('Checkout by card')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(
      board.row('Checkout by card').filter({ hasText: 'high' }),
      'The list has exactly one case, with the title "Checkout by card" without outer spaces and the priority high'
    ).toBeVisible();
  });
});
