// spec: results/count-W2/casefiles/53736826-562b-4291-bc57-3a36d99091f8.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A note of spaces only does not count as a note for a failed case', { annotation: { type: "stableId", description: "830aeeba4916" } }, async ({ page }) => {
  process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Blank note"', async () => {
    await board.startRun('Blank note', ['A1']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Set the status of A1 to failed, type three spaces as the note and press Save', async () => {
    await board.saveResult('A1', 'failed', '   ');
    await expect(board.message().filter({ hasText: 'Add a note to a failed case' }), 'The message "Add a note to a failed case" is shown and the summary still shows "Untested 1"').toBeVisible();
    await expect(board.summary().filter({ hasText: 'Untested 1' }), 'The message "Add a note to a failed case" is shown and the summary still shows "Untested 1"').toBeVisible();
  });
});
