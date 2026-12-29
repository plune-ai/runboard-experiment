// spec: results/count-W2/casefiles/ffa51cc1-757f-4202-a1ca-b8dec31db1be.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Two workspaces do not share cases or runs', { annotation: { type: "stableId", description: "f065e59e3322" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const first = board.newWorkspaceName();
  const second = board.newWorkspaceName();

  await test.step('Open a new empty workspace as Anna, add the case "Login", select it and start the run "Mine"', async () => {
    await board.openWorkspace(first);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Mine', ['Login']);
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Open a second workspace with another new name and check that Cases reads "No cases" and Runs reads "No runs"', async () => {
    await board.openWorkspace(second);
    await board.casesTab().click();
    await expect(board.row('No cases')).toBeVisible();
    await board.runsTab().click();
    await expect(board.row('No runs')).toBeVisible();
  });

  await test.step('In the second workspace add the case "Login" and check that it is accepted, then add "Pay"', async () => {
    await board.casesTab().click();
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Pay', 'medium');
    await expect(board.row('Pay')).toBeVisible();
  });

  await test.step('Open the first workspace again and open Cases', async () => {
    await board.openWorkspace(first);
    await board.casesTab().click();
    await expect(board.row('Login'), 'The first workspace holds only "Login"').toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Pay')).toHaveCount(0);
  });
});
