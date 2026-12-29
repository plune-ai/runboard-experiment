// spec: results/count-W2/casefiles/90d75192-2abb-44c4-bd31-db2e96841f7d.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const NOT_ALLOWED = 'You are not allowed to do this';

test('The server refuses Vera every change, also saving a result', { annotation: { type: "stableId", description: "eafb977b9150" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  let runUrl = '';
  let board2: RunBoard;
  let board3: RunBoard;
  let page2: import('@playwright/test').Page;
  let page3: import('@playwright/test').Page;

  await test.step('In a new empty workspace as Anna, add A1 and B1 and start the run "Team" with both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Team', ['A1', 'B1']);
    await expect(board.runHeading()).toContainText('Team');
    await expect(board.runState()).toContainText('In progress');
    runUrl = page.url();
  });

  await test.step('Open two more tabs as Anna: the case list and the run "Team". Do not reload them', async () => {
    page2 = await page.context().newPage();
    board2 = new RunBoard(page2);
    await board2.openWorkspace(workspace);
    await expect(board2.row('A1')).toBeVisible();
    await expect(board2.row('B1')).toBeVisible();

    page3 = await page.context().newPage();
    board3 = new RunBoard(page3);
    await page3.goto(runUrl);
    await expect(board3.runHeading()).toContainText('Team');
    await expect(board3.runState()).toContainText('In progress');
  });

  await test.step('In the first tab switch to Vera', async () => {
    await board.signInAs('Vera');
    await expect(board.userSwitch()).toHaveValue('vera');
  });

  await test.step('In the old case list try to add the case X, rename A1 to Y, archive A1, then select A1 and start the run Z; after each try check for "You are not allowed to do this"', async () => {
    await board2.addCase('X', 'medium');
    await expect(board2.message()).toContainText(NOT_ALLOWED);

    await board2.renameCase('A1', 'Y');
    await expect(board2.message()).toContainText(NOT_ALLOWED);

    await board2.archiveButton('A1').click();
    await expect(board2.message()).toContainText(NOT_ALLOWED);

    await board2.startRun('Z', ['A1']);
    await expect(board2.message()).toContainText(NOT_ALLOWED);
  });

  await test.step('In the old run tab press "Finish run" and accept, then save A1 as passed; check for the same message each time', async () => {
    page3.once('dialog', (d) => d.accept());
    await board3.finishRunButton().click();
    await expect(board3.message()).toContainText(NOT_ALLOWED);

    await board3.saveResult('A1', 'passed');
    await expect(board3.message()).toContainText(NOT_ALLOWED);
  });

  await test.step('Reload the first tab, then open Runs and Cases', async () => {
    await page.reload();
    await expect(board.runsTab()).toBeVisible();
    await board.runsTab().click();
    await expect(board.rows(), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toHaveCount(1);
    await expect(board.row('Team'), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toContainText('In progress');

    await board.runLink('Team').click();
    await expect(board.runState(), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toContainText('In progress');
    await expect(board.summary(), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toContainText('Untested 2');

    await board.casesTab().click();
    await expect(board.rows(), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toHaveCount(2);
    await expect(board.row('A1'), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toBeVisible();
    await expect(board.row('B1'), '"Team" is in progress with 2 untested cases and is the only run, and the case list holds exactly A1 and B1').toBeVisible();
  });
});
