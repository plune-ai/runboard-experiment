// spec: results/count-W1/casefiles/45a54860-86e6-4696-ab79-ab1d2a3dad18.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Finishing with untested cases can be cancelled', { annotation: { type: "stableId", description: "b9d3b328a4fd" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let dialogMessage = '';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and save Alpha as passed', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.runState()).toContainText('In progress');
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Press Finish run and cancel the confirmation', async () => {
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.dismiss();
    });
    await board.finishRunButton().click();
    expect(dialogMessage, 'A confirmation appeared that names 1 untested case').toMatch(/\b1\b/);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.runState()).toBeVisible();
  });

  await test.step('Set "Beta" to blocked and press Save', async () => {
    await board.saveResult('Beta', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.runState().filter({ hasText: 'In progress' }), 'A confirmation appeared that names 1 untested case. After the reload the run still reads "In progress", and Beta is saved as blocked without an error message.').toBeVisible();
    await expect(board.status('Beta')).toHaveValue('blocked');
    await expect(board.message()).toHaveText('');
  });
});
