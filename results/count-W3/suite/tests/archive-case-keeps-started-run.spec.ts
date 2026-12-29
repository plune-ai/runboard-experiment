// spec: results/count-W3/casefiles/b0ca363e-1f8e-46e3-b74b-b5d6c6ce8dc9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Archiving a case does not remove it from a run already started', { annotation: { type: "stableId", description: "deae2460d9b5" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run 1', ['One', 'Two']);
    await expect(board.summary()).toContainText('Untested 2');
  });

  await test.step('Open "Cases" and archive "One"', async () => {
    await board.casesTab().click();
    await expect(board.archiveButton('One')).toBeVisible();
    await board.archiveButton('One').click();
    await expect(board.message()).toBeEmpty();
  });

  await test.step('Open the run from "Runs" and save "One" as "passed"', async () => {
    await board.runsTab().click();
    await board.runLink('Run 1').click();
    await expect(board.status('One')).toBeVisible();
    await board.saveResult('One', 'passed');
    await expect(board.summary()).toContainText('Progress 50%');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.summary()).toContainText('Progress 50%');
    await expect(board.status('One'), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toBeVisible();
    await expect(board.status('Two'), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toBeVisible();
    await expect(board.status('One'), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toHaveValue('passed');
    await expect(board.summary().filter({ hasText: 'Progress 50%' }), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toBeVisible();
  });
});
