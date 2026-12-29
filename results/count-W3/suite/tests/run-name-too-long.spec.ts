// spec: results/count-W3/casefiles/ff17218e-d3f3-461e-b453-f9815af17367.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run name of 61 characters is refused', { annotation: { type: "stableId", description: "23a84925b5fe" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = '"Run name is too long" is shown and the list reads "No runs".';

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Select it, type a run name of 61 letters "n" and press "Start run"; read the message', async () => {
    await board.startRun('n'.repeat(61), ['Login']);
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toHaveText('Run name is too long');
  });

  await test.step('Open "Runs"', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), expected).toBeVisible();
  });
});
