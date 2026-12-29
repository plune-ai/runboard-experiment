// spec: results/count-W1/casefiles/2fbdfc83-3e6b-4884-a8ee-b48b8f908092.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'The first attempt shows "Run name is too long". The second opens the new run. The Runs tab lists exactly one run, with the 60-letter name.';

test('A run name may have 60 characters but not 61', { annotation: { type: "stableId", description: "8b20d541f826" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const tooLong = 'n'.repeat(61);
  const okName = 'n'.repeat(60);

  await test.step('Open a new workspace as Anna, add the case "Login" and tick it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Enter a run name of 61 letters "n", press Start run and read the message', async () => {
    await board.startRun(tooLong, ['Login']);
    await expect(board.message(), EXPECTED).toBeVisible();
    await expect(board.message(), EXPECTED).toHaveText('Run name is too long');
  });

  await test.step('Replace the name with 60 letters "n" and press Start run', async () => {
    await board.runName().fill(okName);
    await board.startRunButton().click();
    await expect(board.runHeading(), EXPECTED).toBeVisible();
    await expect(board.runHeading()).toContainText(okName);
  });

  await test.step('Open the Runs tab', async () => {
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row(okName), EXPECTED).toBeVisible();
  });
});
