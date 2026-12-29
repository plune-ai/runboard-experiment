// spec: results/count-W2/casefiles/1b1fe259-be2f-4842-8756-bd1094af0e14.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Select all takes only the cases the search shows', { annotation: { type: "stableId", description: "cdb92a9ee8c2" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases "Login ok", "Login wrong" and "Export"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login ok');
    await expect(board.row('Login ok')).toBeVisible();
    await board.addCase('Login wrong');
    await expect(board.row('Login wrong')).toBeVisible();
    await board.addCase('Export');
    await expect(board.row('Export')).toBeVisible();
  });

  await test.step('Type "login" in Search and tick "Select all"', async () => {
    await board.search().fill('login');
    await board.selectAll().check();
  });

  await test.step('Check that "2 selected" is shown', async () => {
    await expect(page.getByText('2 selected', { exact: true })).toBeVisible();
  });

  await test.step('Clear Search', async () => {
    await board.search().clear();
    await expect(board.row('Export')).toBeVisible();
    await expect(board.checkbox('Login ok'), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').toBeChecked();
    await expect(board.checkbox('Login wrong'), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').toBeChecked();
    await expect(board.checkbox('Export'), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').not.toBeChecked();
    await expect(page.getByText('2 selected', { exact: true }), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').toBeVisible();
  });
});
