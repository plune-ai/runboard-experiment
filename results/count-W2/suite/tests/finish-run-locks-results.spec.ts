// spec: results/count-W2/casefiles/5b65d1c2-3179-4a67-8b9c-7a6e98dc45ee.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Confirming finishes a run with untested cases and locks its results', { annotation: { type: "stableId", description: "266a665728ac" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both, start the run "Release" and save A1 as passed', async () => {
    await board.startRun('Release', ['A1', 'B1']);
    await expect(board.runHeading()).toContainText('Release');
    await board.saveResult('A1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Finish run" and accept the confirmation', async () => {
    page.once('dialog', (d) => d.accept());
    await board.finishRunButton().click();
  });

  await test.step('Check that the run reads "Finished"', async () => {
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    const msg = 'The run still reads "Finished"; the status, the note and the Save button of A1 and B1 and the "Finish run" button are all disabled';
    await expect(board.runState(), msg).toBeVisible();
    await expect(board.runState(), msg).toHaveText('Finished');
    for (const title of ['A1', 'B1']) {
      await expect(board.status(title), msg).toBeDisabled();
      await expect(board.note(title), msg).toBeDisabled();
      await expect(board.saveButton(title), msg).toBeDisabled();
    }
    await expect(board.finishRunButton(), msg).toBeDisabled();
  });
});
