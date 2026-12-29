// spec: results/count-W3/casefiles/b9fd4c66-426d-43de-b418-035a868f01f6.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('HTML typed into titles, run names and notes is shown as plain text', { annotation: { type: "stableId", description: "e0289cb1b33a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  const board = new RunBoard(page);
  const title = '<img src=x onerror=alert(1)>';
  const runName = '<b>Run</b>';
  const note = '"><script>alert(2)</script>';

  const dialogs: string[] = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });

  await test.step('As Anna, open a new empty workspace and add a case with the title <img src=x onerror=alert(1)>', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title, 'medium');
    await expect(board.row(title)).toBeVisible();
  });

  await test.step('Start a run with it, with the name <b>Run</b>', async () => {
    await board.startRun(runName, [title]);
    await expect(board.runHeading()).toHaveText(runName);
  });

  await test.step('Save the case as "failed" with the note "><script>alert(2)</script>', async () => {
    await board.saveResult(title, 'failed', note);
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Reload the run page, then open "Runs" and "Cases"', async () => {
    await page.reload();
    await expect(board.runHeading()).toHaveText(runName);
    await expect(board.row(title)).toBeVisible();
    await expect(board.note(title)).toHaveValue(note);

    await board.runsTab().click();
    await expect(page.getByText(runName, { exact: true })).toBeVisible();

    await board.casesTab().click();
    await expect(board.row(title), 'The title, run name and note appear everywhere exactly as typed, and no alert opens.').toBeVisible();
    expect(dialogs).toEqual([]);
  });
});
