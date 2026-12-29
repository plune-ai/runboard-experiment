// spec: results/count-W3/casefiles/ac885dc1-3b38-4067-a36d-278451aa00cb.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Saving one row keeps what is typed but not yet saved in another row', { annotation: { type: "stableId", description: "7abab4d53401" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run A', ['One', 'Two']);
    await expect(board.status('One')).toBeVisible();
    await expect(board.status('Two')).toBeVisible();
  });

  await test.step('Set "Two" to "blocked" and type the note "No device", but do not save it', async () => {
    await board.status('Two').selectOption('blocked');
    await board.note('Two').fill('No device');
    await expect(board.status('Two')).toHaveValue('blocked');
    await expect(board.note('Two')).toHaveValue('No device');
  });

  await test.step('Set "One" to "passed" and press Save in its row', async () => {
    await board.status('One').selectOption('passed');
    await board.saveButton('One').click();
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Look at the row of "Two" and at the summary', async () => {
    await expect(board.status('Two'), 'The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.').toHaveValue('blocked');
    await expect(board.note('Two'), 'The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.').toHaveValue('No device');
    await expect(
      board.summary().filter({ hasText: 'Passed 1' }).filter({ hasText: 'Untested 1' }),
      'The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.'
    ).toBeVisible();
  });
});
