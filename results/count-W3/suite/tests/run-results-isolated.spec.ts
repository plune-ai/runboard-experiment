// spec: results/count-W3/casefiles/a5b9808e-e61d-4986-9b66-17887d09f7b4.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A result in one run does not change the same case in another run', { annotation: { type: "stableId", description: "f0c6368554af" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = '"Login" starts as "untested" with an empty note in "Second". In "First" it is still "failed" with the note "Broken".';

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Start the run "First" with it and save "Login" as "failed" with the note "Broken"', async () => {
    await board.startRun('First', ['Login']);
    await expect(board.status('Login')).toBeVisible();
    await board.saveResult('Login', 'failed', 'Broken');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Start the run "Second" with the same case; read its status', async () => {
    await board.casesTab().click();
    await board.startRun('Second', ['Login']);
    await expect(board.status('Login'), expected).toBeVisible();
    await expect(board.status('Login'), expected).toHaveValue('untested');
    await expect(board.note('Login'), expected).toBeVisible();
    await expect(board.note('Login'), expected).toHaveValue('');
  });

  await test.step('Save "Login" as "passed" in "Second"', async () => {
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Open "First" from the "Runs" list', async () => {
    await board.runsTab().click();
    await board.runLink('First').click();
    await expect(board.status('Login'), expected).toBeVisible();
    await expect(board.status('Login'), expected).toHaveValue('failed');
    await expect(board.note('Login'), expected).toBeVisible();
    await expect(board.note('Login'), expected).toHaveValue('Broken');
  });
});
