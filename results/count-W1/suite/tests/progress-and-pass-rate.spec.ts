// spec: results/count-W1/casefiles/ffb12d48-4ebb-456a-8f55-469947ce52d2.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Progress and pass rate count every status correctly', { annotation: { type: "stableId", description: "1954977b9c85" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const summaryText = 'Progress 75% · Pass rate 33.3% · Passed 1 · Failed 1 · Blocked 1 · Untested 1';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha", "Beta", "Gamma" and "Delta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    for (const title of ['Alpha', 'Beta', 'Gamma', 'Delta']) {
      await board.addCase(title);
      await expect(board.row(title)).toBeVisible();
    }
    await board.startRun('Run 1', ['Alpha', 'Beta', 'Gamma', 'Delta']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save Alpha as passed, Beta as failed with the note "Crash", and Gamma as blocked; leave Delta untested', async () => {
    await board.saveResult('Alpha', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Beta', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
    await board.saveResult('Gamma', 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Read the summary', async () => {
    await expect(board.summary()).toContainText(summaryText);
    await expect(
      board.summary().filter({ hasText: summaryText }),
      'The summary reads "Progress 75% · Pass rate 33.3% · Passed 1 · Failed 1 · Blocked 1 · Untested 1".'
    ).toBeVisible();
  });
});
