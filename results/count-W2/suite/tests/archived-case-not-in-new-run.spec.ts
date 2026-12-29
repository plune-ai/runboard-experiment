// spec: results/count-W2/casefiles/f9fd91bf-44b0-46a8-b5c9-7da834b1fc8e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case archived in another tab does not get into a new run', { annotation: { type: "stableId", description: "dd723ac4f1f3" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const page2 = await page.context().newPage();
  const board2 = new RunBoard(page2);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Open the workspace in a second tab and select A1 and B1 there', async () => {
    await board2.openWorkspace(workspace);
    await expect(board2.row('A1')).toBeVisible();
    await expect(board2.row('B1')).toBeVisible();
    await board2.checkbox('A1').check();
    await board2.checkbox('B1').check();
    await expect(board2.checkbox('A1')).toBeChecked();
    await expect(board2.checkbox('B1')).toBeChecked();
  });

  await test.step('In the first tab press Archive on A1 and check that it left the list', async () => {
    await board.archiveButton('A1').click();
    await expect(board.row('A1')).toHaveCount(0);
  });

  await test.step('In the second tab, without reloading, type the run name "After archive" and press "Start run"', async () => {
    await board2.runName().fill('After archive');
    await board2.startRunButton().click();
    await expect(board2.row('B1'), 'The run "After archive" opens with B1 only').toBeVisible();
    await expect(board2.row('A1')).toHaveCount(0);
    await expect(board2.rows()).toHaveCount(1);
  });
});
