// spec: results/count-W1/casefiles/e0d480a8-a805-48c7-8bbf-dc70a234796b.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case unticked after Select all stays out of the run', { annotation: { type: "stableId", description: "3a45d912793c" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('Open a new workspace as Anna and add "Alpha", "Beta" and "Gamma"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    for (const title of ['Alpha', 'Beta', 'Gamma']) {
      await board.addCase(title);
      await expect(board.row(title)).toBeVisible();
    }
  });

  await test.step('Tick the Select all box in the table header', async () => {
    await board.selectAll().check();
    await expect(board.checkbox('Alpha')).toBeChecked();
    await expect(board.checkbox('Beta')).toBeChecked();
    await expect(board.checkbox('Gamma')).toBeChecked();
  });

  await test.step('Untick "Beta"', async () => {
    await board.checkbox('Beta').uncheck();
    await expect(board.checkbox('Beta')).not.toBeChecked();
  });

  await test.step('Enter the run name "Two" and press Start run', async () => {
    await board.runName().fill('Two');
    await board.startRunButton().click();
    await expect(board.runState()).toHaveText('In progress');
    await expect(board.row('Alpha'), 'The new run lists exactly "Alpha" and "Gamma".').toBeVisible();
    await expect(board.row('Gamma'), 'The new run lists exactly "Alpha" and "Gamma".').toBeVisible();
    await expect(board.row('Beta')).toHaveCount(0);
    await expect(board.rows()).toHaveCount(2);
  });
});
