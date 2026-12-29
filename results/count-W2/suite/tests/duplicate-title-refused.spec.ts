// spec: results/count-W2/casefiles/5e404fa5-5bc5-400c-8011-fe590a0f89a9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Adding a title that differs only in letter case or outer spaces is refused', { annotation: { type: "stableId", description: "a197fbdcc117" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case "Login works"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login works', 'medium');
    await expect(board.row('Login works')).toBeVisible();
  });

  await test.step('Type " LOGIN Works " as the title, choose the priority high and press "Add case"', async () => {
    // addCase fills the title, selects the priority and presses "Add case"
    await board.addCase(' LOGIN Works ', 'high');
    await expect(
      board.message().filter({ hasText: 'A case with this title already exists' }),
      'The message "A case with this title already exists" is shown and the list holds only "Login works" with the priority medium'
    ).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login works')).toContainText('medium');
  });
});
