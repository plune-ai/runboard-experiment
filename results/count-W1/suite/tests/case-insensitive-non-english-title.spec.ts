// spec: results/count-W1/casefiles/7c9a8682-518a-4901-904a-1014bcb5a322.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Letter case is also ignored in non-English titles', { annotation: { type: "stableId", description: "e624a09f6e50" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'The second title is refused with "A case with this title already exists", and the search finds the case "Été".';

  await test.step('Open a new workspace as Anna and add the case "Été"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Été');
    await expect(board.row('Été')).toBeVisible();
  });

  await test.step('Try to add "éTÉ" and read the message', async () => {
    await board.addCase('éTÉ');
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toContainText('A case with this title already exists');
  });

  await test.step('Type "ÉTÉ" in Search', async () => {
    await board.search().fill('ÉTÉ');
    await expect(board.row('Été'), expected).toBeVisible();
  });
});
