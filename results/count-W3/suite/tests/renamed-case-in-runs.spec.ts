// spec: results/count-W3/casefiles/49c5658c-680e-49ee-8db1-ee71706682cd.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A renamed case has its new title in an open run and its old title in a finished run', { annotation: { type: "stableId", description: "e9f3f373ec5e" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Start the run "Old" with it, save it as "passed" and finish the run', async () => {
    await board.startRun('Old', ['Login']);
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('Start the run "Current" with it', async () => {
    await board.casesTab().click();
    await board.startRun('Current', ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Open "Cases" and rename "Login" to "Sign in"', async () => {
    await board.casesTab().click();
    await board.renameCase('Login', 'Sign in');
    await expect(board.row('Sign in')).toBeVisible();
  });

  await test.step('Open "Old", then "Current", from "Runs"', async () => {
    await board.runsTab().click();
    await board.runLink('Old').click();
    await expect(board.row('Login'), '"Old" shows "Login" and "Current" shows "Sign in".').toBeVisible();
    await board.runsTab().click();
    await board.runLink('Current').click();
    await expect(board.row('Sign in'), '"Old" shows "Login" and "Current" shows "Sign in".').toBeVisible();
  });
});
