// spec: results/count-W2/casefiles/485d275d-6dda-47f5-8e85-6066480691e7.md
import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { RunBoard } from '../pages/runboard.page';

test('The CSV of a finished run has the header and one correct line per case', { annotation: { type: "stableId", description: "a5ff6f361d63" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const payTitle = 'Pay, "fast" checkout';
  const overview = 'Übersicht öffnen';
  const logout = 'Logout';

  await test.step('In a new empty workspace, signed in as Anna, add the cases: Pay, "fast" checkout (with the comma and the double quotes), Übersicht öffnen, Logout', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(payTitle, 'medium');
    await expect(board.row(payTitle)).toBeVisible();
    await board.addCase(overview, 'medium');
    await expect(board.row(overview)).toBeVisible();
    await board.addCase(logout, 'medium');
    await expect(board.row(logout)).toBeVisible();
  });

  await test.step('Select all three and start the run "Export"', async () => {
    await board.startRun('Export', [payTitle, overview, logout]);
    await expect(board.runHeading()).toContainText('Export');
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Save the first case as failed with the note: Shows "Error 5", then hangs', async () => {
    await board.saveResult(payTitle, 'failed', 'Shows "Error 5", then hangs');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Save "Übersicht öffnen" as blocked without a note and leave Logout untested', async () => {
    await board.saveResult(overview, 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Press "Finish run", accept the confirmation, then press "Export CSV"', async () => {
    page.once('dialog', (d) => d.accept());
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.exportLink()).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      board.exportLink().click(),
    ]);
    const filePath = await download.path();
    const text = readFileSync(filePath, 'utf-8');
    const lines = text.replace(/\r?\n$/, '').split(/\r?\n/);

    await expect(board.exportLink(), 'The file, read as UTF-8, has exactly these 4 lines:').toBeVisible();
    expect(lines, 'The file, read as UTF-8, has exactly these 4 lines:').toEqual([
      'Case,Status,Note',
      '"Pay, ""fast"" checkout",failed,"Shows ""Error 5"", then hangs"',
      'Übersicht öffnen,blocked,',
      'Logout,untested,',
    ]);
  });
});
