// spec: results/count-W2/casefiles/1c0f10f0-d77a-4bb6-a049-354e640344e7.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A double click on Start run creates one run', { annotation: { type: "stableId", description: "2e74973752bc" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  let sent = 0;
  let answered = 0;

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and select it', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await board.checkbox('A1').check();
    await expect(board.checkbox('A1')).toBeChecked();
  });

  await test.step('Type the run name "Once"', async () => {
    await board.runName().fill('Once');
    await expect(board.runName()).toHaveValue('Once');
  });

  await test.step('Delay the answer to the start request by half a second, then double-click "Start run"', async () => {
    await page.route(
      (url) => url.hostname === 'localhost',
      async (route) => {
        if (route.request().method() === 'POST') {
          sent++;
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
        await route.continue();
      }
    );
    page.on('response', (response) => {
      if (response.request().method() === 'POST') {
        answered++;
      }
    });
    await board.startRunButton().dblclick();
  });

  await test.step('Wait until the run "Once" is open and both answers have arrived, then open Runs', async () => {
    await expect(board.runHeading()).toContainText('Once');
    await expect.poll(() => sent > 0 && answered === sent).toBe(true);
    await board.runsTab().click();
    await expect(board.row('Once'), 'The list holds exactly one run named "Once"').toBeVisible();
    await expect(board.row('Once')).toHaveCount(1);
  });
});
