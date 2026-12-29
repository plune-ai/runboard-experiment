// spec: results/count-W2/casefiles/dd4d6614-3f18-4e0b-9db2-932e0008c6b3.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A result saved by someone else is not overwritten from an old page', { annotation: { type: "stableId", description: "feb811c5011b" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  let page2 = page;
  let board2 = board;

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and start the run "Two people"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.startRun('Two people', ['A1']);
    await expect(board.runHeading()).toBeVisible();
    await expect(board.status('A1')).toBeVisible();
  });

  await test.step('Open the same run in a second tab and wait until A1 is shown', async () => {
    page2 = await page.context().newPage();
    await page2.goto(page.url());
    board2 = new RunBoard(page2);
    await expect(board2.status('A1')).toBeVisible();
  });

  await test.step('In the first tab save A1 as failed with the note "Seen on staging"', async () => {
    await board.saveResult('A1', 'failed', 'Seen on staging');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('In the second tab, without reloading, save A1 as passed', async () => {
    await board2.saveResult('A1', 'passed', '');
  });

  await test.step('Check that the second tab shows "Someone else changed this result. Reload to see it"', async () => {
    await expect(board2.message()).toContainText('Someone else changed this result. Reload to see it');
  });

  await test.step('Reload the second tab', async () => {
    await page2.reload();
    await expect(board2.status('A1')).toBeVisible();
    await expect(board2.status('A1')).toHaveValue('failed');
    await expect(board2.note('A1')).toHaveValue('Seen on staging');
    await expect(board2.summary().filter({ hasText: 'Failed 1' }), 'A1 is failed with the note "Seen on staging"').toBeVisible();
  });
});
