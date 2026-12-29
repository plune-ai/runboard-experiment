// spec: results/count-W1/casefiles/404c1f68-4113-4abd-af71-fdb9988a6428.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Tom can save results and nothing else', { annotation: { type: "stableId", description: "be9297d9d95a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const runName = 'Run 1';

  await test.step('As Anna, in a new workspace, add the case "Login" and start a run with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun(runName, ['Login']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('On the run page choose Tom (tester) under Signed in as', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  await test.step('Set the case to passed, press Save and look at the Finish run button', async () => {
    await board.saveResult('Login', 'passed', '');
    await expect(board.status('Login')).toHaveValue('passed');
    await expect(board.summary()).toContainText('Passed 1');
    await expect(board.finishRunButton()).toBeDisabled();
  });

  await test.step('Open the Cases tab and look for the controls to add, rename and archive cases and to start a run', async () => {
    await board.casesTab().click();
    await expect(board.row('Login')).toBeVisible();
    await expect(board.addCaseButton()).toHaveCount(0);
    await expect(board.renameButton('Login')).toHaveCount(0);
    await expect(board.archiveButton('Login')).toHaveCount(0);
    await expect(board.startRunButton()).toHaveCount(0);
  });

  await test.step('Open the run again from the Runs tab', async () => {
    await board.runsTab().click();
    await board.runLink(runName).click();
    await expect(board.status('Login')).toHaveValue('passed');
    await expect(board.finishRunButton()).toBeDisabled();
    await expect(board.summary().filter({ hasText: 'Passed 1' }), "Tom's result is saved: the case is passed. Finish run is disabled for Tom, and the Cases tab shows no Add case, Rename, Archive or Start run.").toBeVisible();
  });
});
