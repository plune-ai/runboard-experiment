// spec: results/count-W1/casefiles/54fd082f-3864-433f-9443-1862a3b5bdfe.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A new run of the same case does not touch the results of the earlier run', { annotation: { type: "stableId", description: "8c730a0ef33c" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, add the case "Login" and start the run "First" with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('First', ['Login']);
    await expect(board.runHeading()).toContainText('First');
  });

  await test.step('Set the case to failed with the note "Crash" and press Save', async () => {
    await board.saveResult('Login', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('From the Cases tab start the run "Second" with the same case and read it', async () => {
    await board.casesTab().click();
    await board.startRun('Second', ['Login']);
    await expect(board.runHeading()).toContainText('Second');
    await expect(board.status('Login')).toHaveValue('untested');
    await expect(board.note('Login')).toHaveValue('');
    await expect(board.summary().filter({ hasText: 'Untested 1' }), '"Second" opened with the case untested and no note.').toBeVisible();
  });

  await test.step('Save the case as passed in "Second", then open "First" from the Runs tab', async () => {
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.runsTab().click();
    await board.runLink('First').click();
    await expect(board.runHeading()).toContainText('First');
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login')).toHaveValue('Crash');
    await expect(board.summary().filter({ hasText: 'Failed 1' }), '"First" still shows the case failed with the note "Crash".').toBeVisible();
  });
});
