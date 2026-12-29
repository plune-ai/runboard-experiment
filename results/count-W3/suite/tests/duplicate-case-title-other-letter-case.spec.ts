// spec: results/count-W3/casefiles/cab8e463-7e13-4321-bbdb-403e1650a49d.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case with an existing title in other letter case is not added', { annotation: { type: "stableId", description: "cd951cdeca7c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = '"A case with this title already exists" is shown, and the list holds only "Login page".';

  await test.step('As Anna, open a new empty workspace and add the case "Login page"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login page', 'medium');
    await expect(board.row('Login page')).toBeVisible();
  });

  await test.step('Add a case with the title " LOGIN Page " (with a space on each side); read the message', async () => {
    await board.addCase(' LOGIN Page ', 'medium');
    await expect(board.message()).toHaveText('A case with this title already exists');
    await expect(board.message(), expected).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login page'), expected).toBeVisible();
  });
});
