// spec: results/count-W3/casefiles/5698a4ae-63cd-4df9-a6f2-4466f7eb2cad.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A case archived in another tab does not get into a new run', { annotation: { type: "stableId", description: "a5ad05e8fe75" } }, async ({ page, context }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and select both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.checkbox('One').check();
    await board.checkbox('Two').check();
  });

  await test.step('Open the same workspace in a second tab and archive "One" there', async () => {
    const secondPage = await context.newPage();
    const secondBoard = new RunBoard(secondPage);
    await secondBoard.openWorkspace(workspace);
    await expect(secondBoard.row('One')).toBeVisible();
    await secondBoard.archiveButton('One').click();
    await expect(secondBoard.row('One')).toHaveCount(0);
  });

  await test.step('In the first tab, without a reload, type the run name "Release 1" and press "Start run"', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().click();
    await expect(board.row('Two'), 'The new run holds only "Two".').toBeVisible();
    await expect(board.row('One')).toHaveCount(0);
  });
});
