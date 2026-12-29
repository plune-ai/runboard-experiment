// spec: results/count-W2/casefiles/eda81129-346b-4df8-ab29-58b3decc67dd.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('A run without a name is refused, also when the name is only spaces', { annotation: { type: "stableId", description: "6aa17ba54e78" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await board.checkbox('A1').check();
    await expect(board.checkbox('A1')).toBeChecked();
  });

  await test.step('Leave the run name empty and press "Start run"; check that the message "Run name is required" is shown', async () => {
    await board.startRunButton().click();
    await expect(board.message()).toContainText('Run name is required');
  });

  await test.step('Type three spaces as the run name and press "Start run"; check that the same message is shown', async () => {
    await board.runName().fill('   ');
    await board.startRunButton().click();
    await expect(board.message()).toContainText('Run name is required');
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    await expect(page.getByRole('cell', { name: 'No runs', exact: true }), 'The list reads "No runs"').toBeVisible();
  });
});
