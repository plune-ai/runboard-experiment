// spec: results/count-W3/casefiles/68e71d16-a356-4db1-9de3-1252b241faf5.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A new run opens with exactly the selected cases, all untested', { annotation: { type: "stableId", description: "ffbdb4b66644" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  const checkRun = async () => {
    await expect(
      board.runHeading().filter({ hasText: 'Release 1' }),
      'The run "Release 1" opens by itself, "In progress", with exactly "One" and "Three", both "untested" with empty notes. The reload shows the same.'
    ).toBeVisible();
    await expect(board.runState()).toHaveText('In progress');
    await expect(board.rows()).toHaveCount(2);
    await expect(board.status('One')).toHaveValue('untested');
    await expect(board.status('Three')).toHaveValue('untested');
    await expect(board.note('One')).toHaveValue('');
    await expect(board.note('Three')).toHaveValue('');
  };

  await test.step('As Anna, open a new empty workspace and add the cases "One", "Two" and "Three"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
    await board.addCase('Three');
    await expect(board.row('Three')).toBeVisible();
  });

  await test.step('Select "One" and "Three", type the run name "Release 1" and press "Start run"', async () => {
    await board.startRun('Release 1', ['One', 'Three']);
  });

  await test.step('Look at the page that opens, then reload it', async () => {
    await checkRun();
    await page.reload();
    await checkRun();
  });
});
