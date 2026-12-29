// spec: results/count-W3/casefiles/7d8623b1-1e27-4d3d-9580-5d07bb3813a5.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'Everywhere the progress is 80% and the pass rate is 50%. The summary also reads Passed 2, Failed 1, Blocked 1, Untested 1.';
const SUMMARY_TEXT = 'Progress 80% · Pass rate 50% · Passed 2 · Failed 1 · Blocked 1 · Untested 1';

test('Progress and pass rate are right with all four statuses in one run', { annotation: { type: "stableId", description: "588b0dcbc5a8" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const runName = 'Run ' + workspace;
  const titles = ['Case 1', 'Case 2', 'Case 3', 'Case 4', 'Case 5'];

  await test.step('As Anna, open a new empty workspace, add five cases and start a run with all of them', async () => {
    await page.goto((process.env.BASE_URL ?? '') + '/' + workspace);
    await expect(board.search()).toBeVisible();
    await board.signInAs('Anna');
    for (const t of titles) {
      await board.addCase(t, 'medium');
      await expect(board.row(t)).toBeVisible();
    }
    await board.startRun(runName, titles);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save two cases as "passed", one as "failed" with the note "Broken", one as "blocked", and leave one untested', async () => {
    await board.saveResult('Case 1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Case 2', 'passed');
    await expect(board.summary()).toContainText('Passed 2');
    await board.saveResult('Case 3', 'failed', 'Broken');
    await expect(board.summary()).toContainText('Failed 1');
    await board.saveResult('Case 4', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Read the summary of the run', async () => {
    await expect(page.getByText(SUMMARY_TEXT, { exact: true }), EXPECTED).toBeVisible();
  });

  await test.step('Reload the page and read the summary again', async () => {
    await page.reload();
    await expect(page.getByText(SUMMARY_TEXT, { exact: true }), EXPECTED).toBeVisible();
  });

  await test.step('Open "Runs" and read the row of this run', async () => {
    await board.runsTab().click();
    // the row of this run is found by its name
    const runRow = board.rows().filter({ hasText: runName });
    await expect(runRow.getByText('80%', { exact: true }), EXPECTED).toBeVisible();
    await expect(runRow.getByText('50%', { exact: true }), EXPECTED).toBeVisible();
  });
});
