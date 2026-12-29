// spec: results/count-W1/casefiles/2ec65430-4b8d-4bfa-9644-6da92a446f54.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A search with no match shows an empty list', { annotation: { type: "stableId", description: "2eb788413167" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add the case "Login"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Type "zzz" in Search', async () => {
    await board.search().fill('zzz');
    await expect(board.row('Login')).toHaveCount(0);
    await expect(board.row('No cases'), 'The list has no cases and reads "No cases".').toBeVisible();
  });
});
