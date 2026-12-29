// spec: results/count-W2/casefiles/f135af71-5834-43fb-8433-a2b9db252ad0.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Failed without a note is refused and not saved', { annotation: { type: "stableId", description: "4a48d8f4c927" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "No note"', async () => {
    await board.startRun('No note', ['A1']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Set the status of A1 to failed, leave the note empty and press Save', async () => {
    await board.saveResult('A1', 'failed', '');
  });

  await test.step('Check that the message "Add a note to a failed case" is shown', async () => {
    await expect(board.message()).toContainText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('A1')).toHaveValue('untested');
    const summaryParts = board.summary().filter({ hasText: 'Failed 0' }).filter({ hasText: 'Untested 1' });
    await expect(summaryParts, 'A1 is untested and the summary shows "Failed 0" and "Untested 1"').toBeVisible();
  });
});
