// spec: results/count-W3/casefiles/1b0b9b1d-81b0-4ef8-81c8-a5bbd314ff78.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Run names of 1 and of 60 characters are accepted', { annotation: { type: "stableId", description: "66a325553703" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const longName = 'n'.repeat(60);

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Select it and start a run with the name "R"', async () => {
    await board.startRun('R', ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Go back to "Cases", select it again and start a run whose name is 60 letters "n"', async () => {
    await board.casesTab().click();
    await board.startRun(longName, ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Open "Runs"', async () => {
    await board.runsTab().click();
    await expect(board.runLink('R'), 'The list shows both runs with their full names.').toBeVisible();
    await expect(board.runLink(longName), 'The list shows both runs with their full names.').toBeVisible();
  });
});
