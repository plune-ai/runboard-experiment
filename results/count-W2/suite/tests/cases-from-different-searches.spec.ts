// spec: results/count-W2/casefiles/3b51b189-d64e-4779-9d9d-9d5e569dd8c0.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Cases selected under different searches all go into the run', { annotation: { type: "stableId", description: "17394dbceb68" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases "Login", "Export" and "Logout"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Export');
    await expect(board.row('Export')).toBeVisible();
    await board.addCase('Logout');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Type "login" in Search and select Login', async () => {
    await board.search().fill('login');
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Type "export" in Search and select Export; check that "2 selected" is shown', async () => {
    await board.search().fill('export');
    await board.checkbox('Export').check();
    await expect(board.checkbox('Export')).toBeChecked();
    await expect(page.getByText('2 selected', { exact: true })).toBeVisible();
  });

  await test.step('Without clearing Search, type the run name "Picked" and press "Start run"', async () => {
    await board.runName().fill('Picked');
    await board.startRunButton().click();
    await expect(board.runHeading()).toContainText('Picked');
    await expect(board.row('Login'), 'The run "Picked" holds exactly Login and Export').toBeVisible();
    await expect(board.row('Export'), 'The run "Picked" holds exactly Login and Export').toBeVisible();
    await expect(board.row('Logout')).toHaveCount(0);
    await expect(board.rows()).toHaveCount(2);
  });
});
