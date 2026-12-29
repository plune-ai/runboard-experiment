// spec: results/count-W2/casefiles/7180697f-78f8-499d-be7a-85d10fc21a1f.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A valid rename is trimmed and kept after a reload', { annotation: { type: "stableId", description: "ed081595ac3f" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let dialogTitle = '';
  let renameClick: Promise<void> = Promise.resolve();
  let dialogPromise: Promise<import('@playwright/test').Dialog>;

  await test.step('In a new empty workspace, signed in as Anna, add the cases Alpha and Beta', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
  });

  await test.step('Press Rename on Beta; check that the dialog offers the current title "Beta"', async () => {
    dialogPromise = new Promise((resolve) => {
      page.once('dialog', (d) => resolve(d));
    });
    renameClick = board.renameButton('Beta').click();
    const dialog = await dialogPromise;
    dialogTitle = dialog.defaultValue();
    expect(dialogTitle).toBe('Beta');
    (page as any).__renameDialog = dialog;
  });

  await test.step('Enter "  Gamma " and confirm', async () => {
    const dialog = (page as any).__renameDialog as import('@playwright/test').Dialog;
    await dialog.accept('  Gamma ');
    await renameClick;
    await expect(board.row('Gamma')).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('Alpha')).toBeVisible();
    await expect(board.row('Gamma'), 'The list holds Alpha and Gamma; Beta is gone and Gamma has no outer spaces').toBeVisible();
    await expect(board.row('Beta')).toHaveCount(0);
  });
});
