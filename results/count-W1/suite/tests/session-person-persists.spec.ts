// spec: results/count-W1/casefiles/b83bd0be-56df-4bdb-b630-0cbe75b132a2.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The chosen person stays signed in after a reload and Anna gets all rights back', { annotation: { type: "stableId", description: "faad7af33eed" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add the case "Login"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Choose Vera (viewer) under Signed in as and reload the page', async () => {
    await board.signInAs('Vera');
    await page.reload();
    await expect(board.search()).toBeVisible();
  });

  await test.step('Read the chosen person and look for Add case', async () => {
    await expect(board.userSwitch()).toHaveValue('vera');
    await expect(board.addCaseButton()).not.toBeVisible();
  });

  await test.step('Choose Anna (lead) and add the case "Logout"', async () => {
    await board.signInAs('Anna');
    await expect(board.addCaseButton()).toBeVisible();
    await board.addCase('Logout');
    await expect(board.row('Logout'), 'After the reload Vera is still chosen and Add case is not shown. After switching to Anna, Add case is shown without a reload, and "Logout" is added to the list.').toBeVisible();
  });
});
