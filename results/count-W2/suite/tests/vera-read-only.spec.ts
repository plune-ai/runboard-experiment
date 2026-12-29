// spec: results/count-W2/casefiles/65611fb5-fbc8-4b98-a9b7-1f9c89ab3b7a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Vera can look at cases and runs but change nothing', { annotation: { type: "stableId", description: "c38ea864fa7a" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it, start the run "Team" and save A1 as passed', async () => {
    await board.openWorkspace(workspace);
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
    // startRun ticks (selects) A1, fills the run name and presses Start run
    await board.startRun('Team', ['A1']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('A1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Switch "Signed in as" to Vera', async () => {
    await board.signInAs('Vera');
    await expect(board.userSwitch()).toHaveValue('vera');
  });

  await test.step('Check that A1 is shown as passed and that its status, its note, its Save button and "Finish run" are disabled', async () => {
    await expect(board.status('A1')).toHaveValue('passed');
    await expect(board.status('A1')).toBeDisabled();
    await expect(board.note('A1')).toBeDisabled();
    await expect(board.saveButton('A1')).toBeDisabled();
    await expect(board.finishRunButton()).toBeDisabled();
  });

  await test.step('Open Cases', async () => {
    await board.casesTab().click();
    await expect(board.row('A1'), 'A1 is listed, but "Add case", "Start run", Rename and Archive are not shown').toBeVisible();
    await expect(board.addCaseButton()).toHaveCount(0);
    await expect(board.startRunButton()).toHaveCount(0);
    await expect(board.renameButton('A1')).toHaveCount(0);
    await expect(board.archiveButton('A1')).toHaveCount(0);
  });
});
