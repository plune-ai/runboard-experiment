// spec: results/count-W1/casefiles/d6a708a0-6095-42e0-bc61-6fc6801fe5c9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Adding a title that differs only in letter case or outer spaces is refused', { annotation: { type: "stableId", description: "b68008ecf412" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const expectedResult = 'Both attempts show "A case with this title already exists". The list has one case, "Login" with priority high.';

  await test.step('Open a new workspace as Anna and add the case "Login" with priority high', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'high');
    await expect(board.row('Login')).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });

  await test.step('Try to add "LOGIN" with priority low and read the message', async () => {
    await board.addCase('LOGIN', 'low');
    await expect(board.message()).toContainText('A case with this title already exists');
    await expect(board.message(), expectedResult).toBeVisible();
  });

  await test.step('Try to add " login " (with spaces) and read the message', async () => {
    await board.addCase(' login ', 'low');
    await expect(board.message()).toContainText('A case with this title already exists');
    await expect(board.message(), expectedResult).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login')).toContainText('high');
    await expect(board.row('Login'), expectedResult).toBeVisible();
  });
});
