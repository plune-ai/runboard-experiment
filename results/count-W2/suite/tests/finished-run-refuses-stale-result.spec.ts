// spec: results/count-W2/casefiles/7071e89e-ee5a-491c-8e57-98f258acc3f9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A finished run refuses a result from a page opened before the finish', { annotation: { type: "stableId", description: "c6021f4b2d7f" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const page2 = await page.context().newPage();
  const board2 = new RunBoard(page2);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1, select both and start the run "Closed"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Closed', ['A1', 'B1']);
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Open the same run in a second tab and wait until the results are shown', async () => {
    await page2.goto(page.url());
    await expect(board2.runState()).toHaveText('In progress');
    await expect(board2.summary()).toContainText('Untested 2');
    await expect(board2.status('B1')).toBeVisible();
  });

  await test.step('In the first tab press "Finish run" and accept the confirmation; check that it reads "Finished"', async () => {
    page.once('dialog', d => d.accept());
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('In the second tab, without reloading, save B1 as passed', async () => {
    await board2.saveResult('B1', 'passed');
  });

  await test.step('Check that the second tab shows "This run is finished"', async () => {
    await expect(board2.message()).toContainText('This run is finished');
  });

  await test.step('Reload the second tab', async () => {
    await page2.reload();
    await expect(board2.status('B1'), 'B1 is untested and the summary shows "Passed 0 · Failed 0 · Blocked 0 · Untested 2"').toHaveValue('untested');
    await expect(
      board2.summary().filter({ hasText: 'Passed 0 · Failed 0 · Blocked 0 · Untested 2' }),
      'B1 is untested and the summary shows "Passed 0 · Failed 0 · Blocked 0 · Untested 2"'
    ).toBeVisible();
  });
});
