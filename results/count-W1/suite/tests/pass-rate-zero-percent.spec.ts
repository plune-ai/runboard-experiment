// spec: results/count-W1/casefiles/89ce666b-fb51-43b3-9888-6e44bb0c8466.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Pass rate reads 0% when there are results but none passed', { annotation: { type: "stableId", description: "d11b7f91fc5f" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const runName = 'Run ' + workspace;

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun(runName, ['Alpha', 'Beta']);
    await expect(board.runHeading()).toBeVisible();
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Set "Alpha" to failed with the note "Crash" and press Save', async () => {
    await board.saveResult('Alpha', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Read the summary, then open the Runs tab', async () => {
    await expect(board.summary()).toContainText('Pass rate 0%');
    await expect(board.summary()).not.toContainText('n/a');
    await expect(
      board.summary().filter({ hasText: /Pass rate 0%/ }),
      'The pass rate reads "0%", not "n/a", both on the run page and in the Runs tab.'
    ).toBeVisible();

    await board.runsTab().click();
    const runRow = board.row(runName);
    await expect(runRow).toBeVisible();
    await expect(runRow).not.toContainText('n/a');
    await expect(
      runRow.getByRole('cell', { name: '0%', exact: true }),
      'The pass rate reads "0%", not "n/a", both on the run page and in the Runs tab.'
    ).toBeVisible();
  });
});
