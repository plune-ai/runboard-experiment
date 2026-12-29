// spec: results/count-W2/casefiles/349c287c-2c72-4731-abeb-d98a99e3e0ce.md
import { test, expect } from '@playwright/test';
import { readFile } from 'fs/promises';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('Vera can export a run', { annotation: { type: "stableId", description: "330077c2eea2" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it, start the run "Team" and save A1 as passed', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    // startRun ticks the case checkbox (selects A1) and presses Start run
    await board.startRun('Team', ['A1']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('A1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Switch "Signed in as" to Vera', async () => {
    await board.signInAs('Vera');
    await expect(board.userSwitch()).toHaveValue('vera');
  });

  await test.step('Press "Export CSV"', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const path = await download.path();
    const content = await readFile(path, 'utf-8');
    const lines = content.split(/\r?\n/);
    expect(lines).toContain('Case,Status,Note');
    expect(lines).toContain('A1,passed,');
    await expect(board.exportLink(), 'A CSV file is downloaded with the lines "Case,Status,Note" and "A1,passed,"').toBeVisible();
  });
});
