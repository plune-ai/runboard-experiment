// spec: results/count-W2/casefiles/5e3b2ca7-55a6-47ce-b2e6-19e520a43f5a.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';

test('Results of the same case in two runs are independent', { annotation: { type: "stableId", description: "505d8024d92d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case Login', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Select it, start the run "First" and save Login as passed', async () => {
    await board.startRun('First', ['Login']);
    await expect(board.status('Login')).toBeVisible();
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Open Cases, select Login again and start the run "Second"', async () => {
    await board.casesTab().click();
    await board.startRun('Second', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  await test.step('Check that Login is untested in "Second", then save it as failed with the note "Broken now"', async () => {
    await expect(board.status('Login')).toHaveValue('untested');
    await expect(board.summary()).toContainText('Untested 1');
    await board.saveResult('Login', 'failed', 'Broken now');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Open Runs and open "First"', async () => {
    await board.runsTab().click();
    await board.runLink('First').click();
    await expect(board.status('Login')).toHaveValue('passed');
    await expect(board.summary().filter({ hasText: 'Passed 1 · Failed 0' }), 'In "First" the case Login is still passed and the summary shows "Passed 1 · Failed 0"').toBeVisible();
  });
});
