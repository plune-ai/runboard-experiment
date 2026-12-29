// spec: results/count-W2/casefiles/36873d6f-905e-4827-b116-ae26fcd737fe.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Saving one row keeps the unsaved status and note of another row', { annotation: { type: "stableId", description: "cc796a51817b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both and start the run "Drafts"', async () => {
    await board.startRun('Drafts', ['A1', 'B1']);
    await expect(board.runState()).toContainText('In progress');
    await expect(board.status('A1')).toBeVisible();
    await expect(board.status('B1')).toBeVisible();
  });

  await test.step('Set B1 to blocked and type the note "waiting for data", but do not save it', async () => {
    await board.status('B1').selectOption('blocked');
    await board.note('B1').fill('waiting for data');
    await expect(board.status('B1')).toHaveValue('blocked');
    await expect(board.note('B1')).toHaveValue('waiting for data');
  });

  await test.step('Save A1 as passed and check that the summary shows "Passed 1"', async () => {
    await board.status('A1').selectOption('passed');
    await board.saveButton('A1').click();
    await expect(board.summary()).toContainText('Passed 1');

    await expect(board.summary(), 'B1 still shows blocked and the note "waiting for data", and the summary shows "Blocked 0 · Untested 1"').toBeVisible();
    await expect(board.summary()).toContainText('Blocked 0 · Untested 1');
    await expect(board.status('B1')).toHaveValue('blocked');
    await expect(board.note('B1')).toHaveValue('waiting for data');
  });
});
