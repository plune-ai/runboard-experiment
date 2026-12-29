// spec: results/count-W1/casefiles/84ce23eb-9d94-47c7-92d5-4e500bcc2718.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A double click on Start run creates one run', { annotation: { type: "stableId", description: "57bca3eb1126" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna, add the case "Login" and tick it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Enter the run name "Once" and double-click Start run', async () => {
    await board.runName().fill('Once');
    await board.startRunButton().dblclick();
  });

  await test.step('When the run page is open, open the Runs tab', async () => {
    await expect(board.runHeading()).toBeVisible();
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Once'), 'The Runs tab lists exactly one run, "Once".').toBeVisible();
  });
});
