// spec: results/count-W2/casefiles/8537d2d5-d318-402b-91ed-939a2a2b4777.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Search finds text anywhere in the title, ignoring letter case', { annotation: { type: "stableId", description: "a404ceaed1b6" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases "Login ok", "Wrong login", "Export" and "Logout"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login ok', 'medium');
    await expect(board.row('Login ok')).toBeVisible();
    await board.addCase('Wrong login', 'medium');
    await expect(board.row('Wrong login')).toBeVisible();
    await board.addCase('Export', 'medium');
    await expect(board.row('Export')).toBeVisible();
    await board.addCase('Logout', 'medium');
    await expect(board.row('Logout')).toBeVisible();
    await expect(board.rows()).toHaveCount(4);
  });

  await test.step('Type "LOGIN" in Search and check that exactly "Login ok" and "Wrong login" are shown', async () => {
    await board.search().fill('LOGIN');
    await expect(board.row('Login ok')).toBeVisible();
    await expect(board.row('Wrong login')).toBeVisible();
    await expect(board.rows()).toHaveCount(2);
  });

  await test.step('Type "zzz" in Search and check that the list reads "No cases"', async () => {
    await board.search().fill('zzz');
    await expect(board.rows()).toHaveCount(1);
    await expect(board.rows()).toContainText('No cases');
  });

  await test.step('Clear Search', async () => {
    await board.search().clear();
    await expect(board.rows()).toHaveCount(4);
    await expect(board.row('Login ok'), 'All four cases are shown again').toBeVisible();
    await expect(board.row('Wrong login'), 'All four cases are shown again').toBeVisible();
    await expect(board.row('Export'), 'All four cases are shown again').toBeVisible();
    await expect(board.row('Logout'), 'All four cases are shown again').toBeVisible();
  });
});
