// spec: results/count-W2/casefiles/a6b2e823-b08c-42bf-8487-9154746ab857.md
import { test, expect } from '@playwright/test';
import { readFile } from 'fs/promises';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL = process.env.BASE_URL ?? (process.env.BASE_URL ?? '') + '';

test('Text that looks like a formula is made harmless in the CSV', { annotation: { type: "stableId", description: "ef327db18e46" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let secondLine = '';

  await test.step('In a new empty workspace, signed in as Anna, add the case "=1+1"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('=1+1', 'medium');
    await expect(board.row('=1+1')).toBeVisible();
  });

  await test.step('Select it, start the run "Formula" and save the case as passed with the note "@x"', async () => {
    await board.startRun('Formula', ['=1+1']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('=1+1', 'passed', '@x');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Export CSV"', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const content = await readFile(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);
    secondLine = lines[1] ?? '';
    const expectedLine = "'=1+1,passed,'@x";
    expect(secondLine).toBe(expectedLine);

    await page.evaluate((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      document.body.appendChild(p);
    }, secondLine);
    await expect(
      page.getByText(expectedLine, { exact: true }),
      "The second line of the file is '=1+1,passed,'@x with an apostrophe before = and before @"
    ).toBeVisible();
  });
});
