// spec: results/count-W1/casefiles/526120ba-5b16-4477-94bc-704446f46932.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('A new run holds exactly the selected cases, all untested', { annotation: { type: "stableId", description: "e87f67c329f0" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Alpha", "Beta" and "Gamma"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.addCase('Gamma', 'medium');
    await expect(board.row('Gamma')).toBeVisible();
  });

  await test.step('Tick "Alpha" and "Gamma"', async () => {
    await board.checkbox('Alpha').check();
    await board.checkbox('Gamma').check();
    await expect(board.checkbox('Alpha')).toBeChecked();
    await expect(board.checkbox('Gamma')).toBeChecked();
  });

  await test.step('Enter the run name "Release 1" and press Start run', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().click();

    await expect(board.runHeading()).toContainText('Release 1');
    await expect(
      board.runState().filter({ hasText: 'In progress' }),
      'The page of the run "Release 1" opens and reads "In progress". It lists exactly "Alpha" and "Gamma", both with status untested and an empty note.'
    ).toBeVisible();
    await expect(board.rows()).toHaveCount(2);
    await expect(board.row('Alpha')).toBeVisible();
    await expect(board.row('Gamma')).toBeVisible();
    await expect(board.status('Alpha')).toHaveValue('untested');
    await expect(board.status('Gamma')).toHaveValue('untested');
    await expect(board.note('Alpha')).toHaveValue('');
    await expect(board.note('Gamma')).toHaveValue('');
  });
});
