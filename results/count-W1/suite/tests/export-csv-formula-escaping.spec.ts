// spec: results/count-W1/casefiles/36358fc5-6e95-4fc4-9f6a-858c233f628f.md
import { test, expect } from '@playwright/test';
import { readFile } from 'fs/promises';
import { RunBoard } from '../pages/runboard.page';

test('Exported text that looks like a formula is made harmless', { annotation: { type: "stableId", description: "d7631fd5fd26" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let csvText = '';

  await test.step('As Anna, in a new workspace, add the case "=SUM(1)" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('=SUM(1)');
    await expect(board.row('=SUM(1)')).toBeVisible();
    await board.startRun('Formula run', ['=SUM(1)']);
    await expect(board.status('=SUM(1)')).toBeVisible();
  });

  await test.step('Set it to blocked with the note "+1" and press Save', async () => {
    await board.saveResult('=SUM(1)', 'blocked', '+1');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Press Export CSV and open the downloaded file as text', async () => {
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    csvText = await readFile(filePath, 'utf-8');

    const caseLine = csvText.split(/\r?\n/).find((l) => l.includes('SUM(1)')) ?? '';

    const viewer = await page.context().newPage();
    await viewer.goto('about:blank');
    await viewer.evaluate((t) => {
      const pre = document.createElement('pre');
      pre.textContent = t;
      document.body.appendChild(pre);
    }, caseLine);

    await expect(
      viewer.getByText("'=SUM(1),blocked,'+1", { exact: true }),
      "The line of the case is '=SUM(1),blocked,'+1 with an apostrophe before the equals sign and before the plus sign."
    ).toBeVisible();
  });
});
