// spec: results/count-W3/casefiles/ab63561c-44df-4835-84dc-b204fa7931bc.md
import { test, expect } from '@playwright/test';
import { readFile } from 'fs/promises';
import { RunBoard } from '../pages/runboard.page';

test('Text that starts with "=" is not exported as a spreadsheet formula', { annotation: { type: "stableId", description: "5a0a9a5fd612" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "=1+1" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('=1+1', 'medium');
    await expect(board.row('=1+1')).toBeVisible();
    await board.startRun('formula run', ['=1+1']);
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Save it as "passed" with the note "=2+2"', async () => {
    await board.saveResult('=1+1', 'passed', '=2+2');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Export CSV" and read the file', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const content = await readFile(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);
    const expectedLine = "'=1+1,passed,'=2+2";
    expect(lines, 'The line of the case is \'=1+1,passed,\'=2+2 with an apostrophe before each "=".').toContain(expectedLine);
  });
});
