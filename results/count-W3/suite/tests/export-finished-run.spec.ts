// spec: results/count-W3/casefiles/af2fc4e3-fe52-4ba8-9ca0-e7a5e5181d03.md
import { test, expect } from '@playwright/test';
import { readFile } from 'fs/promises';
import { RunBoard } from '../pages/runboard.page';

test('Vera can export a finished run', { annotation: { type: "stableId", description: "07e7bd3afbea" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace, add the case "Login", start a run with it, save it as "passed" and finish the run', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.runState()).toContainText('In progress');
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('Switch to Vera (viewer)', async () => {
    await board.signInAs('Vera');
    await expect(board.exportLink()).toBeVisible();
  });

  await test.step('Press "Export CSV" and read the file', async () => {
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const content = await readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/).map((l) => l.trim());
    expect(lines, 'CSV has the header line').toContain('Case,Status,Note');
    expect(lines, 'CSV has the Login line').toContain('Login,passed,');
    await expect(board.exportLink(), 'A file is downloaded with the lines Case,Status,Note and Login,passed,').toBeVisible();
  });
});
