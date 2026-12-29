// spec: results/count-W1/casefiles/1ad6974f-69b2-4f5f-a87d-764f6920dd10.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('After a rename an open run shows the new title and a finished run keeps the old one', { annotation: { type: "stableId", description: "cec9e2e3ca15" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, add the case "Old title" and start the runs "Closed" and "Open" with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Old title', 'medium');
    await expect(board.row('Old title')).toBeVisible();
    await board.startRun('Closed', ['Old title']);
    await expect(board.runHeading()).toBeVisible();
    await board.casesTab().click();
    await expect(board.row('Old title')).toBeVisible();
    await board.startRun('Open', ['Old title']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('In "Closed" save the case as passed and press Finish run', async () => {
    await board.runsTab().click();
    await board.runLink('Closed').click();
    await expect(board.row('Old title')).toBeVisible();
    await board.saveResult('Old title', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('On the Cases tab rename the case to "New title"', async () => {
    await board.casesTab().click();
    await board.renameCase('Old title', 'New title');
    await expect(board.row('New title')).toBeVisible();
  });

  await test.step('Open each run from the Runs tab and read the case title', async () => {
    await board.runsTab().click();
    await board.runLink('Closed').click();
    await expect(board.runState()).toContainText('Finished');
    await expect(board.row('Old title'), 'The run "Closed" shows "Old title", and the run "Open" shows "New title".').toBeVisible();

    await board.runsTab().click();
    await board.runLink('Open').click();
    await expect(board.runState()).toContainText('In progress');
    await expect(board.row('New title'), 'The run "Closed" shows "Old title", and the run "Open" shows "New title".').toBeVisible();
  });
});
