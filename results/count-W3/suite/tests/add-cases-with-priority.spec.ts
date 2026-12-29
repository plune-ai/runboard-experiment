// spec: results/count-W3/casefiles/ed37f485-de16-4dee-9723-07a6cf205cf4.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Cases are added with the chosen title and priority', { annotation: { type: "stableId", description: "06ae81f78038" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Add "Alpha" with priority low, "Beta" with medium and "Gamma" with high', async () => {
    await board.addCase('Alpha', 'low');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.addCase('Gamma', 'high');
    await expect(board.row('Gamma')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows()).toHaveCount(3);
    await expect(board.row('Alpha').filter({ hasText: /low/i }), 'The list shows exactly three cases: Alpha low, Beta medium, Gamma high.').toBeVisible();
    await expect(board.row('Beta').filter({ hasText: /medium/i }), 'The list shows exactly three cases: Alpha low, Beta medium, Gamma high.').toBeVisible();
    await expect(board.row('Gamma').filter({ hasText: /high/i }), 'The list shows exactly three cases: Alpha low, Beta medium, Gamma high.').toBeVisible();
  });
});
