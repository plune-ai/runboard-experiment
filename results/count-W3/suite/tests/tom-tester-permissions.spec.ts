// spec: results/count-W3/casefiles/d9d56148-575d-4fdf-b77c-1bcc6c1bf472.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Tom can save a result but gets no control for anything else', { annotation: { type: "stableId", description: "a806f7db80ab" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'The result and note are stored. "Finish run" is disabled, and the other four controls are not visible.';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.finishRunButton()).toBeVisible();
  });

  await test.step('Switch to Tom (tester)', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  await test.step('Save "Login" as "failed" with the note "Seen by Tom", then reload the page', async () => {
    await board.saveResult('Login', 'failed', 'Seen by Tom');
    await expect(board.summary()).toContainText('Failed 1');
    await page.reload();
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login'), expected).toBeVisible();
    await expect(board.note('Login')).toHaveValue('Seen by Tom');
  });

  await test.step('Look at "Finish run"', async () => {
    await expect(board.finishRunButton()).toBeDisabled();
  });

  await test.step('Open "Cases" and look for "Add case", "Rename", "Archive" and "Start run"', async () => {
    await board.casesTab().click();
    await expect(board.row('Login')).toBeVisible();
    await expect(board.addCaseButton(), expected).not.toBeVisible();
    await expect(board.renameButton('Login'), expected).not.toBeVisible();
    await expect(board.archiveButton('Login'), expected).not.toBeVisible();
    await expect(board.startRunButton(), expected).not.toBeVisible();
  });
});
