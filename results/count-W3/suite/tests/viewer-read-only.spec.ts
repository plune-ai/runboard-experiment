// spec: results/count-W3/casefiles/390d27ea-73c3-44a3-a3a3-0c205fe04920.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Vera sees cases and results but can change nothing on the screen', { annotation: { type: "stableId", description: "00f3cf9afc28" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected1 = 'Vera sees "Login", "failed" and "Broken"; the status, note, Save and "Finish run" are disabled. The list shows "Login", without "Add case", "Rename", "Archive" or "Start run".';

  await test.step('As Anna, open a new empty workspace, add the case "Login", start a run with it and save it as "failed" with the note "Broken"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.status('Login')).toBeVisible();
    await board.saveResult('Login', 'failed', 'Broken');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Switch to Vera (viewer) and look at the run', async () => {
    await board.signInAs('Vera');
    await expect(board.status('Login'), expected1).toBeVisible();
    await expect(board.status('Login'), expected1).toHaveValue('failed');
    await expect(board.note('Login'), expected1).toBeVisible();
    await expect(board.note('Login'), expected1).toHaveValue('Broken');
    await expect(board.row('Login'), expected1).toBeVisible();
    await expect(board.status('Login'), expected1).toBeDisabled();
    await expect(board.note('Login'), expected1).toBeDisabled();
    await expect(board.saveButton('Login'), expected1).toBeDisabled();
    await expect(board.finishRunButton(), expected1).toBeDisabled();
  });

  await test.step('Open "Cases" and look at the list', async () => {
    await board.casesTab().click();
    await expect(board.row('Login'), expected1).toBeVisible();
    await expect(board.addCaseButton(), expected1).toHaveCount(0);
    await expect(board.renameButton('Login'), expected1).toHaveCount(0);
    await expect(board.archiveButton('Login'), expected1).toHaveCount(0);
    await expect(board.startRunButton(), expected1).toHaveCount(0);
  });
});
