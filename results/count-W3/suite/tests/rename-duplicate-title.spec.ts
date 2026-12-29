// spec: results/count-W3/casefiles/569255f4-4109-4ea9-91ed-7716fde318bd.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = '"A case with this title already exists" is shown, and the list still holds "Login" and "Logout".';

test('A case cannot be renamed to the title of another case', { annotation: { type: "stableId", description: "b00c2d4aa3f8" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add the cases "Login" and "Logout"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.addCase('Logout', 'medium');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Press "Rename" at "Logout", enter "LOGIN" and confirm; read the message', async () => {
    await board.renameCase('Logout', 'LOGIN');
    await expect(board.message().filter({ hasText: 'A case with this title already exists' }), EXPECTED).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows()).toHaveCount(2);
    await expect(board.row('Login'), EXPECTED).toBeVisible();
    await expect(board.row('Logout'), EXPECTED).toBeVisible();
  });
});
