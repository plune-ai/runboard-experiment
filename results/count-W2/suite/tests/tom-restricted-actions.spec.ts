// spec: results/count-W2/casefiles/f7cf4ecb-7bd5-4204-93b0-9e177743b3ad.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The server refuses Tom everything except saving results', { annotation: { type: "stableId", description: "e0156e1e76df" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const denied = 'You are not allowed to do this';
  let runUrl = '';
  let caseTab: import('@playwright/test').Page;
  let runTab: import('@playwright/test').Page;
  let caseBoard: RunBoard;
  let runBoard: RunBoard;

  await test.step('In a new empty workspace as Anna, add A1 and B1 and start the run "Team" with both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Team', ['A1', 'B1']);
    await expect(board.runHeading()).toBeVisible();
    await expect(board.runState()).toContainText('In progress');
    runUrl = page.url();
  });

  await test.step('Open two more tabs as Anna: the case list and the run "Team". Do not reload them', async () => {
    caseTab = await page.context().newPage();
    caseBoard = new RunBoard(caseTab);
    await caseBoard.openWorkspace(workspace);
    await expect(caseBoard.row('A1')).toBeVisible();

    runTab = await page.context().newPage();
    runBoard = new RunBoard(runTab);
    await runTab.goto(runUrl);
    await expect(runBoard.finishRunButton()).toBeVisible();
  });

  await test.step('In the first tab switch to Tom', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  await test.step('In the old case list try to add the case X, rename A1 to Y, archive A1, then select A1 and start the run Z; after each try check for "You are not allowed to do this"', async () => {
    await caseBoard.addCase('X', 'medium');
    await expect(caseBoard.message()).toContainText(denied);

    await caseBoard.renameCase('A1', 'Y');
    await expect(caseBoard.message()).toContainText(denied);

    await caseBoard.archiveButton('A1').click();
    await expect(caseBoard.message()).toContainText(denied);

    await caseBoard.startRun('Z', ['A1']);
    await expect(caseBoard.message()).toContainText(denied);
  });

  await test.step('In the old run tab press "Finish run", accept, and check for the same message', async () => {
    runTab.once('dialog', d => d.accept());
    await runBoard.finishRunButton().click();
    await expect(runBoard.message()).toContainText(denied);
  });

  await test.step('Reload the first tab, then open Runs and Cases', async () => {
    await page.reload();
    await expect(board.runsTab()).toBeVisible();
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(
      board.row('Team').filter({ hasText: 'In progress' }),
      '"Team" is in progress and is the only run, and the case list holds exactly A1 and B1'
    ).toBeVisible();

    await board.casesTab().click();
    await expect(board.rows()).toHaveCount(2);
    await expect(
      board.row('A1'),
      '"Team" is in progress and is the only run, and the case list holds exactly A1 and B1'
    ).toBeVisible();
    await expect(
      board.row('B1'),
      '"Team" is in progress and is the only run, and the case list holds exactly A1 and B1'
    ).toBeVisible();
  });
});
