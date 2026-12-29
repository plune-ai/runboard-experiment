// spec: results/count-W1/casefiles/33b68773-27a3-4458-b8fc-f474c8237d1e.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Pass rate reads n/a until there is a result, and again when none is left', { annotation: { type: "stableId", description: "71eeb12e5c11" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const expected = 'The summary reads in turn "Progress 0% · Pass rate n/a", "Progress 100% · Pass rate 100%" and "Progress 0% · Pass rate n/a".';

  await test.step('As Anna, in a new workspace, start a run with the case "Login" and read the summary', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.summary().filter({ hasText: 'Progress 0% · Pass rate n/a' }), expected).toBeVisible();
  });

  await test.step('Set the case to passed, press Save and read the summary', async () => {
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary().filter({ hasText: 'Progress 100% · Pass rate 100%' }), expected).toBeVisible();
  });

  await test.step('Set the case back to untested, press Save and read the summary', async () => {
    await board.saveResult('Login', 'untested', '');
    await expect(board.summary().filter({ hasText: 'Progress 0% · Pass rate n/a' }), expected).toBeVisible();
  });
});
