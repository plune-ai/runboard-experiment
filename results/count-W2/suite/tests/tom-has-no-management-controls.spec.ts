// spec: results/count-W2/casefiles/ffb0d603-14d7-41df-83e0-a06d52e2f312.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Tom sees no controls for managing cases or runs', { annotation: { type: "stableId", description: "b9ea82f36c3a" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and start the run "Team"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.startRun('Team', ['A1']);
    await expect(board.finishRunButton()).toBeVisible();
  });

  await test.step('Switch "Signed in as" to Tom and check that "Finish run" is disabled', async () => {
    await board.signInAs('Tom');
    await expect(board.finishRunButton()).toBeDisabled();
  });

  await test.step('Open Cases', async () => {
    await board.casesTab().click();
    await expect(board.row('A1'), 'A1 is listed, but "Add case", "Start run", Rename and Archive are not shown').toBeVisible();
    await expect(board.addCaseButton()).toBeHidden();
    await expect(board.startRunButton()).toBeHidden();
    await expect(board.renameButton('A1')).toBeHidden();
    await expect(board.archiveButton('A1')).toBeHidden();
  });
});
