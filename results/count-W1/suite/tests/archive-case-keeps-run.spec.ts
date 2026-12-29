// spec: results/count-W1/casefiles/55db922e-03dc-4f0e-98f8-815570c94689.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Archiving a case leaves it in the runs that already have it', { annotation: { type: "stableId", description: "4a94299975a8" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const runName = 'Run A';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and save Alpha as passed with the note "ok"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun(runName, ['Alpha', 'Beta']);
    await board.saveResult('Alpha', 'passed', 'ok');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('On the Cases tab archive "Alpha" and "Beta"', async () => {
    await board.casesTab().click();
    await board.archiveButton('Alpha').click();
    await board.archiveButton('Beta').click();
  });

  await test.step('Open the run from the Runs tab, set "Beta" to blocked and press Save', async () => {
    await board.runsTab().click();
    await board.runLink(runName).click();
    await expect(board.status('Beta')).toBeVisible();
    await board.saveResult('Beta', 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    const expected = 'The run still lists both cases: Alpha passed with the note "ok", and Beta blocked. The summary reads "Progress 100% · Pass rate 50%".';
    await expect(board.status('Alpha'), expected).toBeVisible();
    await expect(board.status('Beta'), expected).toBeVisible();
    await expect(board.status('Alpha')).toHaveValue('passed');
    await expect(board.note('Alpha')).toHaveValue('ok');
    await expect(board.status('Beta')).toHaveValue('blocked');
    await expect(board.summary().filter({ hasText: 'Progress 100% · Pass rate 50%' }), expected).toBeVisible();
  });
});
