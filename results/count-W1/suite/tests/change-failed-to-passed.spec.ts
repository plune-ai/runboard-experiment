// spec: results/count-W1/casefiles/6cbe5cc6-1d0a-4c26-a78d-0e55cf2733d7.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Changing a failed result to passed updates the figures', { annotation: { type: "stableId", description: "d5315eea36c9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expectedSummary = 'Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1';
  const expectedResult = 'Both times the summary reads "' + expectedSummary + '", and Alpha is passed.';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.status('Alpha')).toBeVisible();
    await expect(board.status('Beta')).toBeVisible();
  });

  await test.step('Set "Alpha" to failed with the note "Crash" and press Save', async () => {
    await board.saveResult('Alpha', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Set "Alpha" to passed, clear the note and press Save', async () => {
    await board.saveResult('Alpha', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Read the summary, then reload the page and read it again', async () => {
    await expect(board.summary().filter({ hasText: expectedSummary }), expectedResult).toBeVisible();
    await expect(board.status('Alpha'), expectedResult).toHaveValue('passed');

    await page.reload();

    await expect(board.summary().filter({ hasText: expectedSummary }), expectedResult).toBeVisible();
    await expect(board.status('Alpha'), expectedResult).toHaveValue('passed');
  });
});
