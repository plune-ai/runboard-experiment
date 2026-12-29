// spec: results/count-W2/casefiles/46950cae-cbad-434e-8e53-157602824db6.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A duplicate is refused when the other case was added from another tab', { annotation: { type: "stableId", description: "108c529c9740" } }, async ({ page, context }) => {
  const secondPage = await context.newPage();
  const first = new RunBoard(page);
  const second = new RunBoard(secondPage);

  await test.step('Open a new empty workspace as Anna in two tabs', async () => {
    const workspace = first.newWorkspaceName();
    await first.openWorkspace(workspace);
    await first.signInAs('Anna');
    await second.openWorkspace(workspace);
    await second.signInAs('Anna');
    await expect(first.search()).toBeVisible();
    await expect(second.search()).toBeVisible();
  });

  await test.step('In the first tab add the case "Refund"', async () => {
    await first.addCase('Refund', 'medium');
    await expect(first.row('Refund')).toBeVisible();
  });

  await test.step('In the second tab, without reloading, add the case "refund"', async () => {
    await second.addCase('refund', 'medium');
  });

  await test.step('Check that the second tab shows "A case with this title already exists"', async () => {
    await expect(second.message()).toContainText('A case with this title already exists');
  });

  await test.step('Reload the second tab', async () => {
    await secondPage.reload();
    await expect(second.search()).toBeVisible();
    await expect(second.row('Refund'), 'The list holds only "Refund"').toBeVisible();
    await expect(second.rows()).toHaveCount(1);
  });
});
