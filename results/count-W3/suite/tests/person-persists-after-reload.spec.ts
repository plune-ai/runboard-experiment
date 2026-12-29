// spec: results/count-W3/casefiles/4007fdd3-44a0-4c73-9ae4-eb4b03a359ac.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'After the reload "Signed in as" is still Vera. After switching back, "Logout" is added and both rows have "Rename" and "Archive".';

test('The chosen person stays after a reload, and Anna gets all controls back', { annotation: { type: "stableId", description: "1d82f5a69837" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Switch to Vera and reload the page; read "Signed in as"', async () => {
    await board.signInAs('Vera');
    await expect(board.userSwitch()).toHaveValue('vera');
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.userSwitch(), EXPECTED).toHaveValue('vera');
  });

  await test.step('Switch back to Anna (lead)', async () => {
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Add the case "Logout"', async () => {
    await board.addCase('Logout');
    await expect(board.row('Logout'), EXPECTED).toBeVisible();
    await expect(board.renameButton('Login'), EXPECTED).toBeVisible();
    await expect(board.archiveButton('Login'), EXPECTED).toBeVisible();
    await expect(board.renameButton('Logout'), EXPECTED).toBeVisible();
    await expect(board.archiveButton('Logout'), EXPECTED).toBeVisible();
  });
});
