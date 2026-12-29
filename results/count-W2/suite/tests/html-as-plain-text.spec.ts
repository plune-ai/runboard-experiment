// spec: results/count-W2/casefiles/c030d802-8c51-4cf1-934f-da8eafd6cd55.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('HTML in a title, a run name and a note is shown as plain text', { annotation: { type: "stableId", description: "6aa335198b07" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const title = '<b>bold</b>';
  const runName = '<i>run</i>';
  const note = '"><img src=x>';

  await test.step('In a new empty workspace, signed in as Anna, add the case <b>bold</b>', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title, 'medium');
    await expect(board.row(title)).toBeVisible();
  });

  await test.step('Select it and start a run named <i>run</i>', async () => {
    await board.startRun(runName, [title]);
    await expect(board.runHeading()).toHaveText(runName);
  });

  await test.step('Save the case as blocked with the note "><img src=x>', async () => {
    await board.saveResult(title, 'blocked', note);
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page and check that the case title, the heading and the note show the typed characters, with no bold or italic text and no image', async () => {
    await page.reload();
    await expect(board.row(title)).toBeVisible();
    await expect(board.runHeading()).toHaveText(runName);
    await expect(board.note(title)).toHaveValue(note);
    await expect(page.getByRole('img')).toHaveCount(0);
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    await expect(board.runLink(runName), 'The list shows the run name as the text <i>run</i>, not in italics').toBeVisible();
  });
});
