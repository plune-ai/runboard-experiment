// spec: results/count-W3/casefiles/8acc1ab5-698d-4e19-b7bf-6cecb45136e0.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('"Passed" and "blocked" are saved without a note, each on its own case', { annotation: { type: "stableId", description: "bcc05c6be674" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the cases "One", "Two" and "Three", and start a run with all three', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
    await board.addCase('Three');
    await expect(board.row('Three')).toBeVisible();
    await board.startRun('Run 1', ['One', 'Two', 'Three']);
    await expect(board.summary()).toContainText('Untested 3');
  });

  await test.step('Set "Two" to "passed" and press Save in its row', async () => {
    await board.saveResult('Two', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Set "Three" to "blocked" and press Save in its row', async () => {
    await board.saveResult('Three', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.summary()).toBeVisible();
    await expect(board.status('One')).toHaveValue('untested');
    await expect(board.status('Two')).toHaveValue('passed');
    await expect(board.status('Three')).toHaveValue('blocked');
    await expect(
      board.summary().filter({ hasText: 'Passed 1 · Failed 0 · Blocked 1 · Untested 1' }),
      '"One" is "untested", "Two" is "passed" and "Three" is "blocked". No message is shown.'
    ).toBeVisible();
    await expect(board.message().filter({ hasText: /\S/ })).toHaveCount(0);
  });
});
