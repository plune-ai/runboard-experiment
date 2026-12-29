// spec: results/count-W2/casefiles/9df81e7b-5fd5-4053-82f1-56b319741aa7.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Declining the confirmation leaves the run in progress', { annotation: { type: "stableId", description: "a2675ff736ba" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let dialogMessage = '';

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both, start the run "Not yet" and save A1 as passed', async () => {
    await board.startRun('Not yet', ['A1', 'B1']);
    await expect(board.status('A1')).toBeVisible();
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Finish run" and check that a confirmation says 1 case is untested', async () => {
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.dismiss();
    });
    await board.finishRunButton().click();
    await expect.poll(() => dialogMessage).toMatch(/1.*untested/i);
  });

  await test.step('Decline the confirmation', async () => {
    // The confirmation was declined (dismissed) by the dialog handler registered in the previous step.
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(
      board.runState().filter({ hasText: 'In progress' }),
      'The run reads "In progress" and B1 can still be saved as passed'
    ).toBeVisible();
    await expect(board.status('B1')).toBeVisible();
    await board.saveResult('B1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 2');
  });
});
