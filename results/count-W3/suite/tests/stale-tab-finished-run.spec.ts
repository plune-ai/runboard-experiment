// spec: results/count-W3/casefiles/9378a45b-ad46-41f8-8e33-72fb92b5b187.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'The second tab shows "This run is finished". After the reload the run is "Finished" and "Login" is "passed".';

test('A tab opened before the finish cannot change a finished run', { annotation: { type: "stableId", description: "206c2119a12c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let page2 = page;
  let board2 = board;

  await test.step('As Anna, open a new empty workspace, add the case "Login", start a run with it and save "Login" as "passed"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.status('Login')).toBeVisible();
    await board.saveResult('Login', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Open the same run in a second tab', async () => {
    page2 = await page.context().newPage();
    await page2.goto(page.url());
    board2 = new RunBoard(page2);
    await expect(board2.status('Login')).toBeVisible();
  });

  await test.step('In the first tab press "Finish run"', async () => {
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('In the second tab, without a reload, set "Login" to "blocked" and press Save; read the message', async () => {
    await board2.saveResult('Login', 'blocked');
    await expect(board2.message().filter({ hasText: 'This run is finished' }), EXPECTED).toBeVisible();
  });

  await test.step('Reload the second tab', async () => {
    await page2.reload();
    await expect(board2.status('Login')).toBeVisible();
    await expect(board2.runState().filter({ hasText: 'Finished' }), EXPECTED).toBeVisible();
    await expect(board2.status('Login')).toHaveValue('passed');
  });
});
