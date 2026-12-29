// spec: results/count-W3/casefiles/8dd67ace-19f7-4497-88de-854685d160b9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('An archived case leaves the list and "Select all" does not put it into a new run', { annotation: { type: "stableId", description: "9abaec324365" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add the cases "One" and "Two"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
  });

  await test.step('Select "One", then press "Archive" at "One"', async () => {
    await board.checkbox('One').check();
    await board.archiveButton('One').click();
  });

  await test.step('Reload the page and look at the list', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Two'), 'The list shows only "Two", and the new run holds only "Two".').toBeVisible();
    await expect(board.row('One')).toHaveCount(0);
    await expect(board.rows()).toHaveCount(1);
  });

  await test.step('Tick "Select all", type the run name "Release 1" and press "Start run"', async () => {
    await board.selectAll().check();
    await board.runName().fill('Release 1');
    await board.startRunButton().click();
    await expect(board.runState()).toBeVisible();
    await expect(board.row('Two'), 'The list shows only "Two", and the new run holds only "Two".').toBeVisible();
    await expect(board.row('One')).toHaveCount(0);
    await expect(board.rows()).toHaveCount(1);
  });
});
