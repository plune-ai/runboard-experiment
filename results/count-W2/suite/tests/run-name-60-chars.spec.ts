// spec: results/count-W2/casefiles/e9965cd6-405f-4dca-a8c1-864ff1efe600.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('A run name of 60 characters is accepted, outer spaces not counted', { annotation: { type: "stableId", description: "a60fb9ed9ae9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const letters = 'r'.repeat(60);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.checkbox('A1').check();
    await expect(board.checkbox('A1')).toBeChecked();
  });

  await test.step('Type a space, 60 times the letter r and a space as the run name', async () => {
    await board.runName().fill(' ' + letters + ' ');
    await expect(board.runName()).toHaveValue(' ' + letters + ' ');
  });

  await test.step('Press "Start run"', async () => {
    await board.startRunButton().click();
    const heading = board.runHeading();
    await expect(heading, 'The run opens and its heading is exactly 60 letters r').toBeVisible();
    expect(await heading.textContent()).toBe(letters);
  });
});
