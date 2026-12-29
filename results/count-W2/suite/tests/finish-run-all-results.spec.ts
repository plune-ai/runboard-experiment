// spec: results/count-W2/casefiles/bfc7b084-f732-4eb1-8934-76f9b3e52e61.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('No confirmation when every case has a result', { annotation: { type: "stableId", description: "69ced668efeb" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let dialogSeen = false;
  page.on('dialog', async (dialog) => {
    dialogSeen = true;
    await dialog.dismiss();
  });

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both, start the run "Complete", save A1 as passed and B1 as blocked', async () => {
    await board.startRun('Complete', ['A1', 'B1']);
    await expect(board.runHeading()).toContainText('Complete');
    await board.saveResult('A1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('B1', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Press "Finish run"', async () => {
    await board.finishRunButton().click();
    await expect(board.runState().filter({ hasText: 'Finished' }), 'No confirmation appears and the run reads "Finished"').toBeVisible();
    expect(dialogSeen).toBe(false);
  });
});
