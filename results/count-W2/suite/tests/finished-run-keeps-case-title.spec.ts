// spec: results/count-W2/casefiles/5f91d60b-f698-49be-a96a-fb7d31263767.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A finished run keeps the case title it was finished with', { annotation: { type: "stableId", description: "4b7195e622a4" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case "Pay by card"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Pay by card', 'medium');
    await expect(board.row('Pay by card')).toBeVisible();
  });

  await test.step('Select it, start the run "History", save the case as passed and press "Finish run"', async () => {
    await board.startRun('History', ['Pay by card']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('Pay by card', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
  });

  await test.step('Check that the run reads "Finished"', async () => {
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('Open Cases and rename the case to "Pay by phone"', async () => {
    await board.casesTab().click();
    await board.renameCase('Pay by card', 'Pay by phone');
    await expect(board.row('Pay by phone')).toBeVisible();
  });

  await test.step('Open Runs, open "History" and reload the page', async () => {
    await board.runsTab().click();
    await board.runLink('History').click();
    await expect(board.runState()).toHaveText('Finished');
    await page.reload();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.row('Pay by card'), 'The finished run lists the case as "Pay by card"').toBeVisible();
  });
});
