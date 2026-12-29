// spec: results/count-W2/casefiles/e4cd6b8a-6b88-4c00-8f9c-f0309babbf7c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run without selected cases is refused and the name stays', { annotation: { type: "stableId", description: "edf71cb9b685" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and do not select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await expect(board.checkbox('A1')).not.toBeChecked();
  });

  await test.step('Type the run name "Nightly" and press "Start run"', async () => {
    await board.runName().fill('Nightly');
    await board.startRunButton().click();
  });

  await test.step('Check that the message "Select at least one case" is shown and the run name still reads "Nightly"', async () => {
    await expect(board.message()).toContainText('Select at least one case');
    await expect(board.runName()).toHaveValue('Nightly');
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), 'The list reads "No runs"').toBeVisible();
  });
});
