// spec: results/count-W3/casefiles/a7ef94b0-6a38-4bd1-896c-c148d9ab42d7.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Cases and runs of one workspace do not show in another', { annotation: { type: "stableId", description: "37b86a9531a5" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const firstWorkspace = board.newWorkspaceName();
  const secondWorkspace = board.newWorkspaceName();
  const expected = 'The second workspace starts with "No cases" and "No runs" and accepts "Login". The first still holds one case "Login" and the run "Release 1".';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start the run "Release 1" with it', async () => {
    await board.openWorkspace(firstWorkspace);
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Release 1', ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Open a second new workspace and look at "Cases" and "Runs"', async () => {
    await board.openWorkspace(secondWorkspace);
    await board.casesTab().click();
    await expect(board.row('No cases'), expected).toBeVisible();
    await board.runsTab().click();
    await expect(board.row('No runs'), expected).toBeVisible();
  });

  await test.step('Add the case "Login" in the second workspace', async () => {
    await board.casesTab().click();
    await board.addCase('Login');
    await expect(board.row('Login'), expected).toBeVisible();
  });

  await test.step('Return to the first workspace and look at "Cases" and "Runs"', async () => {
    await board.openWorkspace(firstWorkspace);
    await board.casesTab().click();
    await expect(board.row('Login'), expected).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
    await board.runsTab().click();
    await expect(board.runLink('Release 1'), expected).toBeVisible();
  });
});
