// spec: results/count-W1/casefiles/79b5f752-be0c-4830-98d8-971647d55145.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The Runs tab shows the right figures and state for each run', { annotation: { type: "stableId", description: "59e95f4fa190" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, add "Alpha" and "Beta" and start the run "First" with both', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('First', ['Alpha', 'Beta']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('Save Alpha as passed and Beta as failed with the note "Crash", then press Finish run', async () => {
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Beta', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('From the Cases tab start the run "Second" with both cases and save Alpha as passed', async () => {
    await board.casesTab().click();
    await board.startRun('Second', ['Alpha', 'Beta']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Open the Runs tab', async () => {
    await board.runsTab().click();
    const firstRow = board.row('First').filter({ hasText: /100%.*50%.*Finished/ });
    const secondRow = board.row('Second').filter({ hasText: /50%.*100%.*In progress/ });
    await expect(firstRow, '"First" shows progress 100%, pass rate 50% and Finished. "Second" shows progress 50%, pass rate 100% and In progress.').toBeVisible();
    await expect(secondRow, '"First" shows progress 100%, pass rate 50% and Finished. "Second" shows progress 50%, pass rate 100% and In progress.').toBeVisible();
  });
});
