// spec: results/count-W2/casefiles/35cd843e-59b0-475d-9d7e-db4dafe0981a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run name of 61 characters is refused and the selection stays', { annotation: { type: "stableId", description: "d733d7f70e09" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and select it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await board.checkbox('A1').check();
    await expect(board.checkbox('A1')).toBeChecked();
  });

  await test.step('Type 61 times the letter r as the run name and press "Start run"', async () => {
    await board.runName().fill('r'.repeat(61));
    await board.startRunButton().click();
  });

  await test.step('Check that the message "Run name is too long" is shown and A1 is still selected', async () => {
    await expect(board.message()).toContainText('Run name is too long');
    await expect(board.checkbox('A1')).toBeChecked();
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), 'The list reads "No runs"').toBeVisible();
  });
});
