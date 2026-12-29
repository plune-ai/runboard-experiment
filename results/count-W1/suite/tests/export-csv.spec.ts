// spec: results/count-W1/casefiles/4972c256-f79c-48dc-b1fe-4e09c6eb24ef.md
import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import { RunBoard } from '../pages/runboard.page';

test('The exported file has the header and one correct line per case', { annotation: { type: "stableId", description: "b6f37c40d8eb" } }, async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha", "Beta", "Gamma" and "Delta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    for (const title of ['Alpha', 'Beta', 'Gamma', 'Delta']) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
    await board.startRun('Export run', ['Alpha', 'Beta', 'Gamma', 'Delta']);
    await expect(board.summary()).toContainText('Untested 4');
  });

  await test.step('Save Alpha as passed, Beta as failed with the note "Crash", and Gamma as blocked with the note "No server"', async () => {
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Beta', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
    await board.saveResult('Gamma', 'blocked', 'No server');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Press Export CSV and open the downloaded file as text', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/);
    const filePath = await download.path();
    const text = await fs.readFile(filePath, 'utf-8');
    const lines = text.split(/\r?\n/);
    if (lines.length > 0 && lines[lines.length - 1] === '') {
      lines.pop();
    }
    expect(
      lines,
      'A .csv file is downloaded with exactly these lines, in this order: "Case,Status,Note", "Alpha,passed,", "Beta,failed,Crash", "Gamma,blocked,No server", "Delta,untested," (the quotes here are not part of the lines).'
    ).toEqual([
      'Case,Status,Note',
      'Alpha,passed,',
      'Beta,failed,Crash',
      'Gamma,blocked,No server',
      'Delta,untested,',
    ]);
  });
});
