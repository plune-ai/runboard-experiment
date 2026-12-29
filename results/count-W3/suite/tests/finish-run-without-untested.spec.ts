// spec: results/count-W3/casefiles/b55e045d-21a7-4f81-b977-f26f909831e6.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run without untested cases finishes without a confirmation', { annotation: { type: "stableId", description: "6468262b83a1" } }, async ({ page }) => {
  const board = new RunBoard(page);
  let dialogSeen = false;
  page.on('dialog', async (d) => {
    dialogSeen = true;
    await d.dismiss();
  });

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run 1', ['One', 'Two']);
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Save "One" as "passed" and "Two" as "blocked"', async () => {
    await board.saveResult('One', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Two', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.summary()).toContainText('Untested 0');
  });

  await test.step('Press "Finish run"', async () => {
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.runState(), 'No confirmation appears and the run reads "Finished".').toBeVisible();
    expect(dialogSeen).toBe(false);
  });
});
