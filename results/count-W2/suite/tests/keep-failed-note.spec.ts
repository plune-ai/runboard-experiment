// spec: results/count-W2/casefiles/9526bd89-4da0-43e0-afc0-ec16a0412336.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The note of a saved failed case cannot be removed', { annotation: { type: "stableId", description: "ea3a3be892d9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Keep note"', async () => {
    await board.startRun('Keep note', ['A1']);
    await expect(board.status('A1')).toBeVisible();
  });

  await test.step('Save A1 as failed with the note "Boom" and check that the summary shows "Failed 1"', async () => {
    await board.saveResult('A1', 'failed', 'Boom');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Clear the note of A1, leave the status failed and press Save', async () => {
    await board.note('A1').clear();
    await expect(board.status('A1')).toHaveValue('failed');
    await board.saveButton('A1').click();
  });

  await test.step('Check that the message "Add a note to a failed case" is shown', async () => {
    await expect(board.message()).toContainText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('A1')).toBeVisible();
    await expect(board.status('A1')).toHaveValue('failed');
    await expect(board.note('A1')).toHaveValue('Boom');
    await expect(board.note('A1'), 'A1 is still failed with the note "Boom"').toBeVisible();
  });
});
