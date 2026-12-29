// spec: results/count-W1/casefiles/5f6669c0-82ba-487b-8043-c991c66a5d79.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Progress and pass rate are shown with one decimal', { annotation: { type: "stableId", description: "32af99e5bb44" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const titles = ['Case 1', 'Case 2', 'Case 3', 'Case 4', 'Case 5', 'Case 6'];

  await test.step('As Anna, in a new workspace, start a run with 6 cases', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (const title of titles) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
    await board.startRun('Run 1', titles);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save the first case as passed and read the summary', async () => {
    await board.saveResult('Case 1', 'passed', '');
    await expect(board.summary()).toContainText('Progress 16.7%');
    await expect(
      board.summary().filter({ hasText: 'Progress 16.7%' }).filter({ hasText: 'Pass rate 100%' }),
      'First the summary reads "Progress 16.7%" and "Pass rate 100%", then "Progress 50%" and "Pass rate 66.7%".'
    ).toBeVisible();
  });

  await test.step('Save the second case as passed and the third as failed with the note "Crash", and read the summary', async () => {
    await board.saveResult('Case 2', 'passed', '');
    await expect(board.summary()).toContainText('Passed 2');
    await board.saveResult('Case 3', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Progress 50%');
    await expect(
      board.summary().filter({ hasText: 'Progress 50%' }).filter({ hasText: 'Pass rate 66.7%' }),
      'First the summary reads "Progress 16.7%" and "Pass rate 100%", then "Progress 50%" and "Pass rate 66.7%".'
    ).toBeVisible();
  });
});
