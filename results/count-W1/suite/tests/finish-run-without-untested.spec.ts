// spec: results/count-W1/casefiles/4eec4428-b1c9-4e83-b989-61da71d28568.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run with no untested case finishes without a confirmation', { annotation: { type: "stableId", description: "04223f684db2" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const dialogs: string[] = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Save Alpha as passed and Beta as blocked', async () => {
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Beta', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.summary()).toContainText('Untested 0');
  });

  await test.step('Press Finish run', async () => {
    await board.finishRunButton().click();
    await expect(board.runState(), 'No confirmation appears, and the run reads "Finished" at once.').toHaveText('Finished');
    await expect(board.runState(), 'No confirmation appears, and the run reads "Finished" at once.').toBeVisible();
    expect(dialogs).toHaveLength(0);
  });
});
