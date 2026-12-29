// spec: results/count-W3/casefiles/aa9faced-f804-48c7-bb60-6b0d989b3356.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run without a name, or with a name of spaces only, is refused', { annotation: { type: "stableId", description: "9af4f80abde0" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'Both tries show "Run name is required", and the list reads "No runs"';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Leave the run name empty and press "Start run"; read the message', async () => {
    await board.startRunButton().click();
    await expect(board.message().filter({ hasText: 'Run name is required' }), expected).toBeVisible();
  });

  await test.step('Reload the page and select "Login" again', async () => {
    await page.reload();
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Type three spaces as the run name and press "Start run"; read the message', async () => {
    await board.runName().fill('   ');
    await board.startRunButton().click();
    await expect(board.message().filter({ hasText: 'Run name is required' }), expected).toBeVisible();
  });

  await test.step('Open "Runs"', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), expected).toBeVisible();
  });
});
