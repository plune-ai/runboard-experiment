// spec: results/count-W1/casefiles/f951eccb-ba26-4bc4-afe0-6435ec1d8430.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A window opened before the finish cannot change a finished run', { annotation: { type: "stableId", description: "d050a1d09291" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const expected = 'The second window shows "This run is finished". After the reload the run reads "Finished" and the case is still passed.';
  const board = new RunBoard(page);
  let board2: RunBoard;

  await test.step('As Anna, in a new workspace, start a run with the case "Login", save it as passed and open the same run in a second window', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('Login', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    const page2 = await page.context().newPage();
    await page2.goto(page.url());
    board2 = new RunBoard(page2);
    await expect(board2.runHeading()).toBeVisible();
    await expect(board2.status('Login')).toHaveValue('passed');
  });

  await test.step('In the first window press Finish run', async () => {
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('In the second window, without reloading, set the case to blocked, press Save and read the message', async () => {
    await board2.saveResult('Login', 'blocked');
    await expect(board2.message().filter({ hasText: 'This run is finished' }), expected).toBeVisible();
  });

  await test.step('Reload the second window', async () => {
    await board2.page.reload();
    await expect(board2.runState().filter({ hasText: 'Finished' }), expected).toBeVisible();
    await expect(board2.status('Login')).toHaveValue('passed');
  });
});
