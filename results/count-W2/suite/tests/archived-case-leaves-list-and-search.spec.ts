// spec: results/count-W2/casefiles/3f4d2a9e-877f-41b4-9848-80f85658a93e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('An archived case leaves the list and the search', { annotation: { type: "stableId", description: "b2a7cc08db46" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases "Login ok" and "Login wrong"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login ok', 'medium');
    await expect(board.row('Login ok')).toBeVisible();
    await board.addCase('Login wrong', 'medium');
    await expect(board.row('Login wrong')).toBeVisible();
  });

  await test.step('Select "Login ok", then press Archive on it', async () => {
    await board.checkbox('Login ok').check();
    await board.archiveButton('Login ok').click();
  });

  await test.step('Check that only "Login wrong" is listed and "0 selected" is shown', async () => {
    await expect(board.row('Login wrong')).toBeVisible();
    await expect(board.row('Login ok')).toHaveCount(0);
    await expect(page.getByText('0 selected', { exact: true })).toBeVisible();
  });

  await test.step('Reload the page and type "login" in Search', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await board.search().fill('login');
    await expect(board.row('Login ok')).toHaveCount(0);
    await expect(board.row('Login wrong'), 'Only "Login wrong" is shown').toBeVisible();
  });
});
