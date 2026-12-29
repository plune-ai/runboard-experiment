// spec: results/count-W3/casefiles/672270f8-b446-44e1-8c2e-ecee12382a9f.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A result changed by someone else is not overwritten unnoticed', { annotation: { type: "stableId", description: "8ce1ee171016" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const conflictText = 'Someone else changed this result. Reload to see it';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Login run', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  const secondPage = await page.context().newPage();
  const secondBoard = new RunBoard(secondPage);

  await test.step('Open the same run in a second tab', async () => {
    await secondPage.goto(page.url());
    await expect(secondBoard.status('Login')).toBeVisible();
  });

  await test.step('In the second tab save "Login" as "passed"', async () => {
    await secondBoard.saveResult('Login', 'passed');
    await expect(secondBoard.summary()).toContainText('Passed 1');
  });

  await test.step('In the first tab, without a reload, set "Login" to "blocked" and press Save; read the message', async () => {
    await board.saveResult('Login', 'blocked');
    await expect(
      board.message().filter({ hasText: conflictText }),
      'The first tab shows "Someone else changed this result. Reload to see it". After the reload "Login" is "passed".'
    ).toBeVisible();
  });

  await test.step('Reload the first tab', async () => {
    await page.reload();
    await expect(board.status('Login')).toHaveValue('passed');
    await expect(board.summary()).toContainText('Passed 1');
  });
});
