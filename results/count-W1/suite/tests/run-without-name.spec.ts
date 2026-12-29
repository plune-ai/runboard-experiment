// spec: results/count-W1/casefiles/5b9dd038-0d84-488d-8437-ad9f1282080a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'Both attempts show "Run name is required", and the Runs tab reads "No runs".';

test('A run without a name is not started', { annotation: { type: "stableId", description: "e4f78dd11b03" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna, add the case "Login" and tick it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Leave the run name empty, press Start run and read the message', async () => {
    await expect(board.runName()).toHaveValue('');
    await board.startRunButton().click();
    await expect(board.message()).toHaveText('Run name is required');
    await expect(board.message().filter({ hasText: 'Run name is required' }), EXPECTED).toBeVisible();
  });

  await test.step('Enter three spaces as the run name, press Start run and read the message', async () => {
    await board.runName().fill('   ');
    await board.startRunButton().click();
    await expect(board.message()).toHaveText('Run name is required');
    await expect(board.message().filter({ hasText: 'Run name is required' }), EXPECTED).toBeVisible();
  });

  await test.step('Open the Runs tab', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), EXPECTED).toBeVisible();
  });
});
