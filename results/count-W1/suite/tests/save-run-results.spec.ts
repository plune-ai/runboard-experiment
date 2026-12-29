// spec: results/count-W1/casefiles/0a0453c0-4cb6-4b43-a353-4970ee1ff58a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Passed, failed and blocked results are saved with their notes', { annotation: { type: "stableId", description: "bdb4b4957605" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha", "Beta", "Gamma" and "Delta"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    for (const title of ['Alpha', 'Beta', 'Gamma', 'Delta']) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
    await board.startRun('Run 1', ['Alpha', 'Beta', 'Gamma', 'Delta']);
    await expect(board.runState()).toContainText('In progress');
    await expect(board.status('Alpha')).toBeVisible();
  });

  await test.step('Set "Alpha" to passed with the note "ok" and press Save in its row', async () => {
    await board.saveResult('Alpha', 'passed', 'ok');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Set "Beta" to failed with the note "No error message" and press Save in its row', async () => {
    await board.saveResult('Beta', 'failed', 'No error message');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Set "Gamma" to blocked with the note "No server" and press Save in its row', async () => {
    await board.saveResult('Gamma', 'blocked', 'No server');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Alpha')).toHaveValue('passed');
    await expect(board.note('Alpha')).toHaveValue('ok');
    await expect(board.status('Beta')).toHaveValue('failed');
    await expect(board.note('Beta')).toHaveValue('No error message');
    await expect(board.status('Gamma')).toHaveValue('blocked');
    await expect(board.note('Gamma')).toHaveValue('No server');
    await expect(board.status('Delta')).toHaveValue('untested');
    await expect(board.note('Delta')).toHaveValue('');
    await expect(
      board.summary().filter({ hasText: 'Passed 1 · Failed 1 · Blocked 1 · Untested 1' }),
      'The run shows Alpha passed "ok", Beta failed "No error message", Gamma blocked "No server", and Delta untested with an empty note.'
    ).toBeVisible();
  });
});
