// spec: results/count-W2/casefiles/24b4e89f-fb24-4418-8360-2ca28c598d59.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('A result saved by Tom is seen by Anna', { annotation: { type: "stableId", description: "c67d1ccbca0f" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and start the run "Team"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
    await board.startRun('Team', ['A1']);
    await expect(board.finishRunButton()).toBeVisible();
  });

  await test.step('Switch "Signed in as" to Tom', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  await test.step('Save A1 as failed with the note "Tom\'s note" and check that the summary shows "Failed 1"', async () => {
    await board.saveResult('A1', 'failed', "Tom's note");
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Switch "Signed in as" to Anna and reload the page', async () => {
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
    await page.reload();
    await expect(board.status('A1')).toHaveValue('failed');
    await expect(board.note('A1')).toHaveValue("Tom's note");
    await expect(board.finishRunButton(), `A1 is failed with the note "Tom's note", and "Finish run" is enabled`).toBeVisible();
    await expect(board.finishRunButton()).toBeEnabled();
  });
});
