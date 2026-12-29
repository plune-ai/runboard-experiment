// spec: results/count-W3/casefiles/6e9fe38a-7066-444c-9fbe-b3d6a8db7037.md
import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { RunBoard } from '../pages/runboard.page';

test('The CSV has the header and one right line per case, whatever its status', { annotation: { type: "stableId", description: "78c4124227b5" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace, add "One", "Two", "Three", "Four" and "Not in run", and start a run with the first four', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    for (const title of ['One', 'Two', 'Three', 'Four', 'Not in run']) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
    await board.startRun('Export run', ['One', 'Two', 'Three', 'Four']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Save "One" as "passed" with the note "Fine", "Two" as "failed" with the note "Broken", "Three" as "blocked"; leave "Four"', async () => {
    await board.saveResult('One', 'passed', 'Fine');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Two', 'failed', 'Broken');
    await expect(board.summary()).toContainText('Failed 1');
    await board.saveResult('Three', 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Press "Export CSV" and read the downloaded file', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const text = fs.readFileSync(filePath, 'utf-8');
    const lines = text.split(/\r?\n/).filter((l, i, arr) => !(l === '' && i === arr.length - 1));
    expect(download.suggestedFilename(), 'A .csv file is downloaded with exactly these lines: Case,Status,Note / One,passed,Fine / Two,failed,Broken / Three,blocked, / Four,untested,').toMatch(/\.csv$/);
    expect(lines, 'A .csv file is downloaded with exactly these lines: Case,Status,Note / One,passed,Fine / Two,failed,Broken / Three,blocked, / Four,untested,').toEqual([
      'Case,Status,Note',
      'One,passed,Fine',
      'Two,failed,Broken',
      'Three,blocked,',
      'Four,untested,',
    ]);
  });
});
