// spec: results/count-W3/casefiles/0345abb0-17d9-4e2a-8ca9-70712d0e5d2a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The pass rate reads n/a when no case has a result', { annotation: { type: "stableId", description: "7ff99f80ab98" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const expected = 'All three times the progress is 0% and the pass rate is "n/a".';

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run 1', ['One', 'Two']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('Read the summary, then the row of the run under "Runs"', async () => {
    await expect(board.summary()).toContainText('Progress 0%');
    await expect(
      board.summary().filter({ hasText: 'Progress 0%' }).filter({ hasText: 'Pass rate n/a' }),
      expected
    ).toBeVisible();
    await board.runsTab().click();
    await expect(
      board.row('Run 1').filter({ hasText: '0%' }).filter({ hasText: 'n/a' }),
      expected
    ).toBeVisible();
  });

  await test.step('Open the run, save "One" as "passed", then set it back to "untested" and press Save', async () => {
    await board.runLink('Run 1').click();
    await expect(board.status('One')).toBeVisible();
    await board.saveResult('One', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('One', 'untested', '');
    await expect(board.summary()).toContainText('Passed 0');
  });

  await test.step('Read the summary again', async () => {
    await expect(
      board.summary().filter({ hasText: 'Progress 0%' }).filter({ hasText: 'Pass rate n/a' }),
      expected
    ).toBeVisible();
  });
});
