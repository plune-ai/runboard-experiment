// spec: results/count-W3/casefiles/9e4c4d28-1012-4014-ab3c-54b1ed2d61df.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The title of an archived case can be used again', { annotation: { type: "stableId", description: "6c559419635d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toHaveCount(1);
  });

  await test.step('Press "Archive" at "Login"', async () => {
    await board.archiveButton('Login').click();
    await expect(board.row('Login')).toHaveCount(0);
  });

  await test.step('Add a new case with the title "Login"', async () => {
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toHaveCount(1);
    await expect(board.message()).toHaveText('');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    // the alert element is always present but empty when there is no message
    await expect(board.message()).toHaveText('');
    await expect(board.row('Login')).toHaveCount(1);
    await expect(board.row('Login'), 'No message is shown, and the list holds exactly one case "Login".').toBeVisible();
  });
});
