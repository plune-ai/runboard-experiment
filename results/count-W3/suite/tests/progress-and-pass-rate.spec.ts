// spec: results/count-W3/casefiles/de141409-3d93-42b5-b8ea-62c11db260a0.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Progress and pass rate are shown with one decimal', { annotation: { type: "stableId", description: "07c9049beb54" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const titles = ['Login', 'Logout', 'Search', 'Profile'];

  await test.step('As Anna, open a new empty workspace, add four cases and start a run with all of them', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    for (const t of titles) {
      await board.addCase(t, 'medium');
      await expect(board.row(t)).toBeVisible();
    }
    await board.startRun('First run', titles);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save one as "passed" and two as "blocked"; read the pass rate', async () => {
    await board.saveResult('Login', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Logout', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await board.saveResult('Search', 'blocked');
    await expect(board.summary()).toContainText('Blocked 2');
    await expect(
      board.summary().filter({ hasText: 'Pass rate 33.3%' }),
      'The pass rate of the first run is 33.3%. The progress of the second run is 33.3%.'
    ).toBeVisible();
  });

  await test.step('Start a second run with only three of the cases and save one as "passed"; read the progress', async () => {
    await board.casesTab().click();
    await expect(board.checkbox('Profile')).toBeVisible();
    await board.checkbox('Profile').uncheck();
    await board.startRun('Second run', ['Login', 'Logout', 'Search']);
    await board.saveResult('Login', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await expect(
      board.summary().filter({ hasText: 'Progress 33.3%' }),
      'The pass rate of the first run is 33.3%. The progress of the second run is 33.3%.'
    ).toBeVisible();
  });
});
