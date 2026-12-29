// spec: results/count-W3/casefiles/ee6c6f2f-4801-439c-bcc3-bf2528fb9f45.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Finish run with untested cases asks first, and Cancel keeps the run open', { annotation: { type: "stableId", description: "696d1879c955" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let confirmationSeen = false;

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run', ['One', 'Two']);
    await expect(board.runState()).toContainText('In progress');
    await expect(board.status('One')).toBeVisible();
  });

  await test.step('Save "One" as "passed"', async () => {
    await board.saveResult('One', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Finish run" and choose Cancel in the confirmation', async () => {
    page.once('dialog', async (dialog) => {
      confirmationSeen = true;
      await dialog.dismiss();
    });
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('In progress');
    expect(confirmationSeen, 'A confirmation appears').toBe(true);
  });

  await test.step('Reload the page, save "Two" as "passed" and reload again', async () => {
    await page.reload();
    await expect(board.status('Two')).toBeVisible();
    await board.saveResult('Two', 'passed');
    await expect(board.summary()).toContainText('Passed 2');
    await page.reload();
    await expect(board.status('Two')).toBeVisible();
    await expect(board.status('Two')).toHaveValue('passed');
    await expect(board.summary()).toContainText('Passed 2');
    await expect(board.runState().filter({ hasText: 'In progress' }), 'A confirmation appears. After Cancel the run still reads "In progress", and "Two" is stored as "passed".').toBeVisible();
  });
});
