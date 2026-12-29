// spec: results/count-W1/casefiles/7e0a07d2-550a-4298-bd1e-66a041c66c79.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A save does not overwrite a newer result from another window', { annotation: { type: "stableId", description: "b7f3e8bef327" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const expectedText = 'The second window shows "Someone else changed this result. Reload to see it". After the reload the case is passed with the note "first".';
  const board1 = new RunBoard(page);
  const page2 = await page.context().newPage();
  const board2 = new RunBoard(page2);

  await test.step('As Anna, in a new workspace, start a run with the case "Login" and open the same run in a second window', async () => {
    const workspace = board1.newWorkspaceName();
    await board1.openWorkspace(workspace);
    await board1.signInAs('Anna');
    await board1.addCase('Login', 'medium');
    await expect(board1.row('Login')).toBeVisible();
    await board1.startRun('Run 1', ['Login']);
    await expect(board1.status('Login')).toBeVisible();
    await page2.goto(page.url());
    await expect(board2.status('Login')).toBeVisible();
  });

  await test.step('In the first window set the case to passed with the note "first" and press Save', async () => {
    await board1.saveResult('Login', 'passed', 'first');
    await expect(board1.summary()).toContainText('Passed 1');
  });

  await test.step('In the second window, without reloading, set the case to blocked with the note "second", press Save and read the message', async () => {
    await board2.saveResult('Login', 'blocked', 'second');
    await expect(board2.message().filter({ hasText: 'Someone else changed this result. Reload to see it' }), expectedText).toBeVisible();
  });

  await test.step('Reload the second window', async () => {
    await page2.reload();
    await expect(board2.status('Login'), expectedText).toBeVisible();
    await expect(board2.status('Login'), expectedText).toHaveValue('passed');
    await expect(board2.note('Login'), expectedText).toHaveValue('first');
  });
});
