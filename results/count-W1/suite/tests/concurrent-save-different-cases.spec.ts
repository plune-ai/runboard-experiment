// spec: results/count-W1/casefiles/fc2aad79-eca2-4b84-a3eb-76d46f837ab3.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Two people can save different cases of one run at the same time', { annotation: { type: "stableId", description: "d663a1d3c177" } }, async ({ page, context }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board1 = new RunBoard(page);
  const page2 = await context.newPage();
  const board2 = new RunBoard(page2);

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and open the same run in a second window', async () => {
    const workspace = board1.newWorkspaceName();
    await board1.openWorkspace(workspace);
    await board1.signInAs('Anna');
    await board1.addCase('Alpha', 'medium');
    await expect(board1.row('Alpha')).toBeVisible();
    await board1.addCase('Beta', 'medium');
    await expect(board1.row('Beta')).toBeVisible();
    await board1.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board1.status('Alpha')).toBeVisible();
    await expect(board1.status('Beta')).toBeVisible();
    await page2.goto(page.url());
    await expect(board2.status('Alpha')).toBeVisible();
    await expect(board2.status('Beta')).toBeVisible();
  });

  await test.step('In the first window set "Alpha" to passed and press Save', async () => {
    await board1.saveResult('Alpha', 'passed', '');
    await expect(board1.summary()).toContainText('Passed 1');
  });

  await test.step('In the second window, without reloading, set "Beta" to blocked and press Save', async () => {
    await board2.saveResult('Beta', 'blocked', '');
    await expect(board2.summary()).toContainText('Blocked 1');
    await expect(board2.message().filter({ hasText: /\S/ })).toHaveCount(0);
  });

  await test.step('Reload both windows', async () => {
    await page.reload();
    await page2.reload();
    await expect(board1.status('Alpha')).toHaveValue('passed');
    await expect(board1.status('Beta')).toHaveValue('blocked');
    await expect(board2.status('Alpha')).toHaveValue('passed');
    await expect(board2.status('Beta')).toHaveValue('blocked');
    await expect(board1.message().filter({ hasText: /\S/ })).toHaveCount(0);
    await expect(board2.message().filter({ hasText: /\S/ })).toHaveCount(0);
    await expect(
      board1.summary().filter({ hasText: 'Progress 100% · Pass rate 50%' }),
      'No error message was shown. Both windows show Alpha passed and Beta blocked, with "Progress 100% · Pass rate 50%".'
    ).toBeVisible();
    await expect(
      board2.summary().filter({ hasText: 'Progress 100% · Pass rate 50%' }),
      'No error message was shown. Both windows show Alpha passed and Beta blocked, with "Progress 100% · Pass rate 50%".'
    ).toBeVisible();
  });
});
