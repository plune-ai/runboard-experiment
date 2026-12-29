// spec: results/count-W2/casefiles/90d65efa-7c71-4fca-852d-7aa04106d776.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Archiving a case keeps its result in existing runs', { annotation: { type: "stableId", description: "7ffbdb2b8d5c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1, select both and start the run "Before"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Before', ['A1', 'B1']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('Save A1 as passed and check that the summary shows "Passed 1"', async () => {
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Open Cases and press Archive on A1', async () => {
    await board.casesTab().click();
    await expect(board.archiveButton('A1')).toBeVisible();
    await board.archiveButton('A1').click();
  });

  await test.step('Open Runs and open "Before"', async () => {
    await board.runsTab().click();
    await board.runLink('Before').click();
    await expect(board.row('A1')).toBeVisible();
    await expect(board.status('A1')).toHaveValue('passed');
    await expect(
      board.summary().filter({ hasText: 'Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1' }),
      'The run still lists A1 as passed, and the summary reads "Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1"'
    ).toBeVisible();
  });
});
