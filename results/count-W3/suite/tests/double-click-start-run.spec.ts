// spec: results/count-W3/casefiles/3d80e8d6-7f25-425b-9684-613c0a461c0e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A double click on "Start run" starts one run', { annotation: { type: "stableId", description: "bce52d482ef5" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "Login" and select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Type the run name "Release 1" and double-click "Start run"', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().dblclick();
  });

  await test.step('When the run is open, go to "Runs"', async () => {
    await expect(board.runState()).toHaveText('In progress');
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Release 1'), 'The list holds exactly one run "Release 1".').toBeVisible();
  });
});
