// spec: results/count-W2/casefiles/67c5465f-2449-4b4a-a624-5847e46e6b7c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Letter case is ignored for non-English letters in duplicates and search', { annotation: { type: "stableId", description: "0a17a2dee3fe" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case "Übersicht öffnen" and the case "Logout"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Übersicht öffnen');
    await expect(board.row('Übersicht öffnen')).toBeVisible();
    await board.addCase('Logout');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Add the case "ÜBERSICHT ÖFFNEN" and check that the message "A case with this title already exists" is shown', async () => {
    await board.addCase('ÜBERSICHT ÖFFNEN');
    await expect(board.message()).toHaveText('A case with this title already exists');
  });

  await test.step('Type "ÖFF" in Search', async () => {
    await board.search().fill('ÖFF');
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Übersicht öffnen'), 'The list shows exactly one case, "Übersicht öffnen"').toBeVisible();
  });
});
