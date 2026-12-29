// spec: results/count-W1/casefiles/74b41a03-5103-4c04-9333-0657c7efb357.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run without a selected case is not started', { annotation: { type: "stableId", description: "08254693c17c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add the case "Login", without ticking it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Enter the run name "Release 1" and press Start run', async () => {
    // startRun with no titles: nothing is ticked, fills the run name and presses Start run
    await board.startRun('Release 1', []);
  });

  await test.step('Read the message, then open the Runs tab', async () => {
    await expect(board.message()).toHaveText('Select at least one case');
    await expect(board.message().filter({ hasText: 'Select at least one case' }), 'The message is "Select at least one case", and the Runs tab reads "No runs".').toBeVisible();
    await board.runsTab().click();
    await expect(board.row('No runs'), 'The message is "Select at least one case", and the Runs tab reads "No runs".').toBeVisible();
  });
});
