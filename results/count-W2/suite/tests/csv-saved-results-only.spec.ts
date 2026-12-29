// spec: results/count-W2/casefiles/cf3696ed-3f45-4583-8c14-4edb4e63c2f3.md
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { RunBoard } from '../pages/runboard.page';

test('The CSV holds saved results only', { annotation: { type: "stableId", description: "b23fb61af7b9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1, select both and start the run "Partial"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Partial', ['A1', 'B1']);
    await expect(board.status('A1')).toBeVisible();
    await expect(board.status('B1')).toBeVisible();
  });

  await test.step('Save A1 as passed and check that the summary shows "Passed 1"', async () => {
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Set B1 to blocked and type the note "draft", but do not save', async () => {
    await board.status('B1').selectOption('blocked');
    await board.note('B1').fill('draft');
    await expect(board.status('B1')).toHaveValue('blocked');
    await expect(board.note('B1')).toHaveValue('draft');
  });

  await test.step('Press "Export CSV"', async () => {
    await expect(board.exportLink()).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      board.exportLink().click(),
    ]);
    const filePath = await download.path();
    const content = readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    const message = 'The file has the lines "Case,Status,Note", "A1,passed," and "B1,untested,"';
    expect(lines, message).toContain('Case,Status,Note');
    expect(lines, message).toContain('A1,passed,');
    expect(lines, message).toContain('B1,untested,');
  });
});
